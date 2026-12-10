import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';
import type { AiReadingGuide, Book, BookStatus } from '@/types/storybook';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = new Set<BookStatus>(['wish', 'reading', 'completed']);

interface BookRow {
  id: string;
  profile_id: string;
  title: string;
  author: string | null;
  cover_url: string | null;
  status: string | null;
  rating: number | null;
  review: string | null;
  child_review: string | null;
  ai_questions: unknown;
  tts_voice: string | null;
  start_date: string | null;
  completed_date: string | null;
  created_at: string | null;
  updated_at: string | null;
}

function normalizeStatus(raw: unknown): BookStatus {
  if (typeof raw === 'string' && VALID_STATUSES.has(raw as BookStatus)) {
    return raw as BookStatus;
  }
  return 'wish';
}

function normalizeRating(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(5, Math.round(num)));
}

function normalizeAiQuestionsField(raw: unknown): AiReadingGuide | string[] {
  if (Array.isArray(raw)) {
    return raw.filter((item): item is string => typeof item === 'string');
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    return {
      questions: Array.isArray(obj.questions)
        ? obj.questions.filter((item): item is string => typeof item === 'string')
        : [],
      activityTitle: typeof obj.activityTitle === 'string' ? obj.activityTitle : '',
      activityDesc: typeof obj.activityDesc === 'string' ? obj.activityDesc : '',
      fairyLetter: typeof obj.fairyLetter === 'string' ? obj.fairyLetter : '',
    };
  }
  return [];
}

function mapBookRow(row: BookRow): Book {
  return {
    id: row.id,
    profileId: row.profile_id,
    title: row.title,
    author: row.author ?? '작가 미상',
    coverUrl: row.cover_url ?? '',
    status: normalizeStatus(row.status),
    rating: normalizeRating(row.rating),
    review: row.review ?? '',
    childReview: row.child_review ?? '',
    aiQuestions: normalizeAiQuestionsField(row.ai_questions),
    ttsVoice: row.tts_voice ?? 'Kore',
    startDate: row.start_date ?? '',
    completedDate: row.completed_date ?? '',
    createdAt: row.created_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  };
}

const BOOK_SELECT_COLUMNS =
  'id, profile_id, title, author, cover_url, status, rating, review, child_review, ai_questions, tts_voice, start_date, completed_date, created_at, updated_at';

export async function GET(request: NextRequest) {
  try {
    const profileId = request.nextUrl.searchParams.get('profileId')?.trim() ?? '';
    const supabase = getSupabaseClient();

    let query = supabase
      .from('storybook_shelf2_books')
      .select(BOOK_SELECT_COLUMNS)
      .order('created_at', { ascending: false });

    if (profileId) {
      query = query.eq('profile_id', profileId);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: '책 목록을 불러오지 못했습니다.', details: error.message },
        { status: 500 }
      );
    }

    const books = (data ?? []).map((row) => mapBookRow(row as BookRow));
    return NextResponse.json(books);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '책 목록 조회 중 오류가 발생했습니다.', details: message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 });
    }

    const profileId = typeof body.profileId === 'string' ? body.profileId.trim() : '';
    const title = typeof body.title === 'string' ? body.title.trim() : '';

    if (!profileId) {
      return NextResponse.json({ error: '아이 프로필 ID가 필요합니다.' }, { status: 400 });
    }
    if (!title) {
      return NextResponse.json({ error: '그림책 제목을 입력해 주세요.' }, { status: 400 });
    }

    const id =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim()
        : `book_${crypto.randomUUID()}`;

    const author =
      typeof body.author === 'string' && body.author.trim()
        ? body.author.trim()
        : '작가 미상';
    const coverUrl = typeof body.coverUrl === 'string' ? body.coverUrl.trim() : '';
    const status = normalizeStatus(body.status);
    const rating = normalizeRating(body.rating);
    const review = typeof body.review === 'string' ? body.review : '';
    const childReview = typeof body.childReview === 'string' ? body.childReview : '';
    const aiQuestions = normalizeAiQuestionsField(body.aiQuestions);
    const ttsVoice =
      typeof body.ttsVoice === 'string' && body.ttsVoice.trim()
        ? body.ttsVoice.trim()
        : 'Kore';
    const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : '';
    const completedDate =
      typeof body.completedDate === 'string' ? body.completedDate.trim() : '';

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('storybook_shelf2_books')
      .insert({
        id,
        profile_id: profileId,
        title,
        author,
        cover_url: coverUrl,
        status,
        rating,
        review,
        child_review: childReview,
        ai_questions: aiQuestions,
        tts_voice: ttsVoice,
        start_date: startDate,
        completed_date: completedDate,
      })
      .select(BOOK_SELECT_COLUMNS)
      .single();

    if (error || !data) {
      const isForeignKey = error?.code === '23503';
      return NextResponse.json(
        {
          error: isForeignKey
            ? '연결된 아이 프로필을 찾을 수 없습니다.'
            : '그림책을 저장하지 못했습니다.',
          details: error?.message,
        },
        { status: isForeignKey ? 400 : 500 }
      );
    }

    return NextResponse.json(mapBookRow(data as BookRow), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '그림책 등록 중 오류가 발생했습니다.', details: message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 });
    }

    const id = typeof body.id === 'string' ? body.id.trim() : '';
    if (!id) {
      return NextResponse.json({ error: '수정할 책 ID가 필요합니다.' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (body.profileId !== undefined) {
      const profileId = typeof body.profileId === 'string' ? body.profileId.trim() : '';
      if (!profileId) {
        return NextResponse.json({ error: '프로필 ID를 확인해 주세요.' }, { status: 400 });
      }
      updates.profile_id = profileId;
    }
    if (body.title !== undefined) {
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      if (!title) {
        return NextResponse.json({ error: '그림책 제목은 비워둘 수 없습니다.' }, { status: 400 });
      }
      updates.title = title;
    }
    if (body.author !== undefined) {
      updates.author =
        typeof body.author === 'string' && body.author.trim()
          ? body.author.trim()
          : '작가 미상';
    }
    if (body.coverUrl !== undefined) {
      updates.cover_url = typeof body.coverUrl === 'string' ? body.coverUrl.trim() : '';
    }
    if (body.status !== undefined) {
      updates.status = normalizeStatus(body.status);
    }
    if (body.rating !== undefined) {
      updates.rating = normalizeRating(body.rating);
    }
    if (body.review !== undefined) {
      updates.review = typeof body.review === 'string' ? body.review : '';
    }
    if (body.childReview !== undefined) {
      updates.child_review = typeof body.childReview === 'string' ? body.childReview : '';
    }
    if (body.aiQuestions !== undefined) {
      updates.ai_questions = normalizeAiQuestionsField(body.aiQuestions);
    }
    if (body.ttsVoice !== undefined) {
      updates.tts_voice =
        typeof body.ttsVoice === 'string' && body.ttsVoice.trim()
          ? body.ttsVoice.trim()
          : 'Kore';
    }
    if (body.startDate !== undefined) {
      updates.start_date = typeof body.startDate === 'string' ? body.startDate.trim() : '';
    }
    if (body.completedDate !== undefined) {
      updates.completed_date =
        typeof body.completedDate === 'string' ? body.completedDate.trim() : '';
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('storybook_shelf2_books')
      .update(updates)
      .eq('id', id)
      .select(BOOK_SELECT_COLUMNS)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: '그림책 정보를 수정하지 못했습니다.', details: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ error: '해당 그림책을 찾을 수 없습니다.' }, { status: 404 });
    }

    return NextResponse.json(mapBookRow(data as BookRow));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '그림책 수정 중 오류가 발생했습니다.', details: message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    let id = request.nextUrl.searchParams.get('id')?.trim() ?? '';

    if (!id) {
      const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
      if (body && typeof body.id === 'string') {
        id = body.id.trim();
      }
    }

    if (!id) {
      return NextResponse.json({ error: '삭제할 책 ID가 필요합니다.' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('storybook_shelf2_books')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      return NextResponse.json(
        { error: '그림책을 삭제하지 못했습니다.', details: error.message },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: '해당 그림책을 찾을 수 없습니다.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '그림책 삭제 중 오류가 발생했습니다.', details: message },
      { status: 500 }
    );
  }
}
