import type { NavSection } from "../core/module/types";
import { attendanceModule } from "../modules/attendance";

// 사이드바 메뉴
export const NAV_SECTIONS: NavSection[] = [
  {
    roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "EMPLOYEE"],
    items: [{ label: "홈", path: "/" }]
  },
  {
    title: "회사 관리",
    roles: ["COMPANY_ADMIN"],
    items: [
      { label: "부서", path: "/company/departments" },
      { label: "직급·직책", path: "/company/positions" },
      { label: "사원", path: "/company/members" },
      { label: "휴일", path: "/company/holidays" }
    ]
  },
  ...attendanceModule.navSections.map((navSection) => ({ ...navSection, moduleCode: attendanceModule.code })),
  {
    title: "휴가",
    roles: ["COMPANY_ADMIN", "EMPLOYEE"],
    items: [
      { label: "내 휴가", path: "/leave/me" },
    ]
  },
  {
    title: "휴가 관리",
    roles: ["COMPANY_ADMIN"],
    items: [
      { label: "연차 관리", path: "/leave/manage/balances" },
      { label: "연차 설정", path: "/leave/manage/grant-rules" },
    ]
  },
  {
    title: "결재",
    roles: ["COMPANY_ADMIN", "EMPLOYEE"],
    items: [
      { label: "결재함", path: "/approvals" }
    ]
  },
  {
    title: "시스템 관리",
    roles: ["SUPER_ADMIN"],
    items: [
      { label: "회사", path: "/admin/companies" },
      { label: "공휴일", path: "/admin/public-holidays" }
    ]
  }
];