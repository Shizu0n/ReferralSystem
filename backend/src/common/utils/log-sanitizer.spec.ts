import { sanitizeForLog, sanitizeString } from './log-sanitizer';

describe('log-sanitizer', () => {
  it('mascara e-mails mantendo o domínio', () => {
    expect(sanitizeString('Login bem-sucedido: maria.souza@email.com')).toBe(
      'Login bem-sucedido: m***@email.com',
    );
  });

  it('mascara JWT, Bearer e pares chave=valor de segredo', () => {
    expect(
      sanitizeString('token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc_DEF-123'),
    ).toBe('token ***');
    expect(sanitizeString('Authorization: Bearer abc.def.ghi')).toBe(
      'Authorization: ***',
    );
    expect(sanitizeString('/auth?password=123456&x=1')).toBe(
      '/auth?password=***&x=1',
    );
  });

  it('mascara chaves sensíveis em objetos, inclusive aninhados', () => {
    expect(
      sanitizeForLog({
        email: 'a@b.com',
        password: 'segredo',
        user: { passwordHash: 'h', name: 'Ana' },
      }),
    ).toEqual({
      email: 'a***@b.com',
      password: '***',
      user: { passwordHash: '***', name: 'Ana' },
    });
  });

  it('sanitiza mensagem e stack de Error sem alterar o original', () => {
    const original = new Error('UNIQUE constraint failed: joao@example.com');
    const copy = sanitizeForLog(original) as Error;
    expect(copy.message).toBe('UNIQUE constraint failed: j***@example.com');
    expect(copy.stack).not.toContain('joao@example.com');
    expect(original.message).toContain('joao@example.com');
  });

  it('não altera texto comum', () => {
    expect(sanitizeString('Código de indicação gerado: JOAO1234')).toBe(
      'Código de indicação gerado: JOAO1234',
    );
  });
});
