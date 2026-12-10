import { NextResponse } from 'next/server';
import { getAiConfig } from '@/lib/aiConfig';
import { resolveServerKey } from '@/lib/quotaManager';

export const dynamic = 'force-dynamic';

interface SttRequestBody {
  audioBase64?: string;
  mimeType?: string;
  userApiKey?: string;
}

function extractTranscriptFromResponse(payload: unknown): string {
  if (!payload || typeof payload !== 'object') {
    return '';
  }

  const root = payload as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          audioTranscription?: { text?: string };
          text?: string;
        }>;
      };
    }>;
  };

  const chunks: string[] = [];
  for (const part of root.candidates?.[0]?.content?.parts ?? []) {
    if (typeof part.audioTranscription?.text === 'string') {
      const piece = part.audioTranscription.text.trim();
      if (piece) chunks.push(piece);
    } else if (typeof part.text === 'string') {
      const piece = part.text.trim();
      if (piece) chunks.push(piece);
    }
  }

  return chunks.join(' ').trim();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as SttRequestBody;
    const rawAudio = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
    const cleanBase64 = rawAudio.includes(',')
      ? (rawAudio.split(',').pop() ?? '').trim()
      : rawAudio.trim();

    if (!cleanBase64) {
      return NextResponse.json(
        { success: false, message: '녹음된 오디오 데이터가 필요합니다.' },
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

    const rawMime =
      typeof body.mimeType === 'string' ? body.mimeType : 'audio/webm';
    const normalizedMime = rawMime.split(';')[0].trim() || 'audio/webm';

    const config = getAiConfig();
    let transcript = '';
    let usedModel = config.sttModel;
    let primaryOk = false;
    let fallbackOk = false;

    // 1순위: config.sttModel (ko-KR)
    const sttRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.sttModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: normalizedMime,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            audioTranscriptionConfig: {
              languageCodes: ['ko-KR'],
            },
          },
        }),
      }
    );

    if (sttRes.ok) {
      primaryOk = true;
      const sttData: unknown = await sttRes.json();
      transcript = extractTranscriptFromResponse(sttData);
    }

    // 2순위: config.textModel 멀티모달 한국어 받아쓰기 폴백
    if (!transcript && config.textModel) {
      const fallbackRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.textModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    inlineData: {
                      mimeType: normalizedMime,
                      data: cleanBase64,
                    },
                  },
                  {
                    text: '들리는 한국어 음성을 있는 그대로 정확히 받아쓰기하여 한국어 문장만 출력하세요. 음성이 없거나 들리지 않으면 빈 문자열만 출력하세요.',
                  },
                ],
              },
            ],
          }),
        }
      );

      if (fallbackRes.ok) {
        fallbackOk = true;
        const fallbackData: unknown = await fallbackRes.json();
        const fallbackText = extractTranscriptFromResponse(fallbackData);
        if (fallbackText) {
          transcript = fallbackText;
          usedModel = config.textModel;
        }
      }
    }

    if (!transcript && !primaryOk && !fallbackOk) {
      return NextResponse.json(
        {
          success: false,
          transcript: '',
          model: usedModel,
          language: 'ko-KR',
          message: '한국어 음성 인식에 실패했습니다.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: Boolean(transcript),
      transcript,
      model: usedModel,
      language: 'ko-KR',
      ...(transcript
        ? {}
        : { message: '인식된 한국어 음성이 없습니다. 다시 말씀해 주세요.' }),
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : '음성 인식 처리 중 오류가 발생했습니다.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
