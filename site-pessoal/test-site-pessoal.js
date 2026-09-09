const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Coloque uma cópia do index.html do site-pessoal nesta mesma pasta
// (ou passe o caminho como argumento: node test-site-pessoal.js caminho/para/index.html)
const htmlPath = process.argv[2] || path.join(__dirname, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf-8');

(async () => {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: undefined,
    pretendToBeVisual: true,
    url: 'https://rmtech.local/'
  });

  const { window } = dom;
  const { document } = window;

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  await wait(300);

  console.log('--- TESTE 1: elementos essenciais existem no DOM ---');
  const ids = ['navbar', 'mobile-menu-button', 'mobile-menu', 'current-year'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    console.log(`  #${id}: ${el ? 'OK, encontrado' : 'FALHOU, nao encontrado'}`);
  });

  console.log('\n--- TESTE 2: ano no rodapé é preenchido automaticamente ---');
  const yearEl = document.getElementById('current-year');
  console.log('  Ano exibido:', yearEl.textContent);
  console.log('  Bate com o ano real do sistema (' + new Date().getFullYear() + ')?', yearEl.textContent === String(new Date().getFullYear()));

  console.log('\n--- TESTE 3: menu mobile abre e fecha, ícone muda ---');
  const menuBtn = document.getElementById('mobile-menu-button');
  const menu = document.getElementById('mobile-menu');
  console.log('  Antes de clicar, menu tem classe "hidden"?', menu.classList.contains('hidden'));
  menuBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de 1 clique, menu tem "hidden"?', menu.classList.contains('hidden'));
  const iconAfterOpen = menuBtn.querySelector('i').getAttribute('data-lucide');
  console.log('  Ícone do botão depois de abrir:', iconAfterOpen, '(esperado: "x")');
  menuBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de 2 cliques, menu tem "hidden"?', menu.classList.contains('hidden'));
  const iconAfterClose = menuBtn.querySelector('i').getAttribute('data-lucide');
  console.log('  Ícone do botão depois de fechar:', iconAfterClose, '(esperado: "menu")');

  console.log('\n--- TESTE 4: clicar em um link do menu mobile fecha o menu ---');
  menuBtn.dispatchEvent(new window.Event('click', { bubbles: true })); // abre de novo
  console.log('  Menu aberto?', !menu.classList.contains('hidden'));
  const firstLink = menu.querySelector('a');
  firstLink.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de clicar num link do menu, menu fechou?', menu.classList.contains('hidden'));

  console.log('\n--- TESTE 5: navbar fica com fundo escuro ao rolar mais de 50px ---');
  const navbar = document.getElementById('navbar');
  console.log('  Antes de rolar, navbar tem "nav-sticky"?', navbar.classList.contains('nav-sticky'));
  Object.defineProperty(window, 'scrollY', { value: 100, configurable: true });
  window.dispatchEvent(new window.Event('scroll'));
  console.log('  Depois de simular scrollY=100, navbar tem "nav-sticky"?', navbar.classList.contains('nav-sticky'));
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  window.dispatchEvent(new window.Event('scroll'));
  console.log('  Depois de simular scrollY=0 (topo), navbar tem "nav-sticky"?', navbar.classList.contains('nav-sticky'));

  console.log('\n--- TESTE 6: sanfona do FAQ abre uma pergunta por vez ---');
  const headers = document.querySelectorAll('.accordion-header');
  console.log('  Quantas perguntas de FAQ encontradas?', headers.length);
  const h1 = headers[0];
  const h2 = headers[1];
  const content1 = h1.nextElementSibling;
  const content2 = h2.nextElementSibling;
  h1.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de abrir a pergunta 1, ela está ativa?', content1.classList.contains('active'));
  h2.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de abrir a pergunta 2, a pergunta 1 fechou sozinha?', !content1.classList.contains('active'));
  console.log('  Pergunta 2 está ativa?', content2.classList.contains('active'));

  process.exit(0);
})();
