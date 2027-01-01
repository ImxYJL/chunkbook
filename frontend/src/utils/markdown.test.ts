import { describe, expect, test } from 'vitest';
import {
  getPlainText,
  parseMarkdown,
  parseMemo,
  parseSentence,
  type TextBlock,
} from './markdown';

/** 읽기 쉽게 볼드는 [b]로, 형광펜은 번호를 붙여 [h0]으로 적는다. */
const render = (markdown: string) =>
  parseMarkdown(markdown).map(({ isHeading, bullet, segments }) => {
    const text = segments
      .map(({ text, isBold, highlightIndex }) => {
        const bold = isBold ? '[b]' : '';
        const highlight = highlightIndex === null ? '' : `[h${highlightIndex}]`;
        return `${highlight}${bold}${text}`;
      })
      .join('|');
    if (bullet) return `(${bullet}) ${text}`;
    return isHeading ? `제목: ${text}` : text;
  });

/** 볼드와 상관없이 보이는 글자만. */
const renderText = (markdown: string) => parseMarkdown(markdown).map(getPlainText);

/** 목록의 깊이만큼 들여 쓰고 점이나 번호를 붙인다. */
const renderList = (blocks: TextBlock[]) =>
  blocks.map(
    (block) =>
      `${'  '.repeat(block.depth)}${block.bullet ?? ' '} ${getPlainText(block)}`,
  );

// 기대값은 docs/test-checklist.md의 "본문 표시" 표에 있다.
describe('parseMarkdown', () => {
  test('**로 감싼 부분만 볼드가 된다', () => {
    expect(render('I kept **putting it off**.')).toEqual([
      'I kept |[b]putting it off|.',
    ]);
  });

  test('볼드 두 개 사이의 글은 볼드가 아니다', () => {
    expect(render('**rusty** and **lost**')).toEqual(['[b]rusty| and |[b]lost']);
  });

  test('형광펜 안에 볼드가 있어도 형광펜은 하나다', () => {
    expect(render("==I've **been meaning to** start.==")).toEqual([
      "[h0]I've |[h0][b]been meaning to|[h0] start.",
    ]);
  });

  test('볼드 안에 형광펜이 있어도 된다', () => {
    expect(render('**get ==the hang==**')).toEqual(['[b]get |[h0][b]the hang']);
  });

  test('형광펜마다 번호가 다르고, 번호는 문단이 바뀌어도 이어진다', () => {
    expect(render('==A.== B. ==C.==\n\n==D.==')).toEqual([
      '[h0]A.| B. |[h1]C.',
      '[h2]D.',
    ]);
  });

  test('안에서 줄이 바뀌어도 볼드와 형광펜이다', () => {
    expect(render('**get the\nhang of** it')).toEqual(['[b]get the\nhang of| it']);
    expect(render('==It came\nback.==')).toEqual(['[h0]It came\nback.']);
  });

  test('짝이 없는 기호는 글자 그대로 둔다', () => {
    expect(render('2 ** 3 and a == b')).toEqual(['2 ** 3 and a == b']);
    expect(render('**혼자')).toEqual(['**혼자']);
  });

  test('기호 바로 안쪽이 공백이면 짝이 있어도 글자 그대로 둔다', () => {
    expect(render('a ** b** c')).toEqual(['a ** b** c']);
    expect(render('a **b ** c')).toEqual(['a **b ** c']);
  });

  test('빈 줄로 문단을 나누고, 빈 문단은 만들지 않는다', () => {
    expect(render('\n\nOne.\n\n\n\nTwo.\n\n')).toEqual(['One.', 'Two.']);
    expect(render('One.\n \nTwo.')).toEqual(['One.', 'Two.']);
  });

  test('빈 글이나 제목 기호만 있는 줄에는 문단이 없다', () => {
    expect(render('')).toEqual([]);
    expect(render(' \n ')).toEqual([]);
    expect(render('#\nOne.')).toEqual(['One.']);
  });

  test('줄을 한 번만 바꾸면 문단은 그대로고 줄바꿈이 남는다', () => {
    expect(render('A: Hi.\nB: Hello.')).toEqual(['A: Hi.\nB: Hello.']);
    expect(renderText('A: Hi.  \nB: Hello.')).toEqual(['A: Hi.\nB: Hello.']);
    expect(renderText('A: Hi.\\\nB: Hello.')).toEqual(['A: Hi.\nB: Hello.']);
  });

  test('#으로 시작하는 줄은 빈 줄이 없어도 제목으로 나눈다', () => {
    expect(render('# 피아노\nSo last weekend.')).toEqual([
      '제목: 피아노',
      'So last weekend.',
    ]);
  });

  test('#과 글자가 붙어 있으면 제목이 아니다', () => {
    expect(render('#피아노\nSo last weekend.')).toEqual([
      '#피아노\nSo last weekend.',
    ]);
  });

  test('기호 뒤에 조사가 붙어도 볼드와 형광펜이다', () => {
    expect(render('**"미루다"**는 뜻')).toEqual(['[b]"미루다"|는 뜻']);
    expect(render('==정말?==이라고')).toEqual(['[h0]정말?|이라고']);
  });

  test('별 세 개나 밑줄 두 개로 감싸도 볼드다', () => {
    expect(render("I've been ***swamped***.")).toEqual(["I've been |[b]swamped|."]);
    expect(render("I've been __swamped__.")).toEqual(["I've been |[b]swamped|."]);
  });

  test('기울임, 링크, 코드는 글자만 보통 글씨로 보인다', () => {
    const [block] = parseMarkdown('I read *Anna*, [this](https://a.b) and `code`.');
    expect(getPlainText(block)).toBe('I read Anna, this and code.');
    expect(block.segments.some(({ isBold }) => isBold)).toBe(false);
  });

  test('\\를 붙인 기호는 글자 그대로 보인다', () => {
    expect(renderText('\\*not bold\\*')).toEqual(['*not bold*']);
  });

  test('목록은 줄마다 문단이 되고 앞에 점이나 번호가 붙는다', () => {
    expect(render('- I run.\n- Me too.')).toEqual(['(•) I run.', '(•) Me too.']);
    expect(render('3. Then\n4. go')).toEqual(['(3.) Then', '(4.) go']);
  });

  test('목록의 항목에 문단이 여러 개면 첫 문단에만 점이 붙는다', () => {
    expect(render('- One.\n\n  More.\n- Two.')).toEqual([
      '(•) One.',
      'More.',
      '(•) Two.',
    ]);
  });

  test('목록 안에 있는 글은 몇 겹 안에 있는지 안다', () => {
    expect(renderList(parseMarkdown('One.\n\n- Two.\n\n  Three.'))).toEqual([
      '  One.',
      '  • Two.',
      '    Three.',
    ]);
    expect(renderList(parseMarkdown('- One.\n  - Two.\n- Three.'))).toEqual([
      '  • One.',
      '    • Two.',
      '  • Three.',
    ]);
  });

  test('인용은 보통 문단이다', () => {
    expect(render('> Keep it **casual**.')).toEqual(['Keep it |[b]casual|.']);
    expect(render('> One.\n>\n> Two.')).toEqual(['One.', 'Two.']);
  });

  test('글 바로 아래에 ---를 그으면 문단만 나뉘고 제목이 되지 않는다', () => {
    expect(render('One.\n---\nTwo.')).toEqual(['One.', 'Two.']);
  });

  test('들여 쓴 문단도 보통 문단이다', () => {
    expect(render('\t**rusty** hand')).toEqual(['[b]rusty| hand']);
    expect(render('One.\n\n    **rusty** hand')).toEqual(['One.', '[b]rusty| hand']);
  });

  test('물결은 글자 그대로 보인다', () => {
    expect(render('1~2시간, 3~4일')).toEqual(['1~2시간, 3~4일']);
    expect(render('~~지움~~')).toEqual(['~~지움~~']);
  });

  test('모르는 문법은 글자 그대로 보인다', () => {
    expect(renderText('<laughs> no way')).toEqual(['<laughs> no way']);
    expect(renderText('| a | b |')).toEqual(['| a | b |']);
    expect(renderText('[1]: https://a.b')).toEqual(['[1]: https://a.b']);
  });
});

// 기대값은 docs/test-checklist.md의 "메모 보여 주기" 표에 있다.
describe('parseMemo', () => {
  test('점을 적지 않아도 점이 붙고, 적었으면 그대로 둔다', () => {
    expect(renderList(parseMemo('**kept ~ing**: 계속 ~했다'))).toEqual([
      '  • kept ~ing: 계속 ~했다',
    ]);
    expect(renderList(parseMemo('- 하나\n- 둘'))).toEqual(['  • 하나', '  • 둘']);
    expect(renderList(parseMemo('1. 하나\n2. 둘'))).toEqual([
      '  1. 하나',
      '  2. 둘',
    ]);
  });

  test('점 없이 시작하고 아래에 점을 적으면 안쪽 점이 된다', () => {
    expect(renderList(parseMemo('kept ~ing\n- 계속 ~했다'))).toEqual([
      '  • kept ~ing',
      '    • 계속 ~했다',
    ]);
  });

  test('줄만 바꾸면 한 점 안에서 줄이 바뀐다', () => {
    expect(renderList(parseMemo('하나\n둘'))).toEqual(['  • 하나\n둘']);
  });
});

describe('parseSentence', () => {
  test('**로 감싼 곳만 볼드이고 다른 기호는 글자로 본다', () => {
    expect(parseSentence('1. I *really* **mean it** #1')).toEqual([
      { text: '1. I *really* ', isBold: false },
      { text: 'mean it', isBold: true },
      { text: ' #1', isBold: false },
    ]);
  });
});
