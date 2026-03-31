"use client";

import { PaymentEvent, RATIO_STEPS } from "@/types";
import ShareButton from "./ShareButton";

interface Props {
  event: PaymentEvent;
  onTogglePaid: (eventId: string, memberId: string) => void;
  onEdit: (event: PaymentEvent) => void;
  onDelete: (eventId: string) => void;
}

const modeLabels = {
  kicchiri: "きっちり",
  kikkari: "きっかり",
  kingaku: "金額指定",
} as const;

export default function EventCard({
  event,
  onTogglePaid,
  onEdit,
  onDelete,
}: Props) {
  const payer = event.members.find((m) => m.id === event.paidByMemberId);
  const allPaid = event.results.every((r) => r.paid);

  const shareText = [
    `【${event.description}】`,
    `合計: ¥${event.totalAmount.toLocaleString()}`,
    `代表: ${payer?.name ?? "不明"}`,
    "",
    ...event.results.map(
      (r) =>
        `${r.memberName}: ¥${r.amount.toLocaleString()}${r.paid ? " ✓" : ""}`
    ),
  ].join("\n");

  return (
    <div
      className={`rounded-2xl bg-white shadow-sm ring-1 transition-colors ${
        allPaid ? "ring-green-200 bg-green-50/30" : "ring-gray-100"
      }`}
    >
      {/* ヘッダー */}
      <div className="flex items-start justify-between border-b border-gray-100 px-5 py-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-gray-800">{event.description}</h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-400">
            <span>
              代表: {payer?.name ?? "不明"}
            </span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
              {modeLabels[event.calcMode]}
            </span>
            <span>
              {new Date(event.createdAt).toLocaleDateString("ja-JP")}
            </span>
          </div>
        </div>
        <div className="ml-2 flex shrink-0 items-center gap-1">
          <ShareButton text={shareText} />
          <button
            onClick={() => onEdit(event)}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
            title="編集"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(event.id)}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            title="削除"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* 結果一覧 */}
      <div className="px-5 py-3">
        <div className="space-y-1.5">
          {event.results.map((r) => {
            const member = event.members.find((m) => m.id === r.memberId);
            const ratioLabel =
              member && event.calcMode !== "kingaku"
                ? RATIO_STEPS[member.ratioStep].label
                : null;

            return (
              <label
                key={r.memberId}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                  r.paid
                    ? "bg-green-50 line-through decoration-gray-300"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <input
                  type="checkbox"
                  checked={r.paid}
                  onChange={() => onTogglePaid(event.id, r.memberId)}
                  className="h-4.5 w-4.5 shrink-0 rounded border-gray-300 text-green-600 accent-green-600 focus:ring-green-200"
                />
                <span
                  className={`flex-1 text-sm font-medium ${
                    r.paid ? "text-gray-400" : "text-gray-800"
                  }`}
                >
                  {r.memberName}
                  {ratioLabel && ratioLabel !== "普通" && (
                    <span className="ml-1 text-[11px] text-gray-400">
                      ({ratioLabel})
                    </span>
                  )}
                  {r.isRemainder && (
                    <span className="ml-1 text-[11px] text-amber-500">
                      端数負担
                    </span>
                  )}
                  {r.memberId === event.paidByMemberId && (
                    <span className="ml-1 text-[11px] text-indigo-500">
                      代表
                    </span>
                  )}
                </span>
                <span
                  className={`text-base font-bold tabular-nums ${
                    r.paid ? "text-gray-400" : "text-indigo-600"
                  }`}
                >
                  ¥{r.amount.toLocaleString()}
                </span>
              </label>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-sm">
          <span className="text-gray-400">合計</span>
          <span className="font-bold text-gray-800">
            ¥{event.totalAmount.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
