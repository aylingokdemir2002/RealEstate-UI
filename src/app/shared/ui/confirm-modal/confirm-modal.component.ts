import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ConfirmModalService } from './confirm-modal.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (state().visible) {
      <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
        <div class="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
          <h3 class="text-lg font-semibold text-white">{{ state().title }}</h3>
          <p class="mt-2 text-sm text-slate-300">{{ state().message }}</p>

          <div class="mt-6 flex justify-end gap-3">
            <button
              class="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
              (click)="onCancel()"
            >
              {{ state().cancelText }}
            </button>
            <button
              class="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
              (click)="onConfirm()"
            >
              {{ state().confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmModalComponent {
  private readonly confirmService = inject(ConfirmModalService);
  readonly state = this.confirmService.state;

  onConfirm(): void {
    this.confirmService.resolve(true);
  }

  onCancel(): void {
    this.confirmService.resolve(false);
  }
}
