# Relatório de implementação SEO, AEO e GEO

**Data:** 16/12/2026
**Baseline:** [`seo-baseline.md`](seo-baseline.md), commit `fb31997`
**Ambiente da implementação:** local; nenhuma alteração foi publicada.

## Alterações

- Atualizei title, description, Open Graph e Twitter da home para explicitar software house em Juiz de Fora e setor de software terceirizado. Removi `meta keywords` e o `subject` antigo. A narrativa e o H1 editorial foram preservados.
- Revisei o JSON-LD da home: removi `legalName`, identificação de fundador e `sameAs` que confundia o produto Marque Rápido com um perfil da organização; conectei `WebSite.publisher` ao ID estável da organização.
- Tornei explícitas as etapas de implementação e validação, mantendo evolução condicionada ao que foi contratado.
- Os cards do hub de serviços agora usam descrições da operação, não os próprios titles. O título da rota de Juiz de Fora foi separado do title da home.
- Criei `/servicos/setor-de-software-terceirizado/` com propósito, público, escopo, etapas, limites do modelo, perguntas e schema `Service`, `WebPage` e `BreadcrumbList` ligados à entidade Curupira.
- Corrigi trilhas `BreadcrumbList` sem `name`/`item` e acrescentei teste semântico para esses campos.
- Ampliei `/cases/` com links contextuais para os portfólios contábil e de sites. Não acrescentei nomes de clientes, métricas nem alegações de resultados.
- O `llms.txt` gerado lista a página pilar e os dois portfólios reais.
- Criei `contabil/llms.txt` e incluí sua rota no middleware de Pages; Worker e middleware atribuem `text/plain; charset=utf-8` aos llms dos subdomínios.
- O sitemap gerado agora contém apenas as rotas canônicas indexáveis e remove `lastmod`, `priority` e `changefreq` sem fonte de atualização. O sitemap versionado na raiz foi sincronizado com a saída do build.
- Instrumentei `contact_cta_click`, `lead_form_start`, `lead_form_step`, `lead_form_error` e `generate_lead` em `dataLayer`, com caminho/posição/etapa e sem dados pessoais. Uma trava impede dois envios simultâneos e evita duplicar `generate_lead` dentro da mesma tentativa. Nenhum provedor de analytics foi adicionado.
- O Worker agora redireciona HTTP para HTTPS e combina `www` + HTTP em um único 301 para apex, preservando caminho e query. `/llms.txt` passa a responder com `text/plain; charset=utf-8`.
- Ampliei os testes SEO para unicidade e cobertura do sitemap, rotas indexáveis, `robots.txt`, `llms.txt`, alt/dimensões das imagens e estrutura do formulário. Adicionei autotestes do Worker para redirects, MIME e 404.

## Comparação

| Critério | Antes | Depois, local |
|---|---:|---:|
| URLs indexáveis verificadas pelo build | 28 | 29, incluindo a página pilar |
| Title duplicado entre home e rota Juiz de Fora | Sim | Não |
| `lastmod` fixo e não verificável no sitemap gerado | Em todas as URLs | Removido |
| Página pilar do setor terceirizado | Ausente | Criada, incluída no hub, sitemap e llms.txt |
| Portfólios contábil e de sites ligados a `/cases/` | Não | Sim |
| `/llms.txt` no subdomínio contábil | HTTP 404 | Arquivo e roteamento adicionados; aguarda publicação |
| Evento de sucesso/erro do formulário no `dataLayer` | Ausente na home | Adicionado sem PII; aguarda tag/provedor |
| Proteção local contra duplo envio do lead | Sem trava de envio em andamento | Adicionada; falta confirmação de browser em homologação |
| HTTP do domínio principal | Respondia 200 em HTTP | Redirect 301 coberto por teste do Worker; produção ainda não foi atualizada |
| MIME de llms.txt | `text/plain` | `text/plain; charset=utf-8` no Worker; produção ainda não foi atualizada |
| Testes de build/SEO/Worker | Build + checagem SEO existente | 29 páginas, consistência SEO e autotestes de redirect/MIME/404 |

## Verificações executadas

- Baseline: `npm test` — build e 28 páginas aprovados antes das alterações.
- Pós-alteração: `npm test` — `Built 29 indexable pages`; `SEO checks passed for 29 indexable pages`; `Worker checks passed`.
- Pós-alteração: `npm run lint` — `node --check` aprovado para build, testes e Worker.
- Comparação de bytes sem compressão: home + CSS + JavaScript + imagem hero passaram de 116.329 B para 117.381 B (+1.052 B, no HTML); CSS, JavaScript e imagem ficaram do mesmo tamanho. `dist/` completo tem cerca de 1,9 MB. Isso é tamanho de artefato, não medição Lighthouse/Core Web Vitals.
- Produção antes da implementação: rotas prioritárias e arquivos especiais responderam 200; rota inexistente respondeu 404; `www` redirecionou corretamente; HTTP do apex respondeu 200. Veja os dados em `seo-baseline.md`.
- Os subdomínios responderam 200 em suas páginas, robots e sitemap. `contabil/llms.txt` respondeu 404; `sites/llms.txt` respondeu 200 sem charset.
- Não foi possível executar navegação visual/teclado/mobile: Chrome stable não está instalado no ambiente. Não houve teste de submissão real para não criar lead de produção.

## Pendências e critérios de aceite

| Pendência | Critério de aceite |
|---|---|
| Publicar as alterações em homologação e repetir a verificação externa | Home e página pilar retornam 200; conteúdo e canonicals conferem; os três `llms.txt` retornam `text/plain; charset=utf-8`; sitemap tem 29 URLs válidas; inexistente retorna 404. |
| HTTP e variantes `www` dos três hosts | HTTP e `www` redirecionam em um salto para HTTPS canônico, preservando caminho/query e sem loop. O teste local cobre Worker raiz; DNS/rotas e HTTP dos hosts contábil/sites ainda precisam ser conferidos pós-publicação. |
| Analytics/GTM/GA4 e consentimento | Proprietário confirma ferramenta e política de consentimento; tag instalada recebe os cinco eventos; teste comprova deduplicação de `generate_lead` e ausência de nome, e-mail, telefone e texto livre nos parâmetros. Hoje os eventos apenas entram na fila `dataLayer`. |
| Cases Gris e FastTrack, nomes/logos/métricas de clientes | Aprovação escrita do cliente e validação de fonte, período, denominador e método; publicação fiel sem inferir economia ou percentuais. Sem autorização, manter apenas os portfólios especializados. |
| Auditoria de páginas duplicadas/locais via GSC e Bing | Exportar consultas e páginas por pelo menos 28 dias; decidir manter/distanciar/consolidar sem 301 até avaliar tráfego, backlinks e intenção. Não criar novas páginas municipais sem conteúdo próprio. |
| Conteúdos editoriais gerados por template | Cada artigo deve ter resposta específica, exemplo ou método útil, fontes e autoria real. Aceite: revisão humana confirma que o corpo não é boilerplate repetido; caso contrário, remover da indexação antes de ampliar o calendário editorial. |
| Search Console/Bing | Propriedades verificadas, sitemap enviado, inspeção da home e do pilar registrada; o status de indexação e snippets é documentado sem promessa de prazo/posição. |
| Desempenho e acessibilidade visual | Rodar Lighthouse mobile em home, pilar, case e região e testes por teclado/leitor de tela; registrar baseline e corrigir falhas críticas sem regressão visual. Avaliar LCP/INP/CLS de campo separadamente quando houver dados. |
| Política GPTBot/treinamento e regras WAF | Responsável da empresa escolhe política de treinamento separada da descoberta; revisar configuração Cloudflare e crawlers verificados. Nenhuma política WAF/treinamento foi alterada nesta implementação. |

## Escopo não realizado

Não foram criados cases de clientes, páginas municipais novas, campanha editorial, perfis externos, links `sameAs`, claims de conversão ou métricas. Também não houve mudança no WAF, analytics de terceiros, Search Console/Bing ou produção. Os arquivos locais estão prontos para revisão e homologação; o deploy continua pendente de aprovação.
