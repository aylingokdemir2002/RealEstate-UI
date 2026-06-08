import { Injectable, signal } from '@angular/core';

export interface ConfirmState {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
}

@Injectable({ providedIn: 'root' })
export class ConfirmModalService {
  private resolver: ((value: boolean) => void) | null = null;

  private readonly modalState = signal<ConfirmState>({
    visible: false,
    title: '',
    message: '',
    confirmText: 'Onayla',
    cancelText: 'İptal'
  });

  readonly state = this.modalState.asReadonly();

  open(options: Partial<ConfirmState> = {}): Promise<boolean> {
    this.modalState.set({
      visible: true,
      title: options.title ?? 'Onay Gerekli',
      message: options.message ?? 'Bu işlemi onaylıyor musunuz?',
      confirmText: options.confirmText ?? 'Onayla',
      cancelText: options.cancelText ?? 'İptal'
    });

    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
    });
  }

  resolve(value: boolean): void {
    this.modalState.update((state) => ({ ...state, visible: false }));
    this.resolver?.(value);
    this.resolver = null;
  }
}
