import test, { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

describe('HealthController GET /health (E2E Test)', () => {
  let app: INestApplication;
  let baseUrl: string;

  before(async () => {
    app = await NestFactory.create(AppModule, { logger: false });
    await app.listen(0);
    const address = app.getHttpServer().address();
    const port = typeof address === 'object' && address ? address.port : 3001;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /health devolve 200 com status "ok" e ligação à base de dados confirmada', async () => {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200, 'GET /health deve responder com HTTP 200');

    const body = (await response.json()) as {
      status: string;
      service: string;
      version: string;
      database: string;
    };

    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'clique-sg-api');
    assert.equal(body.version, '0.1.0');
    assert.equal(body.database, 'connected');
  });
});
