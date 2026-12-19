import { buildApp } from './app.js';

try {
  const app = await buildApp({ logger: true });
  const port = Number(process.env.PORT ?? 3001);
  await app.listen({ port, host: '0.0.0.0' });
  const shutdown = async () => {
    await app.close();
  };
  process.once('SIGTERM', () => void shutdown());
  process.once('SIGINT', () => void shutdown());
} catch {
  console.error('Não foi possível iniciar o servidor.');
  process.exitCode = 1;
}
