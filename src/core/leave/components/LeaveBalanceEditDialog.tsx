import { useState } from "react";
import type { LeaveBalanceMember } from "../types";
import { updateManageBalance } from "../api";
import { toLeaveManageErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Dialog } from "../../../shared/components/Dialog";
import { Button } from "../../../shared/components/Button";
import { TextField } from "../../../shared/components/TextField";

interface LeaveBalanceEditDialogProps {
  year: number;
  member: LeaveBalanceMember;
  onClose: () => void;
  onSaved: () => void;
}

export function LeaveBalanceEditDialog({ year, member, onClose, onSaved }: LeaveBalanceEditDialogProps) {
  const [value, setValue] = useState(member.balance === null ? "" : String(member.balance.grantedDays));
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const grantedDays = value.trim() === "" ? null : Number(value);
  const valid = 
    grantedDays !== null &&
    grantedDays >= 0 &&
    grantedDays <= 100 &&
    Number.isInteger( grantedDays * 2 );

  async function save() {
    if (grantedDays === null) return;
    setBusy(true);
    setErrorMessage(null);
    try {
      await updateManageBalance(member.memberId, year, grantedDays);
      onSaved();
    } catch (error) {
      setErrorMessage(toLeaveManageErrorMessage(getErrorCode(error)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      title={`${member.memberName} 연차 수정`}
      size="md"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>닫기</Button>
          <Button variant="primary" onClick={save} disabled={busy || !valid}>
            {busy ? "저장중..." : "저장"}
          </Button>
        </>
      }
    >
      <dl className="mt-3 grid grid-cols-[5rem_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-fg-muted">이름</dt>
        <dd>{member.memberName}</dd>
        <dt className="text-fg-muted">연도</dt>
        <dd>{year}</dd>
      </dl>
      <div className="mt-4">
        <TextField 
          id="leave-granted-days"
          label="지급 일수"
          type="number"
          step="0.5"
          min={0}
          max={100}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={busy}
          data-autofocus
        />
      </div>
      {member.balance !== null && (
        <p className="mt-2 text-sm text-fg-muted">
          이미 사용한 {member.balance.usedDays}일보다 적게 지급할 수 없습니다.
        </p>
      )}
      {errorMessage !== null && (
        <p role="alert" className="mt-3 text-sm text-danger">{errorMessage}</p>
      )}
    </Dialog>
  );
}