import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import type { MarkedBlock } from '@/utils/markExpressions';
import { ExpressionMark } from './ExpressionMark';

const MARKERS = [
  'bg-marker-yellow',
  'bg-marker-green',
  'bg-marker-pink',
  'bg-marker-blue',
] as const;

type TextBlockViewProps = HTMLAttributes<HTMLElement> & {
  block: MarkedBlock;
  /** 버튼 안에는 문단 태그를 넣을 수 없어서, 그때는 span으로 그린다. */
  as?: 'span';
};

/** 문단 하나. 볼드와 형광펜을 입히고, 저장한 표현은 누를 수 있게 보여 준다. */
export const TextBlockView = ({
  block,
  as,
  className,
  ...props
}: TextBlockViewProps) => {
  const Tag = as ?? (block.isHeading ? 'h2' : 'p');

  return (
    <Tag
      data-bullet={block.bullet}
      // 목록 안의 목록은 한 겹마다 더 들여 쓴다
      style={{ marginLeft: `${Math.max(block.depth - 1, 0) * 1.5}em` }}
      className={cn(
        'text-[17px] leading-[1.95] whitespace-pre-line lg:text-lg lg:leading-loose',
        block.isHeading && 'font-bold',
        // 점이나 번호를 글과 따로 그려야 고른 글자에 섞이지 않는다
        block.depth > 0 &&
          'relative pl-[1.5em] before:absolute before:left-0 before:content-[attr(data-bullet)]',
        className,
      )}
      {...props}
    >
      {block.segments.map(
        ({ text, isBold, highlightIndex, expressionId, sentenceId }, index) => {
          // 문장째 저장한 표현에도 형광펜을 칠한다. 본문에 이미 칠해져 있으면 그 색을 지킨다.
          const markerIndex = highlightIndex ?? sentenceId;
          const styles = cn(
            isBold && 'font-extrabold',
            markerIndex !== null && ['py-1', MARKERS[markerIndex % MARKERS.length]],
          );

          if (expressionId === null) {
            return (
              <span key={index} className={styles}>
                {text}
              </span>
            );
          }
          return (
            <ExpressionMark key={index} id={expressionId} className={styles}>
              {text}
            </ExpressionMark>
          );
        },
      )}
    </Tag>
  );
};
