const toPositiveInt = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/** Janela do rate limit em ms (padrão 60 s). Lido a cada requisição. */
export const rateLimitTtl = () =>
  toPositiveInt(process.env.RATE_LIMIT_TTL_MS, 60_000);

/** Limite geral por IP por janela (padrão 100). */
export const rateLimitMax = () =>
  toPositiveInt(process.env.RATE_LIMIT_MAX, 100);

/** Limite de login/cadastro por IP por janela (padrão 10): proteção contra força bruta. */
export const rateLimitAuthMax = () =>
  toPositiveInt(process.env.RATE_LIMIT_AUTH_MAX, 10);
