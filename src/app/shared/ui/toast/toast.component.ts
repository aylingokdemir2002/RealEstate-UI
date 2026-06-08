import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (toast().visible) {
      <div class="pointer-events-none fixed right-4 top-4 z-50">
        <div
          class="pointer-events-auto min-w-72 rounded-xl border px-4 py-3 text-sm text-white shadow-xl backdrop-blur transition-all"
          [ngClass]="toastClass()"
        >
          {{ toast().message }}
        </div>
      </div>
    }
  `
})
export class ToastComponent {
  private readonly toastService = inject(ToastService);
  readonly toast = this.toastService.state;

  readonly toastClass = computed(() => {
    const type = this.toast().type;
    if (type === 'success') {
      return 'border-emerald-500/50 bg-emerald-600/90';
    }
    if (type === 'error') {
      return 'border-rose-500/50 bg-rose-600/90';
    }
    if (type === 'warning') {
      return 'border-amber-500/50 bg-amber-600/90';
    }
    return 'border-cyan-500/50 bg-slate-900/90';
  });
}
