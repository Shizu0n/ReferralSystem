import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { SanitizingLogger } from './common/logging/sanitizing-logger';
import { sanitizeForLog } from './common/utils/log-sanitizer';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  // Validar variáveis de ambiente obrigatórias
  const requiredEnvVars = ['JWT_SECRET'];
  const missingEnvVars = requiredEnvVars.filter(
    (varName) => !process.env[varName],
  );

  if (missingEnvVars.length > 0) {
    logger.error(
      `❌ Variáveis de ambiente faltando: ${missingEnvVars.join(', ')}`,
    );
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(new SanitizingLogger());

  const { frontendUrl } = configureApp(app);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  
  logger.log(`🚀 Aplicação rodando em http://localhost:${port}`);
  logger.log(`🌐 Frontend permitido: ${frontendUrl}`);
}

bootstrap().catch((error) => {
  console.error('❌ Erro ao iniciar aplicação:', sanitizeForLog(error));
  process.exit(1);
});
