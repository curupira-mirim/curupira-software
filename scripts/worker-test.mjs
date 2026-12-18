import assert from 'node:assert/strict';
import { onRequest } from '../functions/_middleware.js';
import worker from '../workers/subdomain-router.js';

const assetPaths = [];
const env = {
  ASSETS: {
    fetch: async (request) => {
      assetPaths.push(new URL(request.url).pathname);
      return assetPaths.at(-1).endsWith('/missing/index.html')
        ? new Response('not found', { status: 404 })
        : new Response('ok', { headers: { 'content-type': 'text/plain' } });
    }
  }
};

for (const [source, target] of [
  ['http://curupirasoftware.com/cases/?utm_source=test', 'https://curupirasoftware.com/cases/?utm_source=test'],
  ['http://www.curupirasoftware.com/cases/?utm_source=test', 'https://curupirasoftware.com/cases/?utm_source=test'],
  ['https://www.curupirasoftware.com/cases/?utm_source=test', 'https://curupirasoftware.com/cases/?utm_source=test'],
  ['http://contabil.curupirasoftware.com/llms.txt?source=test', 'https://contabil.curupirasoftware.com/llms.txt?source=test'],
  ['http://sites.curupirasoftware.com/llms.txt?source=test', 'https://sites.curupirasoftware.com/llms.txt?source=test']
]) {
  const response = await worker.fetch(new Request(source), env, {});
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), target);
}

const llms = await worker.fetch(new Request('https://curupirasoftware.com/llms.txt'), env, {});
assert.equal(llms.headers.get('content-type'), 'text/plain; charset=utf-8');

const contabilLlms = await worker.fetch(new Request('https://contabil.curupirasoftware.com/llms.txt'), env, {});
assert.equal(assetPaths.at(-1), '/contabil/llms.txt');
assert.equal(contabilLlms.headers.get('content-type'), 'text/plain; charset=utf-8');

const pagesMiddleware = await onRequest({
  request: new Request('https://contabil.curupirasoftware.com/llms.txt'),
  next: async (request) => new Response(new URL(request.url).pathname)
});
assert.equal(await pagesMiddleware.text(), '/contabil/llms.txt');
assert.equal(pagesMiddleware.headers.get('content-type'), 'text/plain; charset=utf-8');

const missing = await worker.fetch(new Request('https://curupirasoftware.com/missing/'), env, {});
assert.equal(missing.status, 404);

// Campanha da reforma tributária: valida, gera o prompt e envia os dois e-mails.
const sent = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  if (String(input) === 'https://api.resend.com/emails') {
    sent.push(JSON.parse(init.body));
    return new Response('{"id":"test"}', { status: 200 });
  }
  return realFetch(input, init);
};
const reformaEnv = { ...env, RESEND_API_KEY: 'test', LEAD_EMAIL_FROM: 'Curupira <contato@curupirasoftware.com>', LEAD_EMAIL_TO: 'leads@curupirasoftware.com' };
const reformaLead = { nome: 'Ana Souza', email: 'ana@loja.com', contato: '(32) 99999-0000', empresa: 'Loja Teste', setor: 'Comércio varejista', atividade: 'Loja de roupas', regime: 'Simples Nacional', uf: 'mg', cidade: 'Juiz de Fora', consentimento: true };
const post = (body) => worker.fetch(new Request('https://curupirasoftware.com/api/reforma-tributaria', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), reformaEnv, {});

assert.equal((await worker.fetch(new Request('https://curupirasoftware.com/api/reforma-tributaria'), reformaEnv, {})).status, 405);
assert.equal((await post({ ...reformaLead, empresa: '' })).status, 400);
assert.equal((await post({ ...reformaLead, email: 'invalido' })).status, 400);
assert.equal((await post({ ...reformaLead, consentimento: false })).status, 400);
const honeypot = await post({ ...reformaLead, website: 'bot' });
assert.equal(honeypot.status, 200);
assert.equal(sent.length, 0);

const reforma = await post(reformaLead);
assert.equal(reforma.status, 200);
const { prompt } = await reforma.json();
for (const piece of ['Loja Teste', 'Comércio varejista', 'Simples Nacional', 'Juiz de Fora - MG', 'Lei Complementar 214/2025', 'Simples híbrido', 'checklist']) assert.ok(prompt.includes(piece), `prompt missing ${piece}`);
assert.equal(sent.length, 2);
assert.deepEqual(sent[0].to, ['leads@curupirasoftware.com']);
assert.equal(sent[0].reply_to, 'ana@loja.com');
assert.ok(sent[0].text.includes('Prompt entregue'));
assert.deepEqual(sent[1].to, ['ana@loja.com']);
assert.ok(sent[1].html.includes('Loja Teste') && !sent[1].html.includes('<script'));

const presumido = await post({ ...reformaLead, regime: 'Lucro Presumido', submissionId: 'x2' });
assert.ok(!(await presumido.json()).prompt.includes('Simples híbrido'));
globalThis.fetch = realFetch;

console.log('Worker checks passed: HTTPS/www redirects, llms MIME type, 404 status and reforma lead form.');
