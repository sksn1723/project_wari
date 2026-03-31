/** 計算モード */
export type CalcMode = "kikkari" | "kicchiri" | "kingaku";

/** スライダーの段階（5段階） */
export const RATIO_STEPS = [
  { label: "少なめ", value: 0.5 },
  { label: "やや少", value: 0.75 },
  { label: "普通", value: 1.0 },
  { label: "やや多", value: 1.5 },
  { label: "多め", value: 2.0 },
] as const;

export type RatioStepIndex = 0 | 1 | 2 | 3 | 4;

/** きっかりモードの丸め単位 */
export type RoundUnit = 500 | 1000;

export interface Member {
  id: string;
  name: string;
  /** きっかり/きっちりモードで使う比率（RATIO_STEPS のいずれか） */
  ratioStep: RatioStepIndex;
  /** 金額指定モードで使う固定金額（null なら自動計算対象） */
  fixedAmount: number | null;
  /** 支払い済みかどうか */
  paid: boolean;
}

export interface PaymentEvent {
  id: string;
  /** 支払い内容の説明 */
  description: string;
  /** 合計金額 */
  totalAmount: number;
  /** 支払い代表者（立て替えた人）のメンバーID */
  paidByMemberId: string;
  /** 端数を負担するメンバーのID（null = 最も比率が低い人が自動選択） */
  remainderMemberId: string | null;
  /** 計算モード */
  calcMode: CalcMode;
  /** きっかりモードの丸め単位 */
  roundUnit: RoundUnit;
  /** このイベントに参加するメンバーのリスト */
  members: Member[];
  /** 計算結果 */
  results: MemberResult[];
  /** 作成日時 */
  createdAt: string;
}

export interface MemberResult {
  memberId: string;
  memberName: string;
  amount: number;
  paid: boolean;
  isRemainder: boolean;
}

/** localStorage に保存する全体データ */
export interface AppData {
  events: PaymentEvent[];
}

/** 旧型定義（グループ精算用に残す） */
export interface Settlement {
  from: string;
  to: string;
  amount: number;
}
