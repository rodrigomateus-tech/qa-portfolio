# Testes que fiz no projeto Entre Rio Bahia

Sobre o projeto: página web feita em HTML, CSS (Tailwind) e JavaScript, com efeito de digitação, contador regressivo, carrossel de fotos, easter egg escondido e mensagens que aparecem/desaparecem.

Como estou no início da minha trilha em QA, testei cada interação da página aplicando a lógica que aprendi nos cursos de Fundamentos de Teste e Gherkin/BDD. Parte dos testes eu automatizei usando Node.js com a biblioteca jsdom, que simula um navegador e permite clicar em elementos e ler o DOM sem precisar abrir o Chrome de verdade. O script está no arquivo `test-entre-rio-bahia.js` desta pasta.

## O que eu testei e o resultado

| O que testei | O que esperava | O que aconteceu |
|---|---|---|
| Efeito de digitação no subtítulo | Texto aparece letra por letra e termina com cursor piscando | Confirmado. O texto final ficou correto e a classe do cursor piscando foi aplicada no fim |
| Easter egg (3 cliques no título) | Mensagem escondida aparece | Confirmado. Depois de simular 3 cliques, a classe que escondia o easter egg foi removida |
| Contador regressivo | Números de dias/horas/minutos/segundos contam certo | Encontrei um problema aqui, veja a seção abaixo |
| Carrossel de fotos | Troca de imagem funciona nos dois sentidos | Confirmado. Clicar em "próxima" moveu o carrossel corretamente, e "anterior" voltou para o início |
| Mostrar/esconder mensagem | Botão alterna corretamente | Confirmado. A mensagem aparece ao clicar em "Mostrar" e some ao clicar em "Esconder" |
| Fade-in ao rolar a página | Seções aparecem suavemente | Não consegui automatizar esse teste porque depende do IntersectionObserver, recurso que meu ambiente de teste (jsdom) não suporta. Precisa ser validado num navegador de verdade |
| Responsividade mobile | Layout não quebra | Ainda não testei, preciso abrir num navegador de verdade e reduzir a tela |

## Bug encontrado: data do contador já passou

Rodando o teste automatizado, percebi que o contador regressivo não estava contando: os segundos ficavam travados em "00". Investigando, descobri o motivo: a data alvo do contador está fixa em `2026-05-15T12:00:00` direto no código, e essa data já passou. Quando a data passa, o próprio código já trata isso corretamente, escondendo o contador e mostrando a mensagem "Chegou a hora do nosso abraço".

Ou seja, não é bem um bug de lógica (o comportamento programado para quando a data passa funciona), mas é um ponto de atenção real: se a intenção é reutilizar essa página com uma contagem ativa, é preciso lembrar de atualizar essa data no código antes de publicar.

## O que aprendi fazendo esse teste

Aprendi a usar Node.js com jsdom para simular cliques e verificar mudanças de classe e texto sem precisar abrir um navegador, o que ajuda a testar a lógica mais rápido. Também aprendi na prática que "um contador travado" pode não ser um bug de código, e sim um dado desatualizado, o que me ensinou a investigar a causa antes de simplesmente marcar como "falhou".

## Próximos passos

Quero aprender Selenium WebDriver pra conseguir testar também a parte visual e o fade-in ao rolar, que não dá pra verificar só com jsdom porque depende de um navegador de verdade.
