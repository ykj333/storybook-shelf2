import type { Metadata } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { BookProvider } from "@/context/BookContext";

const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jua",
});

const notoSansKr = Noto_Sans_KR({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  title: "아이그림책 숲 | 우리 아이 그림 동화책 독서 기록기",
  description: "우리 아이의 그림 동화책 읽기 여정을 아름다운 나무의 성장과 함께 예쁘게 기록해보세요.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${jua.variable} ${notoSansKr.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-noto bg-brand-cream text-brand-text" suppressHydrationWarning>
        <BookProvider>
          {children}
        </BookProvider>
      </body>
    </html>
  );
}


