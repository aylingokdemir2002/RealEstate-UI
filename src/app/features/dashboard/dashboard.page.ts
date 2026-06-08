import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { LucideAngularModule, BarChart3, Brain, Building2, Calculator, Layers, RefreshCw, Settings, TrendingUp } from 'lucide-angular';
import { DashboardStore } from '../../core/store/dashboard.store';
import { FullscreenSkeletonComponent } from '../../shared/ui/fullscreen-skeleton/fullscreen-skeleton.component';
import { RealEstateService } from '../../core/services/real-estate.service';
import { PredictionCompareResponse, PredictionEstimateResponse } from '../../core/models/real-estate.models';
import { ConfirmModalService } from '../../shared/ui/confirm-modal/confirm-modal.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import {
  PAGE_BACKGROUND_IMAGE_URL,
  districtImageUrl
} from '../../core/constants/district-image.config';

type PredictionMode = 'estimate' | 'compare';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BaseChartDirective, LucideAngularModule, FullscreenSkeletonComponent],
  providers: [CurrencyPipe],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.css'
})
export class DashboardPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(DashboardStore);
  private readonly service = inject(RealEstateService);
  private readonly confirmModal = inject(ConfirmModalService);
  private readonly toast = inject(ToastService);
  private readonly currencyPipe = inject(CurrencyPipe);

  /** Kaynak: src/district-image/anadolu.jpg → /district-image/anadolu.jpg */
  readonly pageBackgroundUrl = PAGE_BACKGROUND_IMAGE_URL;

  readonly icons = {
    BarChart3,
    Brain,
    Building2,
    Calculator,
    Layers,
    RefreshCw,
    Settings,
    TrendingUp
  };

  readonly mode = signal<PredictionMode>('estimate');
  readonly formSubmitted = signal<boolean>(false);
  readonly estimateResult = signal<PredictionEstimateResponse | null>(null);
  readonly compareResult = signal<PredictionCompareResponse | null>(null);
  readonly predictLoading = signal<boolean>(false);
  private readonly controlLabelMap: Record<string, string> = {
    districtId: 'İlçe',
    netSquareMeter: 'Net m²',
    roomCount: 'Oda Sayısı',
    buildingAge: 'Bina Yaşı',
    floorValue: 'Bulunduğu Kat',
    totalFloors: 'Toplam Kat',
    heatingTypeId: 'Isıtma Türü',
    bathroomCount: 'Banyo Sayısı',
    kitchenTypeId: 'Mutfak Türü',
    hasBalcony: 'Balkon',
    hasElevator: 'Asansör',
    parkingTypeId: 'Park Tipi',
    inSite: 'Site İçerisinde',
    userProposedPrice: 'Sizin Fiyatınız'
  };

  readonly lookups = this.store.lookups;
  readonly metrics = this.store.metrics;
  readonly impactFactors = this.store.impactFactors;
  readonly districtSummaries = this.store.districtSummaries;
  readonly topDistricts = this.store.topDistricts;
  readonly isInitialLoading = this.store.isInitialLoading;
  readonly isBusy = this.store.isBusy;

  readonly form = this.fb.group({
    districtId: [null as number | null, Validators.required],
    netSquareMeter: [120, [Validators.required, Validators.min(15)]],
    roomCount: [3, [Validators.required, Validators.min(1)]],
    buildingAge: [5, [Validators.required, Validators.min(0)]],
    floorValue: [2, [Validators.required, Validators.min(0)]],
    totalFloors: [8, [Validators.required, Validators.min(1)]],
    heatingTypeId: [null as number | null, Validators.required],
    bathroomCount: [1, [Validators.required, Validators.min(1)]],
    kitchenTypeId: [null as number | null, Validators.required],
    hasBalcony: [true],
    hasElevator: [true],
    parkingTypeId: [null as number | null, Validators.required],
    inSite: [false],
    userProposedPrice: [null as number | null]
  });

  readonly kpiCards = computed(() => {
    const metrics = this.metrics();
    return [
      {
        title: 'Model Güvenilirliği',
        value: metrics ? `${(metrics.rSquared * 100).toFixed(1)}%` : '--',
        subtitle: 'R² Skoru'
      },
      {
        title: 'Ortalama Hata (MAE)',
        value: metrics ? this.formatCurrency(metrics.meanAbsoluteError) : '--',
        subtitle: 'Tahmin Sapması'
      },
      {
        title: 'MSE',
        value: metrics ? this.formatCurrency(metrics.meanSquaredError) : '--',
        subtitle: 'Karesel Ortalama Hata'
      },
      {
        title: 'Son Güncelleme',
        value: metrics ? this.relativeTime(metrics.trainedAtUtc) : '--',
        subtitle: 'Model Eğitim Zamanı'
      }
    ];
  });

  readonly heatmapData = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.districtSummaries().map((d) => d.districtName),
    datasets: [
      {
        label: 'Ortalama Fiyat (TL)',
        data: this.districtSummaries().map((d) => d.averagePrice),
        backgroundColor: 'rgba(34, 211, 238, 0.55)',
        borderColor: 'rgba(6, 182, 212, 1)',
        borderWidth: 1,
        borderRadius: 8
      }
    ]
  }));

  readonly impactData = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.impactFactors().map((d) => this.impactChartLabel(d)),
    datasets: [
      {
        label: 'Etki (%)',
        data: this.impactFactors().map((d) => d.impactPercent),
        backgroundColor: 'rgba(139, 92, 246, 0.65)',
        borderColor: 'rgba(124, 58, 237, 1)',
        borderWidth: 1,
        borderRadius: 8
      }
    ]
  }));

  readonly impactChartOptions = computed<ChartOptions<'bar'>>(() => {
    const factors = this.impactFactors();
    return {
      ...this.chartOptions,
      indexAxis: 'y',
      plugins: {
        ...this.chartOptions.plugins,
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#94a3b8',
          bodyColor: '#e2e8f0',
          borderColor: 'rgba(148, 163, 184, 0.35)',
          borderWidth: 1,
          callbacks: {
            title: (items) => {
              const index = items[0]?.dataIndex;
              if (index === undefined) {
                return '';
              }
              return factors[index]?.featureGroup?.trim() || 'Etki faktörü';
            },
            label: (context) => {
              const factor = factors[context.dataIndex];
              if (!factor) {
                return '';
              }
              const value =
                typeof context.parsed.x === 'number' ? context.parsed.x : factor.impactPercent;
              return `${factor.featureName}: %${value.toFixed(1)}`;
            }
          }
        }
      }
    };
  });

  readonly chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    onHover: (event, activeElements) => {
      const target = event?.native?.target as HTMLCanvasElement | undefined;
      if (!target) {
        return;
      }
      target.style.cursor = activeElements.length > 0 ? 'pointer' : 'default';
    },
    plugins: {
      legend: {
        labels: {
          color: '#e2e8f0'
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.12)' }
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148, 163, 184, 0.12)' }
      }
    }
  };

  ngOnInit(): void {
    requestAnimationFrame(() => {
      this.store.loadInitialData();
    });
  }

  scrollToSection(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  setMode(mode: PredictionMode): void {
    this.mode.set(mode);
    this.formSubmitted.set(false);
    if (mode === 'compare') {
      this.form.controls.userProposedPrice.setValidators([Validators.required, Validators.min(1)]);
    } else {
      this.form.controls.userProposedPrice.clearValidators();
      this.form.controls.userProposedPrice.setValue(null);
    }
    this.form.controls.userProposedPrice.updateValueAndValidity();
    this.estimateResult.set(null);
    this.compareResult.set(null);
  }

  predict(): void {
    if (this.form.invalid) {
      this.formSubmitted.set(true);
      this.form.markAllAsTouched();
      const invalidFields = this.getInvalidFieldLabels();
      this.toast.show(`Lütfen eksik alanları doldurunuz: ${invalidFields.join(', ')}`, 'warning');
      this.scrollToFirstInvalidControl();
      return;
    }

    this.formSubmitted.set(true);
    this.predictLoading.set(true);
    const value = this.form.getRawValue();
    const payload = {
      districtId: value.districtId!,
      netSquareMeter: value.netSquareMeter!,
      roomCount: value.roomCount!,
      buildingAge: value.buildingAge!,
      floorValue: value.floorValue!,
      totalFloors: value.totalFloors!,
      heatingTypeId: value.heatingTypeId!,
      bathroomCount: value.bathroomCount!,
      kitchenTypeId: value.kitchenTypeId!,
      hasBalcony: value.hasBalcony!,
      hasElevator: value.hasElevator!,
      parkingTypeId: value.parkingTypeId!,
      inSite: value.inSite!
    };

    if (this.mode() === 'compare') {
      this.service
        .comparePrice({ ...payload, userProposedPrice: value.userProposedPrice! })
        .subscribe({
          next: (result) => {
            this.compareResult.set(result);
            this.estimateResult.set(null);
            this.predictLoading.set(false);
          },
          error: () => {
            this.toast.show('Karşılaştırma isteği başarısız oldu.', 'error');
            this.predictLoading.set(false);
          }
        });
      return;
    }

    this.service.estimatePrice(payload).subscribe({
      next: (result) => {
        this.estimateResult.set(result);
        this.compareResult.set(null);
        this.predictLoading.set(false);
      },
      error: () => {
        this.toast.show('Tahmin isteği başarısız oldu.', 'error');
        this.predictLoading.set(false);
      }
    });
  }

  async requestRetrain(): Promise<void> {
    const confirmed = await this.confirmModal.open({
      title: 'Model yeniden eğitilsin mi?',
      message: 'Bu işlem yeni verilerle model metriklerini günceller.',
      confirmText: 'Yeniden Eğit',
      cancelText: 'Vazgeç'
    });

    if (!confirmed) {
      return;
    }

    this.store.reTrainModel(
      () => this.toast.show('Model başarıyla yeniden eğitildi.', 'success'),
      () => this.toast.show('Model yeniden eğitilirken hata oluştu.', 'error')
    );
  }

  resultBadgeClass(status: string): string {
    return status.toLowerCase().includes('bargain')
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      : 'bg-rose-500/20 text-rose-300 border-rose-500/40';
  }

  formatCompareStatus(status: string): string {
    const normalized = status.toLowerCase();
    if (normalized.includes('bargain') || normalized.includes('uygun')) {
      return 'Uygun Fırsat';
    }
    if (normalized.includes('over') || normalized.includes('pahali') || normalized.includes('expensive')) {
      return 'Pahalı';
    }
    if (normalized.includes('fair') || normalized.includes('adil')) {
      return 'Adil Fiyat';
    }
    return status;
  }

  /** Eksen etiketi: grup + ad (technicalName kullanilmaz). */
  impactChartLabel(factor: { featureName: string; featureGroup?: string }): string {
    const group = factor.featureGroup?.trim();
    if (group) {
      return `${group} · ${factor.featureName}`;
    }
    return factor.featureName;
  }

  districtCardImage(name: string): string | null {
    const slug = this.normalizeDistrictSlug(name);
    return districtImageUrl(slug);
  }

  hasDistrictCardImage(name: string): boolean {
    return this.districtCardImage(name) !== null;
  }

  private normalizeDistrictSlug(name: string): string {
    return name
      .trim()
      .toLocaleLowerCase('tr-TR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]/g, '');
  }

  formatCurrency(value: number): string {
    return this.currencyPipe.transform(value, 'TRY', 'symbol', '1.0-0', 'tr-TR') ?? `${value} TL`;
  }

  isControlInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.formSubmitted());
  }

  getControlError(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control || !this.isControlInvalid(controlName)) {
      return '';
    }

    if (control.errors?.['required']) {
      return 'Bu alan zorunludur';
    }
    if (control.errors?.['min']) {
      return 'Geçerli bir değer giriniz';
    }
    return 'Bu alan geçersiz';
  }

  private getInvalidFieldLabels(): string[] {
    return Object.keys(this.form.controls)
      .filter((controlName) => {
        if (this.mode() === 'estimate' && controlName === 'userProposedPrice') {
          return false;
        }
        return this.form.controls[controlName as keyof typeof this.form.controls].invalid;
      })
      .map((controlName) => this.controlLabelMap[controlName] ?? controlName);
  }

  private scrollToFirstInvalidControl(): void {
    setTimeout(() => {
      const firstInvalidControl = Object.keys(this.form.controls).find((controlName) => {
        if (this.mode() === 'estimate' && controlName === 'userProposedPrice') {
          return false;
        }
        return this.form.controls[controlName as keyof typeof this.form.controls].invalid;
      });

      if (!firstInvalidControl) {
        return;
      }

      const element = document.querySelector(`[data-control="${firstInvalidControl}"]`) as HTMLElement | null;
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element?.focus();
    }, 0);
  }

  relativeTime(dateIso: string): string {
    const diffMs = Date.now() - new Date(dateIso).getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) {
      return 'Az önce';
    }
    if (diffHours < 24) {
      return `${diffHours} saat önce`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} gün önce`;
  }
}
