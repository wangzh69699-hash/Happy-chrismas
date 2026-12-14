export interface BlessingData {
  to: string;
  from: string;
  msg: string;
}

export const DEFAULT_BLESSING: BlessingData = {
  to: '',
  from: '你的圣诞老人',
  msg: '愿你岁岁平安，日日欢喜。',
};

const MAX_NAME_LEN = 36;
const MAX_MSG_LEN = 120;
const DRAFT_STORAGE_KEY = 'merry_christmas_blessing_draft_v1';

function sanitizeSingleLine(value: string | null, maxLen: number): string {
  if (!value) return '';
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeMultiLine(value: string | null, maxLen: number): string {
  if (!value) return '';
  return value.replace(/\r\n?/g, '\n').trim().slice(0, maxLen);
}

export function loadBlessingDraft(): BlessingData {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BLESSING };
    const parsed = JSON.parse(raw) as Partial<BlessingData>;
    return {
      to: sanitizeSingleLine(typeof parsed.to === 'string' ? parsed.to : '', MAX_NAME_LEN),
      from:
        sanitizeSingleLine(typeof parsed.from === 'string' ? parsed.from : '', MAX_NAME_LEN) ||
        DEFAULT_BLESSING.from,
      msg:
        sanitizeMultiLine(typeof parsed.msg === 'string' ? parsed.msg : '', MAX_MSG_LEN) ||
        DEFAULT_BLESSING.msg,
    };
  } catch {
    return { ...DEFAULT_BLESSING };
  }
}

export function saveBlessingDraft(data: BlessingData): void {
  try {
    window.localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        to: data.to.slice(0, MAX_NAME_LEN),
        from: data.from.slice(0, MAX_NAME_LEN),
        msg: data.msg.slice(0, MAX_MSG_LEN),
      })
    );
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function parseBlessingFromUrl(search: string = window.location.search): {
  data: BlessingData;
  shouldAutoPlay: boolean;
} {
  try {
    const params = new URLSearchParams(search);
    const hasParams =
      params.has('to') || params.has('from') || params.has('msg') || params.has('view');

    if (!hasParams) {
      return {
        data: loadBlessingDraft(),
        shouldAutoPlay: false,
      };
    }

    const to = sanitizeSingleLine(params.get('to'), MAX_NAME_LEN);
    const fromRaw = sanitizeSingleLine(params.get('from'), MAX_NAME_LEN);
    const msgRaw = sanitizeMultiLine(params.get('msg'), MAX_MSG_LEN);

    return {
      data: {
        to,
        from: fromRaw || DEFAULT_BLESSING.from,
        msg: msgRaw || DEFAULT_BLESSING.msg,
      },
      shouldAutoPlay: true,
    };
  } catch {
    return {
      data: loadBlessingDraft(),
      shouldAutoPlay: false,
    };
  }
}

export function buildBlessingUrl(data: BlessingData): string {
  const url = new URL(window.location.href);
  url.search = '';
  const params = new URLSearchParams();

  const cleanTo = sanitizeSingleLine(data.to, MAX_NAME_LEN);
  const cleanFrom = sanitizeSingleLine(data.from, MAX_NAME_LEN) || DEFAULT_BLESSING.from;
  const cleanMsg = sanitizeMultiLine(data.msg, MAX_MSG_LEN) || DEFAULT_BLESSING.msg;

  if (cleanTo) {
    params.set('to', cleanTo);
  }
  params.set('from', cleanFrom);
  params.set('msg', cleanMsg);

  url.search = params.toString();
  return url.toString();
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback to execCommand below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
