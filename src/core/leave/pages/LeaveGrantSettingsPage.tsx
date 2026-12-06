import { PageHeader } from "../../../shared/components/PageHeader";
import { LeaveBulkGrant } from "../components/LeaveBulkGrant";
import { LeaveGrantRuleEditor } from "../components/LeaveGrantRuleEditor";

export function LeaveGrantSettingsPage() {
  return (
    <div className="p-6">
      <PageHeader 
        title="연차 설정"
        description="근속연수별 연차 지급 규칙을 정하고, 연차가 입력되지 않은 사원에게 한 번에 지급합니다."
      />

      <section className="mt-5 max-w-xl">
        <h2 className="text-lg font-semibold">근속연수별 지급 규칙</h2>
        <p className="mt-1 text-sm text-fg-muted">근속연수 N년 이상인 사원에게 지급할 연차 일수를 정합니다. 예를 들어 1년 15일, 3년 16일이면 근속 2년은 15일, 4년은 16일입니다.</p>
        <div className="mt-4">
          <LeaveGrantRuleEditor />
        </div>
      </section>

      <section className="mt-8 max-w-xl">
        <h2 className="text-lg font-semibold">일괄 지급</h2>
        <div className="mt-3">
          <LeaveBulkGrant />
        </div>
      </section>
    </div>
  );
}