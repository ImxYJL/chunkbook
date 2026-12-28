import { FileText } from 'lucide-react';
import { cn } from '@/lib/cn';

type ScriptEmojiProps = {
  emoji: string | null;
  className?: string;
};

/** 이모지를 정하지 않은 지문은 지문 아이콘으로 보여 준다. 그래야 제목이 한 줄로 맞는다. */
export const ScriptEmoji = ({ emoji, className }: ScriptEmojiProps) => (
  <span
    aria-hidden
    className={cn(
      'flex w-[1.3em] shrink-0 justify-center overflow-hidden whitespace-nowrap',
      className,
    )}
  >
    {emoji ?? <FileText className="size-[1em] text-nav" />}
  </span>
);
