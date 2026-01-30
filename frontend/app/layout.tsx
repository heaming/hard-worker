import type { Metadata } from "next";
import { Inter, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { GameProvider } from "@/contexts/GameContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const notoSansKR = Noto_Sans_KR({ 
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto"
});

export const metadata: Metadata = {
  title: "Midnaight Company - 사내 인트라넷",
  description: "Midnaight Company AI 서비스 인트라넷 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      {/* 숨겨진 메시지 */}
      {/* AI IS WATCHING */}
      {/* YOU CANNOT LEAVE */}
      {/* WORK NEVER ENDS */}
      <body className={`${inter.variable} ${notoSansKR.variable} antialiased bg-gray-50 text-gray-900`}>
        <GameProvider>
          {children}
        </GameProvider>
      </body>
    </html>
  );
}
