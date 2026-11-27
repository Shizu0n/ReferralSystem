/**
 * Mascara dados sensíveis antes de irem para o log.
 *
 * Cobre: e-mails (o login é por e-mail), credenciais em URLs (usuario:senha@host),
 * pares chave=valor com nome de segredo (password, senha, token, secret, api_key,
 * authorization), tokens Bearer e JWTs soltos.
 */
export const LOG_MASK = '***';

const SENSITIVE_KEY =
  /^(password|passwordHash|senha|token|accessToken|access_token|refreshToken|refresh_token|authorization|cookie|secret|apiKey|api_key)$/i;
const URL_USERINFO = /(\/\/[^/\s:@]+):[^@\s/]+@/g;
const SECRET_PAIR =
  /\b(password|passwd|pwd|senha|token|access_token|refresh_token|secret|api_?key|authorization)(\s*[=:]\s*)((?:bearer\s+)?[^&;,\s'"]+)/gi;
const BEARER = /(bearer\s+)[A-Za-z0-9._~+/=-]+/gi;
const JWT = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g;
const EMAIL = /([A-Za-z0-9])[A-Za-z0-9._%+-]*(@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

export function sanitizeString(value: string): string {
  if (!value) return value;
  return value
    .replace(URL_USERINFO, `$1:${LOG_MASK}@`)
    .replace(SECRET_PAIR, `$1$2${LOG_MASK}`)
    .replace(BEARER, `$1${LOG_MASK}`)
    .replace(JWT, LOG_MASK)
    .replace(EMAIL, `$1${LOG_MASK}$2`);
}

export function sanitizeForLog(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined || depth > 5) return value;
  if (typeof value === 'string') return sanitizeString(value);
  if (value instanceof Error) {
    const copy = new Error(sanitizeString(value.message));
    copy.name = value.name;
    copy.stack = value.stack ? sanitizeString(value.stack) : undefined;
    return copy;
  }
  if (Array.isArray(value))
    return value.map((item) => sanitizeForLog(item, depth + 1));
  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(
      value as Record<string, unknown>,
    )) {
      result[key] = SENSITIVE_KEY.test(key)
        ? LOG_MASK
        : sanitizeForLog(item, depth + 1);
    }
    return result;
  }
  return value;
}
