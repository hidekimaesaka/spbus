import { buildApp } from './app.js';

try {
  const app = await buildApp();
  const port = Number(process.env.PORT ?? 3001);
  await app.listen({ port, host: '0.0.0.0' });
  console.log(`spbus listening on port ${port}`);
} catch {
  console.error('Não foi possível iniciar o servidor.');
  process.exitCode = 1;
}
