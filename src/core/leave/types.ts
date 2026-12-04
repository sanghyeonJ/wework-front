export type LeaveType = "ANNUAL" | "HALF_AM" | "HALF_PM" | "SICK";
export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELED";

export interface LeaveSummary {
  id: number;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveStatus;
  approvalRequestId: number;
}

export interface LeaveBalance {
  year: number;
  grantedDays: number;
  usedDays: number;
  remainingDays: number;
  pendingDays: number;
}

export interface LeaveBalanceMember {
  memberId: number;
  memberName: string;
  departmentName: string | null;
  balance: LeaveBalance | null;
}

export interface LeaveApplyRequest {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason?: string;
  approverIds: number[];
}

export interface LeaveApplyResponse {
  id: number;
}

export interface LeaveDays {
  days: number;
}

// 설정 표의 행 하나
export interface LeaveGrantRule {
  serviceYear: number;
  grantedDays: number;
}

// 일괄 지급 결과
export interface LeaveGrantResult {
  year: number;
  grantedCount: number;
}