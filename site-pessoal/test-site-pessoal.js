const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');

// Como rodar:
//   1) Copie o index.html do projeto site-pessoal para esta pasta (ou passe o caminho na linha de comando)
//   2) Sem mock (reproduz o bug real quando o CDN do lucide falha):
//        node site-pessoal/test-site-pessoal.js [caminho/para/index.html]
//   3) Com mock do lucide (confirma que o resto da página funciona quando o erro de ícone não trava o script):
//        node site-pessoal/test-site-pessoal.js [caminho/para/index.html] --mock-lucide

const args = process.argv.slice(2);
const mockLucide = args.includes('--mock-lucide');
const customPath = args.find(arg => !arg.startsWith('--'));
const htmlPath = customPath || path.join(__dirname, 'index.html');

if (!fs.existsSync(htmlPath)) {
  console.error(`Erro: arquivo HTML não encontrado em "${htmlPath}".`);
  console.error('Copie o index.html do repositório site-pessoal para esta pasta ou passe o caminho como argumento:');
  console.error('  node site-pessoal/test-site-pessoal.js caminho/para/index.html [--mock-lucide]');
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf-8');

function waitFor(conditionFn, timeoutMs = 2000, intervalMs = 25) {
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

(async () => {
  const runtimeErrors = [];
  const virtualConsole = new VirtualConsole();

  // Evita que o jsdom imprima stack traces soltos no stderr; os erros são coletados pelo listener de window abaixo
  virtualConsole.on('jsdomError', () => {});

  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: undefined, // não baixa recursos externos (CDN) para isolar a lógica local
    pretendToBeVisual: true,
    url: 'https://rmtech.local/',
    virtualConsole,
    beforeParse(win) {
      win.addEventListener('error', event => {
        const msg = event.error?.message || event.message || 'Erro desconhecido';
        runtimeErrors.push(msg);
      });

      if (mockLucide) {
        // Simula a biblioteca externa para isolar o teste das demais interações da página
        win.lucide = { createIcons() {} };
      }
    }
  });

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
    console.log(`Executando testes do site-pessoal (modo: ${mockLucide ? 'com mock do lucide' : 'sem mock / ambiente offline'})`);

    // Aguarda o DOM terminar de carregar antes de rodar as verificações
    await waitFor(() => document.readyState === 'complete' || document.readyState === 'interactive');
    await new Promise(resolve => setTimeout(resolve, 50));

    await runTest('TESTE 1: elementos essenciais existem no DOM', () => {
      const ids = ['navbar', 'mobile-menu-button', 'mobile-menu', 'current-year'];
      for (const id of ids) {
        const el = document.getElementById(id);
        assert.ok(el, `Elemento #${id} não foi encontrado no DOM`);
      }

      const faqHeaders = document.querySelectorAll('.accordion-header');
      assert.ok(faqHeaders.length >= 2, `Esperado ao menos 2 perguntas de FAQ (.accordion-header), encontrado ${faqHeaders.length}`);
      console.log(`  Todos os IDs essenciais encontrados e ${faqHeaders.length} perguntas de FAQ presentes.`);
    });

    await runTest('TESTE 2: página inicializa sem erros de JavaScript', () => {
      assert.equal(
        runtimeErrors.length,
        0,
        `A página lançou ${runtimeErrors.length} erro(s) na inicialização: ${runtimeErrors.join(' | ')}`
      );
      console.log('  Nenhum erro de JavaScript capturado durante o carregamento.');
    });

    await runTest('TESTE 3: ano no rodapé é preenchido automaticamente', () => {
      const yearEl = document.getElementById('current-year');
      assert.ok(yearEl, 'Elemento #current-year não encontrado');

      const expectedYear = String(new Date().getFullYear());
      const actualYear = yearEl.textContent.trim();
      console.log(`  Ano exibido: "${actualYear}" (esperado: "${expectedYear}")`);
      assert.equal(actualYear, expectedYear, 'O ano exibido no rodapé não corresponde ao ano atual do sistema');
    });

    await runTest('TESTE 4: menu mobile abre e fecha, alternando o ícone', () => {
      const menuBtn = document.getElementById('mobile-menu-button');
      const menu = document.getElementById('mobile-menu');
      assert.ok(menuBtn && menu, 'Botão ou container do menu mobile não encontrado');

      assert.equal(menu.classList.contains('hidden'), true, 'O menu mobile deveria começar oculto (classe "hidden")');

      const getIconName = () => {
        const iconEl = menuBtn.querySelector('i, svg');
        return iconEl ? iconEl.getAttribute('data-lucide') : null;
      };

      // 1º clique: abre o menu
      menuBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(menu.classList.contains('hidden'), false, 'O menu deveria abrir após o 1º clique');
      assert.equal(getIconName(), 'x', 'O ícone do botão deveria mudar para "x" ao abrir o menu');

      // 2º clique: fecha o menu
      menuBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(menu.classList.contains('hidden'), true, 'O menu deveria fechar após o 2º clique');
      assert.equal(getIconName(), 'menu', 'O ícone do botão deveria voltar para "menu" ao fechar o menu');

      console.log('  Menu abriu e fechou corretamente, trocando o ícone entre "x" e "menu".');
    });

    await runTest('TESTE 5: clicar em um link do menu mobile fecha o menu', () => {
      const menuBtn = document.getElementById('mobile-menu-button');
      const menu = document.getElementById('mobile-menu');
      assert.ok(menuBtn && menu, 'Botão ou container do menu mobile não encontrado');

      // Abre o menu antes de clicar no link
      if (menu.classList.contains('hidden')) {
        menuBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
      }
      assert.equal(menu.classList.contains('hidden'), false, 'Não foi possível abrir o menu antes do clique no link');

      const firstLink = menu.querySelector('a');
      assert.ok(firstLink, 'Nenhum link <a> encontrado dentro de #mobile-menu');

      firstLink.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(menu.classList.contains('hidden'), true, 'O menu deveria fechar ao clicar em um link interno');
      console.log('  Menu fechado automaticamente após clique no link.');
    });

    await runTest('TESTE 6: navbar ganha fundo escuro ao rolar mais de 50px', () => {
      const navbar = document.getElementById('navbar');
      assert.ok(navbar, 'Elemento #navbar não encontrado');

      assert.equal(navbar.classList.contains('nav-sticky'), false, 'Navbar não deveria iniciar com "nav-sticky" no topo');

      Object.defineProperty(window, 'scrollY', { value: 100, configurable: true });
      window.dispatchEvent(new window.Event('scroll'));
      assert.equal(navbar.classList.contains('nav-sticky'), true, 'Navbar deveria receber "nav-sticky" com scrollY = 100');

      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
      window.dispatchEvent(new window.Event('scroll'));
      assert.equal(navbar.classList.contains('nav-sticky'), false, 'Navbar deveria remover "nav-sticky" ao voltar para scrollY = 0');

      console.log('  Classe "nav-sticky" aplicada e removida corretamente conforme o scroll.');
    });

    await runTest('TESTE 7: sanfona do FAQ abre uma pergunta por vez e permite fechar clicando de novo', () => {
      const headers = document.querySelectorAll('.accordion-header');
      assert.ok(headers.length >= 2, 'É necessário pelo menos 2 itens no FAQ para testar o comportamento de sanfona');

      const [h1, h2] = headers;
      const content1 = h1.nextElementSibling;
      const content2 = h2.nextElementSibling;
      assert.ok(content1 && content2, 'Conteúdo correspondente das perguntas do FAQ não encontrado');

      // Abre pergunta 1
      h1.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(content1.classList.contains('active'), true, 'Pergunta 1 deveria ficar ativa após clique');

      // Abre pergunta 2 -> deve fechar pergunta 1
      h2.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(content1.classList.contains('active'), false, 'Pergunta 1 deveria fechar quando a pergunta 2 é aberta');
      assert.equal(content2.classList.contains('active'), true, 'Pergunta 2 deveria ficar ativa após clique');

      // Clica novamente na pergunta 2 -> deve fechar a própria pergunta
      h2.dispatchEvent(new window.Event('click', { bubbles: true }));
      assert.equal(content2.classList.contains('active'), false, 'Pergunta 2 deveria fechar ao ser clicada novamente');

      console.log('  FAQ alternou corretamente entre perguntas e fechou ao clicar na mesma pergunta.');
    });

    await runTest('TESTE 8: todos os links de WhatsApp apontam para o mesmo número válido', () => {
      const waLinks = Array.from(document.querySelectorAll('a[href*="wa.me/"]'));
      assert.ok(waLinks.length > 0, 'Nenhum link do WhatsApp (wa.me) encontrado na página');

      const numbers = new Set();
      for (const link of waLinks) {
        const href = link.getAttribute('href') || '';
        const match = href.match(/^https:\/\/wa\.me\/(\d{10,15})(?:\?.*)?$/);
        assert.ok(match, `Link do WhatsApp em formato inesperado: "${href}"`);
        numbers.add(match[1]);
      }

      assert.equal(
        numbers.size,
        1,
        `Foram encontrados números diferentes nos links do WhatsApp: ${Array.from(numbers).join(', ')}`
      );
      console.log(`  ${waLinks.length} links de WhatsApp verificados, todos consistentes e no formato esperado.`);
    });

    console.log(`\nResumo: ${passed} passou(aram), ${failed} falhou(aram).`);
    if (failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    // Encerra a instância do JSDOM para liberar memória e timers sem precisar forçar process.exit()
    dom.window.close();
  }
})();
