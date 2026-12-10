import { NextResponse } from 'next/server';
import { getAiConfig } from '@/lib/aiConfig';
import { resolveServerKey } from '@/lib/quotaManager';
import type { TtsVoice } from '@/types/storybook';

export const dynamic = 'force-dynamic';

interface TtsRequestBody {
  text?: string;
  voice?: string;
  style?: string;
  userApiKey?: string;
}

const VOICE_DEFAULT_STYLES: Record<TtsVoice, string> = {
  Kore: 'warm, cheerful, expressive, and affectionate Korean kindergarten teacher storytelling voice for 4-year-old children',
  Puck: 'bright, playful, lively, and curious Korean storybook friend voice for young children',
  Aoede:
    'gentle, cozy, soothing, and loving Korean mother bedtime storytelling voice for young children',
};

function normalizeVoice(voice?: string): TtsVoice {
  if (voice === 'Puck' || voice === 'Aoede' || voice === 'Kore') {
    return voice;
  }
  return 'Kore';
}

function extractInlineAudio(
  payload: unknown
): { data: string; mimeType: string } | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const root = payload as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { data?: string; mimeType?: string };
          inline_data?: { data?: string; mime_type?: string };
        }>;
      };
    }>;
  };

  for (const candidate of root.candidates ?? []) {
    for (const part of candidate?.content?.parts ?? []) {
      const inline = part.inlineData ?? part.inline_data;
      if (!inline || typeof inline.data !== 'string' || !inline.data.trim()) {
        continue;
      }
      const mimeType =
        ('mimeType' in inline && typeof inline.mimeType === 'string'
          ? inline.mimeType
          : 'mime_type' in inline && typeof inline.mime_type === 'string'
            ? inline.mime_type
            : '') || 'audio/wav';
      return {
        data: inline.data.trim(),
        mimeType,
      };
    }
  }

  return null;
}

function buildVoiceAttempts(
  text: string,
  voice: TtsVoice,
  style: string
): Array<Record<string, unknown>> {
  return [
    {
      contents: [
        {
          role: 'user',
          parts: [{ text, speech_metadata: { style } }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            voice,
          },
        },
      },
    },
    {
      contents: [
        {
          role: 'user',
          parts: [{ text }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voice,
            },
          },
        },
      },
    },
  ];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as TtsRequestBody;
    const text = typeof body.text === 'string' ? body.text.trim() : '';

    if (!text) {
      return NextResponse.json(
        { success: false, message: '읽어줄 한국어 텍스트가 필요합니다.' },
        { status: 400 }
      );
    }

    const apiKey = resolveServerKey(body.userApiKey);
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message: '서버 GEMINI_API_KEY가 설정되지 않았습니다.',
        },
        { status: 503 }
      );
    }

    const voice = normalizeVoice(body.voice);
    const style =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim()
        : VOICE_DEFAULT_STYLES[voice];

    const config = getAiConfig();
    const models = Array.from(
      new Set([config.ttsModel, config.ttsFallbackModel].filter(Boolean))
    );
    const payloads = buildVoiceAttempts(text, voice, style);

    let lastErrorStatus = 502;
    let lastErrorMessage = '한국어 음성 합성에 실패했습니다.';

    for (const modelName of models) {
      for (let idx = 0; idx < payloads.length; idx += 1) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payloads[idx]),
          }
        );

        if (res.ok) {
          const data: unknown = await res.json();
          const audio = extractInlineAudio(data);
          if (audio) {
            return NextResponse.json({
              success: true,
              model: modelName,
              voice,
              language: 'ko-KR',
              mimeType: audio.mimeType,
              audioDataUrl: `data:${audio.mimeType};base64,${audio.data}`,
            });
          }
        } else {
          lastErrorStatus = res.status >= 400 && res.status < 600 ? res.status : 502;
          const errPayload = (await res.json().catch(() => null)) as {
            error?: { message?: string };
          } | null;
          if (errPayload?.error?.message) {
            lastErrorMessage = errPayload.error.message;
          }
          // Retry with prebuiltVoiceConfig payload only when the first payload returns 400.
          if (res.status !== 400 && idx === 0) {
            break;
          }
        }
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: lastErrorMessage,
        statusCode: lastErrorStatus,
      },
      { status: 502 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : '음성 합성 요청 처리 중 오류가 발생했습니다.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
