'use client';

import React, { useEffect, useId } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { useStoryVoice, type UseStoryVoiceReturn } from '@/hooks/useStoryVoice';
import type { TtsVoice } from '@/types/storybook';

const VOICE_STOP_EVENT = 'storybook-shelf2-voice-stop';

export interface VoicePlayButtonProps {
  text: string;
  voice?: TtsVoice | string;
  style?: string;
  playKey?: string;
  label?: string;
  playingLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
  voiceController?: Pick<
    UseStoryVoiceReturn,
    'speak' | 'stop' | 'activeKey' | 'loadingKey' | 'error'
  >;
  showInlineError?: boolean;
}

export default function VoicePlayButton({
  text,
  voice = 'Kore',
  style,
  playKey,
  label = '소리로 듣기',
  playingLabel = '읽어주는 중',
  size = 'sm',
  className = '',
  voiceController,
  showInlineError = true,
}: VoicePlayButtonProps) {
  const internalVoice = useStoryVoice();
  const controller = voiceController ?? internalVoice;
  const generatedId = useId();
  const resolvedKey = playKey || `voice-${generatedId}`;

  const isLoading = controller.loadingKey === resolvedKey;
  const isPlaying = controller.activeKey === resolvedKey;
  const trimmedText = text.trim();

  useEffect(() => {
    if (voiceController) return;
    const handleOtherPlay = (event: Event) => {
      const custom = event as CustomEvent<{ sourceKey?: string }>;
      if (custom.detail?.sourceKey && custom.detail.sourceKey !== resolvedKey) {
        internalVoice.stop();
      }
    };
    window.addEventListener(VOICE_STOP_EVENT, handleOtherPlay);
    return () => window.removeEventListener(VOICE_STOP_EVENT, handleOtherPlay);
  }, [internalVoice, resolvedKey, voiceController]);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!trimmedText) return;

    if (isPlaying || isLoading) {
      controller.stop();
      return;
    }

    if (!voiceController && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(VOICE_STOP_EVENT, { detail: { sourceKey: resolvedKey } })
      );
    }

    await controller.speak(resolvedKey, trimmedText, voice, style);
  };

  const sizeClasses =
    size === 'md'
      ? 'px-3.5 py-2 text-sm gap-2'
      : 'px-3 py-1.5 text-[13px] gap-1.5';

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={!trimmedText}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? `${playingLabel} 멈추기` : label}
        className={`clay-button inline-flex items-center font-jua whitespace-nowrap ${sizeClasses} ${
          isPlaying
            ? 'bg-[#E86A58] text-white'
            : isLoading
              ? 'bg-[#FFF4C7] text-[#1F352E]'
              : 'bg-white text-[#1F352E] hover:bg-[#FFF4C7]'
        } ${className}`}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : isPlaying ? (
          <Square className="w-3.5 h-3.5 fill-current shrink-0" />
        ) : (
          <Volume2 className="w-4 h-4 text-[#E86A58] shrink-0" />
        )}
        <span>{isLoading ? '목소리 준비 중...' : isPlaying ? playingLabel : label}</span>
      </button>

      {showInlineError && !voiceController && controller.error && (
        <span className="text-[12px] font-noto text-[#C94C3B] leading-snug">
          {controller.error}
        </span>
      )}
    </div>
  );
}
