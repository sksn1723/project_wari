"use client";

import { useState } from "react";
import {
  CalcMode,
  Member,
  PaymentEvent,
  RatioStepIndex,
  RoundUnit,
} from "@/types";
import { generateId } from "@/lib/storage";
import { calculatePayment } from "@/lib/calculate";
import RatioSlider from "./RatioSlider";

interface Props {
  onSave: (event: PaymentEvent) => void;
  onCancel: () => void;
  initial?: PaymentEvent;
}

function createMember(name: string = ""): Member {
  return {
    id: generateId(),
    name,
    ratioStep: 2,
    fixedAmount: null,
    paid: false,
  };
}

export default function EventForm({ onSave, onCancel, initial }: Props) {
  const [description, setDescription] = useState(initial?.description ?? "");
  const [totalAmount, setTotalAmount] = useState(
    initial?.totalAmount?.toString() ?? ""
  );
  const [calcMode, setCalcMode] = useState<CalcMode>(
    initial?.calcMode ?? "kicchiri"
  );
  const [roundUnit, setRoundUnit] = useState<RoundUnit>(
    initial?.roundUnit ?? 1000
  );
  const [members, setMembers] = useState<Member[]>(
    initial?.members ?? [createMember(), createMember()]
  );
  const [paidByIdx, setPaidByIdx] = useState(() => {
    if (initial?.paidByMemberId) {
      const idx = (initial.members ?? []).findIndex(
        (m) => m.id === initial.paidByMemberId
      );
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });
  const [remainderIdx, setRemainderIdx] = useState<number | null>(() => {
    if (initial?.remainderMemberId) {
      const idx = (initial.members ?? []).findIndex(
        (m) => m.id === initial.remainderMemberId
      );
      return idx >= 0 ? idx : null;
    }
    return null;
  });
  const [error, setError] = useState("");

  function addMember() {
    setMembers([...members, createMember()]);
  }

  function removeMember(idx: number) {
    if (members.length <= 2) return;
    const next = members.filter((_, i) => i !== idx);
    setMembers(next);
    if (paidByIdx === idx) setPaidByIdx(0);
    else if (paidByIdx > idx) setPaidByIdx(paidByIdx - 1);
    if (remainderIdx === idx) setRemainderIdx(null);
    else if (remainderIdx !== null && remainderIdx > idx)
      setRemainderIdx(remainderIdx - 1);
  }

  function updateMember(idx: number, patch: Partial<Member>) {
    setMembers(members.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  }

  function handleSave() {
    setError("");
    const total = Number(totalAmount);
    if (!description.trim()) {
      setError("支払い内容を入力してください");
      return;
    }
    if (!totalAmount || isNaN(total) || total <= 0) {
      setError("正しい金額を入力してください");
      return;
    }

    const namedMembers = members.map((m, i) => ({
      ...m,
      name: m.name || `メンバー${i + 1}`,
    }));

    const remId =
      remainderIdx !== null ? namedMembers[remainderIdx]?.id ?? null : null;

    const results = calculatePayment(
      total,
      namedMembers,
      calcMode,
      remId,
      roundUnit
    );

    const event: PaymentEvent = {
      id: initial?.id ?? generateId(),
      description: description.trim(),
      totalAmount: total,
      paidByMemberId: namedMembers[paidByIdx].id,
      remainderMemberId: remId,
      calcMode,
      roundUnit,
      members: namedMembers,
      results,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    };

    onSave(event);
  }

  function getMemberName(idx: number) {
    return members[idx]?.name || `メンバー${idx + 1}`;
  }

  return (
    <div className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
      <h2 className="text-lg font-semibold text-gray-800">
        {initial ? "支払いを編集" : "支払いを登録"}
      </h2>

      {/* 支払い内容 & 金額 */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            支払い内容
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="例: 居酒屋 〇〇"
            autoFocus
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            合計金額
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              ¥
            </span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="15000"
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-8 pr-4 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </div>

      {/* 計算モード */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          計算モード
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              {
                value: "kicchiri",
                label: "きっちり",
                desc: "1円単位で比率計算",
              },
              {
                value: "kikkari",
                label: "きっかり",
                desc: "キリの良い金額に丸め",
              },
              {
                value: "kingaku",
                label: "金額指定",
                desc: "個別に金額を決定",
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              onClick={() => setCalcMode(opt.value)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                calcMode === opt.value
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div
                className={`text-sm font-semibold ${
                  calcMode === opt.value ? "text-indigo-700" : "text-gray-700"
                }`}
              >
                {opt.label}
              </div>
              <div className="text-[11px] text-gray-400">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* きっかりモードの丸め単位 */}
      {calcMode === "kikkari" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            丸め単位
          </label>
          <div className="flex gap-2">
            {([500, 1000] as const).map((unit) => (
              <button
                key={unit}
                onClick={() => setRoundUnit(unit)}
                className={`flex-1 rounded-lg border py-2 text-sm font-medium transition-colors ${
                  roundUnit === unit
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                ¥{unit.toLocaleString()}単位
              </button>
            ))}
          </div>
        </div>
      )}

      {/* メンバー一覧 */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          メンバー
        </label>
        <div className="space-y-3">
          {members.map((member, idx) => (
            <div
              key={member.id}
              className="rounded-xl bg-gray-50 p-3"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-600">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={member.name}
                  onChange={(e) =>
                    updateMember(idx, { name: e.target.value })
                  }
                  placeholder={`メンバー${idx + 1}`}
                  className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  onClick={() => removeMember(idx)}
                  disabled={members.length <= 2}
                  className="shrink-0 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
                  title="削除"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* 金額指定モード：金額入力 / それ以外：スライダー */}
              <div className="mt-2 pl-8">
                {calcMode === "kingaku" ? (
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500 whitespace-nowrap">
                      支払額
                    </label>
                    <div className="relative flex-1">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                        ¥
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        value={member.fixedAmount ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateMember(idx, {
                            fixedAmount: v === "" ? null : Number(v),
                          });
                        }}
                        placeholder="自動計算"
                        className="w-full rounded-lg border border-gray-200 py-1.5 pl-6 pr-3 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>
                ) : (
                  <RatioSlider
                    value={member.ratioStep}
                    onChange={(step) =>
                      updateMember(idx, { ratioStep: step })
                    }
                  />
                )}
              </div>
            </div>
          ))}

          <button
            onClick={addMember}
            className="flex w-full items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-200 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:border-indigo-300 hover:text-indigo-600"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            メンバーを追加
          </button>
        </div>
      </div>

      {/* 支払い代表者 & 端数負担者 */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            支払い代表者
          </label>
          <select
            value={paidByIdx}
            onChange={(e) => setPaidByIdx(Number(e.target.value))}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {members.map((_, i) => (
              <option key={i} value={i}>
                {getMemberName(i)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            端数負担者
          </label>
          <select
            value={remainderIdx ?? "auto"}
            onChange={(e) => {
              const v = e.target.value;
              setRemainderIdx(v === "auto" ? null : Number(v));
            }}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="auto">自動（最も比率が低い人）</option>
            {members.map((_, i) => (
              <option key={i} value={i}>
                {getMemberName(i)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* ボタン */}
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="flex-1 rounded-xl bg-indigo-600 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:bg-indigo-800"
        >
          {initial ? "更新する" : "登録して計算"}
        </button>
        <button
          onClick={onCancel}
          className="rounded-xl border border-gray-200 px-5 py-3 text-base font-medium text-gray-600 transition-colors hover:bg-gray-50"
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
