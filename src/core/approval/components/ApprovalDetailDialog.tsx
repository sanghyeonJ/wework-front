import { useEffect, useState } from "react";
import type { ApprovalDetail } from "../types";
import { getApprovalDetail, approveApproval, rejectApproval } from "../api";
import { toApprovalErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Dialog } from "../../../shared/components/Dialog";
import { Button } from "../../../shared/components/Button";
import { APPROVAL_STATUS_LABELS, APPROVAL_STEP_STATUS_LABELS } from "../labels";
import { formatDateTime } from "../../../shared/utils/format";
import { TextAreaField } from "../../../shared/components/TextAreaField";

interface ApprovalDetailDialogProps {
  approvalId: number;
  onClose: () => void;
  canProcess: boolean;
  onProcessed: () => void;
}

export function ApprovalDetailDialog({approvalId, onClose, canProcess, onProcessed}: ApprovalDetailDialogProps) {

  const [detail, setDetail] = useState<ApprovalDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  const canAct = canProcess && detail !== null && detail.status === "PENDING";
  const canReject = comment.trim() !== "";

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

  async function runProcess(action: typeof approveApproval) {
    setBusy(true);
    setProcessError(null);
    try {
      await action(approvalId, comment);
      onProcessed();
    } catch (error) {
      setProcessError(toApprovalErrorMessage(getErrorCode(error)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      title="결재 상세"
      size="lg"
      onClose={onClose}
      footer={
        <>
          {canAct && (
            <div className="mr-auto">
              <Button variant="danger" onClick={() => runProcess(rejectApproval)} disabled={busy || !canReject}>반려</Button>
            </div>
          )}
          <Button onClick={onClose} disabled={busy}>닫기</Button>
          {canAct && (
            <Button variant="primary" onClick={() => runProcess(approveApproval)} disabled={busy}>
              {busy ? "처리중..." : "승인"}
            </Button>
          )}
        </>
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
                <li key={step.step} className="flex items-start gap-3 rounded-md border border-line px-3 py-2">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hover text-xs font-medium text-fg-muted">{step.step}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="min-w-0 truncate text-sm font-medium">{step.approverName}</span>
                      <span className={`shrink-0 whitespace-nowrap text-sm ${step.status === "PENDING" ? "text-accent font-medium" : "text-fg-muted"}`}>
                        {APPROVAL_STEP_STATUS_LABELS[step.status]}
                      </span>
                    </div>
                    {step.processedAt !== null && (
                      <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-fg-muted">
                        <span className="whitespace-nowrap">{formatDateTime(step.processedAt)}</span>
                        {step.processedByName !== null && step.processedByName !== step.approverName && (
                          <span>({step.processedByName} 대리 처리)</span>
                        )}
                      </p>
                    )}
                    {step.comment !== null && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{step.comment}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {canAct && (
            <div className="mt-5">
              <TextAreaField 
                id="approval-comment"
                label="코멘트 (승인은 선택, 반려는 필수)"
                hint="500자까지 입력할 수 있습니다."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                disabled={busy}
              />
            </div>
          )}
          {processError && <p role="alert" className="mt-3 text-sm text-danger">{processError}</p>}
        </>
      )}
    </Dialog>
  );
}