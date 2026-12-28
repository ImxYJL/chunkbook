import { useToastStore } from '@/store/useToastStore';

export const Toast = () => {
  const message = useToastStore((state) => state.message);

  if (!message) return null;

  return (
    <p
      role="alert"
      className="fixed bottom-20 left-1/2 w-max max-w-[calc(100%-48px)] -translate-x-1/2 rounded-field bg-field px-5 py-3 text-[15px] shadow-lg"
    >
      {message}
    </p>
  );
};
