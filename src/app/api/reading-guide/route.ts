import { NextResponse } from 'next/server';
import { getAiConfig } from '@/lib/aiConfig';
import { resolveServerKey } from '@/lib/quotaManager';
import { normalizeAiReadingGuide } from '@/lib/seedData';
import type { AiReadingGuide } from '@/types/storybook';

export const dynamic = 'force-dynamic';

interface ReadingGuideRequestBody {
  title?: string;
  author?: string;
  childName?: string;
  ageGroup?: string;
  childReview?: string;
  review?: string;
  userApiKey?: string;
}

function extractTextFromResponse(payload: unknown): string {
  if (!payload || typeof payload !== 'object') {
    return '';
  }

  const root = payload as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          text?: string;
        }>;
      };
    }>;
  };

  return (root.candidates?.[0]?.content?.parts ?? [])
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();
}

function parseReadingGuideJson(rawText: string): AiReadingGuide | null {
  if (!rawText) {
    return null;
  }

  const stripped = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const tryParse = (candidate: string): AiReadingGuide | null => {
    try {
      const parsed: unknown = JSON.parse(candidate);
      return normalizeAiReadingGuide(parsed);
    } catch {
      return null;
    }
  };

  const direct = tryParse(stripped);
  if (direct) {
    return direct;
  }

  const firstBrace = stripped.indexOf('{');
  const lastBrace = stripped.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return tryParse(stripped.slice(firstBrace, lastBrace + 1));
  }

  return null;
}

function ensureCompleteGuide(
  parsed: AiReadingGuide,
  params: { title: string; childName: string }
): AiReadingGuide {
  const questions = parsed.questions.slice(0, 3);
  while (questions.length < 3) {
    const fallbacks = [
      `『${params.title}』에서 가장 기억에 남는 장면은 무엇이었나요?`,
      `${params.childName}라면 이야기 속 주인공에게 어떤 말을 해주고 싶나요?`,
      '이야기 속 장면을 몸이나 표정으로 표현해 보면 어떤 모습일까요?',
    ];
    questions.push(fallbacks[questions.length]);
  }

  return {
    questions,
    activityTitle:
      parsed.activityTitle || `『${params.title}』 이야기 속 장면 꾸미기`,
    activityDesc:
      parsed.activityDesc ||
      '도화지와 색연필, 주변의 작은 소품으로 가장 인상 깊었던 장면을 직접 만들어 보고 가족에게 들려주어요.',
    fairyLetter:
      parsed.fairyLetter ||
      `${params.childName}야, 오늘도 멋진 동화책 여행을 함께해서 정말 기뻐! 다음에도 반짝이는 상상력으로 만나자.`,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as ReadingGuideRequestBody;
    const title = typeof body.title === 'string' ? body.title.trim() : '';

    if (!title) {
      return NextResponse.json(
        { success: false, message: '책 제목이 필요합니다.' },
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

    const author =
      typeof body.author === 'string' && body.author.trim()
        ? body.author.trim()
        : '작가 미상';
    const childName =
      typeof body.childName === 'string' && body.childName.trim()
        ? body.childName.trim()
        : '우리 친구';
    const ageGroup =
      typeof body.ageGroup === 'string' && body.ageGroup.trim()
        ? body.ageGroup.trim()
        : '만 4세';
    const childReview =
      typeof body.childReview === 'string' ? body.childReview.trim() : '';
    const review = typeof body.review === 'string' ? body.review.trim() : '';

    const prompt = [
      '당신은 대한민국 유치원 누리과정(신체운동·건강, 의사소통, 사회관계, 예술경험, 자연탐구)을 깊이 이해하는 다정한 독서 지도 선생님입니다.',
      `아래 그림책과 아이의 정보를 바탕으로 ${ageGroup} 유아(${childName})와 부모/교사가 함께 나눌 수 있는 놀이 중심 독서 가이드를 한국어 JSON으로만 작성해 주세요.`,
      '',
      `- 책 제목: ${title}`,
      `- 지은이: ${author}`,
      `- 아이 이름/연령: ${childName} (${ageGroup})`,
      childReview ? `- 아이의 한마디: ${childReview}` : '',
      review ? `- 부모/선생님 메모: ${review}` : '',
      '',
      '반드시 아래 JSON 스키마와 정확히 일치하는 단일 JSON 객체만 출력하세요:',
      '{',
      '  "questions": ["누리과정 연계 놀이·대화 질문 1", "질문 2", "질문 3"],',
      '  "activityTitle": "가정·유치원 연계 촉감 미술 또는 극놀이 활동 제목 (20자 내외)",',
      '  "activityDesc": "집이나 유치원에서 쉽게 할 수 있는 구체적 놀이 방법 2~3문장",',
      '  "fairyLetter": "책요정이 아이 이름을 다정하게 불러주며 칭찬·응원하는 따뜻한 편지 2~3문장"',
      '}',
      '',
      '규칙:',
      '1. questions는 반드시 3개의 자연스럽고 재미있는 한국어 질문 배열이어야 합니다.',
      '2. 마크다운 코드블록이나 부가 설명 없이 순수 JSON만 반환하세요.',
    ]
      .filter(Boolean)
      .join('\n');

    const config = getAiConfig();
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.textModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      }
    );

    if (!res.ok) {
      const errPayload = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      return NextResponse.json(
        {
          success: false,
          message:
            errPayload?.error?.message ||
            '누리과정 독서 가이드 생성에 실패했습니다.',
        },
        { status: 502 }
      );
    }

    const data: unknown = await res.json();
    const rawText = extractTextFromResponse(data);
    const parsed = parseReadingGuideJson(rawText);

    if (!parsed) {
      return NextResponse.json(
        {
          success: false,
          message: '생성된 독서 가이드 형식을 해석하지 못했습니다.',
        },
        { status: 502 }
      );
    }

    const guide = ensureCompleteGuide(parsed, { title, childName });

    return NextResponse.json({
      success: true,
      model: config.textModel,
      guide,
      questions: guide.questions,
      activityTitle: guide.activityTitle,
      activityDesc: guide.activityDesc,
      fairyLetter: guide.fairyLetter,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : '독서 가이드 생성 중 오류가 발생했습니다.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
