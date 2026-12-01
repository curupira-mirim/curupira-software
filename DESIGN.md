# Design system — "Brasa na Floresta"

A marca é uma chama sobre a floresta. O site inteiro obedece a essa imagem: a **chama é a única coisa viva**;
a floresta (verde) é o fundo que a envolve; o papel quente é onde a conversa acontece.

## Cor
| Token | Valor | Uso |
|---|---|---|
| `--forest-ink` / `--forest-deep` / `--forest` | #02170e / #052e1a / #0a3d22 | hero, seções escuras, rodapé |
| `--flame` / `--flame-lit` / `--flame-amber` | #f85502 / #fe8a1e / #ffb228 | ação, brilho, brasas (≤10% da tela) |
| `--flame-text` | #b23c02 | laranja legível sobre papel |
| `--paper` / `--mint` / `--surface` | #f6f1e7 / #ece4d2 / #fffcf5 | seções claras |
| `--leaf` | #6fbf95 | folhas/vagalumes decorativos |

Botão laranja sempre com texto escuro (`#1a0c02`). Texto laranja sobre claro só com `--flame-text`.

## Tipografia
- Títulos: **Newsreader** (serifada, sempre em pé, sem itálico). Corpo e UI: **Manrope**.
- Escala fluida com `clamp()`; h1 ≤ 90px, h2 ≤ 62px.

## Componentes
Cabeçalho em pílula de vidro (`.site-header`), `.hero` / `.hero.compact`, `.button` (primary, secondary, ghost),
`.card`, `.product-card`, `.capability-list`, `.flow-track`, `.steps`, `.faq`, `.contact`, `.footer`.
Seções alternam escuro/claro para dar ritmo.

## Movimento (`assets/curupira.js`, sem dependências)
1. **Brasas**: canvas no `.hero` e no `.contact`; sobem da chama, reagem ao cursor, pausam fora da tela.
2. **Folhas**: poucos pontos verdes descem devagar (a floresta).
3. **Chama viva**: `flicker` + brilho que respira + paralaxe leve com cursor e rolagem.
4. **Ignição**: na primeira visita da sessão, a chama acende e a cortina sobe (só na home).
5. **Revelar ao rolar**, brilho de brasa que segue o cursor nos cartões, barra de progresso laranja.
6. **Transição entre páginas** por CSS (`@view-transition`).
Tudo respeita `prefers-reduced-motion` (brasas viram quadro estático, sem animações).

## Voz
Começar ouvindo, não vendendo. Sem jargão técnico na home (CRM, BI etc.); linguagem da operação do cliente.
