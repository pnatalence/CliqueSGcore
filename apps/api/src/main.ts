import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

export async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  const port = process.env.API_PORT ? parseInt(process.env.API_PORT, 10) : 3001;
  await app.listen(port);
  console.log(`[CLIQUE SG API] Backend a correr na porta ${port}`);
  console.log(`[CLIQUE SG API] Endpoint de verificação de saúde: http://localhost:${port}/health`);
  return app;
}

if (process.env.NODE_ENV !== 'test') {
  bootstrap().catch((err) => {
    console.error('[CLIQUE SG API FATAL]', err);
    process.exit(1);
  });
}
