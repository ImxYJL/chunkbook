import { Marked, type TokenizerExtension, type Tokens } from 'marked';

type Marks = {
  isBold: boolean;
  /** 몇 번째 형광펜인지. 형광펜이 아니면 null. */
  highlightIndex: number | null;
};

export type TextSegment = Marks & { text: string };

export type TextBlock = {
  isHeading: boolean;
  /** 목록에서 글 앞에 붙는 점이나 번호. 목록이 아니면 null. */
  bullet: string | null;
  /** 몇 겹의 목록 안에 있는지. 목록이 아니면 0. */
  depth: number;
  segments: TextSegment[];
};

const NO_MARKS: Marks = { isBold: false, highlightIndex: null };

// 기호 바로 안쪽이 공백이면 곱하기나 등호로 보고 건너뛴다.
const MARK = /^(\*\*|==)(?=\S)(.+?)(?<=\S)\1(?!\*)/s;
const BOLD_PART = /\*\*(?=\S)(.+?)(?<=\S)\*\*/s;

/**
 * **볼드**와 ==형광펜==. 형광펜은 마크다운 표준에 없다. 볼드는 표준에 있지만 **"미루다"**는처럼
 * 뒤에 조사가 붙으면 볼드로 보지 않을 때가 있어서, 둘 다 같은 규칙으로 직접 찾는다.
 */
const markExtension: TokenizerExtension = {
  name: 'mark',
  level: 'inline',
  start: (text) => text.search(/\*\*|==/),
  tokenizer(text) {
    const match = MARK.exec(text);
    if (!match) return;

    const [raw, symbol, inner] = match;
    return { type: 'mark', raw, symbol, tokens: this.lexer.inlineTokens(inner) };
  },
};

/** 이 문법을 끈다. */
const ignore = () => undefined;

const marked = new Marked({
  extensions: [markExtension],
  gfm: false, // 켜면 "1~2시간, 3~4일"의 물결 사이가 취소선이 된다
  tokenizer: {
    code: ignore, // 들여 쓴 문단이 코드가 되어 볼드를 못 찾는다
    lheading: ignore, // 바로 아랫줄에 ---를 그으면 문단이 제목이 된다
  },
});

/** 기호를 뺀 글. */
export const getPlainText = ({ segments }: TextBlock) =>
  segments.map(({ text }) => text).join('');

/** 짝이 되는 한국어 문단의 글. 문단 수가 다르면 어느 문단이 짝인지 알 수 없어서 비워 둔다. */
export const getPairedText = (
  enBlocks: TextBlock[],
  koBlocks: TextBlock[],
  blockIndex: number,
) => (enBlocks.length === koBlocks.length ? getPlainText(koBlocks[blockIndex]) : '');

/**
 * 지문 본문을 문단으로 나누고, 문단을 볼드나 형광펜이 바뀌는 곳마다 조각낸다.
 * 한 문단의 조각을 이어 붙이면 기호를 뺀 글이 된다.
 */
export const parseMarkdown = (markdown: string): TextBlock[] => {
  let highlightCount = 0;

  const getMarks = ({ type, symbol }: Tokens.Generic, marks: Marks): Marks => {
    if (symbol === '==') return { ...marks, highlightIndex: highlightCount++ };
    if (symbol === '**' || type === 'strong') return { ...marks, isBold: true };
    return marks; // 기울임이나 링크는 글자만 쓴다
  };

  const toSegments = (token: Tokens.Generic, marks: Marks): TextSegment[] => {
    if (token.type === 'br') return [{ ...marks, text: '\n' }];
    if (!token.tokens) return [{ ...marks, text: token.text ?? token.raw }];

    const innerMarks = getMarks(token, marks);
    return token.tokens.flatMap((inner) => toSegments(inner, innerMarks));
  };

  const toBlocks = (token: Tokens.Generic, depth: number): TextBlock[] => {
    switch (token.type) {
      case 'space':
      case 'hr':
        return [];
      case 'blockquote':
        return token.tokens?.flatMap((inner) => toBlocks(inner, depth)) ?? [];
      case 'list': {
        const { items, ordered, start } = token as Tokens.List;
        return items.flatMap((item, index) => {
          const [first, ...rest] = item.tokens.flatMap((inner) =>
            toBlocks(inner, depth + 1),
          );
          if (!first) return [];
          return [
            { ...first, bullet: ordered ? `${Number(start) + index}.` : '•' },
            ...rest,
          ];
        });
      }
      default:
        return [
          {
            isHeading: token.type === 'heading',
            bullet: null,
            depth,
            segments: toSegments(token, NO_MARKS),
          },
        ];
    }
  };

  return marked
    .lexer(markdown)
    .flatMap((token) => toBlocks(token, 0))
    .filter((block) => getPlainText(block).trim() !== '');
};

const STARTS_WITH_LIST = /^\s*([-*+]|\d+[.)])\s/;

/** 메모 하나는 목록의 점 하나다. 점 없이 적었으면 앞에 점을 붙이고, 나머지 줄은 그 점 안에 넣는다. */
export const parseMemo = (contentMd: string) =>
  parseMarkdown(
    STARTS_WITH_LIST.test(contentMd)
      ? contentMd
      : `- ${contentMd.trim().replaceAll('\n', '\n  ')}`,
  );

/**
 * 저장한 문장을 볼드가 바뀌는 곳마다 조각낸다. 문장에는 **만 쓰기로 했으니
 * 다른 기호는 글자로 본다.
 */
export const parseSentence = (sentence: string) =>
  sentence
    .split(BOLD_PART)
    .map((text, index) => ({ text, isBold: index % 2 === 1 }))
    .filter(({ text }) => text !== '');
