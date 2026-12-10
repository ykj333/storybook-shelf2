import fs from 'node:fs';
import path from 'node:path';
import { getAiConfig, getAiModelSummary, getKstDateString } from '@/lib/aiConfig';
import { supabase } from '@/lib/supabase';
import type { QuotaStatus } from '@/types/storybook';

export interface KeyResolution {
  apiKey: string | null;
  source: 'user' | 'env' | 'file' | null;
}

export interface ConsumeQuotaResult {
  allowed: boolean;
  kstDate: string;
  usedCount: number;
  dailyLimit: number;
  remaining: number;
}

const PLACEHOLDER_KEYS = new Set([
  'your-gemini-api-key-here',
  'your_gemini_api_key_here',
  'your-api-key',
  'your_api_key',
  'changeme',
  'placeholder',
  'null',
  'undefined',
]);

function sanitizeApiKey(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  if (cleaned.length < 8) {
    return null;
  }

  if (PLACEHOLDER_KEYS.has(cleaned.toLowerCase())) {
    return null;
  }

  if (/\s/.test(cleaned)) {
    return null;
  }

  return cleaned;
}

function parseEnvFileForGeminiKey(content: string): string | null {
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const match = trimmed.match(/^(?:export\s+)?GEMINI_API_KEY\s*=\s*(.+)$/);
    if (!match) {
      continue;
    }

    let rawValue = match[1].trim();
    if (
      !rawValue.startsWith('"') &&
      !rawValue.startsWith("'") &&
      rawValue.includes(' #')
    ) {
      rawValue = rawValue.slice(0, rawValue.indexOf(' #')).trim();
    }

    const candidate = sanitizeApiKey(rawValue);
    if (candidate) {
      return candidate;
    }
  }
  return null;
}

function parseKeyTxtFile(content: string): string | null {
  const fromEnvSyntax = parseEnvFileForGeminiKey(content);
  if (fromEnvSyntax) {
    return fromEnvSyntax;
  }

  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const candidate = sanitizeApiKey(trimmed);
    if (candidate) {
      return candidate;
    }
  }
  return null;
}

function findLocalKeyFromFiles(): string | null {
  const cwd = process.cwd();
  const parentDir = path.resolve(cwd, '..');
  const searchDirs = parentDir !== cwd ? [cwd, parentDir] : [cwd];

  const candidates: Array<{ filePath: string; type: 'env' | 'txt' }> = [];
  for (const dir of searchDirs) {
    candidates.push(
      { filePath: path.join(dir, 'gemini_api_key.txt'), type: 'txt' },
      { filePath: path.join(dir, '.env.local'), type: 'env' },
      { filePath: path.join(dir, '.env'), type: 'env' }
    );
  }

  for (const candidate of candidates) {
    try {
      if (!fs.existsSync(candidate.filePath)) {
        continue;
      }
      const stat = fs.statSync(candidate.filePath);
      if (!stat.isFile()) {
        continue;
      }
      const raw = fs.readFileSync(candidate.filePath, 'utf8');
      const key =
        candidate.type === 'txt'
          ? parseKeyTxtFile(raw)
          : parseEnvFileForGeminiKey(raw);
      if (key) {
        return key;
      }
    } catch {
      // Ignore unreadable candidate files and continue fallback chain.
    }
  }

  return null;
}

/**
 * Resolves the Gemini API key along with its source without exposing key material.
 * Priority:
 * 1. Personal userApiKey (supports AIza... and AQ....)
 * 2. process.env.GEMINI_API_KEY
 * 3. Local gemini_api_key.txt / .env.local / .env in cwd or parent directory
 */
export function resolveKeyInfo(userApiKey?: string | null): KeyResolution {
  const personalKey = sanitizeApiKey(userApiKey);
  if (personalKey) {
    return { apiKey: personalKey, source: 'user' };
  }

  const envKey = sanitizeApiKey(process.env.GEMINI_API_KEY);
  if (envKey) {
    return { apiKey: envKey, source: 'env' };
  }

  const fileKey = findLocalKeyFromFiles();
  if (fileKey) {
    return { apiKey: fileKey, source: 'file' };
  }

  return { apiKey: null, source: null };
}

/**
 * Resolves the Gemini API key string (or null if unavailable).
 */
export function resolveServerKey(userApiKey?: string | null): string | null {
  return resolveKeyInfo(userApiKey).apiKey;
}

export async function getDailyQuotaStatus(): Promise<QuotaStatus> {
  const config = getAiConfig();
  const kstDate = getKstDateString();
  const dailyLimit = config.dailySharedLimit;
  const models = getAiModelSummary();
  const serverKeyConfigured = Boolean(resolveServerKey());

  const { data, error } = await supabase
    .from('storybook_shelf2_daily_quotas')
    .select('used_count, daily_limit')
    .eq('kst_date', kstDate)
    .maybeSingle();

  if (error) {
    throw new Error('Failed to read daily quota status from Supabase');
  }

  const usedCount = Math.max(0, Number(data?.used_count ?? 0));
  const remaining = Math.max(0, dailyLimit - usedCount);

  return {
    kstDate,
    usedCount,
    dailyLimit,
    remaining,
    serverKeyConfigured,
    models,
  };
}

export async function consumeDailyQuota(): Promise<ConsumeQuotaResult> {
  const config = getAiConfig();
  const kstDate = getKstDateString();

  const { data, error } = await supabase.rpc(
    'consume_storybook_shelf2_daily_quota',
    {
      p_kst_date: kstDate,
      p_limit: config.dailySharedLimit,
    }
  );

  if (error || !data || typeof data !== 'object') {
    throw new Error('Failed to consume daily quota via Supabase RPC');
  }

  const record = data as Record<string, unknown>;
  const dailyLimit = Math.max(
    1,
    Number(record.daily_limit ?? config.dailySharedLimit)
  );
  const usedCount = Math.max(0, Number(record.used_count ?? 0));
  const remaining = Math.max(
    0,
    Number(record.remaining ?? Math.max(0, dailyLimit - usedCount))
  );

  return {
    allowed: Boolean(record.allowed),
    kstDate,
    usedCount,
    dailyLimit,
    remaining,
  };
}

export async function resetDailyQuotaForTest(
  kstDate: string = getKstDateString()
): Promise<void> {
  const config = getAiConfig();

  const { error } = await supabase
    .from('storybook_shelf2_daily_quotas')
    .upsert(
      {
        kst_date: kstDate,
        used_count: 0,
        daily_limit: config.dailySharedLimit,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'kst_date' }
    );

  if (error) {
    throw new Error('Failed to reset daily quota for test');
  }
}
