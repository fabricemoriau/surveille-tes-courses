export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  text: string;
  type: ToastType;
}

type ToastListener = (toast: ToastMessage) => void;

const listeners = new Set<ToastListener>();

export function subscribeToasts(listener: ToastListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function showToast(text: string, type: ToastType = 'success'): void {
  const message: ToastMessage = {
    id: `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    text,
    type,
  };
  listeners.forEach((fn) => fn(message));
}
