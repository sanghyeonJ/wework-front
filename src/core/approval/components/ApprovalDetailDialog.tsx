import { useEffect, useState } from "react";
import type { ApprovalDetail } from "../types";
import { getApprovalDetail } from "../api";
import { toApprovalErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Dialog } from "../../../shared/components/Dialog";
import { Button } from "../../../shared/components/Button";
import { APPROVAL_STATUS_LABELS } from "../labels";
import { formatDateTime } from "../../../shared/utils/format";

interface ApprovalDetailDialogProps {
  approvalId: number;
  onClose: () => void;
}

export function ApprovalDetailDialog({approvalId, onClose}: ApprovalDetailDialogProps) {

  const [detail, setDetail] = useState<ApprovalDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    getApprovalDetail(approvalId)
      .then((data) => {
        if (ignore) return;
        setDetail(data);
      })
      .catch((error) => {
        if (ignore) return;
        setErrorMessage(toApprovalErrorMessage(getErrorCode(error)));
      });

    return () => {
      ignore = true;
    }
  }, [approvalId]);

  return (
    <Dialog
      open
      title="결재 상세"
      size="lg"
      onClose={onClose}
      footer={
        <Button onClick={onClose}>닫기</Button>
      }
    >
      {errorMessage ? (
        <p role="alert" className="text-danger">{errorMessage}</p>
      ) : detail === null ? (
        <p className="text-fg-muted">불러오는 중...</p>
      ) : (
        <>
          <p className="text-lg font-semibold">{detail.title}</p>
          <dl className="mt-3 grid grid-cols-[5rem_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-fg-muted">신청자</dt>
            <dd>{detail.requesterName}</dd>
            <dt className="text-fg-muted">신청일</dt>
            <dd>{formatDateTime(detail.requestedAt)}</dd>
            <dt className="text-fg-muted">상태</dt>
            <dd>{APPROVAL_STATUS_LABELS[detail.status]}</dd>
          </dl>
        </>
      )}
    </Dialog>
  );
}