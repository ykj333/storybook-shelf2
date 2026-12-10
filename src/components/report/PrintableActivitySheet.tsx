'use client';

import React from 'react';
import type { AiReadingGuide, Book, ChildProfile } from '@/types/storybook';
import { getKstDateString } from '@/lib/aiConfig';
import { normalizeAiReadingGuide } from '@/lib/seedData';

export interface TreeStageInfo {
  stageName: string;
  emoji: string;
  summary: string;
}

export function getTreeStageInfo(completedCount: number): TreeStageInfo {
  if (completedCount >= 6) {
    return {
      stageName: '반짝이는 별나무 단계',
      emoji: '🌟',
      summary: '그림책의 지혜가 별처럼 빛나는 풍성한 독서 나무로 자랐어요.',
    };
  }
  if (completedCount >= 3) {
    return {
      stageName: '푸른 숲나무 단계',
      emoji: '🌳',
      summary: '꾸준한 독서 습관으로 튼튼한 가지와 푸른 잎이 무성해졌어요.',
    };
  }
  if (completedCount >= 1) {
    return {
      stageName: '아기 새싹 단계',
      emoji: '🌿',
      summary: '첫 완독의 기쁨으로 파릇한 새싹이 힘차게 돋아났어요.',
    };
  }
  return {
    stageName: '작은 씨앗 단계',
    emoji: '🌱',
    summary: '첫 동화책을 완독하면 씨앗이 싹트기 시작해요.',
  };
}

interface PrintableActivitySheetProps {
  profile: ChildProfile;
  books: Book[];
  completedBooks: Book[];
  previewOpen?: boolean;
}

interface GuideEntry {
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  guide: AiReadingGuide;
}

export default function PrintableActivitySheet({
  profile,
  books,
  completedBooks,
  previewOpen = false,
}: PrintableActivitySheetProps) {
  const todayKst = getKstDateString();
  const stage = getTreeStageInfo(completedBooks.length);

  const ratedBooks = completedBooks.filter((b) => b.rating > 0);
  const averageRatingText =
    completedBooks.length === 0 || ratedBooks.length === 0
      ? '기록된 평점 없음'
      : `${(
          ratedBooks.reduce((sum, b) => sum + b.rating, 0) / ratedBooks.length
        ).toFixed(1)} / 5.0`;

  const savedQuotes = books.filter(
    (b) => typeof b.childReview === 'string' && b.childReview.trim().length > 0
  );

  const guideEntries: GuideEntry[] = books
    .map((book) => {
      const normalized = normalizeAiReadingGuide(book.aiQuestions);
      if (!normalized) return null;
      return {
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
        guide: normalized,
      };
    })
    .filter((entry): entry is GuideEntry => entry !== null);

  return (
    <section
      aria-label="가정연계 독서 성장 포트폴리오 및 누리과정 활동지"
      className={
        previewOpen
          ? 'block mt-8 print:block print:mt-0'
          : 'hidden print:block'
      }
    >
      <div className="bg-white border-2 border-[#1F352E] rounded-3xl print:rounded-xl p-6 sm:p-8 print:p-6 space-y-6 text-[#1F352E]">
        {/* 인쇄물 상단 헤더 */}
        <header className="border-b-2 border-[#1F352E] pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-jua text-[#52665E]">
              아이그림책 숲 · 유치원 · 가정연계 누리과정 교구 활동지
            </p>
            <h2 className="text-2xl font-jua text-[#1F352E] mt-1">
              {profile.avatar} {profile.name} 어린이 독서 성장 포트폴리오
            </h2>
            <p className="text-sm font-noto text-[#52665E] mt-1">
              {profile.ageGroup} · {profile.className} | 성장 단계:{' '}
              <strong className="text-[#1F352E]">
                {stage.emoji} {stage.stageName}
              </strong>
            </p>
          </div>

          <div className="text-right text-xs font-noto text-[#52665E] tabular-nums">
            <p className="font-jua text-sm text-[#1F352E]">발행일(KST)</p>
            <p>{todayKst}</p>
          </div>
        </header>

        {/* 핵심 성장 지표 요약 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 break-inside-avoid">
          <div className="border-2 border-[#1F352E] rounded-xl bg-[#FAF7F0] p-3">
            <p className="text-xs font-noto text-[#52665E]">독서 나무 단계</p>
            <p className="text-base font-jua mt-0.5">
              {stage.emoji} {stage.stageName}
            </p>
          </div>
          <div className="border-2 border-[#1F352E] rounded-xl bg-[#FAF7F0] p-3">
            <p className="text-xs font-noto text-[#52665E]">완독 / 전체 도서</p>
            <p className="text-base font-jua mt-0.5 tabular-nums">
              {completedBooks.length}권 / {books.length}권
            </p>
          </div>
          <div className="border-2 border-[#1F352E] rounded-xl bg-[#FAF7F0] p-3">
            <p className="text-xs font-noto text-[#52665E]">평균 하트 선호도</p>
            <p className="text-base font-jua mt-0.5 tabular-nums">
              {averageRatingText}
            </p>
          </div>
          <div className="border-2 border-[#1F352E] rounded-xl bg-[#FAF7F0] p-3">
            <p className="text-xs font-noto text-[#52665E]">아이의 말 기록</p>
            <p className="text-base font-jua mt-0.5 tabular-nums">
              {savedQuotes.length}개
            </p>
          </div>
        </div>

        {/* 완독한 그림책 목록 */}
        <div className="space-y-2.5 break-inside-avoid">
          <h3 className="text-base font-jua text-[#1F352E] flex items-center gap-1.5">
            <span>📚</span>
            <span>완독한 그림책 기록</span>
          </h3>

          {completedBooks.length === 0 ? (
            <p className="text-sm font-noto text-[#52665E] border border-dashed border-[#1F352E]/35 rounded-xl p-4">
              아직 완독으로 기록된 그림책이 없습니다. 아이와 함께 첫 그림책을 끝까지 읽고 완독일과 하트를 남겨보세요.
            </p>
          ) : (
            <div className="border-2 border-[#1F352E] rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm font-noto border-collapse">
                <thead>
                  <tr className="bg-[#FAF7F0] border-b-2 border-[#1F352E]">
                    <th className="py-2 px-3 font-jua text-[#1F352E]">책 제목</th>
                    <th className="py-2 px-3 font-jua text-[#1F352E]">작가</th>
                    <th className="py-2 px-3 font-jua text-[#1F352E]">완독일</th>
                    <th className="py-2 px-3 font-jua text-[#1F352E]">선호도</th>
                  </tr>
                </thead>
                <tbody>
                  {completedBooks.map((book) => (
                    <tr
                      key={book.id}
                      className="border-t border-[#1F352E]/20"
                    >
                      <td className="py-2 px-3 font-medium text-[#1F352E]">
                        {book.title}
                      </td>
                      <td className="py-2 px-3 text-[#52665E]">
                        {book.author || '작가 미상'}
                      </td>
                      <td className="py-2 px-3 text-[#52665E] tabular-nums">
                        {book.completedDate || '날짜 미기록'}
                      </td>
                      <td className="py-2 px-3 text-[#1F352E] tabular-nums">
                        {book.rating > 0 ? `♥ ${book.rating} / 5` : '평점 없음'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 우리 아이 생생 말 한마디 */}
        <div className="space-y-2.5 break-inside-avoid">
          <h3 className="text-base font-jua text-[#1F352E] flex items-center gap-1.5">
            <span>💬</span>
            <span>우리 아이 생생 말 한마디</span>
          </h3>

          {savedQuotes.length === 0 ? (
            <p className="text-sm font-noto text-[#52665E] border border-dashed border-[#1F352E]/35 rounded-xl p-4">
              기록된 아이의 소감이 아직 없습니다.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {savedQuotes.map((book) => (
                <div
                  key={book.id}
                  className="border-2 border-[#1F352E] rounded-xl bg-[#FFF4C7]/60 p-3.5"
                >
                  <p className="font-jua text-sm text-[#1F352E] leading-relaxed">
                    &ldquo;{book.childReview.trim()}&rdquo;
                  </p>
                  <p className="text-xs font-noto text-[#52665E] mt-1.5">
                    — 『{book.title}』을(를) 보고 {profile.name} 어린이
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI 누리과정 가정연계 발문 & 놀이 활동 */}
        <div className="space-y-3">
          <h3 className="text-base font-jua text-[#1F352E] flex items-center gap-1.5">
            <span>🎨</span>
            <span>누리과정 가정연계 발문 및 놀이 교구 활동</span>
          </h3>

          {guideEntries.length === 0 ? (
            <div className="border-2 border-[#1F352E] rounded-xl bg-[#ECF9F3] p-4 space-y-2 break-inside-avoid">
              <p className="font-jua text-sm text-[#1F352E]">
                가정연계 기본 놀이 가이드: 등장인물과 마음 나누기
              </p>
              <ul className="list-disc list-inside text-sm font-noto text-[#1F352E] space-y-1">
                <li>
                  오늘 읽은 그림책에서 가장 기억에 남는 장면은 무엇이었나요?
                </li>
                <li>
                  주인공 친구에게 따뜻한 응원 편지를 말로 전한다면 어떤 말을 하고 싶나요?
                </li>
                <li>
                  책장 상세 창에서 &lsquo;AI 누리과정 발문 &amp; 놀이 교구 만들기&rsquo;를 누르면 책별 맞춤 활동지가 이곳에 자동으로 추가됩니다.
                </li>
              </ul>
            </div>
          ) : (
            <div className="space-y-3">
              {guideEntries.map(({ bookId, bookTitle, bookAuthor, guide }) => (
                <div
                  key={bookId}
                  className="border-2 border-[#1F352E] rounded-xl bg-[#FAF7F0] p-4 space-y-2.5 break-inside-avoid"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F352E]/15 pb-2">
                    <h4 className="font-jua text-base text-[#1F352E]">
                      📖 『{bookTitle}』 ({bookAuthor || '작가 미상'})
                    </h4>
                    {guide.activityTitle && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#D5F3E6] border border-[#1F352E] text-xs font-jua text-[#1F352E]">
                        놀이 교구: {guide.activityTitle}
                      </span>
                    )}
                  </div>

                  {guide.questions.length > 0 && (
                    <div>
                      <p className="text-xs font-jua text-[#52665E] mb-1">
                        함께 나누는 누리과정 발문
                      </p>
                      <ol className="list-decimal list-inside text-sm font-noto text-[#1F352E] space-y-1">
                        {guide.questions.map((q, idx) => (
                          <li key={idx}>{q}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {guide.activityDesc && (
                    <div className="bg-white border border-[#1F352E]/25 rounded-lg p-3">
                      <p className="text-xs font-jua text-[#1F352E]">
                        확장 놀이 활동 안내
                      </p>
                      <p className="text-sm font-noto text-[#52665E] mt-1 leading-relaxed">
                        {guide.activityDesc}
                      </p>
                    </div>
                  )}

                  {guide.fairyLetter && (
                    <div className="bg-[#EFE8FA]/70 border border-[#1F352E]/25 rounded-lg p-3">
                      <p className="text-xs font-jua text-[#5E4182]">
                        🧚‍♀️ 책 요정의 칭찬 편지
                      </p>
                      <p className="text-sm font-noto text-[#1F352E] mt-1 leading-relaxed">
                        {guide.fairyLetter}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 교실/가정 공동 기록 스케치 & 칭찬 도장 칸 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 break-inside-avoid">
          <div className="sm:col-span-2 border-2 border-dashed border-[#1F352E]/50 rounded-xl p-4 min-h-[110px] flex flex-col justify-between">
            <p className="text-xs font-jua text-[#52665E]">
              ✏️ {profile.name} 어린이의 상상 그림 / 생각 메모 공간
            </p>
            <p className="text-[11px] font-noto text-[#52665E]/80 text-right">
              인쇄 후 색연필이나 스티커로 자유롭게 꾸며보세요.
            </p>
          </div>

          <div className="border-2 border-[#1F352E] rounded-xl p-4 min-h-[110px] flex flex-col justify-between bg-[#FFF4C7]/40">
            <p className="text-xs font-jua text-[#1F352E]">
              🏅 선생님 · 부모님 칭찬 도장
            </p>
            <div className="text-xs font-noto text-[#52665E] space-y-1">
              <p>확인자: _______________</p>
              <p>응원 한마디: ___________</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
