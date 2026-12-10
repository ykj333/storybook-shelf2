'use client';

import React, { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import type { Book } from '@/types/storybook';
import { getKstDateString } from '@/lib/aiConfig';
import { getProfileTheme } from '@/lib/themeColors';

export interface MonthlyBucket {
  key: string; // YYYY-MM
  year: number;
  month: number; // 1..12
  label: string; // e.g. '12월'
  shortYearMonth: string; // e.g. '26.12'
  count: number;
  isCurrentMonth: boolean;
}

export function getRecentKstMonths(
  monthCount = 6,
  referenceDate: Date = new Date()
): Omit<MonthlyBucket, 'count'>[] {
  const kstToday = getKstDateString(referenceDate);
  const [yearStr, monthStr] = kstToday.split('-');
  const currentYear = Number.parseInt(yearStr, 10) || 2026;
  const currentMonth = Number.parseInt(monthStr, 10) || 1;
  const currentKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;

  const safeCount = Math.max(1, monthCount);
  const buckets: Omit<MonthlyBucket, 'count'>[] = [];

  for (let offset = safeCount - 1; offset >= 0; offset--) {
    const totalMonths = currentYear * 12 + (currentMonth - 1) - offset;
    const year = Math.floor(totalMonths / 12);
    const month = (((totalMonths % 12) + 12) % 12) + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;

    buckets.push({
      key,
      year,
      month,
      label: `${month}월`,
      shortYearMonth: `${String(year).slice(-2)}.${String(month).padStart(2, '0')}`,
      isCurrentMonth: key === currentKey,
    });
  }

  return buckets;
}

export function buildMonthlyCompletionSeries(
  books: Book[],
  monthCount = 6,
  referenceDate: Date = new Date()
): MonthlyBucket[] {
  const baseMonths = getRecentKstMonths(monthCount, referenceDate);
  const counts = new Map<string, number>();

  for (const bucket of baseMonths) {
    counts.set(bucket.key, 0);
  }

  for (const book of books) {
    if (book.status !== 'completed') continue;
    const rawDate = typeof book.completedDate === 'string' ? book.completedDate.trim() : '';
    const monthKey = rawDate.slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(monthKey) && counts.has(monthKey)) {
      counts.set(monthKey, (counts.get(monthKey) ?? 0) + 1);
    }
  }

  return baseMonths.map((bucket) => ({
    ...bucket,
    count: counts.get(bucket.key) ?? 0,
  }));
}

interface MonthlyTrendChartProps {
  completedBooks: Book[];
  profileColor?: string;
}

export default function MonthlyTrendChart({
  completedBooks,
  profileColor,
}: MonthlyTrendChartProps) {
  const theme = getProfileTheme(profileColor);

  const series = useMemo(
    () => buildMonthlyCompletionSeries(completedBooks, 6),
    [completedBooks]
  );

  const maxVal = useMemo(
    () => Math.max(...series.map((item) => item.count), 4),
    [series]
  );

  const totalSixMonths = useMemo(
    () => series.reduce((sum, item) => sum + item.count, 0),
    [series]
  );

  const rangeText =
    series.length > 0
      ? `${series[0].key} ~ ${series[series.length - 1].key}`
      : '';

  const completedWithoutDateCount = useMemo(
    () =>
      completedBooks.filter(
        (b) =>
          b.status === 'completed' &&
          !/^\d{4}-\d{2}/.test((b.completedDate || '').trim())
      ).length,
    [completedBooks]
  );

  return (
    <section
      aria-labelledby="monthly-trend-heading"
      className="clay-card p-6 flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3
            id="monthly-trend-heading"
            className="text-lg md:text-xl font-jua text-[#1F352E] flex items-center gap-2"
          >
            <Calendar className="w-5 h-5 text-[#4EA5C8] shrink-0" />
            <span>최근 6개월 완독 추이</span>
          </h3>
          <p className="text-xs md:text-sm font-noto text-[#52665E] mt-1 tabular-nums">
            한국 시간(KST) 기준 · {rangeText}
          </p>
        </div>

        <div
          className={`px-3.5 py-1.5 rounded-full text-sm font-jua tabular-nums ${theme.pill}`}
        >
          6개월 합계 {totalSixMonths}권
        </div>
      </div>

      {/* 차트 플롯 영역: 각 막대 위 별도 공간에 수치를 고정 배치해 0~1권에서도 글자가 잘리지 않음 */}
      <div className="bg-[#FAF7F0] border-2 border-[#1F352E]/15 rounded-2xl px-3 sm:px-5 pt-5 pb-4">
        <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end">
          {series.map((bucket) => {
            const barHeightPct =
              bucket.count === 0
                ? 0
                : Math.max(18, Math.round((bucket.count / maxVal) * 100));

            return (
              <div
                key={bucket.key}
                className="flex flex-col items-center min-w-0"
              >
                {/* 막대 상단 고정 수치 배지 */}
                <div className="mb-2 h-7 flex items-center justify-center">
                  <span
                    className={`inline-flex items-center justify-center px-2 py-0.5 rounded-lg text-xs sm:text-sm font-jua tabular-nums border-2 whitespace-nowrap ${
                      bucket.count > 0
                        ? 'bg-[#FFF4C7] text-[#1F352E] border-[#1F352E]'
                        : 'bg-white text-[#52665E] border-[#1F352E]/20'
                    }`}
                  >
                    {bucket.count}권
                  </span>
                </div>

                {/* 막대 트랙 */}
                <div className="w-full h-40 sm:h-44 flex items-end justify-center px-1">
                  {bucket.count > 0 ? (
                    <div
                      style={{ height: `${barHeightPct}%` }}
                      className={`w-full max-w-[46px] rounded-t-xl border-2 border-[#1F352E] shadow-[2px_0px_0_rgba(31,53,46,0.18)] relative overflow-hidden transition-[height] duration-300 ${
                        bucket.isCurrentMonth ? theme.bg : 'bg-[#F4B942]'
                      }`}
                      role="img"
                      aria-label={`${bucket.key} 완독 ${bucket.count}권`}
                    >
                      <svg
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <pattern
                            id={`stripe-${bucket.key}`}
                            width="8"
                            height="8"
                            patternUnits="userSpaceOnUse"
                            patternTransform="rotate(45)"
                          >
                            <line
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="8"
                              stroke="#FFFFFF"
                              strokeWidth="3"
                            />
                          </pattern>
                        </defs>
                        <rect
                          width="100%"
                          height="100%"
                          fill={`url(#stripe-${bucket.key})`}
                        />
                      </svg>
                    </div>
                  ) : (
                    <div
                      className="w-full max-w-[46px] h-2 rounded-t-md bg-[#E7E0CF] border-2 border-b-0 border-dashed border-[#1F352E]/30"
                      role="img"
                      aria-label={`${bucket.key} 완독 0권`}
                    />
                  )}
                </div>

                {/* 기준선 */}
                <div className="w-full border-t-2 border-[#1F352E]" />

                {/* 월 라벨 */}
                <div className="mt-2.5 flex flex-col items-center gap-0.5">
                  <span
                    className={`px-2 py-0.5 rounded-lg text-xs sm:text-sm font-jua whitespace-nowrap ${
                      bucket.isCurrentMonth
                        ? 'bg-[#1F352E] text-white'
                        : 'text-[#1F352E]'
                    }`}
                  >
                    {bucket.label}
                  </span>
                  <span className="text-[11px] font-noto text-[#52665E] tabular-nums hidden sm:inline">
                    {bucket.shortYearMonth}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs font-noto text-[#52665E] mt-4 leading-relaxed">
        * 동화책 상세 정보에서 &lsquo;완독한 날짜&rsquo;를 저장하면 해당 월의 독서 막대에 자동으로 반영됩니다.
        {completedWithoutDateCount > 0 && (
          <span className="ml-1 text-[#1F352E] font-medium tabular-nums">
            (현재 완독일 미입력 도서 {completedWithoutDateCount}권 제외)
          </span>
        )}
      </p>
    </section>
  );
}
