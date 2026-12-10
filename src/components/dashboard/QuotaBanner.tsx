'use client';

import React, { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useBook } from '@/context/BookContext';

export default function QuotaBanner() {
  const { quotaStatus, refreshQuota } = useBook();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await refreshQuota();
    setRefreshing(false);
  };

  if (!quotaStatus) {
    return (
      <div className="clay-card px-5 py-3.5 bg-[#F3EEE2]/70 flex items-center justify-between gap-4">
        <div className="h-5 w-64 bg-white/80 rounded-lg animate-pulse" />
        <div className="h-5 w-32 bg-white/80 rounded-lg animate-pulse" />
      </div>
    );
  }

  const ratio =
    quotaStatus.dailyLimit > 0
      ? Math.max(0, Math.min(100, (quotaStatus.remaining / quotaStatus.dailyLimit) * 100))
      : 0;
  const isLow = quotaStatus.remaining <= 5;

  return (
    <section
      aria-label="오늘의 AI 교구 사용 안내"
      className="clay-card px-5 py-4 bg-[#FAF7F0] flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-2xl bg-[#FFF4C7] border-2 border-[#1F352E] flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-[#1F352E]" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="font-jua text-base text-[#1F352E]">
              오늘 무료 AI 삽화 남은 횟수{' '}
              <span
                className={`tabular-nums ${
                  isLow ? 'text-[#C94C3B]' : 'text-[#1F6E52]'
                }`}
              >
                {quotaStatus.remaining} / {quotaStatus.dailyLimit}회
              </span>
            </p>
            <span className="text-[13px] font-noto text-[#52665E] tabular-nums">
              {quotaStatus.kstDate} (KST 기준)
            </span>
          </div>
          <p className="text-[13px] font-noto text-[#52665E] truncate">
            활성 모델: 표지 {quotaStatus.models.imageModel} · 동화 낭독{' '}
            {quotaStatus.models.ttsModel} · 놀이 발문 {quotaStatus.models.textModel}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div
          className="w-32 sm:w-40 h-3 bg-white border-2 border-[#1F352E] rounded-full overflow-hidden"
          aria-hidden="true"
        >
          <div
            className={`h-full transition-[width] duration-300 ${
              isLow ? 'bg-[#E86A58]' : 'bg-[#3DA882]'
            }`}
            style={{ width: `${ratio}%` }}
          />
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          aria-label="AI 무료 횟수 새로고침"
          className="clay-button px-3 py-1.5 bg-white text-[#1F352E] font-jua text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>새로고침</span>
        </button>
      </div>
    </section>
  );
}
