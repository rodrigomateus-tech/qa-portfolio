# Testes que fiz no projeto Entre Rio Bahia

Sobre o projeto: página web feita em HTML, CSS (Tailwind) e JavaScript, com efeito de digitação, contador regressivo, carrossel de fotos, easter egg escondido e mensagens que aparecem/desaparecem.

Como estou no início da minha trilha em QA, testei cada interação da página aplicando a lógica que aprendi nos cursos de Fundamentos de Teste e Gherkin/BDD. Parte dos testes eu automatizei usando Node.js com a biblioteca jsdom, que simula um navegador e permite clicar em elementos e ler o DOM sem precisar abrir o Chrome de verdade. O script está no arquivo `test-entre-rio-bahia.js` desta pasta.

## O que eu testei e o resultado

| O que testei | O que esperava | O que aconteceu |
|---|---|---|
| Efeito de digitação no subtítulo | Texto aparece letra por letra e termina com cursor piscando | Confirmado. O texto final ficou correto e a classe do cursor piscando foi aplicada no fim |
| Easter egg (3 cliques no título) | Continua escondido com 1 e 2 cliques e só aparece no 3º clique | Confirmado. Os testes de limite passaram e a classe `hidden` só foi removida no 3º clique |
| Contador regressivo | Mostra mensagem final se a data passou, e conta os segundos se a data for futura | Confirmado nos dois cenários (veja o ponto de atenção abaixo sobre a data fixa no código) |
| Carrossel de fotos | Troca de imagem nos dois sentidos e dá a volta nas bordas | Confirmado. "Próxima" moveu pra `-100%`, "anterior" voltou pro início e clicar em "anterior" no 1º slide levou pro último |
| Mostrar/esconder mensagem | Botão alterna corretamente a mensagem e a visibilidade do botão "Mostrar" | Confirmado. A mensagem aparece e o botão some ao clicar em "Mostrar", voltando ao normal ao clicar em "Esconder" |
| Fade-in ao rolar a página | Seções aparecem suavemente | Não consegui automatizar esse teste porque depende do `IntersectionObserver`, recurso que o `jsdom` não suporta. Precisa ser validado num navegador de verdade |
| Responsividade mobile | Layout não quebra | Ainda não testei, preciso abrir num navegador de verdade e reduzir a tela |

## Ponto de atenção encontrado: data do contador já passou

Rodando o teste automatizado, percebi que o contador regressivo não estava contando na data atual: os segundos ficavam parados em "00" e o bloco do contador sumia. Investigando, descobri o motivo: a data alvo do contador está fixa em `2026-05-15T12:00:00` direto no código, e essa data já passou. Quando a data vence, o próprio código já trata isso corretamente, escondendo o contador e mostrando a mensagem "Chegou a hora do nosso abraço".

Ou seja, não é bem um bug de lógica (o comportamento programado para quando a data passa funciona — e simulando uma data anterior no teste a contagem regressiva roda normalmente), mas é um ponto de atenção real: se a intenção for reutilizar essa página com uma contagem ativa, é preciso lembrar de atualizar essa data no código antes de publicar.

## Melhorias que fiz no script de teste

Revendo o `test-entre-rio-bahia.js`, encontrei alguns pontos fracos no meu próprio script de teste e corrigi:

- **Asserções reais:** antes eu só dava `console.log` e encerrava com `process.exit(0)`. Agora uso `node:assert/strict`, retorno código de erro se algo falhar e fecho o `jsdom` de forma limpa pra parar o `setInterval`.
- **Erro de lógica na checagem do contador:** na versão anterior eu lia `dias` antes da espera e comparava com `segundos` depois, o que não provava que o contador estava andando. Agora comparo `segundos` antes e depois do tick — e adicionei um cenário com data futura simulada pra continuar validando a contagem ativa mesmo depois da data original já ter vencido.
- **Espera dinâmica em vez de tempo fixo:** troquei o `wait(4000)` da máquina de escrever por uma função que acompanha o DOM até o cursor piscando aparecer, evitando falha caso o texto mude de tamanho.
- **Testes de limite:** passei a validar que 1 ou 2 cliques ainda não abrem o easter egg e que o carrossel dá a volta corretamente ao clicar em "anterior" estando no primeiro slide.

## O que aprendi fazendo esse teste

Aprendi a usar Node.js com jsdom para simular cliques e verificar mudanças de classe e texto sem precisar abrir um navegador, o que ajuda a testar a lógica mais rápido. Também aprendi na prática que "um contador travado" pode não ser um bug de código, e sim um dado desatualizado — e que revisar os próprios scripts de teste é tão importante quanto testar a aplicação, porque um teste mal escrito pode dar falsa sensação de segurança.

## Próximos passos

Quero aprender Selenium WebDriver pra conseguir testar também a parte visual e o fade-in ao rolar, que não dá pra verificar só com jsdom porque depende de um navegador de verdade.
