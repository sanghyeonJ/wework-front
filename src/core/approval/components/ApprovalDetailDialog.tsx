import { useEffect, useState } from "react";
import type { ApprovalDetail } from "../types";
import { getApprovalDetail } from "../api";
import { toApprovalErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Dialog } from "../../../shared/components/Dialog";
import { Button } from "../../../shared/components/Button";
import { APPROVAL_STATUS_LABELS, APPROVAL_STEP_STATUS_LABELS } from "../labels";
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
            {detail.canceledAt !== null && (
              <>
                <dt className="text-fg-muted">취소자</dt>
                <dd>{detail.canceledByName}</dd>
                <dt className="text-fg-muted">취소일</dt>
                <dd>{formatDateTime(detail.canceledAt)}</dd>
                {detail.cancelReason !== null && (
                  <>
                    <dt className="text-fg-muted">사유</dt>
                    <dd className="whitespace-pre-wrap break-words">{detail.cancelReason}</dd>
                  </>
                )}
              </>
            )}
          </dl>

          <section className="mt-5">
            <h3 className="text-sm font-medium">결재 단계</h3>
            <ol className="mt-2 space-y-2">
              {detail.steps.map((step) => (
                <li key={step.step} className="flex gap-3 rounded-md border border-line px-3 py-2">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hover text-xs font-medium text-fg-muted">{step.step}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">{step.approverName}</span>
                      <span className={`text-sm ${step.status === "PENDING" ? "text-accent font-medium" : "text-fg-muted"}`}>
                        {APPROVAL_STEP_STATUS_LABELS[step.status]}
                      </span>
                    </div>
                    {step.processedAt !== null && (
                      <p className="text-xs text-fg-muted">
                        {formatDateTime(step.processedAt)}
                        {step.processedByName !== null && step.processedByName !== step.approverName &&
                          ` (${step.processedByName} 대리 처리)`}
                      </p>
                    )}
                    {step.comment !== null && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{step.comment}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </Dialog>
  );
}