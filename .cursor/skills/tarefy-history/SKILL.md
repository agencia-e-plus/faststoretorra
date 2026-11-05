---
name: tarefy-history
description: >-
  Histórico dos chamados do Tarefy desta loja na pasta .tarefy (cliente,
  repositórios, ambientes, tickets com solicitação, classificação ajuste ou
  evolução, prognóstico, commits, validação e uso de IA). Use quando o usuário
  mencionar Tarefy, o número de um ticket ou chamado, .tarefy, ajuste, evolução,
  prognóstico, ou perguntar o que já foi feito em um ticket desta loja.
---

# Histórico do Tarefy desta loja

A pasta `.tarefy/` guarda o que a agência sabe sobre os chamados do Tarefy desta loja. Ela é versionada no git.

| Caminho | Conteúdo |
|---------|----------|
| `.tarefy/client.md` | Cliente no Tarefy, plataforma, URLs de produção e homologação, repositórios, deploy |
| `.tarefy/index.md` | Tabela de todos os tickets com classificação e status |
| `.tarefy/tickets/<id>-<slug>.md` | Histórico de um ticket |

## Histórico de um ticket

Front matter: `ticket`, `url`, `title`, `client`, `classification` (`ajuste` · `evolucao` · `a-definir`), `status` (`em-analise` · `analisado` · `em-desenvolvimento` · `aguardando-validacao` · `concluido` · `cancelado`), `opened_at`, `analyzed_at`, `analysis_commit`, `related`.

Seções: Solicitação inicial, Contexto relevante, Classificação, Prognóstico, Desenvolvimento (commits), Validação (retorno sobre a eficácia), Uso de IA, Linha do tempo.

## Como usar

- Antes de atuar em um ticket, ler `.tarefy/client.md` e o arquivo do ticket, se existir, e retomar pelo `status`.
- Se o chat não estiver neste repositório, a skill `tarefy-tickets` avisa e pode abrir uma janela nova do Cursor nesta pasta. `.tarefy` não é gravada em outro projeto.
- Commits de um ticket levam o trailer `Tarefy: <id>`. Para listar o que foi feito desde a análise: `git log --oneline <analysis_commit>..HEAD --grep='Tarefy: <id>'`.
- Ajuste = conserto de algo que já entregamos, fora do previsto, entregue há até 3 meses (não desconta horas). Evolução = novidade, alteração não prevista ou conserto de entrega com mais de 3 meses.
- Atualizar `index.md` sempre que o status ou a classificação de um ticket mudar. Não apagar histórico; acrescentar entradas datadas.
- Não guardar anexos, tokens, senhas nem URLs assinadas.

## Skill compartilhada

O fluxo completo (API, login, análise, classificação e desenvolvimento) fica na skill `tarefy-tickets`, repositório `git@github.com:agencia-e-plus/tarefy-tickets.git`. Ela fica fora deste repositório.

Antes de atuar num ticket, ler o `SKILL.md` dessa skill. Instalação e atualização estão no README dela. Clonar no diretório de skills do Cursor, nunca dentro deste repositório. Se a atualização falhar por alteração local, seguir com a cópia já instalada e avisar a pessoa.

A chave SSH precisa estar cadastrada no GitHub e com acesso ao repositório. A sessão do Tarefy é de cada pessoa e fica fora deste repositório; não copiar.

Não copiar os scripts nem o restante da skill para este repositório. Este arquivo não cita pasta pessoal, diretório da skill nem caminho de outro clone.
