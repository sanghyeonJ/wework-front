import { PageHeader } from "../../../shared/components/PageHeader";
import { ApprovalList } from "../components/ApprovalList";
import type { ApprovalBox } from "../types";
import { useSearchParams } from "react-router";

const BOXES: ApprovalBox[] = ["pending", "processed"];

const BOX_LABELS: Record<ApprovalBox, string> = {
  pending: "처리할 건",
  processed: "처리 내역"
}

// 주소의 문자열을 함 종류로
function parseBox(value: string | null): ApprovalBox {
  return value === "processed" ? "processed" : "pending";
}

export function ApprovalsPage() {

  const [searchParams, setSearchParams] = useSearchParams();

  const box = parseBox(searchParams.get("tab"));

  function moveTo(nextBox: ApprovalBox) {
    const params: Record<string, ApprovalBox> = {tab: nextBox};
    setSearchParams(params, {replace: true});
  }

  return (
    <div className="p-6">
      <PageHeader 
        title="결재함"
        description="내가 처리할 결재와 처리한 내역을 확인합니다."
      />

      <div role="tablist" className="mt-5 flex gap-1 border-b border-line">
        {BOXES.map((b) => (
          <button
            key={b}
            type="button"
            role="tab"
            aria-selected={b === box}
            onClick={() => moveTo(b)}
            className={`px-4 py-2 text-sm ${b === box ? "border-b-2 border-accent font-medium" : "text-fg-muted hover:text-fg"}`}
          >
            {BOX_LABELS[b]}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <ApprovalList key={box} box={box} />
      </div>
    </div>
  );
}