# Testes que fiz no projeto Organizador Enterprise

Sobre o projeto: automação em Google Apps Script que organiza documentos contábeis enviados por formulário, criando pastas automaticamente, gerando um protocolo em PDF e enviando e-mails de confirmação. Também foi um projeto real, feito no meu trabalho na Assessoria Coelho.

Aviso importante: não tenho como rodar Google Apps Script fora do ambiente do Google (precisa de conta, planilha e formulário reais), então esse teste foi feito lendo o código função por função, e não por execução real. Os resultados abaixo refletem isso.

## O que eu verifiquei lendo o código

- Leitura do formulário: o script lê nome da empresa, ano, mês, e-mail do cliente e o arquivo enviado.
- Criação de pastas: organiza automaticamente em Empresa / Ano / Mês dentro do Google Drive.
- Geração do protocolo: cria um PDF com os dados do envio e a lista dos arquivos recebidos.
- E-mails automáticos: envia um e-mail para o escritório e outro de confirmação para o cliente, se ele tiver informado o e-mail.
- Registro em planilha: guarda um histórico de cada envio em uma aba de log.
- Tratamento de erro: se algo dá errado no meio do processo, o script envia um e-mail de alerta.

## Resultado da análise (não é execução real)

| Cenário | O que a lógica do código sugere | Confirmado por execução? |
|---|---|---|
| Enviar formulário completo, com e-mail preenchido | Pastas criadas, PDF gerado, e-mails enviados ao escritório e ao cliente | Não, precisa validar no ambiente Google real |
| Enviar formulário sem e-mail do cliente | Apenas o e-mail do escritório é enviado, sem nenhum aviso sobre a ausência | Não, precisa validar no ambiente Google real |
| Enviar duas respostas praticamente ao mesmo tempo | O LockService deveria evitar pasta duplicada | Não, esse cenário é difícil de simular sozinho, precisa de dois envios reais simultâneos |
| Nome da empresa com acento e espaços extras | A função `normalizar` deveria deixar o nome padronizado | Não, precisa validar no ambiente Google real |
| ID da planilha de log não configurado | O código verifica esse caso e evita travar o processo principal | Não, precisa validar no ambiente Google real |

## Pontos de atenção que encontrei na leitura do código

- Se o cliente não preenche o e-mail no formulário, o script simplesmente não envia a confirmação, sem registrar isso em nenhum lugar visível. Seria interessante testar esse cenário e, se fizer sentido, sugerir um registro no log avisando que o e-mail de confirmação não foi enviado por falta do dado.
- A função `normalizar` (que remove acento e padroniza maiúsculas) me pareceu um bom exemplo de cuidado com dados inconsistentes, é algo que eu não teria pensado em tratar se estivesse escrevendo esse código do zero.

## O que aprendi fazendo esse teste

Entendi que mesmo sem rodar o código, dá pra encontrar bons casos de teste só de ler a lógica com atenção, prestando atenção nos "e se" que talvez não tenham sido cobertos (como o e-mail vazio). Isso me ajudou a treinar o raciocínio de QA mesmo sem executar nada ainda.

## Próximos passos

Quero aprender a simular um envio de formulário de teste dentro do próprio Google Apps Script, usando dados falsos, para conseguir validar esses cenários sem depender de um cliente real enviando documentos.
