import { create } from 'zustand';

type ToastState = {
  message: string | null;
  showToast: (message: string) => void;
};

const TOAST_TIMER = 3000;

let timer: ReturnType<typeof setTimeout>;

export const useToastStore = create<ToastState>((set) => ({
  message: null,

  showToast: (message) => {
    clearTimeout(timer);
    timer = setTimeout(() => set({ message: null }), TOAST_TIMER);
    set({ message });
  },
}));
