# Baseline SEO/GEO — Curupira Software

**Data da coleta:** 16/12/2026 (America/Sao_Paulo)
**Revisão de código:** `fb31997`
**Ambiente:** checkout local e produção pública, somente leitura. Não houve acesso a Search Console, Bing Webmaster Tools, analytics, CRM ou WAF.

## Arquitetura observada

- Landing principal estática em `index.html`; estilos e interações em `styles.css` e `assets/curupira.js`.
- `scripts/build.mjs` gera rotas institucionais, serviços, regiões e conteúdos em `dist/`, copia os subdomínios e replica o artefato em `dist-subdomains/`.
- `workers/subdomain-router.js` entrega os assets, roteia os subdomínios, trata `/api/lead` e redireciona `www` para o domínio raiz.
- Rotas verificadas no build antes das alterações: **28 indexáveis**, mais páginas `noindex` e 404.
- Subdomínios incluídos no build: `contabil.curupirasoftware.com` e `sites.curupirasoftware.com`.

## Evidências locais antes da implementação

| Área | Estado inicial comprovado |
|---|---|
| Home | Title citava “setor de software terceirizado”, mas não a categoria “software house” nem a localidade; `meta subject` com descrição antiga; `meta keywords`; manifesto consultivo presente; hero citava Juiz de Fora abaixo do texto principal. |
| Schema da home | Organization/Website/FAQPage presentes; marcava `marquerapido.com` como `sameAs` da organização e atribuía `legalName`/fundador sem registro de verificação no projeto. |
| Fluxo de trabalho | Mostrava conversa, entendimento, plano e evolução; não nomeava a etapa de implementação. |
| Hub de serviços | Os cards usavam o title SEO como resumo; havia páginas separadas de “desenvolvimento de software” e “software sob medida”. |
| Hub `/cases/` | O build final deixava apenas Marque Rápido; não encaminhava para os portfólios contábil e de sites, que existem no repositório. |
| BreadcrumbList | Alguns hubs geravam crumbs sem `name` e `item`; JSON era válido, mas a semântica do schema estava incompleta. |
| Sitemap gerado | Todas as URLs recebiam o mesmo `lastmod` fixo (`2026-09-22`), sem processo de atualização material. |
| Sitemap versionado na raiz | Listava somente a home e continha `lastmod` antigo, `changefreq` e `priority` fixos. |
| llms.txt gerado | Existia, mas não apontava para os dois portfólios especializados nem para a página pilar proposta. |
| Instrumentação | O formulário tinha fluxo multietapas, status acessível, honeypot e envio ao servidor. Não havia evento de início/etapa/sucesso/erro ativo na home; o layout gerado só enviava eventos se `dataLayer` já estivesse inicializado. |
| Redirects | Worker cobria `www` → domínio raiz; não havia regra de protocolo HTTP → HTTPS no Worker. |
| HTTP local do código | Build e teste SEO existentes passavam; não havia teste de redirects/404 do Worker nem de integridade completa do sitemap. |

## Evidências públicas antes da implementação

| URL/variante | Resultado observado em 16/12/2026 |
|---|---|
| `/`, `/empresa/`, `/servicos/`, `/servicos/desenvolvimento-de-software/`, `/servicos/software-sob-medida/`, `/cases/`, `/regioes/zona-da-mata-mineira/` | HTTP 200, `text/html`. |
| `/robots.txt` | HTTP 200, `text/plain; charset=utf-8`. |
| `/sitemap.xml` | HTTP 200, `application/xml`. |
| `/llms.txt` | HTTP 200, `text/plain` sem declaração de charset. |
| `/url-inexistente-teste-seo` | HTTP 404. |
| `https://www.../servicos/?utm_source=seo-test` | HTTP 301 para HTTPS/apex, preservando caminho e query. |
| `http://curupirasoftware.com/cases/?utm_source=seo-test` | HTTP 200 no protocolo HTTP; redirect ausente. |
| `http://contabil.curupirasoftware.com/` | HTTP 200 no protocolo HTTP; redirect ausente. |
| `http://www.curupirasoftware.com/cases/?utm_source=seo-test` | HTTP 301 para o apex ainda em HTTP; precisa de outro salto e não chega diretamente ao canonical HTTPS. |
| `contabil.curupirasoftware.com/`, `/robots.txt`, `/sitemap.xml` | HTTP 200; robots `text/plain; charset=utf-8`; sitemap `application/xml`. `/llms.txt` retornou 404. |
| `sites.curupirasoftware.com/`, `/robots.txt`, `/sitemap.xml`, `/llms.txt` | HTTP 200; robots `text/plain; charset=utf-8`; sitemap `application/xml`; llms `text/plain` sem charset. |

HTTP de `sites`, respostas de crawlers reais, Search Console/Bing, indexação, dados de campo Core Web Vitals, WAF, envio de formulário em produção, acessibilidade por teclado e desempenho de laboratório não foram verificados nesta coleta.
