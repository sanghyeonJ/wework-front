import { useEffect, useState } from "react";
import type { LeaveGrantRule } from "../types";
import { getManageGrantRules, saveManageGrantRules } from "../api";
import { toLeaveManageErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Button } from "../../../shared/components/Button";
import { IconButton } from "../../../shared/components/IconButton";
import { Trash2 } from "lucide-react";

interface RuleRow {
  key: string;
  serviceYear: string;
  grantedDays: string;
}

function toRow(rule: LeaveGrantRule): RuleRow {
  return { key: crypto.randomUUID(), serviceYear: String(rule.serviceYear), grantedDays: String(rule.grantedDays) }
}

function validateRows(rows: RuleRow[]): string | null {
  const seen = new Set<number>();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const line = `${i + 1}번째 줄`;

    if (row.serviceYear.trim() === "") return `${line}: 근속연수를 입력해 주세요.`;
    const year = Number(row.serviceYear);
    if (!Number.isInteger(year) || year < 1 || year > 50) {
      return `${line}: 근속연수는 1년에서 50년 사이로 입력해 주세요.`;
    }

    if (row.grantedDays.trim() === "") return `${line}: 지급 일수를 입력해 주세요.`;
    const days = Number(row.grantedDays);
    if(!(Number.isInteger(days * 2) && days >= 0 && days <= 100)) {
      return `${line}: 지급 일수는 0일에서 100일 사이, 0.5일 단위로 입력해 주세요.`;
    }

    if(seen.has(year)) return "같은 근속연수가 두 번 입력되었습니다.";
    seen.add(year);
  }

  return null;
}

function toRules(rows: RuleRow[]): LeaveGrantRule[] {
  return rows.map((row) => ({
    serviceYear: Number(row.serviceYear),
    grantedDays: Number(row.grantedDays)
  }));
}

export function LeaveGrantRuleEditor() {
  const [rows, setRows] = useState<RuleRow[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let ignore = false;
    setErrorMessage(null);

    getManageGrantRules()
      .then((rules) => {
        if (ignore) return;
        setRows(rules.map((rule) => toRow(rule)));
      })
      .catch((error) => {
        if (ignore) return;
        setErrorMessage(toLeaveManageErrorMessage(getErrorCode(error)));
      });

    return () => {
      ignore = true;
    }
  }, [reloadKey]);

  function addRow() {
    if (rows === null) return;
    updateRows([...rows, { key: crypto.randomUUID(), serviceYear: "", grantedDays: "" }]);
  }

  function removeRow(key: string) {
    if (rows === null) return;
    updateRows(rows.filter((row) => row.key !== key));
  }
  function changeRow(key: string, field: "serviceYear" | "grantedDays", value: string) {
    if (rows === null) return;
    updateRows(rows.map((row) => (row.key === key ? {...row, [field]: value} : row)));
  }

  function updateRows(next: RuleRow[]) {
    setRows(next);
    setSaved(false);
    setSaveError(null);
  }

  async function save() {
    if (rows === null) return;

    const message = validateRows(rows);
    if (message !== null) {
      setSaveError(message);
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const savedRules = await saveManageGrantRules(toRules(rows));
      setRows(savedRules.map(toRow));
      setSaved(true);
    } catch (error) {
      setSaveError(toLeaveManageErrorMessage(getErrorCode(error)));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      {errorMessage !== null ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-danger">{errorMessage}</p>
          <Button onClick={() => setReloadKey((key) => key + 1)}>다시 불러오기</Button>
        </div>
      ) : rows === null ? (
        <p className="text-fg-muted">불러오는 중...</p>
      ) : (
        <div>
          {rows.length === 0 ? (
            <p className="text-fg-muted">설정된 규칙이 없습니다. 행을 추가해 주세요.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map((row) => (
                <li key={row.key} className="flex items-center gap-3">
                  <input 
                    type="number"
                    min={1}
                    max={50}
                    step={1}
                    aria-label="근속연수"
                    value={row.serviceYear}
                    onChange={(e) => changeRow(row.key, "serviceYear", e.target.value)}
                    disabled={saving}
                    className="h-9.5 w-24 rounded-md border border-line bg-panel px-2.5 text-base"
                  /><span>년 이상</span>
                  <input 
                    type="number" 
                    min={0}
                    max={100}
                    step={0.5}
                    aria-label="지급 일수"
                    value={row.grantedDays}
                    onChange={(e) => changeRow(row.key, "grantedDays", e.target.value)}
                    disabled={saving}
                    className="h-9.5 w-24 rounded-md border border-line bg-panel px-2.5 text-base"
                  /><span>일</span>
                  <IconButton
                    label="행 삭제"
                    onClick={() => removeRow(row.key)}
                    disabled={saving}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex items-center gap-3">
            <Button onClick={addRow} disabled={saving}>행 추가</Button>
            <Button variant="primary" onClick={save} disabled={saving}>
              {saving ? "저장중..." : "저장"}
            </Button>
          </div>
          {saveError !== null && (
            <p role="alert" className="mt-3 text-sm text-danger">{saveError}</p>
          )}
          {saved && (
            <p role="status" className="mt-3 text-sm text-fg-muted">저장했습니다.</p>
          )}
        </div>
      )}
    </section>
  );
}