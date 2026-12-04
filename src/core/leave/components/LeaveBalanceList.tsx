import { useEffect, useState } from "react";
import type { PageResponse } from "../../../shared/types/api";
import type { LeaveBalanceMember } from "../types";
import { getManageBalances } from "../api";
import { toLeaveErrorMessage } from "../errorMessages";
import { getErrorCode } from "../../../shared/api/client";
import { Pagination } from "../../../shared/components/Pagination";
import { Button } from "../../../shared/components/Button";
import { LeaveBalanceEditDialog } from "./LeaveBalanceEditDialog";

const PAGE_SIZE = 20;

interface Props {
  year: number;
}

export function LeaveBalanceList({ year }: Props) {
  const [result, setResult] = useState<PageResponse<LeaveBalanceMember> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [editing, setEditing] = useState<LeaveBalanceMember | null>(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setErrorMessage(null);

    getManageBalances(year, page, PAGE_SIZE)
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
        setErrorMessage(toLeaveErrorMessage(getErrorCode(error)));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    }
  }, [year, page, reloadKey]);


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
        <p className="text-fg-muted">재직 중인 사원이 없습니다.</p>
      ) : (
        <div className={loading ? "opacity-60" : undefined}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-xl table-fixed text-left">
              <colgroup>
                <col />
                <col style={{ width: "22%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "12%" }} />
              </colgroup>
              <thead className="border-b border-line text-sm text-fg-muted">
                <tr>
                  <th className="py-2 px-4 font-medium">이름</th>
                  <th className="py-2 px-4 font-medium">부서</th>
                  <th className="py-2 px-4 font-medium text-center">사용</th>
                  <th className="py-2 px-4 font-medium text-center">지급</th>
                  <th className="py-2 px-4 font-medium text-center">대기</th>
                  <th className="py-2 px-4 font-medium text-center">잔여</th>
                  <th className="py-2 px-4 font-medium text-center">작업</th>
                </tr>
              </thead>
              <tbody>
                {result.content.map((member) => {
                  const balance = member.balance;
                  return (
                    <tr key={member.memberId} className="border-b border-line">
                      <td className="py-2.5 px-4">{member.memberName}</td>
                      <td className="py-2.5 px-4">{member.departmentName ? member.departmentName : "-"}</td>
                      <td className="py-2.5 px-4 text-center">
                        {balance === null ? <span className="text-fg-muted">미지급</span> : `${balance.grantedDays}일`}
                      </td>
                      <td className="py-2.5 px-4 text-center">{balance === null ? "-" : `${balance.usedDays}일`}</td>
                      <td className="py-2.5 px-4 text-center">{balance === null ? "-" : `${balance.pendingDays}일`}</td>
                      <td className="py-2.5 px-4 text-center">{balance === null ? "-" : `${balance.remainingDays}일`}</td>
                      <td className="py-2.5 px-4 text-center">
                        <Button onClick={() => setEditing(member)}>수정</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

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

      {editing !== null && (
        <LeaveBalanceEditDialog 
          year={year}
          member={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setReloadKey((key) => key + 1);
          }}
        />
      )}
    </section>
  );
}