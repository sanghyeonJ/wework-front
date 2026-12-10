// 주소의 문자열을 정수로 (숫자가 아니면 null)
export function parseInteger(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  return Number(value);
}