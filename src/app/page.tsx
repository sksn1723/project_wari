import WarikanApp from "@/components/WarikanApp";

export default function Home() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-gray-800">ワリカン</h1>
      <p className="mb-6 text-sm text-gray-400">
        支払いを登録して、割り勘を計算しましょう
      </p>
      <WarikanApp />
    </div>
  );
}
