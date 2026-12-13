import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { Toast } from 'ngx-toastr';

interface ToastKind {
  icon: string;
  /** errors and warnings interrupt a screen reader; the rest wait their turn */
  role: 'alert' | 'status';
}

const KINDS: Record<string, ToastKind> = {
  'toast-success': { icon: 'fa-check', role: 'status' },
  'toast-error': { icon: 'fa-xmark', role: 'alert' },
  'toast-warning': { icon: 'fa-exclamation', role: 'alert' },
  'toast-info': { icon: 'fa-info', role: 'status' }
};

/** Extra options a toast can pass as `payload` */
export interface ToastPayload {
  /** Label for a button on the toast, e.g. "Update". Pressing it does the same as tapping the toast (onTap). */
  action?: string;
}

/**
 * GymCrest's look for every toast, a navy snackbar (registered in app.config as ngx-toastr's toastComponent),
 * so toastr.success/error/warning/info calls everywhere get it. Timing, tap and close behaviour come from Toast.
 */
@Component({
  selector: '[app-toast]',
  templateUrl: './app-toast.component.html',
  styleUrl: './app-toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppToastComponent extends Toast {
  readonly kind = computed(() => KINDS[this.toastPackage.toastType] ?? KINDS['toast-info']);
  readonly action = computed(() => (this.options().payload as ToastPayload | undefined)?.action);

  /** The close button sits inside the toast: don't let its click also count as tapping the toast */
  dismiss(event: Event): void {
    event.stopPropagation();
    this.remove();
  }
}
