import type { ApprovalStatus, ApprovalStepStatus } from "./types";

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  PENDING: "승인 대기",
  APPROVED: "승인",
  REJECTED: "반려",
  CANCELED: "취소"
}

export const APPROVAL_STEP_STATUS_LABELS: Record<ApprovalStepStatus, string> = {
  WAITING: "대기",
  PENDING: "결재 차례",
  APPROVED: "승인",
  REJECTED: "반려",
  CANCELED: "취소",
  SKIPPED: "건너뜀"
}