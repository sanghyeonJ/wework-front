// 꺼진 모듈의 주소로 직접 들어오면 레이아웃 안에 안내를 보여 줌 (홈으로 보내지 않음)
// 화면만 막는 것이고 실제 차단은 백엔드 (MODULE_DISABLED 403)

import { Outlet } from "react-router";
import { PlaceholderPage } from "../../../shared/components/PlaceholderPage";
import { useAuthStore } from "../../auth/store";
import { isModuleEnabled } from "../enabled";
import type { ModuleCode } from "../types";

interface RequireModuleProps {
  code: ModuleCode;
}

export function RequireModule({ code }: RequireModuleProps) {
  const me = useAuthStore((state) => state.me);

  if (!isModuleEnabled(me, code)) {
    return <PlaceholderPage title="사용할 수 없는 기능" note="이 회사에서 사용하지 않는 기능입니다." />
  }

  return <Outlet />
}