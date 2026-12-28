/** 들어 있으면 빼고, 없으면 넣는다. 체크박스로 여러 개를 고를 때 쓴다. */
export const toggleItem = <T>(items: T[], item: T) =>
  items.includes(item) ? items.filter((it) => it !== item) : [...items, item];
