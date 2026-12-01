import { useEffect, useState } from "react";
import { getPendingApprovals, getProcessedApprovals } from "../api";
import type { ApprovalBox, ApprovalSummary } from "../types";
import type { PageResponse } from "../../../shared/types/api";
import { toApprovalErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Button } from "../../../shared/components/Button";
import { Pagination } from "../../../shared/components/Pagination";
import { APPROVAL_STATUS_LABELS } from "../labels";
import { formatDateTime } from "../../../shared/utils/format";
import { ApprovalDetailDialog } from "./ApprovalDetailDialog";

const PAGE_SIZE = 10;

function fetchApprovals(box: ApprovalBox, page: number, size: number) {
  return box === "pending" ? getPendingApprovals(page, size) : getProcessedApprovals(page, size);
}

interface Props {
  box: ApprovalBox;
}

export function ApprovalList({box}: Props) {
  const [result, setResult] = useState<PageResponse<ApprovalSummary> | null>(null);
  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setErrorMessage(null);

    fetchApprovals(box, page, PAGE_SIZE)
      .then((data) => {
        if (ignore) return;
        if (data.content.length === 0 && page > 0) {
          setPage(Math.max(page - 1, 0));
          return;
        }
        setResult(data);
      })
      .catch((error) => {
        if (ignore) return;
        setResult(null);
        setErrorMessage(toApprovalErrorMessage(getErrorCode(error)));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    }
  }, [box, page, reloadKey]);

  return (
    <section>
      {errorMessage ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-danger">{errorMessage}</p>
          <Button onClick={() => setReloadKey((key) => key + 1)}>다시 불러오기</Button>
        </div>
      ) : result === null ? (
        <p className="text-fg-muted">불러오는 중...</p>
      ) : result.content.length === 0 ? (
        <p className="text-fg-muted">{box === "pending" ? "처리할 결재가 없습니다." : "처리한 내역이 없습니다."}</p>
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <table className="w-full min-w-96 text-left">
            <colgroup>
              <col />
              <col style={{width: "16%"}} />
              <col style={{width: "22%"}} />
              <col style={{width: "12%"}} />
            </colgroup>
            <thead className="border-b border-line text-sm text-fg-muted">
              <tr>
                <th className="py-2 px-4 font-medium">제목</th>
                <th className="py-2 px-4 font-medium">신청자</th>
                <th className="py-2 px-4 font-medium">신청일</th>
                <th className="py-2 px-4 text-center font-medium">상태</th>
              </tr>
            </thead>
            <tbody>
              {result.content.map((item) => (
                <tr key={item.id} className="border-b border-line">
                  <td className="py-2.5 px-4">
                    <button type="button" onClick={() => setSelectedId(item.id)} className="text-left hover:underline">{item.title}</button>
                  </td>
                  <td className="py-2.5 px-4">{item.requesterName}</td>
                  <td className="whitespace-nowrap py-2.5 px-4">{formatDateTime(item.requestedAt)}</td>
                  <td className="py-2.5 px-4 text-center">{APPROVAL_STATUS_LABELS[item.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3">
            <Pagination 
              page={page}
              totalPages={result.page.totalPages}
              totalElements={result.page.totalElements}
              onChange={setPage}
            />
          </div>
        </div>
      )}

      {selectedId !== null && 
        <ApprovalDetailDialog 
          approvalId={selectedId} 
          onClose={() => setSelectedId(null)} 
          canProcess={box === "pending"}
          onProcessed={() => {
            setSelectedId(null);
            setReloadKey((key) => key + 1);
          }}
        />
      }
    </section>
  );
}