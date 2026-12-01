import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

const AUTO_DISMISS_MS = 4000;
const MAX_TOASTS = 3;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  showToast: (message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => {
      const next = [...state.toasts, { id, type, message }];
      return {
        toasts: next.length > MAX_TOASTS ? next.slice(next.length - MAX_TOASTS) : next,
      };
    });

    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        useToastStore.getState().dismissToast(id);
      }, AUTO_DISMISS_MS);
    }

    return id;
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clearToasts: () => set({ toasts: [] }),
}));
