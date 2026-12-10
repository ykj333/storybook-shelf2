import { NextResponse } from 'next/server';
import { getDailyQuotaStatus } from '@/lib/quotaManager';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const status = await getDailyQuotaStatus();
    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    console.error(
      '[quota-status] error:',
      error instanceof Error ? error.message : 'unknown error'
    );
    return NextResponse.json(
      { error: '공용 AI 할당량 상태를 불러오지 못했습니다.' },
      { status: 500 }
    );
  }
}
