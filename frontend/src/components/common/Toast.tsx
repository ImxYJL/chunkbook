import { useToastStore } from '@/store/useToastStore';

export const Toast = () => {
  const message = useToastStore((state) => state.message);

  if (!message) return null;

  return (
    <p
      key={message}
      ref={(element) => element?.showPopover()}
      popover="manual" // <dialog>가 떠 있어도 그 위에 보인다
      role="alert"
      // 토스트에 가린 버튼도 눌린다. 플래시카드의 채점 버튼이 바로 밑에 있다.
      className="pointer-events-none fixed inset-auto bottom-20 left-1/2 w-max max-w-[calc(100%-48px)] -translate-x-1/2 rounded-field bg-field px-5 py-3 text-[15px] text-foreground shadow-lg"
    >
      {message}
    </p>
  );
};
