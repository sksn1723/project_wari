import {
  CalcMode,
  Member,
  MemberResult,
  RATIO_STEPS,
  RoundUnit,
} from "@/types";

function getRatio(member: Member): number {
  return RATIO_STEPS[member.ratioStep].value;
}

/**
 * きっちりモード: 比率に応じて1円単位で分配。端数は指定メンバーに。
 */
function calcKicchiri(
  total: number,
  members: Member[],
  remainderMemberId: string | null
): MemberResult[] {
  const totalRatio = members.reduce((s, m) => s + getRatio(m), 0);

  const results: MemberResult[] = members.map((m) => ({
    memberId: m.id,
    memberName: m.name,
    amount: Math.floor((total * getRatio(m)) / totalRatio),
    paid: m.paid,
    isRemainder: false,
  }));

  const allocated = results.reduce((s, r) => s + r.amount, 0);
  const diff = total - allocated;

  const remIdx = findRemainderIndex(results, members, remainderMemberId);
  results[remIdx].amount += diff;
  results[remIdx].isRemainder = true;

  return results;
}

/**
 * きっかりモード: 傾斜が高い人はキリの良い金額に丸める。端数は最下位メンバーに。
 */
function calcKikkari(
  total: number,
  members: Member[],
  remainderMemberId: string | null,
  roundUnit: RoundUnit
): MemberResult[] {
  const totalRatio = members.reduce((s, m) => s + getRatio(m), 0);

  const sorted = members
    .map((m, i) => ({ member: m, idx: i, ratio: getRatio(m) }))
    .sort((a, b) => b.ratio - a.ratio);

  const results: MemberResult[] = members.map((m) => ({
    memberId: m.id,
    memberName: m.name,
    amount: 0,
    paid: m.paid,
    isRemainder: false,
  }));

  const remIdx = findRemainderIndex(results, members, remainderMemberId);
  let remaining = total;

  for (const { member, idx } of sorted) {
    if (idx === remIdx) continue;

    const rawAmount = (total * getRatio(member)) / totalRatio;
    const rounded = Math.round(rawAmount / roundUnit) * roundUnit;
    results[idx].amount = rounded;
    remaining -= rounded;
  }

  results[remIdx].amount = remaining;
  results[remIdx].isRemainder = true;

  return results;
}

/**
 * 金額指定モード: 固定金額を指定した人はその額を払う。残りを他のメンバーで均等割り。
 * 端数は指定メンバーに。
 */
function calcKingaku(
  total: number,
  members: Member[],
  remainderMemberId: string | null
): MemberResult[] {
  const fixedMembers = members.filter((m) => m.fixedAmount !== null);
  const autoMembers = members.filter((m) => m.fixedAmount === null);

  const fixedTotal = fixedMembers.reduce((s, m) => s + (m.fixedAmount ?? 0), 0);
  const autoTotal = total - fixedTotal;

  const results: MemberResult[] = members.map((m) => ({
    memberId: m.id,
    memberName: m.name,
    amount: m.fixedAmount !== null ? m.fixedAmount : 0,
    paid: m.paid,
    isRemainder: false,
  }));

  if (autoMembers.length > 0) {
    const perAuto = Math.floor(autoTotal / autoMembers.length);
    for (const m of autoMembers) {
      const idx = members.findIndex((mem) => mem.id === m.id);
      results[idx].amount = perAuto;
    }

    const allocated =
      fixedTotal + perAuto * autoMembers.length;
    const diff = total - allocated;

    const remIdx = findRemainderIndex(results, members, remainderMemberId);
    if (results[remIdx].amount === perAuto || diff !== 0) {
      results[remIdx].amount += diff;
      results[remIdx].isRemainder = true;
    }
  }

  return results;
}

function findRemainderIndex(
  results: MemberResult[],
  members: Member[],
  remainderMemberId: string | null
): number {
  if (remainderMemberId) {
    const idx = results.findIndex((r) => r.memberId === remainderMemberId);
    if (idx >= 0) return idx;
  }
  let minIdx = 0;
  let minRatio = Infinity;
  members.forEach((m, i) => {
    const r = getRatio(m);
    if (r < minRatio) {
      minRatio = r;
      minIdx = i;
    }
  });
  return minIdx;
}

export function calculatePayment(
  total: number,
  members: Member[],
  calcMode: CalcMode,
  remainderMemberId: string | null,
  roundUnit: RoundUnit = 1000
): MemberResult[] {
  if (members.length === 0) return [];
  if (total <= 0) return members.map((m) => ({
    memberId: m.id,
    memberName: m.name,
    amount: 0,
    paid: m.paid,
    isRemainder: false,
  }));

  switch (calcMode) {
    case "kicchiri":
      return calcKicchiri(total, members, remainderMemberId);
    case "kikkari":
      return calcKikkari(total, members, remainderMemberId, roundUnit);
    case "kingaku":
      return calcKingaku(total, members, remainderMemberId);
  }
}
