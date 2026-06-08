import { Injectable, computed, signal } from '@angular/core';
import { forkJoin, finalize } from 'rxjs';
import {
  DashboardStatsResponse,
  ImpactFactorResponse,
  LookupsResponse,
  ModelMetricsResponse
} from '../models/real-estate.models';
import { RealEstateService } from '../services/real-estate.service';

@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private readonly lookupsState = signal<LookupsResponse | null>(null);
  private readonly metricsState = signal<ModelMetricsResponse | null>(null);
  private readonly statsState = signal<DashboardStatsResponse | null>(null);
  private readonly impactFactorsState = signal<ImpactFactorResponse[]>([]);
  private readonly initialLoadingState = signal<boolean>(true);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly lookups = this.lookupsState.asReadonly();
  readonly metrics = this.metricsState.asReadonly();
  readonly stats = this.statsState.asReadonly();
  readonly impactFactors = this.impactFactorsState.asReadonly();
  readonly isInitialLoading = this.initialLoadingState.asReadonly();
  readonly isBusy = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly districtSummaries = computed(() => this.statsState()?.districtSummaries ?? []);
  readonly topDistricts = computed(() => this.statsState()?.topExpensiveDistricts ?? []);

  constructor(private readonly realEstateService: RealEstateService) {}

  loadInitialData(): void {
    this.errorState.set(null);
    this.initialLoadingState.set(true);

    forkJoin({
      lookups: this.realEstateService.getLookups(),
      metrics: this.realEstateService.getModelMetrics(),
      stats: this.realEstateService.getDashboardStats(),
      impactFactors: this.realEstateService.getImpactFactors()
    })
      .pipe(finalize(() => this.initialLoadingState.set(false)))
      .subscribe({
        next: ({ lookups, metrics, stats, impactFactors }) => {
          this.lookupsState.set(lookups);
          this.metricsState.set(metrics);
          this.statsState.set(stats);
          this.impactFactorsState.set(impactFactors);
        },
        error: () => {
          this.errorState.set('Veriler yüklenirken bir hata oluştu.');
        }
      });
  }

  refreshMetrics(): void {
    this.realEstateService.getModelMetrics().subscribe({
      next: (metrics) => this.metricsState.set(metrics)
    });
  }

  reTrainModel(onSuccess?: () => void, onError?: () => void): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.realEstateService
      .reTrainModel()
      .pipe(finalize(() => this.loadingState.set(false)))
      .subscribe({
        next: (metrics) => {
          this.metricsState.set(metrics);
          onSuccess?.();
        },
        error: () => {
          this.errorState.set('Model yeniden eğitilemedi.');
          onError?.();
        }
      });
  }
}
