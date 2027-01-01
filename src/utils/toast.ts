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

// Web Audio API Synthesizer Beep for scanner feedback
export function playBeepSound(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime); // 880Hz A5 Beep
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    // Silent fail if AudioContext is blocked by browser autoplay policy
  }
}

// Tactile Haptic Vibration for mobile device
export function triggerVibration(pattern: number[] = [80]): void {
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Silent fail
  }
}
