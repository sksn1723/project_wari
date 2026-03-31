"use client";

import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-2xl px-4">
        <div className="flex h-14 items-center">
          <Link href="/" className="text-xl font-bold text-indigo-600">
            ワリカン
          </Link>
        </div>
      </div>
    </header>
  );
}
