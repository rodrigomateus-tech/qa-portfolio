# Testes que fiz no projeto Site Pessoal (RM Tech Solutions)

Sobre o projeto: landing page da RM Tech Solutions, feita em HTML, CSS (Tailwind) e JavaScript, com menu responsivo, sanfona de perguntas frequentes (FAQ) e links para WhatsApp e Instagram.

Testei a lógica de forma automatizada usando Node.js com jsdom, simulando cliques e eventos de scroll sem precisar abrir um navegador de verdade. O script está no arquivo `test-site-pessoal.js` desta pasta.

## O que eu testei e o resultado

| O que testei | O que esperava | O que aconteceu |
|---|---|---|
| Menu mobile abre/fecha, ícone muda | Ícone muda para "x" ao abrir e volta pra "menu" ao fechar | Encontrei um bug, veja a seção abaixo |
| Navbar fica escura ao rolar | Fundo muda depois de 50px de scroll | Mesmo bug, veja abaixo |
| FAQ abre uma pergunta por vez | Pergunta anterior fecha ao abrir outra | Mesmo bug, veja abaixo |
| Ano no rodapé | Mostra o ano atual automaticamente | Mesmo bug, veja abaixo |
| Link do WhatsApp | Aponta para o número certo em todos os botões | Confirmado. Conferi todos os links do arquivo e o número é sempre o mesmo (5521969376246) |
| Responsividade mobile | Layout se ajusta sem quebrar | Ainda não testei, preciso abrir num navegador de verdade |

## Bug encontrado: uma falha na biblioteca de ícones trava a página inteira

Ao rodar meu primeiro teste, nenhuma das funcionalidades funcionou: o menu mobile não abria, a navbar não mudava de cor ao rolar, o FAQ não abria e o ano do rodapé ficou em branco.

Investigando o motivo, descobri que todo o código de interação da página fica dentro de uma única função que roda quando a página carrega, e a primeira linha dessa função chama `lucide.createIcons()`, a biblioteca de ícones carregada de um link externo (CDN). No meu ambiente de teste esse link externo não estava disponível, e como o código não tem nenhum tratamento para esse caso, o erro na primeira linha travou a execução de todo o resto da função, mesmo o menu, a navbar e o FAQ não tendo nada a ver com ícones.

Simulei de novo o teste com essa biblioteca "de mentira" no lugar (só pra confirmar minha suspeita), e aí sim tudo funcionou perfeitamente: menu abre e fecha, ícone muda, navbar escurece ao rolar, e o FAQ abre uma pergunta por vez fechando a anterior.

Na prática, no site publicado o CDN provavelmente carrega normalmente, então o usuário final talvez nunca veja esse problema. Mas o teste mostrou uma fragilidade real: se por qualquer motivo essa biblioteca externa falhar em carregar (conexão lenta, bloqueador de anúncio, CDN fora do ar), a página inteira perde suas funcionalidades interativas de uma vez só, sem nenhum aviso.

## O que aprendi fazendo esse teste

Aprendi que um erro em uma parte pequena do código (nesse caso, um ícone) pode derrubar funcionalidades que não têm nada a ver com o problema original, se tudo estiver dentro da mesma função sem tratamento de erro. Também aprendi a isolar a causa de um bug: em vez de só reportar "nada funciona", testei de novo trocando uma peça de cada vez até achar exatamente o que estava quebrando.

## Próximos passos

Quero entender melhor como sugerir uma correção pra esse tipo de problema, tipo separar a chamada de ícones num bloco próprio com tratamento de erro, pra ela não travar o resto do código se falhar.
