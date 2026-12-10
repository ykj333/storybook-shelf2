import type { AiModelConfigSummary } from '@/types/storybook';

export interface AiConfig extends AiModelConfigSummary {
  dailySharedLimit: number;
}

function readEnvString(keys: string[], fallback: string): string {
  for (const key of keys) {
    const raw = process.env[key];
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (trimmed.length > 0) {
        return trimmed;
      }
    }
  }
  return fallback;
}

function readEnvPositiveInt(keys: string[], fallback: number): number {
  for (const key of keys) {
    const raw = process.env[key];
    if (typeof raw === 'string') {
      const parsed = Number.parseInt(raw.trim(), 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return fallback;
}

export function getAiConfig(): AiConfig {
  return {
    imageModel: readEnvString(
      ['IMAGE_MODEL_NAME', 'GEMINI_IMAGE_MODEL'],
      'gemini-nano-banana-3'
    ),
    imageFallbackModel: readEnvString(
      ['IMAGE_FALLBACK_MODEL_NAME', 'GEMINI_IMAGE_FALLBACK_MODEL'],
      'gemini-3.1-flash-lite-image'
    ),
    ttsModel: readEnvString(
      ['TTS_MODEL_NAME', 'GEMINI_TTS_MODEL'],
      'gemini-3.8-flash-lite-tts'
    ),
    ttsFallbackModel: readEnvString(
      ['TTS_FALLBACK_MODEL_NAME', 'GEMINI_TTS_FALLBACK_MODEL'],
      'gemini-3.8-flash-lite-tts'
    ),
    textModel: readEnvString(
      ['TEXT_MODEL_NAME', 'GEMINI_TEXT_MODEL'],
      'gemini-4-hydrogen'
    ),
    sttModel: readEnvString(
      ['STT_MODEL_NAME', 'GEMINI_STT_MODEL'],
      'gemini-3.5-transcribe'
    ),
    dailySharedLimit: readEnvPositiveInt(['DAILY_SHARED_LIMIT'], 60),
  };
}

export function getAiModelSummary(): AiModelConfigSummary {
  const {
    imageModel,
    imageFallbackModel,
    ttsModel,
    ttsFallbackModel,
    textModel,
    sttModel,
  } = getAiConfig();

  return {
    imageModel,
    imageFallbackModel,
    ttsModel,
    ttsFallbackModel,
    textModel,
    sttModel,
  };
}

/**
 * Returns the current date string (YYYY-MM-DD) in KST (Asia/Seoul).
 */
export function getKstDateString(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}
