import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';
import type { ChildProfile } from '@/types/storybook';

export const dynamic = 'force-dynamic';

interface ProfileRow {
  id: string;
  name: string;
  avatar: string;
  color: string;
  age_group: string | null;
  class_name: string | null;
  created_at: string | null;
}

function mapProfileRow(row: ProfileRow): ChildProfile {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    color: row.color,
    ageGroup: row.age_group ?? '만 4세',
    className: row.class_name ?? '꽃잎반',
    createdAt: row.created_at ?? undefined,
  };
}

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('storybook_shelf2_profiles')
      .select('id, name, avatar, color, age_group, class_name, created_at')
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: '프로필 목록을 불러오지 못했습니다.', details: error.message },
        { status: 500 }
      );
    }

    const profiles = (data ?? []).map((row) => mapProfileRow(row as ProfileRow));
    return NextResponse.json(profiles);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '프로필 조회 중 오류가 발생했습니다.', details: message },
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

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const avatar = typeof body.avatar === 'string' ? body.avatar.trim() : '';
    const color = typeof body.color === 'string' ? body.color.trim() : '';
    const ageGroup =
      typeof body.ageGroup === 'string' && body.ageGroup.trim()
        ? body.ageGroup.trim()
        : '만 4세';
    const className =
      typeof body.className === 'string' && body.className.trim()
        ? body.className.trim()
        : '꽃잎반';

    if (!name) {
      return NextResponse.json({ error: '아이 이름을 입력해 주세요.' }, { status: 400 });
    }
    if (!avatar) {
      return NextResponse.json({ error: '아이콘(아바타)을 선택해 주세요.' }, { status: 400 });
    }
    if (!color) {
      return NextResponse.json({ error: '테마 색상을 선택해 주세요.' }, { status: 400 });
    }

    const id =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim()
        : `profile_${crypto.randomUUID()}`;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('storybook_shelf2_profiles')
      .insert({
        id,
        name,
        avatar,
        color,
        age_group: ageGroup,
        class_name: className,
      })
      .select('id, name, avatar, color, age_group, class_name, created_at')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: '프로필을 저장하지 못했습니다.', details: error?.message },
        { status: 500 }
      );
    }

    return NextResponse.json(mapProfileRow(data as ProfileRow), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '프로필 생성 중 오류가 발생했습니다.', details: message },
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
      return NextResponse.json({ error: '수정할 프로필 ID가 필요합니다.' }, { status: 400 });
    }

    const updates: Record<string, string> = {};

    if (body.name !== undefined) {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name) {
        return NextResponse.json({ error: '아이 이름은 비워둘 수 없습니다.' }, { status: 400 });
      }
      updates.name = name;
    }
    if (body.avatar !== undefined) {
      const avatar = typeof body.avatar === 'string' ? body.avatar.trim() : '';
      if (!avatar) {
        return NextResponse.json({ error: '아바타를 선택해 주세요.' }, { status: 400 });
      }
      updates.avatar = avatar;
    }
    if (body.color !== undefined) {
      const color = typeof body.color === 'string' ? body.color.trim() : '';
      if (!color) {
        return NextResponse.json({ error: '테마 색상을 선택해 주세요.' }, { status: 400 });
      }
      updates.color = color;
    }
    if (body.ageGroup !== undefined) {
      const ageGroup = typeof body.ageGroup === 'string' ? body.ageGroup.trim() : '';
      if (!ageGroup) {
        return NextResponse.json({ error: '연령 정보를 확인해 주세요.' }, { status: 400 });
      }
      updates.age_group = ageGroup;
    }
    if (body.className !== undefined) {
      const className = typeof body.className === 'string' ? body.className.trim() : '';
      if (!className) {
        return NextResponse.json({ error: '반 이름을 확인해 주세요.' }, { status: 400 });
      }
      updates.class_name = className;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: '수정할 항목이 없습니다.' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('storybook_shelf2_profiles')
      .update(updates)
      .eq('id', id)
      .select('id, name, avatar, color, age_group, class_name, created_at')
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: '프로필을 수정하지 못했습니다.', details: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ error: '해당 프로필을 찾을 수 없습니다.' }, { status: 404 });
    }

    return NextResponse.json(mapProfileRow(data as ProfileRow));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '프로필 수정 중 오류가 발생했습니다.', details: message },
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
      return NextResponse.json({ error: '삭제할 프로필 ID가 필요합니다.' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    const { data: existingProfiles, error: listError } = await supabase
      .from('storybook_shelf2_profiles')
      .select('id');

    if (listError) {
      return NextResponse.json(
        { error: '프로필 정보를 확인하지 못했습니다.', details: listError.message },
        { status: 500 }
      );
    }

    const rows = existingProfiles ?? [];
    if (!rows.some((row) => row.id === id)) {
      return NextResponse.json({ error: '해당 프로필을 찾을 수 없습니다.' }, { status: 404 });
    }

    if (rows.length <= 1) {
      return NextResponse.json(
        { error: '최소 1명의 아이 프로필이 남아 있어야 합니다.' },
        { status: 400 }
      );
    }

    const { error: deleteError } = await supabase
      .from('storybook_shelf2_profiles')
      .delete()
      .eq('id', id);

    if (deleteError) {
      return NextResponse.json(
        { error: '프로필을 삭제하지 못했습니다.', details: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: '프로필 삭제 중 오류가 발생했습니다.', details: message },
      { status: 500 }
    );
  }
}
