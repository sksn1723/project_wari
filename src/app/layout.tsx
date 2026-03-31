import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ワリカン - 割り勘計算アプリ",
  description: "簡単に割り勘の計算ができるWebアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
