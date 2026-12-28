/** 올해면 "12.21", 다른 해면 "2025.12.21". */
export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return date.getFullYear() === new Date().getFullYear()
    ? `${month}.${day}`
    : `${date.getFullYear()}.${month}.${day}`;
};
