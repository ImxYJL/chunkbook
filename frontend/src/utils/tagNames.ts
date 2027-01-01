/** 태그 칸에 쉼표로 나눠 적은 이름들. */
const splitNames = (text: string) =>
  text
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

/** 서버처럼 대소문자만 다르면 같은 태그로 본다. */
const isSameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export const hasTagName = (text: string, name: string) =>
  splitNames(text).some((written) => isSameName(written, name));

/** 태그 칸에 이미 들어 있으면 빼고, 없으면 넣는다. 이어서 다른 태그를 쓸 수 있게 쉼표로 끝낸다. */
export const toggleTagName = (text: string, name: string) => {
  const names = splitNames(text);
  if (hasTagName(text, name)) {
    return names.filter((written) => !isSameName(written, name)).join(', ');
  }

  // 마지막 쉼표 뒤에 쓰다 만 이름은 누른 태그로 바꾼다. "취미, 피"에서 피아노를 눌렀을 때다.
  const typing = text.split(',').at(-1)?.trim().toLowerCase();
  if (typing && name.toLowerCase().startsWith(typing)) names.pop();
  return [...names, name, ''].join(', ');
};
