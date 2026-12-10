'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Heart,
  KeyRound,
  Loader2,
  Mic,
  MicOff,
  Palette,
  Save,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useBook } from '@/context/BookContext';
import { useStoryVoice } from '@/hooks/useStoryVoice';
import { PRESET_COVERS, normalizeAiReadingGuide } from '@/lib/seedData';
import type {
  AiReadingGuide,
  Book,
  BookStatus,
  ChildProfile,
  IllustrationStyle,
  TtsVoice,
} from '@/types/storybook';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import VoicePlayButton from '@/components/common/VoicePlayButton';

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBook: Book | null;
}

const STYLE_OPTIONS: { value: IllustrationStyle; label: string }[] = [
  { value: 'watercolor', label: '수채화' },
  { value: 'crayon', label: '크레파스' },
  { value: 'pastel', label: '파스텔' },
  { value: 'collage', label: '종이콜라주' },
];

const VOICE_OPTIONS: { value: TtsVoice; label: string; desc: string }[] = [
  { value: 'Kore', label: '다정한 선생님', desc: '차분하고 따뜻한 유치원 낭독' },
  { value: 'Puck', label: '발랄한 친구', desc: '생기 있고 밝은 동화 목소리' },
  { value: 'Aoede', label: '포근한 엄마', desc: '잠자리 동화처럼 포근한 톤' },
];

function getTodayKst(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getInitialUserKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem('storybook_gemini_api_key') || '';
  } catch {
    return '';
  }
}

export default function BookModal({ isOpen, onClose, selectedBook }: BookModalProps) {
  const { currentProfile } = useBook();

  if (!isOpen || !currentProfile) return null;

  return (
    <BookModalContent
      key={selectedBook ? `edit-${selectedBook.id}` : 'create-new'}
      selectedBook={selectedBook}
      currentProfile={currentProfile}
      onClose={onClose}
    />
  );
}

interface BookModalContentProps {
  selectedBook: Book | null;
  currentProfile: ChildProfile;
  onClose: () => void;
}

function BookModalContent({
  selectedBook,
  currentProfile,
  onClose,
}: BookModalContentProps) {
  const { addBook, updateBook, deleteBook, quotaStatus, refreshQuota } = useBook();
  const voiceController = useStoryVoice();
  const { stop: stopVoice, cancelRecording } = voiceController;

  const isEdit = Boolean(selectedBook);
  const initialCover = selectedBook?.coverUrl || '/covers/cloud_bread.png';

  // 기본 도서 정보 (key 기반 마운트로 초기값 깔끔하게 설정)
  const [title, setTitle] = useState(selectedBook?.title || '');
  const [author, setAuthor] = useState(selectedBook?.author || '');
  const [status, setStatus] = useState<BookStatus>(selectedBook?.status || 'wish');
  const [rating, setRating] = useState(selectedBook?.rating || 5);
  const [coverUrl, setCoverUrl] = useState(initialCover);
  const [coverStatus, setCoverStatus] = useState<'loading' | 'loaded' | 'error'>(
    initialCover ? 'loading' : 'error'
  );
  const [review, setReview] = useState(selectedBook?.review || '');
  const [childReview, setChildReview] = useState(selectedBook?.childReview || '');
  const [ttsVoice, setTtsVoice] = useState<TtsVoice>(() =>
    selectedBook?.ttsVoice === 'Puck' || selectedBook?.ttsVoice === 'Aoede'
      ? selectedBook.ttsVoice
      : 'Kore'
  );
  const [startDate, setStartDate] = useState(selectedBook?.startDate || '');
  const [completedDate, setCompletedDate] = useState(selectedBook?.completedDate || '');
  const [readingGuide, setReadingGuide] = useState<AiReadingGuide | null>(() =>
    selectedBook ? normalizeAiReadingGuide(selectedBook.aiQuestions) : null
  );

  // 표지 URL & AI 표지 제작기 상태
  const [customCoverOpen, setCustomCoverOpen] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState(
    initialCover.startsWith('http') ? initialCover : ''
  );
  const [illustrationStyle, setIllustrationStyle] =
    useState<IllustrationStyle>('watercolor');
  const [scenePrompt, setScenePrompt] = useState('');
  const [generatingCover, setGeneratingCover] = useState(false);
  const [coverAiMessage, setCoverAiMessage] = useState<string | null>(null);
  const [coverAiError, setCoverAiError] = useState<string | null>(null);

  // 선택적 개인 API 키
  const [personalKeyOpen, setPersonalKeyOpen] = useState(false);
  const [userApiKey, setUserApiKey] = useState(getInitialUserKey);

  // AI 누리과정 발문 & 놀이 교구 생성 상태
  const [generatingGuide, setGeneratingGuide] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);
  const [guideModelUsed, setGuideModelUsed] = useState<string | null>(null);

  // 저장/삭제 확인 다이얼로그
  const [saving, setSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    return () => {
      stopVoice();
      cancelRecording();
    };
  }, [stopVoice, cancelRecording]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleteDialogOpen && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteDialogOpen, saving, onClose]);

  const updateCoverPreview = (nextUrl: string) => {
    setCoverUrl(nextUrl);
    setCoverStatus(nextUrl.trim() ? 'loading' : 'error');
  };

  const handlePersonalKeyChange = (value: string) => {
    setUserApiKey(value);
    if (typeof window !== 'undefined') {
      try {
        if (value.trim()) {
          window.localStorage.setItem('storybook_gemini_api_key', value.trim());
        } else {
          window.localStorage.removeItem('storybook_gemini_api_key');
        }
      } catch {
        // Ignore storage write failure
      }
    }
  };

  const handleStatusChange = (newStatus: BookStatus) => {
    setStatus(newStatus);
    const today = getTodayKst();

    if (newStatus === 'reading') {
      if (!startDate) setStartDate(today);
      setCompletedDate('');
    } else if (newStatus === 'completed') {
      if (!startDate) setStartDate(today);
      if (!completedDate) setCompletedDate(today);
    } else {
      setStartDate('');
      setCompletedDate('');
    }
  };

  const handleGenerateIllustration = async () => {
    if (generatingCover) return;
    const effectiveTitle = title.trim();
    const effectivePrompt = scenePrompt.trim();

    if (!effectiveTitle && !effectivePrompt) {
      setCoverAiError('그림책 제목이나 원하는 장면 설명을 먼저 적어 주세요.');
      return;
    }

    setGeneratingCover(true);
    setCoverAiError(null);
    setCoverAiMessage(null);

    try {
      const response = await fetch('/api/generate-illustration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: effectiveTitle,
          author: author.trim(),
          topic: effectiveTitle || effectivePrompt,
          style: illustrationStyle,
          customPrompt: effectivePrompt,
          ...(userApiKey.trim() ? { userApiKey: userApiKey.trim() } : {}),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        imageUrl?: string;
        modelUsed?: string;
        styleLabel?: string;
        error?: string;
        message?: string;
      } | null;

      if (!response.ok || !data?.success || !data.imageUrl) {
        setCoverAiError(
          data?.message || data?.error || 'AI 표지 일러스트 생성에 실패했습니다.'
        );
        return;
      }

      updateCoverPreview(data.imageUrl);
      setCustomCoverOpen(false);
      setCoverAiMessage(
        `${data.styleLabel || '동화'} 표지가 완성되었어요 (${data.modelUsed || 'Gemini'}).`
      );
      await refreshQuota();
    } catch {
      setCoverAiError('네트워크 연결 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setGeneratingCover(false);
    }
  };

  const handleToggleRecording = async () => {
    if (voiceController.isTranscribing) return;

    if (voiceController.isRecording) {
      const transcript = await voiceController.stopRecording();
      if (transcript) {
        setChildReview((prev) => {
          const trimmed = prev.trim();
          return trimmed ? `${trimmed} ${transcript}` : transcript;
        });
      }
      return;
    }

    await voiceController.startRecording();
  };

  const handleGenerateReadingGuide = async () => {
    if (generatingGuide) return;
    if (!title.trim()) {
      setGuideError('그림책 제목을 입력해야 누리과정 놀이 발문을 만들 수 있어요.');
      return;
    }

    setGeneratingGuide(true);
    setGuideError(null);

    try {
      const response = await fetch('/api/reading-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          childName: currentProfile.name,
          ageGroup: currentProfile.ageGroup || '만 4세',
          childReview: childReview.trim(),
          review: review.trim(),
          ...(userApiKey.trim() ? { userApiKey: userApiKey.trim() } : {}),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        model?: string;
        guide?: AiReadingGuide;
        questions?: string[];
        activityTitle?: string;
        activityDesc?: string;
        fairyLetter?: string;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.success) {
        setGuideError(
          data?.message || data?.error || 'AI 누리과정 발문 생성에 실패했습니다.'
        );
        return;
      }

      const nextGuide = normalizeAiReadingGuide(
        data.guide ?? {
          questions: data.questions ?? [],
          activityTitle: data.activityTitle ?? '',
          activityDesc: data.activityDesc ?? '',
          fairyLetter: data.fairyLetter ?? '',
        }
      );

      if (!nextGuide) {
        setGuideError('생성된 발문 내용을 읽지 못했어요. 다시 시도해 주세요.');
        return;
      }

      setReadingGuide(nextGuide);
      setGuideModelUsed(data.model || null);
    } catch {
      setGuideError('누리과정 발문 서버와 통신 중 오류가 발생했습니다.');
    } finally {
      setGeneratingGuide(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;

    setSaving(true);

    const payload = {
      profileId: currentProfile.id,
      title: title.trim(),
      author: author.trim() || '작가 미상',
      coverUrl: coverUrl.trim(),
      status,
      rating: status === 'completed' ? rating : 0,
      review: review.trim(),
      childReview: childReview.trim(),
      aiQuestions: readingGuide ?? [],
      ttsVoice,
      startDate: status !== 'wish' ? startDate : '',
      completedDate: status === 'completed' ? completedDate : '',
    };

    const result =
      isEdit && selectedBook
        ? await updateBook({ ...selectedBook, ...payload, id: selectedBook.id })
        : await addBook(payload);

    setSaving(false);
    if (result) {
      onClose();
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedBook || deleting) return;
    setDeleting(true);
    const ok = await deleteBook(selectedBook.id);
    setDeleting(false);
    setDeleteDialogOpen(false);
    if (ok) {
      onClose();
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1F352E]/50 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-modal-title"
        onClick={() => {
          if (!saving) onClose();
        }}
      >
        <div
          className="w-full max-w-4xl max-h-[90dvh] flex flex-col bg-[#FAF7F0] border-2 border-[#1F352E] rounded-3xl shadow-[0_8px_0_#1F352E] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 고정 헤더 */}
          <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-white border-b-2 border-[#1F352E]">
            <h2
              id="book-modal-title"
              className="text-xl sm:text-2xl font-jua text-[#1F352E] flex items-center gap-2"
            >
              <span aria-hidden="true">📖</span>
              <span>{isEdit ? '그림책 소식 수정하기' : '책장에 새 그림책 올리기'}</span>
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="모달 닫기"
              className="w-9 h-9 rounded-full bg-[#FAF7F0] border-2 border-[#1F352E] flex items-center justify-center text-[#1F352E] hover:bg-[#FFE0DC] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 min-h-0 overflow-hidden"
          >
            {/* 스크롤 본문 */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* 왼쪽: 표지 미리보기 + 추천 표지 + AI 표지 제작기 */}
                <div className="lg:col-span-5 space-y-4">
                  <div>
                    <span className="block text-sm font-jua text-[#1F352E] mb-2">
                      그림책 표지
                    </span>

                    <div className="w-full aspect-[4/5] max-h-72 lg:max-h-none bg-white border-2 border-[#1F352E] rounded-2xl relative overflow-hidden flex items-center justify-center shadow-[0_4px_0_#1F352E]">
                      {coverUrl && coverStatus !== 'error' ? (
                        <>
                          {coverStatus === 'loading' && (
                            <div className="absolute inset-0 bg-[#F3EEE2] flex flex-col items-center justify-center gap-2 text-[#52665E]">
                              <Loader2 className="w-6 h-6 animate-spin" />
                              <span className="text-[13px] font-jua">
                                표지 그림 불러오는 중...
                              </span>
                            </div>
                          )}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverUrl}
                            alt={title ? `${title} 표지 미리보기` : '그림책 표지 미리보기'}
                            onLoad={() => setCoverStatus('loaded')}
                            onError={() => setCoverStatus('error')}
                            className={`w-full h-full object-cover transition-opacity duration-200 ${
                              coverStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                        </>
                      ) : (
                        <div className="p-6 text-center flex flex-col items-center justify-center gap-2 bg-[#FFF9E6] w-full h-full">
                          <BookOpen className="w-12 h-12 text-[#E86A58]" />
                          <p className="text-sm font-jua text-[#1F352E]">
                            {coverStatus === 'error' && coverUrl
                              ? '표지 이미지를 불러올 수 없어요'
                              : '표지를 선택하거나 AI로 그려보세요'}
                          </p>
                          <p className="text-[12px] font-noto text-[#52665E]">
                            추천 표지 또는 아래 AI 표지 제작기를 이용해 보세요.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 추천 프리셋 표지 3종 */}
                  <div className="space-y-2">
                    <span className="text-[13px] font-jua text-[#52665E] block">
                      추천 기본 표지
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PRESET_COVERS.map((preset) => {
                        const active = coverUrl === preset.coverUrl && !customCoverOpen;
                        return (
                          <button
                            key={preset.coverUrl}
                            type="button"
                            onClick={() => {
                              updateCoverPreview(preset.coverUrl);
                              setCustomCoverOpen(false);
                              if (!title.trim()) setTitle(preset.title);
                              if (!author.trim()) setAuthor(preset.author);
                            }}
                            className={`px-2 py-2 text-[12px] font-jua rounded-xl border-2 border-[#1F352E] whitespace-nowrap truncate transition-colors ${
                              active
                                ? 'bg-[#F4B942] text-[#1F352E]'
                                : 'bg-white text-[#1F352E] hover:bg-[#FFF4C7]'
                            }`}
                          >
                            {preset.title}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setCustomCoverOpen((prev) => !prev)}
                      className="text-[13px] font-jua text-[#216E8C] hover:underline py-0.5"
                    >
                      {customCoverOpen
                        ? '이미지 주소 입력 닫기'
                        : '직접 이미지 주소(URL) 입력하기'}
                    </button>

                    {customCoverOpen && (
                      <div className="p-3 bg-white border-2 border-[#1F352E] rounded-2xl space-y-1.5">
                        <input
                          type="url"
                          value={customUrlInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCustomUrlInput(val);
                            updateCoverPreview(val);
                          }}
                          placeholder="https://... 이미지 주소"
                          className="w-full px-3 py-2 bg-[#FAF7F0] border-2 border-[#1F352E] rounded-xl text-sm font-noto text-[#1F352E] focus:outline-none focus:bg-white"
                        />
                        <p className="text-[12px] font-noto text-[#52665E]">
                          웹 이미지 주소를 입력하면 바로 표지로 미리볼 수 있어요.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* AI 그림책 표지 제작기 */}
                  <section className="bg-white border-2 border-[#1F352E] rounded-2xl p-4 shadow-[0_4px_0_#1F352E] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-jua text-base text-[#1F352E] flex items-center gap-1.5">
                        <Palette className="w-4 h-4 text-[#E86A58]" />
                        <span>AI 그림책 표지 제작기</span>
                      </h3>
                      {quotaStatus && (
                        <span className="text-[12px] font-noto text-[#52665E] text-right tabular-nums">
                          {quotaStatus.models.imageModel}
                        </span>
                      )}
                    </div>

                    {quotaStatus && (
                      <div className="px-3 py-2 rounded-xl bg-[#FFF9E6] border border-[#1F352E]/25 flex items-center justify-between gap-2 text-[13px] font-jua text-[#1F352E]">
                        <span>오늘 무료 AI 삽화 남은 횟수</span>
                        <span className="tabular-nums text-[#1F6E52]">
                          {quotaStatus.remaining} / {quotaStatus.dailyLimit}회
                        </span>
                      </div>
                    )}

                    {/* 화풍 칩 */}
                    <div>
                      <span className="block text-[13px] font-jua text-[#52665E] mb-1.5">
                        일러스트 화풍
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {STYLE_OPTIONS.map((option) => {
                          const active = illustrationStyle === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setIllustrationStyle(option.value)}
                              className={`py-1.5 px-2 rounded-xl border-2 border-[#1F352E] font-jua text-[13px] whitespace-nowrap transition-colors ${
                                active
                                  ? 'bg-[#FFE0DC] text-[#1F352E]'
                                  : 'bg-[#FAF7F0] text-[#52665E] hover:bg-white'
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="scene-prompt-input"
                        className="block text-[13px] font-jua text-[#52665E] mb-1"
                      >
                        원하는 동화 장면
                      </label>
                      <input
                        id="scene-prompt-input"
                        type="text"
                        value={scenePrompt}
                        onChange={(e) => setScenePrompt(e.target.value)}
                        placeholder="예: 햇살 숲속에서 책 읽는 아기 사자와 토끼"
                        className="w-full px-3 py-2 bg-[#FAF7F0] border-2 border-[#1F352E] rounded-xl font-noto text-sm text-[#1F352E] placeholder:text-[#52665E]/65 focus:outline-none focus:bg-white"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateIllustration}
                      disabled={generatingCover}
                      className="clay-button w-full py-2.5 px-4 bg-[#E86A58] text-white font-jua text-sm flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      {generatingCover ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>AI가 표지 그리는 중...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4" />
                          <span>AI 그림 그리기</span>
                        </>
                      )}
                    </button>

                    {coverAiMessage && (
                      <p className="text-[13px] font-jua text-[#1F6E52]">{coverAiMessage}</p>
                    )}
                    {coverAiError && (
                      <p className="text-[13px] font-noto text-[#C94C3B]">{coverAiError}</p>
                    )}

                    {/* 선택적 개인 API 키 */}
                    <div className="pt-1 border-t border-dashed border-[#1F352E]/15">
                      <button
                        type="button"
                        onClick={() => setPersonalKeyOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1 text-[12px] font-noto text-[#52665E] hover:text-[#1F352E]"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>
                          {personalKeyOpen
                            ? '개인 Gemini API 키 닫기'
                            : '개인 Gemini API 키로 제한 없이 쓰기 (선택)'}
                        </span>
                      </button>

                      {personalKeyOpen && (
                        <div className="mt-2 space-y-1">
                          <input
                            type="password"
                            value={userApiKey}
                            onChange={(e) => handlePersonalKeyChange(e.target.value)}
                            placeholder="비워두면 무료 공유 AI 키가 자동 적용됩니다"
                            className="w-full px-3 py-1.5 bg-[#FAF7F0] border border-[#1F352E] rounded-lg text-[13px] font-noto text-[#1F352E]"
                          />
                        </div>
                      )}
                    </div>
                  </section>
                </div>

                {/* 오른쪽: 도서 정보 + 목소리/받아쓰기 + 누리과정 AI 교구 */}
                <div className="lg:col-span-7 space-y-5">
                  {/* 제목 & 지은이 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="book-title-input"
                        className="block text-sm font-jua text-[#1F352E] mb-1.5"
                      >
                        그림책 제목
                      </label>
                      <input
                        id="book-title-input"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="예: 구름빵"
                        required
                        className="w-full px-3.5 py-2.5 bg-white border-2 border-[#1F352E] rounded-xl font-jua text-sm text-[#1F352E] focus:outline-none focus:bg-[#FFF9E6]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="book-author-input"
                        className="block text-sm font-jua text-[#1F352E] mb-1.5"
                      >
                        지은이 (글/그림 작가)
                      </label>
                      <input
                        id="book-author-input"
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="예: 백희나"
                        className="w-full px-3.5 py-2.5 bg-white border-2 border-[#1F352E] rounded-xl font-jua text-sm text-[#1F352E] focus:outline-none focus:bg-[#FFF9E6]"
                      />
                    </div>
                  </div>

                  {/* 독서 진행 상태 */}
                  <div>
                    <span className="block text-sm font-jua text-[#1F352E] mb-2">
                      어느 만큼 읽었나요?
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { key: 'wish', label: '읽고 싶어요 ✨', activeBg: 'bg-[#FFF4C7]' },
                          { key: 'reading', label: '읽는 중 📖', activeBg: 'bg-[#DCF2F7]' },
                          { key: 'completed', label: '다 읽었어요 🎉', activeBg: 'bg-[#D5F3E6]' },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => handleStatusChange(item.key)}
                          className={`clay-button py-2.5 px-2 font-jua text-[13px] whitespace-nowrap ${
                            status === item.key
                              ? `${item.activeBg} text-[#1F352E]`
                              : 'bg-white text-[#52665E] hover:text-[#1F352E]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 날짜 입력 */}
                  {status !== 'wish' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border-2 border-[#1F352E] p-3.5 rounded-2xl">
                      <div>
                        <label
                          htmlFor="book-start-date"
                          className="flex items-center gap-1.5 text-[13px] font-jua text-[#1F352E] mb-1"
                        >
                          <Calendar className="w-4 h-4 text-[#4EA5C8]" />
                          <span>읽기 시작한 날</span>
                        </label>
                        <input
                          id="book-start-date"
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full px-3 py-1.5 bg-[#FAF7F0] border-2 border-[#1F352E] rounded-xl font-jua text-[13px] text-[#1F352E] tabular-nums"
                        />
                      </div>

                      {status === 'completed' && (
                        <div>
                          <label
                            htmlFor="book-completed-date"
                            className="flex items-center gap-1.5 text-[13px] font-jua text-[#1F352E] mb-1"
                          >
                            <Calendar className="w-4 h-4 text-[#3DA882]" />
                            <span>다 읽고 완독한 날</span>
                          </label>
                          <input
                            id="book-completed-date"
                            type="date"
                            value={completedDate}
                            onChange={(e) => setCompletedDate(e.target.value)}
                            required={status === 'completed'}
                            className="w-full px-3 py-1.5 bg-[#FAF7F0] border-2 border-[#1F352E] rounded-xl font-jua text-[13px] text-[#1F352E] tabular-nums"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 선호도 하트 평점 */}
                  {status === 'completed' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFE0DC]/60 border-2 border-[#1F352E] p-3.5 rounded-2xl">
                      <span className="text-sm font-jua text-[#1F352E] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#E86A58]" />
                        <span>우리 아이가 얼마나 좋아했나요?</span>
                      </span>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`하트 ${star}개`}
                            className="p-0.5 transition-transform hover:scale-110"
                          >
                            <Heart
                              className={`w-6 h-6 ${
                                star <= rating
                                  ? 'fill-[#E86A58] text-[#E86A58]'
                                  : 'text-[#52665E]/35'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 동화 낭독 목소리 선택 */}
                  <div className="bg-white border-2 border-[#1F352E] rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-jua text-[#1F352E]">
                        AI 동화 목소리 선택
                      </span>
                      <span className="text-[12px] font-noto text-[#52665E]">
                        {quotaStatus?.models.ttsModel || 'Gemini 한국어 TTS'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {VOICE_OPTIONS.map((option) => {
                        const active = ttsVoice === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setTtsVoice(option.value)}
                            className={`p-2 rounded-xl border-2 border-[#1F352E] text-left transition-colors ${
                              active
                                ? 'bg-[#FFF4C7] text-[#1F352E]'
                                : 'bg-[#FAF7F0] text-[#52665E] hover:bg-white'
                            }`}
                          >
                            <p className="font-jua text-[13px] text-[#1F352E] whitespace-nowrap">
                              {option.label}
                            </p>
                            <p className="text-[11px] font-noto text-[#52665E] truncate">
                              {option.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 엄마/아빠/선생님 관찰 기록 + TTS 듣기 */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="parent-review-input"
                        className="text-sm font-jua text-[#1F352E]"
                      >
                        선생님 · 부모님 관찰 기록
                      </label>
                      <VoicePlayButton
                        text={review}
                        voice={ttsVoice}
                        style="다정하고 따뜻한 동화 구연 톤"
                        playKey={`modal-review-${selectedBook?.id || 'new'}`}
                        label="관찰 기록 듣기"
                        voiceController={voiceController}
                        showInlineError={false}
                      />
                    </div>
                    <textarea
                      id="parent-review-input"
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      placeholder="책을 읽고 나눈 이야기나 아이가 유독 집중했던 장면을 기록해 보세요."
                      rows={2}
                      className="w-full px-3.5 py-2.5 bg-white border-2 border-[#1F352E] rounded-xl font-noto text-sm text-[#1F352E] focus:outline-none focus:bg-[#FFF9E6] resize-none"
                    />
                  </div>

                  {/* 우리 아이 생생 한마디 + STT 마이크 + TTS 듣기 */}
                  <div className="bg-[#FFF4C7]/65 border-2 border-[#1F352E] p-4 rounded-2xl shadow-[0_3px_0_#1F352E] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="child-review-input"
                        className="text-sm font-jua text-[#1F352E]"
                      >
                        우리 아이 생생 한마디 💬
                      </label>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleToggleRecording}
                          disabled={voiceController.isTranscribing}
                          className={`clay-button inline-flex items-center gap-1.5 px-3 py-1.5 font-jua text-[13px] whitespace-nowrap ${
                            voiceController.isRecording
                              ? 'bg-[#E86A58] text-white'
                              : 'bg-white text-[#1F352E] hover:bg-[#DCF2F7]'
                          }`}
                        >
                          {voiceController.isTranscribing ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>받아쓰는 중...</span>
                            </>
                          ) : voiceController.isRecording ? (
                            <>
                              <MicOff className="w-4 h-4" />
                              <span>녹음 멈추기</span>
                            </>
                          ) : (
                            <>
                              <Mic className="w-4 h-4 text-[#E86A58]" />
                              <span>아이 목소리 녹음</span>
                            </>
                          )}
                        </button>

                        <VoicePlayButton
                          text={childReview}
                          voice={ttsVoice}
                          style="아이의 순수한 감상을 따뜻하게 읽어주는 톤"
                          playKey={`modal-child-${selectedBook?.id || 'new'}`}
                          label="한마디 듣기"
                          voiceController={voiceController}
                          showInlineError={false}
                        />
                      </div>
                    </div>

                    <textarea
                      id="child-review-input"
                      value={childReview}
                      onChange={(e) => setChildReview(e.target.value)}
                      placeholder={`${currentProfile.name}(이)가 책을 읽고 들려준 소감을 적거나 위 녹음 버튼으로 바로 받아쓰세요!`}
                      rows={2}
                      className="w-full px-3.5 py-2.5 bg-white border-2 border-[#1F352E]/40 rounded-xl font-jua text-sm text-[#1F352E] placeholder:text-[#52665E]/60 focus:outline-none focus:border-[#1F352E] resize-none"
                    />

                    {voiceController.error && (
                      <p className="text-[13px] font-noto text-[#C94C3B]">
                        {voiceController.error}
                      </p>
                    )}
                  </div>

                  {/* AI 누리과정 발문 & 놀이 교구 만들기 */}
                  <section className="bg-white border-2 border-[#1F352E] rounded-2xl p-4 shadow-[0_4px_0_#1F352E] space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div>
                        <h3 className="font-jua text-base text-[#1F352E]">
                          AI 누리과정 발문 & 놀이 교구
                        </h3>
                        <p className="text-[13px] font-noto text-[#52665E]">
                          {currentProfile.ageGroup} 눈높이 질문 3가지와 확장 놀이, 독서 요정
                          편지를 만들어 줘요.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleGenerateReadingGuide}
                        disabled={generatingGuide}
                        className="clay-button px-4 py-2 bg-[#8C6BB1] text-white font-jua text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        {generatingGuide ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>발문 만드는 중...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>AI 누리과정 발문 & 놀이 교구 만들기</span>
                          </>
                        )}
                      </button>
                    </div>

                    {guideError && (
                      <p className="text-[13px] font-noto text-[#C94C3B]">{guideError}</p>
                    )}

                    {readingGuide && (
                      <div className="space-y-3 pt-2 border-t-2 border-dashed border-[#1F352E]/15">
                        {guideModelUsed && (
                          <p className="text-[12px] font-noto text-[#52665E]">
                            생성 모델: {guideModelUsed}
                          </p>
                        )}

                        {readingGuide.questions.length > 0 && (
                          <div className="bg-[#FAF7F0] border-2 border-[#1F352E]/20 rounded-xl p-3 space-y-1.5">
                            <p className="font-jua text-sm text-[#1F352E]">
                              함께 나누는 생각 열기 질문
                            </p>
                            <ol className="list-decimal list-inside space-y-1 text-sm font-noto text-[#1F352E]">
                              {readingGuide.questions.map((q, index) => (
                                <li key={`${index}-${q}`} className="leading-relaxed">
                                  {q}
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {(readingGuide.activityTitle || readingGuide.activityDesc) && (
                          <div className="bg-[#D5F3E6]/60 border-2 border-[#1F352E]/25 rounded-xl p-3 space-y-1">
                            <p className="font-jua text-sm text-[#1F352E]">
                              🎨 연계 놀이 교구: {readingGuide.activityTitle || '손놀이 활동'}
                            </p>
                            <p className="text-sm font-noto text-[#52665E] leading-relaxed">
                              {readingGuide.activityDesc}
                            </p>
                          </div>
                        )}

                        {readingGuide.fairyLetter && (
                          <div className="bg-[#EFE8FA]/70 border-2 border-[#1F352E]/25 rounded-xl p-3 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-jua text-sm text-[#5E4182]">
                                🧚‍♀️ 독서 요정의 응원 편지
                              </p>
                              <VoicePlayButton
                                text={readingGuide.fairyLetter}
                                voice={ttsVoice}
                                style="동화 속 요정이 아이에게 다정히 속삭이는 톤"
                                playKey={`modal-fairy-${selectedBook?.id || 'new'}`}
                                label="요정 편지 듣기"
                                voiceController={voiceController}
                                showInlineError={false}
                              />
                            </div>
                            <p className="text-sm font-noto text-[#1F352E] leading-relaxed">
                              {readingGuide.fairyLetter}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              </div>
            </div>

            {/* 고정 하단 버튼 푸터 */}
            <div className="shrink-0 px-5 sm:px-7 py-4 bg-white border-t-2 border-[#1F352E] flex flex-wrap items-center justify-between gap-3">
              {isEdit ? (
                <button
                  type="button"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={saving}
                  className="clay-button px-4 py-2 bg-white text-[#C94C3B] hover:bg-[#FFE0DC] font-jua text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>책장에서 빼기</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="clay-button px-4 py-2 bg-[#FAF7F0] text-[#1F352E] font-jua text-sm whitespace-nowrap"
                >
                  취소
                </button>

                <button
                  type="submit"
                  disabled={saving || !title.trim()}
                  className="clay-button px-5 py-2 bg-[#3DA882] text-white font-jua text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{saving ? '저장 중...' : isEdit ? '수정 완료' : '책장에 꽂기'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title={`'${title || '이 그림책'}'을 책장에서 뺄까요?`}
        description="삭제하면 기록해 둔 감상평과 놀이 교구 내용도 함께 사라집니다."
        confirmLabel="책장에서 빼기"
        cancelLabel="남겨두기"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </>
  );
}
