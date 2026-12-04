import { useSearchParams } from "react-router";
import { todayString } from "../../../shared/utils/format";
import { PageHeader } from "../../../shared/components/PageHeader";
import { SelectField } from "../../../shared/components/SelectField";
import { LeaveBalanceList } from "../components/LeaveBalanceList";

// 백엔드의 2015와 같은 값
const MIN_LEAVE_YEAR = 2015;

// 주소의 문자열을 정수로 (숫자가 아니면 null)
function parseInteger(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  return Number(value);
}

export function LeaveBalanceManagePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const thisYear = Number(todayString().slice(0, 4));
  const maxYear = thisYear + 1;
  const years = Array.from({ length: maxYear - MIN_LEAVE_YEAR + 1 }, (_, i) => maxYear - i);

  const yearParam = parseInteger(searchParams.get("year"));
  const year = yearParam !== null && years.includes(yearParam) ? yearParam : thisYear;

  function changeYear(value: string) {
    setSearchParams({ year: value }, { replace: true });
  }

  return (
    <div className="p-6">
      <PageHeader 
        title="연차 관리"
        description="사원별 연차 지급 일수를 확인하고 입력합니다."
      />

      <div className="mt-5">
        <SelectField
          id="balance-year"
          label="연도"
          className="w-28"
          value={year}
          onChange={(e) => changeYear(e.target.value)}
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}년</option>
          ))}
        </SelectField>
        <p className="mt-2 text-sm text-fg-muted">연차가 입력되지 않은 사원은 미지급으로 표시됩니다.</p>
      </div>

      <div className="mt-5">
        <LeaveBalanceList key={year} year={year} />
      </div>
    </div>
  );
}