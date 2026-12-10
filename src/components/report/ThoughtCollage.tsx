'use client';

import React from 'react';
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { Book, ChildProfile } from '@/types/storybook';
import { useStoryVoice } from '@/hooks/useStoryVoice';

interface ThoughtCollageProps {
  books: Book[];
  profile: ChildProfile;
}

const STICKY_NOTE_STYLES = [
  {
    bg: 'bg-[#FFF4C7]',
    pin: 'bg-[#E86A58]',
    tilt: 'md:-rotate-1 motion-reduce:rotate-0',
  },
  {
    bg: 'bg-[#FFE0DC]',
    pin: 'bg-[#4EA5C8]',
    tilt: 'md:rotate-1 motion-reduce:rotate-0',
  },
  {
    bg: 'bg-[#DCF2F7]',
    pin: 'bg-[#F4B942]',
    tilt: 'md:-rotate-[0.8deg] motion-reduce:rotate-0',
  },
  {
    bg: 'bg-[#EFE8FA]',
    pin: 'bg-[#3DA882]',
    tilt: 'md:rotate-[0.8deg] motion-reduce:rotate-0',
  },
];

export default function ThoughtCollage({ books, profile }: ThoughtCollageProps) {
  const { speak, stop, activeKey, loadingKey, error, clearError } =
    useStoryVoice();

  const collageItems = books.filter(
    (book) => typeof book.childReview === 'string' && book.childReview.trim().length > 0
  );

  const handleToggleVoice = (book: Book) => {
    const key = `collage-${book.id}`;
    if (activeKey === key || loadingKey === key) {
      stop();
      return;
    }
    const voice = book.ttsVoice || 'Kore';
    void speak(
      key,
      book.childReview.trim(),
      voice,
      '따뜻하고 생동감 있는 동화 낭독 톤으로 천천히 또렷하게 읽어주세요'
    );
  };

  return (
    <section
      aria-labelledby="thought-collage-heading"
      className="clay-card bg-[#FBF4DF] p-6 md:p-8 relative overflow-hidden"
    >
      {/* 코르크/나무 보드판 헤더 */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3
            id="thought-collage-heading"
            className="text-xl font-jua text-[#1F352E] flex items-center gap-2"
          >
            <MessageCircle className="w-5 h-5 text-[#E86A58] shrink-0" />
            <span>{profile.name}의 생각 콜라주 보드</span>
          </h3>
          <p className="text-xs md:text-sm font-noto text-[#52665E] mt-1">
            그림책을 읽고 남긴 생생한 말 한마디를 메모지에 모아, 목소리로 다시 들을 수 있어요.
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-full border-2 border-[#1F352E] bg-white text-sm font-jua text-[#1F352E] tabular-nums">
          기록된 생각 {collageItems.length}개
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#1F352E] bg-[#FFE0DC] px-4 py-3 text-sm font-noto text-[#1F352E]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-[#B54132] shrink-0" />
            <span className="truncate sm:whitespace-normal">{error}</span>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="p-1 rounded-lg hover:bg-white/60 transition-colors shrink-0"
            aria-label="음성 안내 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {collageItems.length === 0 ? (
        <div className="bg-white/85 border-2 border-dashed border-[#1F352E]/30 px-6 py-12 rounded-2xl text-center">
          <MessageCircle className="w-11 h-11 text-[#52665E]/50 mx-auto mb-3" />
          <h4 className="font-jua text-lg text-[#1F352E]">
            아직 보드에 붙은 생각 메모가 없어요
          </h4>
          <p className="text-sm font-noto text-[#52665E] max-w-md mx-auto leading-relaxed mt-2">
            책장 탭에서 동화책 카드를 열어 &lsquo;우리 아이 생생 한마디&rsquo;를 남기면 이곳에 따뜻한 메모지가 하나씩 붙습니다.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collageItems.map((item, idx) => {
            const noteStyle = STICKY_NOTE_STYLES[idx % STICKY_NOTE_STYLES.length];
            const noteKey = `collage-${item.id}`;
            const isPlaying = activeKey === noteKey;
            const isLoading = loadingKey === noteKey;

            return (
              <article
                key={item.id}
                className={`${noteStyle.bg} ${noteStyle.tilt} border-2 border-[#1F352E] rounded-2xl p-5 shadow-[0_4px_0_#1F352E] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
              >
                <div>
                  {/* 압정 핀 */}
                  <div
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 ${noteStyle.pin} border-2 border-[#1F352E] rounded-full mx-auto mb-3.5`}
                  />

                  <blockquote className="font-jua text-base text-[#1F352E] leading-relaxed text-center px-1">
                    &ldquo;{item.childReview.trim()}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-5 pt-3 border-t border-[#1F352E]/15 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-noto text-[#52665E]">
                    <span className="font-bold text-[#1F352E] truncate">
                      📖 {item.title}
                    </span>
                    <span className="shrink-0 whitespace-nowrap">
                      {profile.avatar} {profile.name}의 말
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleVoice(item)}
                    aria-pressed={isPlaying}
                    className={`w-full clay-button px-3.5 py-2 text-sm font-jua flex items-center justify-center gap-2 whitespace-nowrap ${
                      isPlaying
                        ? 'bg-[#1F352E] text-white'
                        : 'bg-white text-[#1F352E] hover:bg-[#FAF7F0]'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>목소리 준비 중...</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>듣기 멈춤</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-[#E86A58]" />
                        <span>말한마디 들어보기 🔊</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
