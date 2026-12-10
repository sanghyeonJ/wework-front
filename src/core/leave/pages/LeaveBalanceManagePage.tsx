import { useSearchParams } from "react-router";
import { PageHeader } from "../../../shared/components/PageHeader";
import { SelectField } from "../../../shared/components/SelectField";
import { LeaveBalanceList } from "../components/LeaveBalanceList";
import { getLeaveYears } from "../years";
import { parseInteger } from "../../../shared/utils/parse";

export function LeaveBalanceManagePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const {thisYear, years} = getLeaveYears();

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