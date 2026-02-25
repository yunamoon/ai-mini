import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AX 미니",
  description: "캘린더 기반 업무 관리 플랫폼"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
