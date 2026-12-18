import { handleLeadPost } from '../functions/api/lead.js';
import { handleReformaPost } from '../functions/api/reforma.js';

const BASE_HOST = 'curupirasoftware.com';
const WWW_HOST = `www.${BASE_HOST}`;
const LAURA_ORIGIN = 'https://psilauraribeiro.com';
const LAURA_PREVIEW_PREFIX = '/preview/laura';

function siteFromHostname(hostname) {
  const suffix = `.${BASE_HOST}`;

  if (!hostname.endsWith(suffix)) return null;

  const site = hostname.slice(0, -suffix.length);
  // Each landing lives in dist/<subdomain>/. Do not turn a nested hostname
  // into a filesystem-like path.
  return /^[a-z0-9-]+$/.test(site) ? site : null;
}

function assetResponse(request, env, target) {
  const assetUrl = new URL(request.url);
  assetUrl.pathname = target;
  return env.ASSETS.fetch(new Request(assetUrl, request)).then((response) => {
    if (new URL(request.url).pathname !== '/llms.txt') return response;
    const headers = new Headers(response.headers);
    headers.set('content-type', 'text/plain; charset=utf-8');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  });
}

function mainAssetPath(path) {
  if (path === '/' || path === '/index.html') return '/index.html';
  if (path.endsWith('/')) return `${path}index.html`;
  return path;
}

function subdomainAssetPath(site, path) {
  if (path === '/' || path === '/index.html') return `/${site}/index.html`;
  if (path.startsWith('/assets/')) return `/${site}${path}`;
  // Existing landings may use an absolute /<subdomain>/assets URL.
  if (path.startsWith(`/${site}/assets/`)) return path;
  if (['/robots.txt', '/sitemap.xml', '/llms.txt', '/favicon.ico'].includes(path)) return `/${site}${path}`;
  return null;
}

function rewriteLauraPreview(html) {
  return html.replace(/\b(href|src|action)=(['"])\/(?!\/)/gi, `$1=$2${LAURA_PREVIEW_PREFIX}/`);
}

function rewriteLauraStyles(css) {
  return css.replace(/url\((['"]?)\/(?!\/)/gi, `url($1${LAURA_PREVIEW_PREFIX}/`);
}

async function lauraPreviewResponse(request) {
  const url = new URL(request.url);
  const upstreamPath = url.pathname.slice(LAURA_PREVIEW_PREFIX.length) || '/';
  const upstream = new URL(`${upstreamPath}${url.search}`, LAURA_ORIGIN);
  const response = await fetch(upstream, { method: request.method, headers: request.headers });
  const headers = new Headers(response.headers);
  const contentType = headers.get('content-type') || '';

  // The preview is served from sites.curupirasoftware.com, so it remains
  // same-origin with the embedding portfolio. Do not pass stale frame rules
  // from the upstream response through to this controlled preview.
  headers.delete('x-frame-options');

  if (request.method === 'HEAD' || (!contentType.includes('text/html') && !contentType.includes('text/css'))) {
    return new Response(response.body, { status: response.status, headers });
  }

  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  const source = await response.text();
  const body = contentType.includes('text/html') ? rewriteLauraPreview(source) : rewriteLauraStyles(source);
  return new Response(body, { status: response.status, headers });
}

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();

    if (hostname === WWW_HOST) {
      url.hostname = BASE_HOST;
      url.protocol = 'https:';
      return Response.redirect(url, 301);
    }

    if (url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url, 301);
    }

    if (hostname === BASE_HOST) {
      if (url.pathname === '/api/lead') {
        if (request.method !== 'POST') return new Response('Método não permitido.', { status: 405 });
        return handleLeadPost(request, env, context);
      }

      if (url.pathname === '/api/reforma-tributaria') {
        if (request.method !== 'POST') return new Response('Método não permitido.', { status: 405 });
        return handleReformaPost(request, env, context);
      }

      return assetResponse(request, env, mainAssetPath(url.pathname));
    }

    const isLocalPreview = hostname === 'localhost' || hostname === '127.0.0.1';
    const site = siteFromHostname(hostname) || (isLocalPreview ? 'sites' : null);
    if (!site) return new Response('Subdomínio inválido.', { status: 400 });

    if ((site === 'sites' || isLocalPreview) && url.pathname.startsWith(`${LAURA_PREVIEW_PREFIX}/`)) {
      if (!['GET', 'HEAD'].includes(request.method)) return new Response('Método não permitido.', { status: 405 });
      return lauraPreviewResponse(request);
    }

    const target = subdomainAssetPath(site, url.pathname);

    if (!target) return new Response('Página não encontrada.', { status: 404 });
    return assetResponse(request, env, target);
  }
};
