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
console.log('Worker checks passed: HTTPS/www redirects, llms MIME type, and 404 status.');
