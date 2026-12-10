import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getAiConfig } from '@/lib/aiConfig';
import {
  consumeDailyQuota,
  getDailyQuotaStatus,
  resolveKeyInfo,
} from '@/lib/quotaManager';
import { SUPABASE_STORAGE_BUCKET, supabase } from '@/lib/supabase';
import type { IllustrationStyle } from '@/types/storybook';

export const dynamic = 'force-dynamic';

interface GenerateIllustrationRequest {
  title?: string;
  author?: string;
  topic?: string;
  style?: IllustrationStyle | string;
  customPrompt?: string;
  userApiKey?: string;
}

const STYLE_CONFIG: Record<
  IllustrationStyle,
  { label: string; promptHint: string }
> = {
  watercolor: {
    label: '따뜻한 수채화 동화',
    promptHint:
      'Warm hand-painted watercolor children picture book cover illustration, soft luminous washes, gentle sunlit forest palette, delicate storybook ink lines, cozy magical atmosphere',
  },
  crayon: {
    label: '크레파스 손그림',
    promptHint:
      'Charming childlike crayon and oil pastel hand-drawn illustration on textured warm paper, rich waxy strokes, expressive innocent storybook characters, bright cheerful tones',
  },
  pastel: {
    label: '파스텔 색연필',
    promptHint:
      'Soft pastel and colored-pencil children picture book illustration, velvety gentle shading, dreamy daylight glow, delicate texture on thick cotton art paper',
  },
  collage: {
    label: '종이 콜라주 그림책',
    promptHint:
      'Handcrafted cut-paper collage picture book cover art, layered textured craft papers, tactile handmade paper shapes, warm playful kindergarten storybook composition',
  },
};

function normalizeStyle(style?: string): IllustrationStyle {
  if (
    style === 'watercolor' ||
    style === 'crayon' ||
    style === 'pastel' ||
    style === 'collage'
  ) {
    return style;
  }
  return 'watercolor';
}

function buildIllustrationPrompt(params: {
  title: string;
  author: string;
  topic: string;
  customPrompt: string;
  style: IllustrationStyle;
}): string {
  const styleInfo = STYLE_CONFIG[params.style];
  const sceneDetails = [
    params.title ? `Storybook title inspiration: "${params.title}".` : '',
    params.author ? `Author mood reference: ${params.author}.` : '',
    params.topic ? `Theme and characters: ${params.topic}.` : '',
    params.customPrompt ? `Scene description: ${params.customPrompt}.` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return [
    `Create a heartwarming Korean kindergarten children's picture book cover illustration in the style of "${styleInfo.label}".`,
    styleInfo.promptHint,
    sceneDetails,
    'Composition: vertical 3:4 picture book cover art with rich focal character, soft cozy background, safe and friendly for ages 3-6.',
    'Important: Do NOT draw any text, letters, Korean Hangul, English words, numbers, signatures, borders, or watermarks inside the image.',
  ].join('\n');
}

interface ExtractedImage {
  base64Data: string;
  mimeType: string;
}

function extractInlineImageFromResponse(
  payload: unknown
): ExtractedImage | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }
  const data = payload as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { data?: string; mimeType?: string };
          inline_data?: { data?: string; mime_type?: string };
        }>;
      };
    }>;
  };

  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  for (const candidate of candidates) {
    const parts = Array.isArray(candidate?.content?.parts)
      ? candidate.content.parts
      : [];
    for (const part of parts) {
      const inline = part.inlineData ?? part.inline_data;
      if (!inline || typeof inline.data !== 'string' || !inline.data.trim()) {
        continue;
      }
      const mimeType =
        ('mimeType' in inline && typeof inline.mimeType === 'string'
          ? inline.mimeType
          : 'mime_type' in inline && typeof inline.mime_type === 'string'
            ? inline.mime_type
            : '') || 'image/png';
      return {
        base64Data: inline.data.trim(),
        mimeType,
      };
    }
  }
  return null;
}

function redactErrorText(message: string): string {
  return message
    .replace(/key=[^&\s"']+/gi, 'key=REDACTED')
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, 'AIza***')
    .replace(/AQ\.[0-9A-Za-z_.-]{10,}/g, 'AQ.***');
}

async function callGeminiImageModel(
  modelName: string,
  apiKey: string,
  prompt: string
): Promise<
  | { ok: true; image: ExtractedImage; modelUsed: string }
  | { ok: false; status: number; reason: string }
> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelName
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payloadVariants: Array<Record<string, unknown>> = [
    {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
    },
    {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    },
  ];

  let lastStatus = 500;
  let lastReason = 'No image data returned';

  for (let i = 0; i < payloadVariants.length; i += 1) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadVariants[i]),
      cache: 'no-store',
    });

    if (!response.ok) {
      lastStatus = response.status;
      const errText = await response.text().catch(() => '');
      lastReason = redactErrorText(
        `HTTP ${response.status}: ${errText.slice(0, 240)}`
      );
      // If first attempt with generationConfig fails with 400, retry with simple payload.
      if (i === 0 && response.status === 400) {
        continue;
      }
      break;
    }

    const json = (await response.json().catch(() => null)) as unknown;
    const image = extractInlineImageFromResponse(json);
    if (image) {
      return { ok: true, image, modelUsed: modelName };
    }

    lastStatus = 502;
    lastReason = 'Model response did not include inline image data';
  }

  return { ok: false, status: lastStatus, reason: lastReason };
}

function getExtensionFromMime(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes('jpeg') || lower.includes('jpg')) {
    return 'jpg';
  }
  if (lower.includes('webp')) {
    return 'webp';
  }
  return 'png';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | GenerateIllustrationRequest
      | null;

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: '요청 형식이 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const author = typeof body.author === 'string' ? body.author.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const customPrompt =
      typeof body.customPrompt === 'string' ? body.customPrompt.trim() : '';
    const style = normalizeStyle(
      typeof body.style === 'string' ? body.style.trim() : undefined
    );

    if (!title && !topic && !customPrompt) {
      return NextResponse.json(
        { error: '책 제목이나 그림 장면을 입력해 주세요.' },
        { status: 400 }
      );
    }

    const keyInfo = resolveKeyInfo(body.userApiKey);
    if (!keyInfo.apiKey) {
      return NextResponse.json(
        {
          error:
            'AI 그림 생성에 사용할 Gemini API 키가 설정되지 않았습니다. 개인 API 키를 입력하거나 서버 설정을 확인해 주세요.',
        },
        { status: 503 }
      );
    }

    const isPersonalKey = keyInfo.source === 'user';

    if (!isPersonalKey) {
      const consumeResult = await consumeDailyQuota();
      if (!consumeResult.allowed) {
        const quota = await getDailyQuotaStatus();
        return NextResponse.json(
          {
            error: `오늘 공용 무료 AI 삽화 한도(${consumeResult.dailyLimit}회)를 모두 사용했어요. 내일 자정(KST)에 초기화되며, 개인 Gemini API 키를 입력하면 계속 그릴 수 있어요.`,
            quota,
          },
          { status: 429 }
        );
      }
    }

    const config = getAiConfig();
    const prompt = buildIllustrationPrompt({
      title,
      author,
      topic,
      customPrompt,
      style,
    });

    const candidateModels = Array.from(
      new Set([config.imageModel, config.imageFallbackModel].filter(Boolean))
    );

    let generated: { image: ExtractedImage; modelUsed: string } | null = null;
    const failureReasons: string[] = [];

    for (const modelName of candidateModels) {
      const result = await callGeminiImageModel(
        modelName,
        keyInfo.apiKey,
        prompt
      );
      if (result.ok) {
        generated = { image: result.image, modelUsed: result.modelUsed };
        break;
      }
      failureReasons.push(`${modelName}: ${result.reason}`);
    }

    if (!generated) {
      const quota = await getDailyQuotaStatus().catch(() => null);
      return NextResponse.json(
        {
          error:
            'AI 표지 그림을 생성하지 못했습니다. 잠시 후 다시 시도하거나 다른 장면 설명을 입력해 주세요.',
          details: failureReasons.join(' | '),
          quota,
        },
        { status: 502 }
      );
    }

    const { base64Data, mimeType } = generated.image;
    const ext = getExtensionFromMime(mimeType);
    const objectPath = `covers/${randomUUID()}.${ext}`;
    const buffer = Buffer.from(base64Data, 'base64');

    let imageUrl = `data:${mimeType};base64,${base64Data}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .upload(objectPath, buffer, {
          contentType: mimeType,
          upsert: false,
        });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .getPublicUrl(objectPath);
        if (publicUrlData?.publicUrl) {
          imageUrl = publicUrlData.publicUrl;
        }
      } else {
        console.warn(
          '[generate-illustration] Storage upload failed, returning data URL fallback:',
          uploadError.message
        );
      }
    } catch (storageErr) {
      console.warn(
        '[generate-illustration] Storage exception, returning data URL fallback:',
        storageErr instanceof Error ? storageErr.message : 'unknown'
      );
    }

    const quota = await getDailyQuotaStatus();

    return NextResponse.json(
      {
        success: true,
        imageUrl,
        modelUsed: generated.modelUsed,
        style,
        styleLabel: STYLE_CONFIG[style].label,
        usedPersonalKey: isPersonalKey,
        quota,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      '[generate-illustration] error:',
      error instanceof Error ? redactErrorText(error.message) : 'unknown error'
    );
    return NextResponse.json(
      { error: 'AI 표지 그림 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
