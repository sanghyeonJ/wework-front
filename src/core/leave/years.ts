import { todayString } from "../../shared/utils/format";

const MIN_LEAVE_YEAR = 2015;

export function getLeaveYears(): { thisYear: number, years: number[] } {
  const thisYear = Number(todayString().slice(0, 4));
  const maxYear = thisYear + 1;
  const years = Array.from({ length: maxYear - MIN_LEAVE_YEAR + 1 }, (_, i) => maxYear - i);
  return {thisYear, years};
}