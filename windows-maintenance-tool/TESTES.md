# Testes que fiz no projeto Windows Maintenance Tool

Sobre o projeto: ferramenta de manutenção do Windows feita em Batch Script, usada de verdade no meu trabalho na Assessoria Coelho, com menu de opções para limpar o sistema, reparar o Windows, otimizar rede, entre outras funções.

Aviso importante: não tenho um ambiente Windows disponível para rodar esse script de forma automatizada aqui, então esse teste foi feito lendo o código com atenção (o que em teste de software se chama de revisão estática), e não por execução real. Os resultados abaixo refletem isso.

## O que eu verifiquei lendo o código

- Elevação de administrador: o script verifica se está rodando como admin e, se não estiver, pede elevação automaticamente.
- Menu principal: cada número do menu (0 a 11) leva a uma função diferente (info do sistema, limpeza, reparo, rede etc).
- Limpeza profunda: apaga arquivos temporários, cache do Windows Update e limpa DNS.
- Reparo do Windows: roda SFC e DISM, ferramentas nativas do Windows.
- Otimização de rede: reseta configurações de TCP/IP e DNS.
- Correção de disco 100%: desativa serviços que costumam deixar o disco travado (SysMain e WSearch).

## Resultado da análise (não é execução real)

| O que eu verificaria | O que a lógica do código sugere | Confirmado por execução? |
|---|---|---|
| Rodar sem ser admin | Pede elevação automaticamente | Não, precisa validar num Windows de verdade |
| Escolher opção 1 (Info do Sistema) | Mostra dados do PC via PowerShell | Não, precisa validar num Windows de verdade |
| Escolher opção 2 (Limpeza Profunda) | Remove arquivos temporários | Não, precisa validar num Windows de verdade |
| Escolher opção 3 (Reparar Windows) | Roda SFC e DISM até o fim | Não, precisa validar num Windows de verdade |
| Digitar uma opção inválida (ex: "99") | Não encontrei tratamento pra esse caso no código | Não, precisa validar num Windows de verdade |

## Pontos de atenção que encontrei na leitura do código

- Não identifiquei nenhum tratamento para quando o usuário digita uma opção que não existe no menu (por exemplo "99" ou uma letra). Esse é um bom caso de teste negativo para validar quando eu tiver acesso a uma máquina Windows.
- No arquivo que analisei, os símbolos de redirecionamento (o `>` usado antes de "nul" para esconder mensagens do console) não aparecem em vários comandos. Pode ser um problema de como o arquivo foi salvo/exportado antes de chegar até mim, então recomendo conferir o arquivo original direto no Windows antes de publicar, pra garantir que os comandos realmente têm o `>` no lugar certo.

## O que aprendi fazendo esse teste

Aprendi a diferença entre revisão estática (ler o código e prever o comportamento) e teste de execução (rodar de verdade e confirmar). Também vi que testar um script de linha de comando pede atenção a cenários de entrada errada do usuário, algo que eu não tinha pensado de cara.

## Próximos passos

Assim que tiver acesso a um ambiente Windows, quero rodar esse script de ponta a ponta, testando principalmente as entradas inválidas no menu, que é o ponto que fiquei mais em dúvida na leitura do código.
