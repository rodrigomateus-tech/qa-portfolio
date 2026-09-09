# QA Portfolio

Este repositório reúne os testes que venho praticando em projetos próprios enquanto estudo Quality Assurance (QA). Ainda estou no começo da trilha, então o objetivo aqui não é mostrar um processo de teste no nível de um profissional sênior, e sim documentar como estou aplicando o que aprendi nos cursos de Jira, Postman, Fundamentos de Teste, Gherkin/BDD, Java e Selenium WebDriver.

## Como está organizado

Cada pasta corresponde a um projeto meu já publicado em outro repositório, com um arquivo `TESTES.md` contendo o que testei, o que encontrei e o que aprendi.

| Projeto | Tipo de teste | Repositório original |
|---|---|---|
| [entre-rio-bahia](./entre-rio-bahia/TESTES.md) | Automatizado (Node.js + jsdom) | https://github.com/rodrigomateus-tech/entre-rio-bahia |
| [site-pessoal](./site-pessoal/TESTES.md) | Automatizado (Node.js + jsdom) | https://github.com/rodrigomateus-tech/site-pessoal |
| [windows-maintenance-tool](./windows-maintenance-tool/TESTES.md) | Revisão estática (leitura de código) | https://github.com/rodrigomateus-tech/windows-maintenance-tool |
| [organizador-enterprise](./organizador-enterprise/TESTES.md) | Revisão estática (leitura de código) | https://github.com/rodrigomateus-tech/organizador-enterprise-assessoria-coelho |

## Destaques

- No projeto **site-pessoal**, encontrei e isolei um bug real: uma dependência externa (biblioteca de ícones) sem tratamento de erro consegue travar todas as funcionalidades interativas da página se falhar ao carregar.
- No projeto **entre-rio-bahia**, identifiquei que o contador regressivo depende de uma data fixa no código, que precisa ser atualizada manualmente para continuar funcionando como esperado.
- Nos projetos em Batch Script e Google Apps Script, não tive como executar de verdade (falta de ambiente Windows e de conta Google configurada), então documentei uma análise lógica do código, deixando claro o que ainda precisa ser validado na prática.

## Ferramentas usadas

Jira, Postman, Gherkin/BDD, Java, Selenium WebDriver, Node.js (com a biblioteca jsdom para simular navegador em testes automatizados de HTML/JavaScript).
