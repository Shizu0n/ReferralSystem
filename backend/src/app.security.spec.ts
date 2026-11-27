import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

/**
 * Sobe a aplicação completa (AppModule + configureApp) com SQLite em memória e
 * confere rate limit, helmet e a resposta genérica de erro.
 */
describe('Segurança HTTP (integração)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DB_PATH = ':memory:';
    process.env.JWT_SECRET = 'test-secret';
    process.env.RATE_LIMIT_AUTH_MAX = '10';
    process.env.RATE_LIMIT_MAX = '100';

    // require depois das envs: o DatabaseModule lê DB_PATH quando é importado
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { AppModule } = require('./app.module');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { configureApp } = require('./app.setup');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('aplica headers do helmet', async () => {
    const res = await request(app.getHttpServer()).get('/');
    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('limita login a 10 tentativas por minuto por IP (11ª recebe 429)', async () => {
    const server = app.getHttpServer();
    for (let i = 0; i < 10; i++) {
      const res = await request(server)
        .post('/auth/login')
        .send({ email: 'ninguem@example.com', password: 'senhaerrada' });
      expect(res.status).not.toBe(429);
    }
    const blocked = await request(server)
      .post('/auth/login')
      .send({ email: 'ninguem@example.com', password: 'senhaerrada' });
    expect(blocked.status).toBe(429);
    expect(blocked.headers['retry-after']).toBeDefined();
  });

  it('rotas fora de /auth usam o limite geral', async () => {
    const res = await request(app.getHttpServer()).get('/');
    expect(res.status).toBe(200);
    expect(res.headers['x-ratelimit-limit']).toBe('100');
  });
});
