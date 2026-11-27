import { Logger } from '@nestjs/common';
import { TypeOrmSanitizingLogger } from './typeorm-sanitizing-logger';

describe('TypeOrmSanitizingLogger', () => {
  afterEach(() => jest.restoreAllMocks());

  it('nunca imprime valores dos parâmetros em erro de query', () => {
    const error = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    new TypeOrmSanitizingLogger().logQueryError(
      'SQLITE_CONSTRAINT',
      'INSERT INTO "users"("email", "passwordHash") VALUES (?, ?)',
      ['joao@example.com', '$2b$10$hash'],
    );
    const logged = String(error.mock.calls[0][0]);
    expect(logged).toContain('2 parâmetro(s) omitido(s)');
    expect(logged).not.toContain('joao@example.com');
    expect(logged).not.toContain('$2b$10$hash');
  });

  it('só loga queries quando DB_LOGGING está ligado', () => {
    const debug = jest
      .spyOn(Logger.prototype, 'debug')
      .mockImplementation(() => undefined);
    new TypeOrmSanitizingLogger(false).logQuery('SELECT 1');
    expect(debug).not.toHaveBeenCalled();
    new TypeOrmSanitizingLogger(true).logQuery(
      'SELECT * FROM users WHERE email = ?',
      ['a@b.com'],
    );
    expect(String(debug.mock.calls[0][0])).not.toContain('a@b.com');
  });
});
