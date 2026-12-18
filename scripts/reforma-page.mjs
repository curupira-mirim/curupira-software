// Landing da campanha "prompt da reforma tributária".
// A pessoa informa o contexto da empresa e recebe um prompt pronto para usar em uma IA.

const setores = [
  'Comércio varejista',
  'Atacado e distribuição',
  'Indústria',
  'Serviços profissionais (consultoria, escritório, agência)',
  'Saúde e bem-estar',
  'Educação',
  'Tecnologia e software',
  'Construção e imobiliário',
  'Agronegócio',
  'Transporte e logística',
  'Alimentação, bares e restaurantes',
  'Beleza e estética',
  'Turismo e eventos',
  'Outro'
];
const regimes = ['MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'Não sei'];
const faturamentos = ['Até R$ 81 mil', 'De R$ 81 mil a R$ 360 mil', 'De R$ 360 mil a R$ 4,8 milhões', 'De R$ 4,8 milhões a R$ 78 milhões', 'Acima de R$ 78 milhões', 'Prefiro não informar'];
const clientes = ['Principalmente consumidor final', 'Principalmente outras empresas', 'Empresas e consumidor final', 'Governo e órgãos públicos'];
const preocupacoes = ['Quanto vou pagar de imposto', 'Preço e margem', 'Fluxo de caixa', 'Notas fiscais e sistemas', 'Ficar ou sair do Simples', 'Ainda não sei por onde começar'];
const ufs = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

const options = (items, placeholder) => `${placeholder ? `<option value="" disabled selected>${placeholder}</option>` : ''}${items.map((item) => `<option>${item}</option>`).join('')}`;

const chevron = '<svg class="icon chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></path></svg>';

const faq = [
  ['Isso substitui o meu contador?', 'Não. O prompt organiza as perguntas certas e ajuda você a entender o cenário antes da conversa. As decisões sobre regime, créditos e preços devem ser validadas com o seu contador.'],
  ['Em qual inteligência artificial eu uso?', 'Funciona no ChatGPT, no Claude e no Gemini. Versões com acesso à internet conseguem conferir as regras mais recentes, e o próprio prompt pede essa verificação.'],
  ['Quanto custa?', 'Nada. Em troca, a Curupira recebe o contato e o contexto que você informou e pode falar com você sobre como adaptar os sistemas da empresa à reforma.'],
  ['O que vocês fazem com os meus dados?', 'Usamos as informações para montar o prompt, enviar uma cópia para o seu e-mail e entrar em contato sobre o tema. Não vendemos nem compartilhamos seus dados.'],
  ['Por que uma empresa de software está falando de reforma tributária?', 'Porque a reforma muda notas fiscais, cadastros de produtos, ERPs, precificação e rotinas financeiras. É aí que a Curupira ajuda: adaptar e automatizar os sistemas para a transição.']
];

export const reformaPage = {
  title: 'Prompt da Reforma Tributária para sua Empresa | Curupira Software',
  description: 'Receba grátis um prompt pronto para colar no ChatGPT, Claude ou Gemini e entender como a reforma tributária afeta a sua empresa, o seu setor e o seu caixa.',
  path: '/reforma-tributaria/',
  content: `<section class="hero compact rt-hero"><div class="wrap"><p class="eyebrow">Reforma tributária</p><h1>Entenda o que a reforma tributária muda na sua empresa</h1><p class="lead">Conte como o seu negócio funciona e receba um prompt pronto para colar no ChatGPT, no Claude ou no Gemini. A IA explica o impacto no seu setor, no seu regime e no seu caixa, em linguagem simples.</p><div class="hero-actions"><a class="button flame" href="#gerar-prompt" data-event="rt_cta_click" data-source="hero">Gerar meu prompt grátis</a></div></div></section>
<section class="section rt-section" id="gerar-prompt"><div class="wrap rt-grid">
<div class="rt-copy">
<p class="eyebrow">O que você recebe</p>
<h2>Um prompt feito para a sua empresa, não um texto genérico.</h2>
<p>Ele já leva o nome da empresa, o setor, o regime e a forma como você vende. A IA recebe instruções para responder com números, prazos e um checklist.</p>
<ul class="rt-list">
<li><strong>Linha do tempo aplicada.</strong> O que muda para você de 2026 a 2033 e o que fazer nos próximos 90 dias.</li>
<li><strong>Imposto, preço e margem.</strong> Uma estimativa do modelo atual contra IBS e CBS, com exemplo numérico.</li>
<li><strong>Créditos e caixa.</strong> O que passa a gerar crédito e como o split payment mexe no seu fluxo de caixa.</li>
<li><strong>Simples ou regime regular.</strong> Para quem é do Simples, a comparação que ajuda a decidir.</li>
<li><strong>Perguntas para o contador.</strong> Um checklist priorizado para levar à próxima reunião.</li>
</ul>
<div class="rt-timeline" aria-label="Etapas da transição"><div><strong>2026</strong><span>Ano de teste da CBS e do IBS</span></div><div><strong>2027</strong><span>CBS substitui PIS e Cofins</span></div><div><strong>2029–2032</strong><span>ICMS e ISS diminuem aos poucos</span></div><div><strong>2033</strong><span>Novo modelo completo</span></div></div>
</div>
<div class="rt-card">
<form class="rt-form" id="rt-form" novalidate>
<input name="website" class="lead-honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">
<input name="submissionId" type="hidden">
<fieldset><legend>Sobre você</legend>
<div class="rt-fields">
<label>Seu nome <span aria-hidden="true">*</span><input name="nome" autocomplete="name" required placeholder="Seu nome"></label>
<label>Seu e-mail <span aria-hidden="true">*</span><input name="email" type="email" autocomplete="email" required placeholder="voce@empresa.com"></label>
<label>WhatsApp <span aria-hidden="true">*</span><input name="contato" type="tel" autocomplete="tel" required placeholder="(00) 00000-0000"></label>
<label>Seu papel na empresa<input name="cargo" autocomplete="organization-title" placeholder="Ex.: sócio, financeiro"></label>
</div></fieldset>
<fieldset><legend>Sobre a empresa</legend>
<div class="rt-fields">
<label>Nome da empresa <span aria-hidden="true">*</span><input name="empresa" autocomplete="organization" required placeholder="Nome da empresa"></label>
<label>Setor <span aria-hidden="true">*</span><select name="setor" required>${options(setores, 'Escolha o setor')}</select></label>
<label class="rt-wide">O que a empresa vende ou faz <span aria-hidden="true">*</span><textarea name="atividade" rows="2" required placeholder="Ex.: loja de roupas com venda online; clínica de fisioterapia; fábrica de móveis sob medida"></textarea></label>
<label>Regime tributário <span aria-hidden="true">*</span><select name="regime" required>${options(regimes, 'Escolha o regime')}</select></label>
<label>Faturamento anual<select name="faturamento">${options(faturamentos, 'Escolha a faixa')}</select></label>
<label>Cidade<input name="cidade" autocomplete="address-level2" placeholder="Ex.: Juiz de Fora"></label>
<label>Estado <span aria-hidden="true">*</span><select name="uf" required>${options(ufs, 'UF')}</select></label>
<label>Para quem vende<select name="clientes">${options(clientes, 'Escolha uma opção')}</select></label>
<label>Vende para outros estados?<select name="interestadual"><option value="" disabled selected>Escolha uma opção</option><option>Sim</option><option>Não</option></select></label>
<label class="rt-wide">Principais custos e compras<textarea name="compras" rows="2" placeholder="Ex.: mercadoria para revenda, aluguel, folha de pagamento, matéria-prima, frete"></textarea></label>
<label class="rt-wide">Sua maior preocupação<select name="preocupacao">${options(preocupacoes, 'Escolha uma opção')}</select></label>
</div></fieldset>
<label class="rt-consent"><input type="checkbox" name="consentimento" required> <span>Autorizo a Curupira Software a usar estes dados para enviar o prompt e entrar em contato sobre o tema.</span></label>
<button class="button flame rt-submit" type="submit">Gerar meu prompt</button>
<p class="rt-status" role="status" aria-live="polite" hidden></p>
</form>
<section class="rt-result" hidden aria-labelledby="rt-result-title">
<p class="eyebrow">Prompt pronto</p>
<h2 id="rt-result-title">Copie, cole na IA e envie.</h2>
<p class="rt-result-note">Também enviamos uma cópia para o seu e-mail.</p>
<label class="sr-only" for="rt-prompt">Seu prompt</label>
<textarea id="rt-prompt" class="rt-prompt" readonly rows="14"></textarea>
<div class="rt-actions">
<button class="button flame" type="button" data-rt-copy>Copiar prompt</button>
<a class="button secondary" data-rt-open="chatgpt" href="https://chatgpt.com/" target="_blank" rel="noopener">Abrir no ChatGPT</a>
<a class="button secondary" data-rt-open="claude" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir no Claude</a>
<a class="button secondary" data-rt-open="gemini" href="https://gemini.google.com/app" target="_blank" rel="noopener">Abrir no Gemini</a>
</div>
<p class="rt-hint">No Gemini, cole o prompt depois de abrir. Se a IA fizer perguntas no final, responda para refinar a análise.</p>
<div class="rt-next"><h3>A reforma também chega aos seus sistemas.</h3><p>Notas fiscais ganham novos campos, cadastros de produtos mudam e a precificação precisa ser revista. A Curupira ajuda a adaptar e automatizar essas rotinas.</p><a class="text-link" href="/#formulario" data-event="rt_contact_click">Conversar sobre os sistemas da empresa</a></div>
</section>
</div>
</div></section>
<section class="section faq"><div class="wrap faq-grid"><div class="faq-copy"><p class="eyebrow">Perguntas frequentes</p><h2>Antes de gerar o seu prompt</h2><p>A análise da IA é um ponto de partida. Ela ajuda a entender o cenário e a chegar mais preparado à conversa com o seu contador.</p></div><div>${faq.map(([q, a]) => `<details><summary>${q}${chevron}</summary><p>${a}</p></details>`).join('')}</div></div></section>
<script>
(() => {
  const form = document.querySelector('#rt-form');
  if (!form) return;
  const result = document.querySelector('.rt-result');
  const status = form.querySelector('.rt-status');
  const submit = form.querySelector('.rt-submit');
  const promptField = document.querySelector('#rt-prompt');
  const copyButton = document.querySelector('[data-rt-copy]');
  const track = (event, data) => { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event, form_id: 'reforma-prompt', ...data }); };
  let started = false;
  let submitting = false;
  form.querySelector('[name="submissionId"]').value = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
  form.addEventListener('focusin', () => { if (started) return; started = true; track('lead_form_start'); });
  const showError = (message) => { status.textContent = message; status.hidden = false; };
  const openLinks = (prompt) => {
    const encoded = encodeURIComponent(prompt);
    document.querySelector('[data-rt-open="chatgpt"]').href = 'https://chatgpt.com/?q=' + encoded;
    document.querySelector('[data-rt-open="claude"]').href = 'https://claude.ai/new?q=' + encoded;
    document.querySelectorAll('[data-rt-open]').forEach((link) => link.addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(prompt).catch(() => {});
      track('rt_open_ai', { ai: link.dataset.rtOpen });
    }));
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!form.checkValidity()) { track('lead_form_error', { error_category: 'validation' }); form.reportValidity(); return; }
    const payload = Object.fromEntries(new FormData(form));
    payload.consentimento = form.querySelector('[name="consentimento"]').checked;
    submitting = true;
    submit.disabled = true;
    submit.textContent = 'Montando seu prompt…';
    status.hidden = true;
    fetch('/api/reforma-tributaria', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then((response) => response.json().catch(() => ({})).then((body) => ({ response, body })))
      .then(({ response, body }) => {
        if (!response.ok || !body.prompt) throw new Error(body.error || 'Não foi possível gerar agora. Tente novamente.');
        track('generate_lead', { lead_source: 'reforma-tributaria' });
        promptField.value = body.prompt;
        openLinks(body.prompt);
        form.hidden = true;
        result.hidden = false;
        result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch((error) => {
        submitting = false;
        submit.disabled = false;
        submit.textContent = 'Gerar meu prompt';
        track('lead_form_error', { error_category: 'submission' });
        showError(error.message);
      });
  });
  copyButton.addEventListener('click', () => {
    const done = () => { copyButton.textContent = 'Prompt copiado'; track('rt_copy_prompt'); setTimeout(() => { copyButton.textContent = 'Copiar prompt'; }, 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(promptField.value).then(done).catch(() => { promptField.select(); document.execCommand('copy'); done(); });
    else { promptField.select(); document.execCommand('copy'); done(); }
  });
})();
</script>`
};
