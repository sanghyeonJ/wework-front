// 회사에 모듈이 켜져 있는지 확인 (기준: /api/me의 enabledModules)
// 꺼진 모듈의 메뉴·화면·카드를 숨길 때 사용 (사이드바, 홈, 상태바, 라우트 가드)
// 프론트는 숨기기만 함 → 실제 차단은 백엔드 (꺼진 모듈 API는 403 MODULE_DISABLED)
// 내 정보가 없으면(로딩 중·로그아웃) false: 모를 때는 숨기는 쪽이 안전

import type { MeResponse } from "../auth/types";
import type { ModuleCode } from "./types";

export function isModuleEnabled(me: MeResponse | null, code: ModuleCode): boolean {
  if (me === null) return false;
  return me.enabledModules.includes(code);
}