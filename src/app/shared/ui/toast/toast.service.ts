import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toastState = signal<ToastState>({
    visible: false,
    message: '',
    type: 'info'
  });

  readonly state = this.toastState.asReadonly();
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  show(message: string, type: ToastType = 'info', duration = 2600): void {
    this.toastState.set({ visible: true, message, type });

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(() => {
      this.hide();
    }, duration);
  }

  hide(): void {
    this.toastState.update((state) => ({ ...state, visible: false }));
  }
}
