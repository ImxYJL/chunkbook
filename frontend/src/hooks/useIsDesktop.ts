import { useSyncExternalStore } from 'react';

const desktopQuery = window.matchMedia('(min-width: 1024px)'); // Tailwind의 lg

const subscribe = (onChange: () => void) => {
  desktopQuery.addEventListener('change', onChange);
  return () => desktopQuery.removeEventListener('change', onChange);
};

/** PC 화면인지. 모양만 다르면 lg:로 나누고, 태그나 동작이 달라질 때만 쓴다. */
export const useIsDesktop = () =>
  useSyncExternalStore(subscribe, () => desktopQuery.matches);
