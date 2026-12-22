// Captação de leads da campanha "prompt da reforma tributária".
// Recebe o contexto da empresa, monta um prompt otimizado e:
// 1. envia o lead para a Curupira (mesmo destino do formulário da home);
// 2. envia uma cópia do prompt para o e-mail da pessoa;
// 3. devolve o prompt para ser exibido na tela.

const MAX_LENGTH = {
  nome: 120,
  email: 254,
  contato: 40,
  empresa: 160,
  cargo: 120,
  setor: 80,
  atividade: 600,
  regime: 60,
  faturamento: 60,
  cidade: 120,
  uf: 2,
  clientes: 80,
  interestadual: 20,
  compras: 600,
  preocupacao: 120,
  submissionId: 120
};

const REQUIRED = ['nome', 'email', 'contato', 'empresa', 'setor', 'atividade', 'regime', 'uf'];

const clean = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
const escapeHtml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

const today = (date = new Date()) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(date);

export function buildReformaPrompt(lead, date = new Date(), options = {}) {
  const local = [lead.cidade, lead.uf].filter(Boolean).join(' - ') || 'Não informado';
  const optional = (value) => value || 'Não informado';
  const isSimples = /simples|mei/i.test(lead.regime || '');

  return [
    `Você é um consultor tributário brasileiro especializado na Reforma Tributária do consumo (Emenda Constitucional 132/2023, Lei Complementar 214/2025 e Lei Complementar 227/2026). Hoje é ${today(date)}.`,
    '',
    'Antes de responder, confira nas fontes oficiais mais recentes (Receita Federal, Comitê Gestor do IBS e Portal da Reforma Tributária do Consumo) se houve mudança em alíquotas, prazos ou regras. Se você não tiver acesso à internet, diga até que data vai o seu conhecimento e sinalize o que eu preciso confirmar.',
    '',
    '## Minha empresa',
    `- Nome: ${optional(lead.empresa)}`,
    `- Setor: ${optional(lead.setor)}`,
    `- O que vendemos ou fazemos: ${optional(lead.atividade)}`,
    `- Regime tributário atual: ${optional(lead.regime)}`,
    `- Faturamento anual aproximado: ${optional(lead.faturamento)}`,
    `- Localização: ${local}`,
    `- Para quem vendemos: ${optional(lead.clientes)}`,
    `- Vendemos para outros estados: ${optional(lead.interestadual)}`,
    `- Principais custos e compras: ${optional(lead.compras)}`,
    `- Minha maior preocupação hoje: ${optional(lead.preocupacao)}`,
    ...(lead.dor ? [`- Onde o trabalho da empresa trava hoje: ${lead.dor}`] : []),
    ...(lead.frente ? [`- Por onde queremos começar: ${lead.frente}`] : []),
    ...(lead.cargo ? [`- Meu papel na empresa: ${lead.cargo}`] : []),
    '',
    ...(options.foco ? [`Dê ênfase ao que muda e ao que eu preciso fazer em ${options.foco}.`, ''] : []),
    '## O que eu preciso que você faça',
    '1. Explique em linguagem simples, sem juridiquês, como a reforma afeta especificamente uma empresa como a minha.',
    '2. Monte a linha do tempo aplicada ao meu caso: 2026 (ano de teste da CBS e do IBS), 2027-2028 (CBS no lugar de PIS e Cofins, IBS em fase de teste, IPI zerado na maior parte dos produtos e início do Imposto Seletivo), 2029-2032 (redução gradual de ICMS e ISS enquanto o IBS cresce) e 2033 (modelo completo). Destaque o que eu preciso fazer nos próximos 90 dias.',
    '3. Compare, de forma estimada, o peso dos tributos sobre o consumo hoje (PIS, Cofins e ICMS, ISS ou IPI, conforme o meu caso) com o modelo de IBS e CBS. Diga se o meu setor tem alíquota reduzida, alíquota zero ou regime específico. Mostre as premissas e um exemplo numérico com uma venda de R$ 1.000.',
    '4. Créditos: liste o que eu compro que pode gerar crédito de IBS e CBS na não cumulatividade plena, e o que muda quando meus fornecedores são do Simples Nacional.',
    '5. Preço e margem: diga se devo rever meus preços, como fica o imposto destacado "por fora" na nota e como comunicar isso aos meus clientes.',
    '6. Caixa: explique o impacto do split payment (recolhimento no momento do pagamento) e dos prazos de crédito e ressarcimento no meu fluxo de caixa.',
    isSimples
      ? '7. Como sou do Simples Nacional ou MEI: compare continuar com IBS e CBS dentro do DAS com a opção pelo regime regular desses tributos (o chamado Simples híbrido), considerando o perfil dos meus clientes (empresas que aproveitam crédito ou consumidor final). Diga quando posso fazer essa opção e quais números eu preciso levantar para decidir.'
      : '7. Regime: diga se, com a reforma, faz sentido rever meu regime tributário atual e o que eu deveria simular com o meu contador.',
    '8. Operação e sistemas: o que muda na emissão de notas fiscais (novos campos de IBS, CBS e Imposto Seletivo), no cadastro de produtos e serviços (NCM, NBS e classificação tributária), no ERP, nos contratos de longo prazo e na precificação. Aponte o que vale automatizar.',
    '9. Riscos e oportunidades específicos do meu setor e da minha região, incluindo o fim gradual dos benefícios fiscais de ICMS e a mudança para a cobrança no destino.',
    '10. Termine com um checklist priorizado (alta, média e baixa prioridade) e uma lista de perguntas para eu levar ao meu contador.',
    '',
    '## Como responder',
    '- Use títulos curtos, tabelas e números sempre que possível.',
    '- Separe claramente o que já é regra definida do que é estimativa ou ainda depende de regulamentação.',
    '- Se faltar alguma informação para uma conclusão, me faça até 5 perguntas no final.',
    '- Lembre que esta é uma análise inicial e não substitui o acompanhamento de um contador.'
  ].join('\n');
}

async function sendEmail(env, payload, idempotencyKey) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
      'User-Agent': 'curupira-software-reforma-form/1.0'
    },
    body: JSON.stringify({ from: env.LEAD_EMAIL_FROM, ...payload })
  });
  if (!response.ok) throw new Error(`Resend ${response.status}`);
  return response;
}

function internalEmail(lead, prompt) {
  const fields = [
    ['Nome', lead.nome],
    ['E-mail', lead.email],
    ['Telefone ou WhatsApp', lead.contato],
    ['Empresa', lead.empresa],
    ['Papel na empresa', lead.cargo || 'Não informado'],
    ['Setor', lead.setor],
    ['O que vende ou faz', lead.atividade],
    ['Regime tributário', lead.regime],
    ['Faturamento anual', lead.faturamento || 'Não informado'],
    ['Localização', [lead.cidade, lead.uf].filter(Boolean).join(' - ')],
    ['Para quem vende', lead.clientes || 'Não informado'],
    ['Vende para outros estados', lead.interestadual || 'Não informado'],
    ['Principais custos e compras', lead.compras || 'Não informado'],
    ['Maior preocupação', lead.preocupacao || 'Não informado']
  ];
  const text = [
    'Novo lead pela campanha da reforma tributária',
    '',
    ...fields.map(([label, value]) => `${label}: ${value}`),
    '',
    'Prompt entregue:',
    prompt
  ].join('\n');
  const rows = fields.map(([label, value]) => `<tr><td style="padding:6px 18px 6px 0;color:#52675d;font-weight:700;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0;color:#0b1f16">${escapeHtml(value)}</td></tr>`).join('');
  const html = `<main style="max-width:680px;margin:0 auto;padding:32px;font-family:Arial,sans-serif;color:#0b1f16"><p style="margin:0 0 12px;color:#b23c02;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Lead · Reforma tributária</p><h1 style="margin:0 0 24px;font-size:28px;line-height:1.15">${escapeHtml(lead.empresa)}</h1><table style="border-collapse:collapse;margin-bottom:28px">${rows}</table><h2 style="margin:0 0 10px;font-size:18px">Prompt entregue</h2><pre style="margin:0;padding:18px;white-space:pre-wrap;background:#f6f1e7;border-radius:10px;color:#3d5147;font:13px/1.55 Menlo,Consolas,monospace">${escapeHtml(prompt)}</pre></main>`;
  return { text, html, subject: `Lead reforma tributária — ${lead.empresa}` };
}

function leadEmail(lead, prompt) {
  const firstName = lead.nome.split(' ')[0];
  const text = [
    `Olá, ${firstName}!`,
    '',
    `Aqui está o prompt para entender os impactos da reforma tributária na ${lead.empresa}.`,
    '',
    'Como usar: copie todo o texto abaixo, cole no ChatGPT, Claude ou Gemini e envie. Se a IA fizer perguntas no final, responda para refinar a análise.',
    '',
    '-----',
    prompt,
    '-----',
    '',
    'A reforma também muda notas fiscais, cadastros, ERP e precificação. Se quiser ajuda para adaptar os sistemas e as rotinas da sua empresa, é só responder este e-mail.',
    '',
    'Curupira Software',
    'https://curupirasoftware.com'
  ].join('\n');
  const html = `<main style="max-width:680px;margin:0 auto;padding:32px;font-family:Arial,sans-serif;color:#0b1f16;line-height:1.6"><p style="margin:0 0 12px;color:#b23c02;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Curupira Software · Reforma tributária</p><h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">Seu prompt está pronto, ${escapeHtml(firstName)}.</h1><p style="margin:0 0 16px">Copie todo o texto abaixo, cole no ChatGPT, Claude ou Gemini e envie. Se a IA fizer perguntas no final, responda para refinar a análise da ${escapeHtml(lead.empresa)}.</p><pre style="margin:0 0 24px;padding:20px;white-space:pre-wrap;background:#f6f1e7;border-radius:12px;color:#0b1f16;font:13px/1.55 Menlo,Consolas,monospace">${escapeHtml(prompt)}</pre><p style="margin:0 0 16px">A reforma também muda notas fiscais, cadastros, ERP e precificação. Se quiser ajuda para adaptar os sistemas e as rotinas da sua empresa, é só responder este e-mail.</p><p style="margin:0;color:#4f6459">Curupira Software · <a href="https://curupirasoftware.com" style="color:#b23c02">curupirasoftware.com</a></p></main>`;
  return { text, html, subject: `Seu prompt da reforma tributária — ${lead.empresa}` };
}

export async function handleReformaPost(request, env, context = {}) {
  let input;

  try {
    input = await request.json();
  } catch {
    return json({ error: 'Não foi possível ler suas informações. Tente novamente.' }, 400);
  }

  // Honeypot: bots preenchem o campo escondido. Responde como sucesso, sem enviar nada.
  if (clean(input.website, 200)) return json({ ok: true, prompt: '' });

  const lead = Object.fromEntries(Object.entries(MAX_LENGTH).map(([key, max]) => [key, clean(input[key], max)]));
  lead.uf = lead.uf.toUpperCase();

  if (REQUIRED.some((key) => !lead[key])) {
    return json({ error: 'Preencha os campos obrigatórios para gerar o seu prompt.' }, 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return json({ error: 'Confira o seu e-mail para continuar.' }, 400);
  }

  if (input.consentimento !== true && input.consentimento !== 'on' && input.consentimento !== 'true') {
    return json({ error: 'Para receber o prompt, autorize o contato da Curupira.' }, 400);
  }

  if (!env.RESEND_API_KEY || !env.LEAD_EMAIL_FROM) {
    return json({ error: 'O envio está sendo configurado. Tente novamente em alguns minutos.' }, 503);
  }

  const prompt = buildReformaPrompt(lead);
  const recipients = (env.LEAD_EMAIL_TO || 'alisson.winter@curupirasoftware.com').split(',').map((email) => email.trim()).filter(Boolean);
  const id = lead.submissionId || crypto.randomUUID();
  const internal = internalEmail(lead, prompt);
  const delivery = leadEmail(lead, prompt);

  // O lead interno é o que importa para a Curupira; a cópia para a pessoa é um bônus.
  const sendInternal = sendEmail(env, { to: recipients, reply_to: lead.email, ...internal }, `reforma-${id}`);
  const sendDelivery = env.REFORMA_EMAIL_LEAD === 'false'
    ? Promise.resolve()
    : sendEmail(env, { to: [lead.email], reply_to: recipients[0], ...delivery }, `reforma-entrega-${id}`)
      .catch((error) => console.error('Reforma delivery email failed', error.message));

  if (typeof context.waitUntil === 'function') {
    context.waitUntil(Promise.all([
      sendInternal.catch((error) => console.error('Reforma lead email failed', error.message)),
      sendDelivery
    ]));
    return json({ ok: true, prompt }, 202);
  }

  try {
    await sendInternal;
  } catch {
    return json({ error: 'Não foi possível enviar agora. Tente novamente em alguns minutos.' }, 502);
  }
  await sendDelivery;
  return json({ ok: true, prompt });
}

export async function onRequestPost(context) {
  return handleReformaPost(context.request, context.env, context);
}
