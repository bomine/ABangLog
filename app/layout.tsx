import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A Bang Log",
  description: "개인/소규모 방탈출 기록 MVP"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
