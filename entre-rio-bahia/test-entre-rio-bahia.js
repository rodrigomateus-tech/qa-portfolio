const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');

// Como rodar:
//   Copie o index.html do projeto entre-rio-bahia para esta pasta ou passe o caminho na linha de comando:
//     node entre-rio-bahia/test-entre-rio-bahia.js [caminho/para/index.html]

const htmlPath = process.argv[2] || path.join(__dirname, 'index.html');

if (!fs.existsSync(htmlPath)) {
  console.error(`Erro: arquivo HTML não encontrado em "${htmlPath}".`);
  console.error('Copie o index.html do repositório entre-rio-bahia para esta pasta ou passe o caminho como argumento:');
  console.error('  node entre-rio-bahia/test-entre-rio-bahia.js caminho/para/index.html');
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf-8');

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function waitFor(conditionFn, timeoutMs = 6000, intervalMs = 50) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (conditionFn()) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - startedAt >= timeoutMs) {
        clearInterval(timer);
        reject(new Error(`Tempo limite atingido (${timeoutMs}ms) aguardando condição no DOM.`));
      }
    }, intervalMs);
  });
}

// Lê o texto atualizado pelo script da página (o projeto usa innerText, que no jsdom nem sempre espelha textContent)
function readDisplayText(el) {
  if (!el) return '';
  const raw = typeof el.innerText === 'string' && el.innerText.length > 0 ? el.innerText : el.textContent;
  return (raw || '').trim();
}

function createDom(htmlContent, { fakeNowIso } = {}) {
  const runtimeErrors = [];
  const virtualConsole = new VirtualConsole();

  // Evita stack traces soltos do jsdom no stderr; os erros são coletados pelo listener de window abaixo
  virtualConsole.on('jsdomError', () => {});

  const dom = new JSDOM(htmlContent, {
    runScripts: 'dangerously',
    resources: undefined, // não baixa CDN externo (Tailwind, Google Fonts)
    pretendToBeVisual: true,
    url: 'https://entre-rio-bahia.local/',
    virtualConsole,
    beforeParse(win) {
      win.addEventListener('error', event => {
        const msg = event.error?.message || event.message || 'Erro desconhecido';
        runtimeErrors.push(msg);
      });

      // Quando informado, simula um relógio começando em fakeNowIso (e avançando em tempo real)
      // para conseguir testar a lógica do contador regressivo mesmo depois da data fixa já ter passado
      if (fakeNowIso) {
        const RealDate = win.Date;
        const startReal = RealDate.now();
        const baseFake = new RealDate(fakeNowIso).getTime();

        class MockDate extends RealDate {
          constructor(...args) {
            if (args.length === 0) {
              super(baseFake + (RealDate.now() - startReal));
            } else {
              super(...args);
            }
          }
          static now() {
            return baseFake + (RealDate.now() - startReal);
          }
        }

        win.Date = MockDate;
      }
    }
  });

  return { dom, runtimeErrors };
}

(async () => {
  const { dom, runtimeErrors } = createDom(html);
  const { window } = dom;
  const { document } = window;

  let passed = 0;
  let failed = 0;

  async function runTest(name, fn) {
    console.log(`\n--- ${name} ---`);
    try {
      await fn();
      passed++;
      console.log('  [PASSOU]');
    } catch (err) {
      failed++;
      console.log(`  [FALHOU] ${err.message}`);
    }
  }

  try {
    await waitFor(() => document.readyState === 'complete' || document.readyState === 'interactive');
    await wait(100);

    await runTest('TESTE 1: elementos essenciais existem no DOM', () => {
      const ids = [
        'main-title',
        'subtitle',
        'easter-egg',
        'countdown-container',
        'mensagem-zero',
        'dias',
        'horas',
        'minutos',
        'segundos',
        'slider',
        'prevBtn',
        'nextBtn',
        'showBtn',
        'hideBtn',
        'messageContent'
      ];

      for (const id of ids) {
        const el = document.getElementById(id);
        assert.ok(el, `Elemento #${id} não foi encontrado no DOM`);
      }

      const slides = document.querySelectorAll('#slider > div');
      assert.ok(slides.length >= 2, `Esperado ao menos 2 slides no carrossel, encontrado ${slides.length}`);
      console.log(`  Todos os ${ids.length} IDs essenciais encontrados e ${slides.length} slides no carrossel.`);
    });

    await runTest('TESTE 2: sem erros inesperados de JavaScript na inicialização', () => {
      // No ambiente offline com jsdom, "tailwind" (CDN de estilo) e "IntersectionObserver" (API não implementada no jsdom) são limitações conhecidas
      const expectedEnvLimitations = ['IntersectionObserver', 'tailwind'];
      const unexpectedErrors = runtimeErrors.filter(
        msg => !expectedEnvLimitations.some(known => msg.includes(known))
      );

      if (runtimeErrors.length > unexpectedErrors.length) {
        console.log('  Avisos esperados do ambiente offline/jsdom: Tailwind CDN não carregado e IntersectionObserver indisponível.');
      }
      assert.equal(
        unexpectedErrors.length,
        0,
        `Erros inesperados de JS na página: ${unexpectedErrors.join(' | ')}`
      );
    });

    await runTest('TESTE 3: efeito de máquina de escrever no subtítulo', async () => {
      const subtitle = document.getElementById('subtitle');
      assert.ok(subtitle, 'Elemento #subtitle não encontrado');

      // Espera dinâmica até a digitação terminar (em vez de um sleep fixo que pode quebrar se o texto crescer)
      await waitFor(() => subtitle.classList.contains('blinking-cursor'), 8000, 50);

      const finalText = subtitle.textContent.trim();
      console.log(`  Texto final do subtítulo: ${JSON.stringify(finalText)}`);
      assert.ok(finalText.length > 0, 'O subtítulo terminou vazio');
      assert.equal(subtitle.classList.contains('blinking-cursor'), true, 'Classe "blinking-cursor" deveria estar presente no fim');
    });

    await runTest('TESTE 4: easter egg só aparece no 3º clique (teste de limite)', async () => {
      const title = document.getElementById('main-title');
      const easterEgg = document.getElementById('easter-egg');
      assert.ok(title && easterEgg, 'Elementos #main-title ou #easter-egg não encontrados');

      assert.equal(easterEgg.classList.contains('hidden'), true, 'Easter egg deveria começar oculto');

      // 1º clique: continua oculto
      title.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(easterEgg.classList.contains('hidden'), true, 'Easter egg não deveria abrir com apenas 1 clique');

      // 2º clique: continua oculto
      title.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(easterEgg.classList.contains('hidden'), true, 'Easter egg não deveria abrir com apenas 2 cliques');

      // 3º clique: deve aparecer
      title.dispatchEvent(new window.Event('click', { bubbles: true }));
      await wait(50);
      assert.equal(easterEgg.classList.contains('hidden'), false, 'Easter egg deveria ficar visível após 3 cliques');
      console.log('  Permaneceu oculto com 1 e 2 cliques e apareceu no 3º clique.');
    });

    await runTest('TESTE 5: contador regressivo trata corretamente a data atual do sistema', async () => {
      const container = document.getElementById('countdown-container');
      const zeroMsg = document.getElementById('mensagem-zero');
      const segundosEl = document.getElementById('segundos');
      assert.ok(container && zeroMsg && segundosEl, 'Elementos do contador não encontrados');

      // Aguarda pelo menos um tick do setInterval (1000ms)
      await wait(1200);

      if (container.classList.contains('hidden')) {
        // Caso esperado quando a data fixa no HTML já passou
        assert.equal(
          zeroMsg.classList.contains('hidden'),
          false,
          'Quando o contador é escondido (data vencida), #mensagem-zero deveria ficar visível'
        );
        console.log('  Data fixa do HTML já passou: contador ocultado e mensagem final exibida corretamente.');
      } else {
        // Caso a data no HTML ainda esteja no futuro: compara segundos antes e depois do próximo tick
        const segundosAntes = readDisplayText(segundosEl);
        await wait(1200);
        const segundosDepois = readDisplayText(segundosEl);

        assert.match(segundosDepois, /^\d{2}$/, `Segundos deveria ter 2 dígitos, recebido "${segundosDepois}"`);
        assert.notEqual(
          segundosDepois,
          segundosAntes,
          `Os segundos deveriam mudar entre os ticks (ficou travado em "${segundosDepois}")`
        );
        console.log(`  Contador ativo atualizando normalmente: segundos mudou de ${segundosAntes} para ${segundosDepois}.`);
      }
    });

    await runTest('TESTE 6: lógica de contagem regressiva funciona com data futura simulada', async () => {
      // Simula o relógio 1 dia antes de 2026-05-15T12:00:00 para validar o tick real dos segundos
      const futureRun = createDom(html, { fakeNowIso: '2026-05-14T11:59:55' });
      try {
        const doc = futureRun.dom.window.document;
        const container = doc.getElementById('countdown-container');
        const diasEl = doc.getElementById('dias');
        const segundosEl = doc.getElementById('segundos');

        await wait(1150);
        const diasPrimeiroTick = readDisplayText(diasEl);
        const segundosAntes = readDisplayText(segundosEl);

        await wait(1150);
        const segundosDepois = readDisplayText(segundosEl);

        assert.equal(container.classList.contains('hidden'), false, 'Contador deveria permanecer visível com data futura');
        assert.equal(diasPrimeiroTick, '01', `Esperado "01" dia restante na data simulada, recebido "${diasPrimeiroTick}"`);
        assert.match(segundosAntes, /^\d{2}$/, `Primeiro tick de segundos inválido: "${segundosAntes}"`);
        assert.match(segundosDepois, /^\d{2}$/, `Segundo tick de segundos inválido: "${segundosDepois}"`);
        assert.notEqual(
          segundosDepois,
          segundosAntes,
          `Os segundos deveriam diminuir a cada tick (ficou em "${segundosDepois}")`
        );
        console.log(`  Com data simulada, dias="${diasPrimeiroTick}" e segundos avançou de "${segundosAntes}" para "${segundosDepois}".`);
      } finally {
        futureRun.dom.window.close();
      }
    });

    await runTest('TESTE 7: carrossel navega nos dois sentidos e dá a volta nas bordas', () => {
      const slider = document.getElementById('slider');
      const nextBtn = document.getElementById('nextBtn');
      const prevBtn = document.getElementById('prevBtn');
      const totalSlides = document.querySelectorAll('#slider > div').length;
      assert.ok(slider && nextBtn && prevBtn, 'Elementos do carrossel não encontrados');

      // Próxima foto (índice 0 -> 1)
      nextBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(slider.style.transform, 'translateX(-100%)', 'Clicar em "próxima" deveria mover para -100%');

      // Foto anterior (índice 1 -> 0)
      prevBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(slider.style.transform, 'translateX(-0%)', 'Clicar em "anterior" deveria voltar para o primeiro slide');

      // Borda esquerda: clicar em "anterior" no primeiro slide deve ir para o último
      prevBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      const expectedLastTransform = `translateX(-${(totalSlides - 1) * 100}%)`;
      assert.equal(
        slider.style.transform,
        expectedLastTransform,
        `Clicar em "anterior" no primeiro slide deveria ir para o último (${expectedLastTransform})`
      );

      console.log(`  Carrossel validado (próximo, anterior e retorno ao último slide em ${expectedLastTransform}).`);
    });

    await runTest('TESTE 8: mostrar e esconder mensagem alternam visibilidade', () => {
      const showBtn = document.getElementById('showBtn');
      const hideBtn = document.getElementById('hideBtn');
      const messageContent = document.getElementById('messageContent');
      assert.ok(showBtn && hideBtn && messageContent, 'Elementos da mensagem interativa não encontrados');

      assert.equal(messageContent.classList.contains('is-visible'), false, 'Mensagem deveria começar oculta');
      assert.equal(showBtn.classList.contains('hidden'), false, 'Botão "Mostrar" deveria começar visível');

      showBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(messageContent.classList.contains('is-visible'), true, 'Mensagem deveria ganhar "is-visible" ao clicar em Mostrar');
      assert.equal(showBtn.classList.contains('hidden'), true, 'Botão "Mostrar" deveria se esconder enquanto a mensagem está aberta');

      hideBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(messageContent.classList.contains('is-visible'), false, 'Mensagem deveria perder "is-visible" ao clicar em Esconder');
      assert.equal(showBtn.classList.contains('hidden'), false, 'Botão "Mostrar" deveria reaparecer ao esconder a mensagem');

      console.log('  Mensagem e botão alternaram corretamente.');
    });

    console.log(`\nResumo: ${passed} passou(aram), ${failed} falhou(aram).`);
    if (failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    // Encerra a instância do JSDOM para parar o setInterval do contador e sair de forma limpa
    dom.window.close();
  }
})();
