/**
 * Sobe o app de verdade (plugin analytics + servidor do kit em porta efêmera) com o kit de testes do AppKit:
 * sem workspace, sem credenciais e sem rede. Roda no CI de todo PR.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { analytics } from '@databricks/appkit';
import { createSuccessfulSQLResponse, createTestApp } from '@databricks/appkit/testing';
import { describe, expect, test } from 'vitest';

const ENV = { DATABRICKS_WAREHOUSE_ID: 'warehouse-de-teste' };

// Dados fictícios (não são dados reais da tabela).
const LINHAS = [
  ['2000-01-01', '01/01/2000', 111],
  ['2000-01-02', '02/01/2000', 222],
];
const COLUNAS = [
  { name: 'dia', type_name: 'DATE' },
  { name: 'dia_formatado', type_name: 'STRING' },
  { name: 'total_corridas', type_name: 'BIGINT' },
];

describe('app (integração)', () => {
  test('executa a consulta de corridas por dia em nome do usuário (OBO)', async () => {
    const app = await createTestApp({
      plugins: [analytics()],
      env: ENV,
      responses: {
        'statementExecution.executeStatement': createSuccessfulSQLResponse(LINHAS, COLUNAS),
      },
    });
    try {
      const res = await app.post('/api/analytics/query/corridas_por_dia', {
        body: { parameters: {} },
        obo: true,
      });
      expect(res.status).toBe(200);
      const corpo = await res.text();
      expect(corpo).toContain('02/01/2000');
    } finally {
      await app.close();
    }
  });

  test('recusa consulta que não existe', async () => {
    const app = await createTestApp({ plugins: [analytics()], env: ENV });
    try {
      const res = await app.post('/api/analytics/query/nao_existe', { body: {}, obo: true });
      const corpo = await res.text();
      expect(res.status === 404 || corpo.includes('error')).toBe(true);
    } finally {
      await app.close();
    }
  });

  test.runIf(existsSync(path.resolve(__dirname, '../../client/dist/index.html')))(
    'serve a interface compilada',
    async () => {
      const app = await createTestApp({ plugins: [analytics()], env: ENV, nodeEnv: 'production' });
      try {
        const res = await app.get('/');
        expect(res.status).toBe(200);
        expect(await res.text()).toContain('<div id="root"></div>');
      } finally {
        await app.close();
      }
    }
  );
});
