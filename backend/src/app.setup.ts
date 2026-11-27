import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

/**
 * Configuração HTTP compartilhada entre main.ts e os testes: headers de segurança,
 * limite de corpo, filtro de exceções, validação global e CORS.
 */
export function configureApp(app: INestApplication) {
  // Headers de segurança (CSP, X-Content-Type-Options, X-Frame-Options, HSTS...)
  app.use(helmet());

  // Atrás de proxy reverso, TRUST_PROXY=1 faz o rate limit enxergar o IP real
  if (process.env.TRUST_PROXY) {
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.set(
      'trust proxy',
      Number.parseInt(process.env.TRUST_PROXY, 10) || 1,
    );
  }

  // Filtro global de exceções
  app.useGlobalFilters(new HttpExceptionFilter());

  // Habilitar validação global com class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove propriedades não definidas no DTO
      forbidNonWhitelisted: true, // Retorna erro se propriedades extras forem enviadas
      transform: true, // Transforma tipos automaticamente
      transformOptions: {
        enableImplicitConversion: false, // Não fazer conversões automáticas perigosas
      },
    }),
  );

  // Habilitar CORS para o frontend
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  return { frontendUrl };
}
