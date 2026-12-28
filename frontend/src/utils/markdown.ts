type Marks = {
  isBold: boolean;
  /** 몇 번째 형광펜인지. 형광펜이 아니면 null. */
  highlightIndex: number | null;
};

export type TextSegment = Marks & { text: string };

export type TextBlock = {
  isHeading: boolean;
  segments: TextSegment[];
};

// **볼드**와 ==형광펜==. 기호 바로 안쪽이 공백이면 곱하기나 등호로 보고 건너뛴다.
const MARK = /(\*\*|==)(?=\S)(.+?)(?<=\S)\1/gs;
const HEADING_LINE = /^#{1,6}[ \t]+.*$/gm;
const HEADING_SYMBOL = /^#{1,6}[ \t]+/;
const BLANK_LINES = /\n\s*\n/;

const NO_MARKS: Marks = { isBold: false, highlightIndex: null };

/** 기호를 뺀 글. */
export const getPlainText = ({ segments }: TextBlock) =>
  segments.map(({ text }) => text).join('');

/**
 * 지문 본문을 문단으로 나누고, 문단을 볼드나 형광펜이 바뀌는 곳마다 조각낸다.
 * 한 문단의 조각을 이어 붙이면 기호를 뺀 글이 된다.
 */
export const parseMarkdown = (markdown: string): TextBlock[] => {
  let highlightCount = 0;

  const parseSegments = (text: string, marks: Marks): TextSegment[] => {
    const segments: TextSegment[] = [];
    let lastIndex = 0;

    for (const match of text.matchAll(MARK)) {
      const [matched, symbol, inner] = match;
      const innerMarks =
        symbol === '**'
          ? { ...marks, isBold: true }
          : { ...marks, highlightIndex: highlightCount++ };

      segments.push({ ...marks, text: text.slice(lastIndex, match.index) });
      segments.push(...parseSegments(inner, innerMarks));
      lastIndex = match.index + matched.length;
    }
    segments.push({ ...marks, text: text.slice(lastIndex) });

    return segments.filter((segment) => segment.text !== '');
  };

  return markdown
    .replace(HEADING_LINE, '\n$&\n') // 제목은 빈 줄이 없어도 문단과 나눈다
    .split(BLANK_LINES)
    .map((block) => block.trim())
    .filter((block) => block !== '')
    .map((block) => ({
      isHeading: HEADING_SYMBOL.test(block),
      segments: parseSegments(block.replace(HEADING_SYMBOL, ''), NO_MARKS),
    }));
};
