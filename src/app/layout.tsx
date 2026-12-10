import type { Metadata } from 'next';
import './globals.css';
import { BookProvider } from '@/context/BookContext';

export const metadata: Metadata = {
  title: '아이그림책 숲 | 우리 아이 독서 성장 & AI 누리과정 교구',
  description:
    '유아 그림책 독서 기록과 지혜의 나무 성장, AI 동화 표지 일러스트, 한국어 음성 낭독 및 누리과정 놀이 발문을 한곳에 모은 유치원·가정 연계 아틀리에',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;700&display=swap"
        />
      </head>
      <body className="atelier-grid-bg text-[#1F352E] antialiased min-h-dvh flex flex-col">
        <BookProvider>{children}</BookProvider>
      </body>
    </html>
  );
}
