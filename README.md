# QA Portfolio

Este repositório reúne os testes que venho praticando em projetos próprios enquanto estudo Quality Assurance (QA). Ainda estou no começo da trilha, então o objetivo aqui não é mostrar um processo de teste no nível de um profissional sênior, e sim documentar na prática como estou aplicando o que aprendo.

## Como está organizado

Cada pasta corresponde a um projeto meu já publicado em outro repositório, com um arquivo `TESTES.md` contendo o que testei, o que encontrei e o que aprendi.

| Projeto | Tipo de teste | Repositório original |
|---|---|---|
| [entre-rio-bahia](./entre-rio-bahia/TESTES.md) | Automatizado (Node.js + jsdom) | https://github.com/rodrigomateus-tech/entre-rio-bahia |
| [site-pessoal](./site-pessoal/TESTES.md) | Automatizado (Node.js + jsdom) | https://github.com/rodrigomateus-tech/site-pessoal |
| [organizador-enterprise](./organizador-enterprise/TESTES.md) | Funcional manual (ambiente de teste separado) | https://github.com/rodrigomateus-tech/organizador-enterprise-assessoria-coelho |
| [windows-maintenance-tool](./windows-maintenance-tool/TESTES.md) | Revisão estática (leitura de código) | https://github.com/rodrigomateus-tech/windows-maintenance-tool |

## Destaques

- No projeto **site-pessoal**, encontrei e isolei um bug real: uma dependência externa (biblioteca de ícones `lucide`) sem tratamento de erro consegue travar todas as funcionalidades interativas da página se falhar ao carregar. O script permite reproduzir o erro real ou rodar com `--mock-lucide` pra validar o restante da página.
- No projeto **entre-rio-bahia**, identifiquei que o contador regressivo depende de uma data fixa no código, que precisa ser atualizada manualmente para continuar ativo. O script valida tanto o comportamento quando a data já passou quanto a contagem ativa usando uma data futura simulada.
- No projeto **organizador-enterprise** (Google Apps Script), montei um ambiente separado (cópia do script, do formulário e de uma pasta no Drive) pra conseguir testar de ponta a ponta sem risco de mexer em dados reais de clientes.
- No projeto **windows-maintenance-tool** (Batch Script), ainda não tive um ambiente Windows disponível pra rodar de verdade, então deixei documentada a revisão estática do código e os pontos pra validar na prática assim que possível.

## Como rodar os testes automatizados

Pré-requisito: Node.js 18 ou superior.

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Baixe (ou copie) o `index.html` do projeto que quiser testar e passe o caminho como argumento — ou salve uma cópia temporária dentro da respectiva pasta (o `.gitignore` já ignora essas cópias pra não subirem por engano):
   ```bash
   # Testa o site-pessoal simulando ambiente offline (reproduz o bug do lucide)
   npm run test:site-pessoal -- caminho/para/site-pessoal/index.html

   # Testa o site-pessoal com mock do lucide (valida menu, navbar, FAQ e links)
   npm run test:site-pessoal:mock -- caminho/para/site-pessoal/index.html

   # Testa o entre-rio-bahia
   npm run test:entre-rio-bahia -- caminho/para/entre-rio-bahia/index.html
   ```

Os scripts usam asserções reais (`node:assert/strict`) e encerram com código de erro (`1`) caso algum teste falhe.

## Ferramentas

- **Usadas neste repositório:** Node.js (com `jsdom` e `assert` nativo), ambiente isolado no Google Apps Script / Forms / Drive e revisão estática de código.
- **Em estudo na trilha de QA:** Jira, Postman, Gherkin/BDD, Java e Selenium WebDriver (que pretendo aplicar nas próximas evoluções deste portfólio).
