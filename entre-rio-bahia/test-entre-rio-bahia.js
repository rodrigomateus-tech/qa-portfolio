const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Coloque uma cópia do index.html do projeto entre-rio-bahia nesta mesma pasta
// (ou passe o caminho como argumento: node test-entre-rio-bahia.js caminho/para/index.html)
const htmlPath = process.argv[2] || path.join(__dirname, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf-8');

(async () => {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: undefined, // não baixa CDN externo (tailwind, fonts) - não precisamos disso pra testar logica
    pretendToBeVisual: true,
    url: 'https://entre-rio-bahia.local/'
  });

  const { window } = dom;
  const { document } = window;

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  console.log('--- TESTE 1: elementos essenciais existem no DOM ---');
  const ids = ['main-title', 'subtitle', 'easter-egg', 'dias', 'horas', 'minutos', 'segundos', 'slider', 'prevBtn', 'nextBtn', 'showBtn', 'hideBtn', 'messageContent'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    console.log(`  #${id}: ${el ? 'OK, encontrado' : 'FALHOU, nao encontrado'}`);
  });

  await wait(500); // deixa o DOMContentLoaded e os listeners rodarem

  console.log('\n--- TESTE 2: efeito de máquina de escrever no subtítulo ---');
  await wait(4000); // tempo suficiente pra terminar de digitar a frase inteira (90ms por letra)
  const subtitle = document.getElementById('subtitle');
  console.log('  Texto atual do subtítulo:', JSON.stringify(subtitle.textContent));
  console.log('  Tem classe blinking-cursor (cursor piscando)?', subtitle.classList.contains('blinking-cursor'));

  console.log('\n--- TESTE 3: easter egg (3 cliques no título) ---');
  const title = document.getElementById('main-title');
  const easterEgg = document.getElementById('easter-egg');
  console.log('  Antes dos cliques, classe "hidden" presente?', easterEgg.classList.contains('hidden'));
  title.dispatchEvent(new window.Event('click', { bubbles: true }));
  title.dispatchEvent(new window.Event('click', { bubbles: true }));
  title.dispatchEvent(new window.Event('click', { bubbles: true }));
  await wait(50);
  console.log('  Depois de 3 cliques, classe "hidden" presente?', easterEgg.classList.contains('hidden'));

  console.log('\n--- TESTE 4: contador regressivo atualiza os números ---');
  const diasAntes = document.getElementById('dias').textContent;
  await wait(1200); // espera passar pelo menos 1 tick do setInterval (1000ms)
  const segundosDepois = document.getElementById('segundos').textContent;
  console.log('  Valor de "dias" no início:', diasAntes);
  console.log('  Valor de "segundos" depois de ~1.2s:', segundosDepois, '(deve ser um número válido, não "00" travado se a contagem estiver ativa)');

  console.log('\n--- TESTE 5: carrossel (setas prev/next) ---');
  const slider = document.getElementById('slider');
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  console.log('  Transform inicial do slider:', slider.style.transform || '(vazio)');
  nextBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Transform depois de clicar em "próxima":', slider.style.transform);
  prevBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Transform depois de clicar em "anterior" (deve voltar ao inicial):', slider.style.transform);

  console.log('\n--- TESTE 6: mostrar/esconder mensagem ---');
  const showBtn = document.getElementById('showBtn');
  const hideBtn = document.getElementById('hideBtn');
  const messageContent = document.getElementById('messageContent');
  console.log('  Antes de clicar, mensagem tem classe "is-visible"?', messageContent.classList.contains('is-visible'));
  showBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de clicar em "Mostrar", tem "is-visible"?', messageContent.classList.contains('is-visible'));
  hideBtn.dispatchEvent(new window.Event('click', { bubbles: true }));
  console.log('  Depois de clicar em "Esconder", tem "is-visible"?', messageContent.classList.contains('is-visible'));

  process.exit(0);
})();
