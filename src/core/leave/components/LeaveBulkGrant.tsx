import { useState } from "react";
import { todayString } from "../../../shared/utils/format";
import { grantManageBalances } from "../api";
import { toLeaveManageErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { SelectField } from "../../../shared/components/SelectField";
import { Button } from "../../../shared/components/Button";

export function LeaveBulkGrant() {
  const thisYear = Number(todayString().slice(0, 4));
  const years = [thisYear, thisYear + 1];

  const [year, setYear] = useState(thisYear);
  const [confirming, setConfirming] = useState(false);
  const [granting, setGranting] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function changeYear(value: string) {
    setYear(Number(value));
    setConfirming(false);
    setResultMessage(null);
    setErrorMessage(null);
  }

  async function run() {
    setGranting(true);
    setConfirming(false);
    setResultMessage(null);
    setErrorMessage(null);
    try {
      const result = await grantManageBalances(year);
      setResultMessage(
        result.grantedCount === 0
        ? `${result.year}년에 새로 지급할 사원이 없습니다.`
        : `${result.year}년 연차를 ${result.grantedCount}명에게 지급했습니다.`
      );
    } catch(error) {
      setErrorMessage(toLeaveManageErrorMessage(getErrorCode(error)));
    } finally {
      setGranting(false);
    }
  }

  return (
    <section>
      <p className="text-sm text-fg-muted">저장된 연차 설정을 기준으로, 연차가 입력되지 않은 사원에게 연차를 한 번에 지급합니다. 이미 연차가 입력된 사원의 값은 바뀌지 않습니다. 입사 첫해 사원과 입사일이 없는 사원은 제외되니 연차 관리에서 직접 입력해 주세요. 위 표를 고쳤다면 먼저 저장해야 반영됩니다.</p>

      <div className="mt-3 flex items-end gap-3">
        <SelectField id="bulk-grant-year" label="지급 연도" className="w-28" value={year} onChange={(e) => changeYear(e.target.value)} disabled={granting}>
          {years.map((y) => (
            <option key={y} value={y}>{y}년</option>
          ))}
        </SelectField>

        {!confirming && (
          <Button variant="primary" onClick={() => setConfirming(true)} disabled={granting}>
            {granting ? "지급중..." : "일괄 지급"}
          </Button>
        )}
      </div>

      {confirming && (
        <div className="mt-3 rounded-md border border-line p-4">
          <p className="text-sm">{year}년 연차를 일괄 지급합니다. 저장된 연차 설정 기준으로, 연차가 입력되지 않은 사원에게만 지급되며 지급한 연차를 삭제하는 기능은 없습니다. 계속할까요?</p>
          <div className="mt-3 flex gap-2">
            <Button onClick={() => setConfirming(false)}>취소</Button>
            <Button variant="primary" onClick={() => run()}>지급</Button>
          </div>
        </div>
      )}

      {resultMessage && (
        <p role="status" className="mt-3 text-sm">{resultMessage}</p>
      )}
      {errorMessage && (
        <p role="alert" className="mt-3 text-sm text-danger">{errorMessage}</p>
      )}
    </section>
  );
}