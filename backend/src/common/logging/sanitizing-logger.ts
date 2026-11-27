import { ConsoleLogger } from '@nestjs/common';
import { sanitizeForLog } from '../utils/log-sanitizer';

/**
 * Logger da aplicação: todo `new Logger(...)` do Nest passa por aqui (registrado em
 * main.ts com `bufferLogs` + `useLogger`), e cada mensagem é sanitizada antes de ser
 * impressa.
 */
export class SanitizingLogger extends ConsoleLogger {
  log(message: unknown, ...rest: unknown[]) {
    super.log(sanitizeForLog(message), ...rest.map((r) => sanitizeForLog(r)));
  }

  error(message: unknown, ...rest: unknown[]) {
    super.error(sanitizeForLog(message), ...rest.map((r) => sanitizeForLog(r)));
  }

  warn(message: unknown, ...rest: unknown[]) {
    super.warn(sanitizeForLog(message), ...rest.map((r) => sanitizeForLog(r)));
  }

  debug(message: unknown, ...rest: unknown[]) {
    super.debug(sanitizeForLog(message), ...rest.map((r) => sanitizeForLog(r)));
  }

  verbose(message: unknown, ...rest: unknown[]) {
    super.verbose(
      sanitizeForLog(message),
      ...rest.map((r) => sanitizeForLog(r)),
    );
  }

  fatal(message: unknown, ...rest: unknown[]) {
    super.fatal(sanitizeForLog(message), ...rest.map((r) => sanitizeForLog(r)));
  }
}
