# Revisar documentação do projeto

> [$grill-with-docs](~/.agents/skills/grill-with-docs/SKILL.md) Quero que vc me ajude com o seguinte tenho os arquivos para a criação da aplicação que estão nas pastas docs, api e web(use o mcp filesystem para consultar os arquivos) e e tenho o historico das conversas sobre o projeto e quero que vc analise e me ajude a discutir se esta dentro de um padrão aceitavel e se todas as as funcionalidades/estrutura/stack de tecnologias e etc estão bem documentadas

<details><summary>16 previous messages</summary>

> Vou usar o `grill-with-docs`: primeiro leio as instruções do skill, depois vou levantar a documentação e a estrutura real em `docs`, `api` e `web` antes de te fazer a primeira pergunta.
>
> O MCP de filesystem não apareceu entre as ferramentas expostas nesta sessão; só apareceu o MCP `node_repl` e ferramentas do app. Vou consultar os arquivos localmente com os meios disponíveis e manter a análise ancorada no conteúdo real do repositório.
>
> MCP tool call
>
> node_repl.js
>
> ```json
> {
>   "title": "List project root",
>   "code": "var fs = await import('node:fs/promises');\nvar path = await import('node:path');\nvar cwd = '/home/rickneves15/projects/studies/nyxo';\nvar entries = await fs.readdir(cwd, { withFileTypes: true });\nnodeRepl.write(entries.map(e => `${e.isDirectory() ? 'd' : '-'} ${e.name}`).sort().join('\\n'));"
> }
> ```
>
> Error: tool call error: tool call failed for `node_repl/js`
>
> Caused by:
>     Mcp error: -32602: js: codex/sandbox-state-meta: sandboxCwd is not a local file URI: file:///home/rickneves15/projects/studies/nyxo
>
> A tentativa de usar o MCP `node_repl` para leitura de arquivos falhou por um erro de configuração do sandbox (`sandboxCwd` inválido). Vou continuar com comandos locais aprovados, porque ainda preciso comparar documentação, código e histórico antes de fazer perguntas úteis.
>
> Sem essa aprovação eu não consigo listar o repositório por shell, então vou checar se há recursos MCP expostos que representem o filesystem ou os arquivos do projeto.
>
> MCP tool call
>
> codex.list_mcp_resources
>
> ```json
> {}
> ```
>
> ```text
> {"resources":[]}
> ```
>
> Consegui acessar agora. O repositório parece estar em fase documental: encontrei `docs/`, `api/docs` e `web/docs`, além de ADRs e modelos de spec, mas não há `CONTEXT.md` na raiz; o contexto principal está em `docs/CONTEXT.md`. Vou ler os documentos centrais primeiro e depois cruzar API/Web.
>
> Já tenho o núcleo conceitual. Agora vou ler o restante do PRD/modelo de domínio e os documentos específicos de API/Web para ver se a estrutura prometida no contexto está realmente coberta por contratos, fluxos e decisões técnicas.
>
> Até aqui, a documentação cobre bem visão, domínio, stack e fluxos principais. Já apareceu uma inconsistência importante: o skill espera `CONTEXT.md` como glossário puro, mas o projeto usa `docs/CONTEXT.md` como documento de onboarding com stack, estrutura, regras e env vars; isso não é necessariamente errado para o projeto, mas conflita com a regra do skill e precisa virar uma decisão consciente.
>
> A cobertura funcional está ampla, mas há outro sinal: a API usa nomes de eventos `version:approved/rejected` no WebSocket enquanto o domínio chama a entidade de `ChapterRelease` e os eventos sistêmicos de `production.release.*`. Isso é pequeno, mas quebra linguagem ubíqua se virar código. vou confirmar se é só nesse documento.
>
> A arquitetura técnica está documentada em bom nível para começar implementação: estrutura de pastas, dependency rule, env vars, testes e deploy aparecem. O que ainda estou verificando é se o nível de detalhe é consistente o bastante para evitar drift entre API/Web e se existem decisões grandes sem ADR.
>
> Os ADRs que li são úteis e justificam decisões difíceis: multi-repo, Neon, Drizzle e o modelo Serie/ChapterRelease. A decisão mais sensível de domínio está registrada, o que é bom; agora vou checar o SDD e o histórico de conversas para ver se há decisões que ficaram só na conversa.
>
> O template de SDD é adequado para controlar escopo e transformar requisitos em teste, mas ainda é template vazio. Para julgar “está bem documentado” de verdade, preciso ver se o histórico tinha decisões que ainda não entraram nos docs. Vou buscar threads relacionadas a NYXO agora.
>
> A busca por “NYXO” só trouxe esta conversa atual. Vou tentar termos do domínio e nomes de arquivos para encontrar threads antigas que talvez não estejam tituladas com o nome do projeto.
>
> Não encontrei histórico antigo nas threads do app com termos do projeto; o único resultado fora desta conversa parece ser de outro projeto. Vou procurar dentro do workspace por arquivos de histórico ou notas que possam ter sido exportadas.
>
> O workspace não tem arquivos de histórico exportados além da documentação atual. Vou fazer uma varredura textual por termos que costumam indicar drift: nomes antigos, sinônimos concorrentes e eventos com linguagem diferente.
</details>

Consegui acessar e ler `docs`, `api` e `web`. Também procurei histórico de conversas no app, mas só encontrei esta thread; não há arquivos de histórico exportados no workspace.

Veredito preliminar: está acima de um padrão aceitável para fase de planejamento. A visão, stack, bounded contexts, ADRs, PRDs API/Web, templates SDD e regras críticas estão bem encaminhados. Mas ainda não está “fechado para implementação” sem ajuste, porque encontrei alguns pontos de drift:

- [docs/CONTEXT.md](./docs/CONTEXT.md:1) mistura onboarding, stack, env vars, arquitetura e glossário.
- [docs/glossary.md](./docs/glossary.md:1) é o glossário oficial, mas o skill espera `CONTEXT.md` como glossário puro.
- `Project Leader` é descrito como escopo por `Serie`, mas o modelo coloca `project_leader` em `TeamMembership`, que parece team-wide.
- `WorkflowStage` existe, mas `ChapterRelease` não tem um `currentWorkflowStageId`; há risco de misturar “status da release” com “stage do workflow”.
- Web fala em `/v1/auth/me` “ou equivalente”, mas a API não documenta esse endpoint.
- OAuth está ambíguo: web diz redirect para `/v1/auth/google`; API documenta `POST /v1/auth/google`.
- `SerieSuggestion` e `TeamCreationRequest` aparecem em PRD/API, mas não aparecem claramente no domain model.
- Testes divergem: contexto/API falam e2e V1; web joga Playwright para V2.
- `full_color` está modelado como `Reading Type`, mas não define orientação; ele parece atributo visual, não layout.

**Pergunta 1:** qual documento deve ser a fonte canônica da linguagem do domínio?

Minha recomendação: manter `docs/glossary.md` como glossário oficial e transformar `docs/CONTEXT.md` em um “project brief/onboarding”, deixando isso explícito no topo. Se quisermos aderir estritamente ao padrão do `grill-with-docs`, eu criaria um `CONTEXT.md` na raiz só com termos de domínio e apontaria `docs/CONTEXT.md` como contexto operacional do projeto.

> antes de mais nada, acesse a pasta archives para ver o historico de conversas

<details><summary>9 previous messages</summary>

> Vou começar pela pasta `archives` e tratar esse histórico como fonte antes de continuar a discussão. Primeiro vou listar o conteúdo e depois leio os arquivos relevantes.
>
> Encontrei seis arquivos JSON principais e vários `Zone.Identifier` do Windows, que vou ignorar. Agora vou identificar a estrutura desses JSONs para extrair decisões sem despejar conversa inteira.
>
> Os primeiros arquivos mostram que parte do histórico é de um projeto antigo de networking, e um arquivo do Claude já menciona NYXO com decisões que não estão todas nos docs atuais. Vou extrair metadados e mensagens-chave de todos os JSONs para separar “histórico reaproveitado” de “decisões do NYXO”.
>
> `jq` não está instalado. Vou usar `node -e` só para parsear os JSONs localmente e extrair um índice limpo de títulos, datas e quantidade de mensagens.
>
> `node` também não está instalado nesse ambiente. Como os arquivos são JSON e não há `jq/node`, vou usar `python3 -c` apenas para leitura/parsing, sem escrever nada.
>
> O índice mostra que o arquivo principal para NYXO provavelmente é o export do Claude, com 158 mensagens entre abril e junho de 2026. Os outros parecem conversas de base técnica de um projeto anterior, então vou buscar termos de decisão para não misturar contextos.
>
> Até agora o histórico confirma uma evolução: NYXO começou com escopo grande (AI, recruiting, reputação), depois foi cortado agressivamente para V1; mais tarde houve mudança técnica de Fastify para NestJS/Biome e de monorepo para repos separados. Vou ler a continuação do histórico do Claude, porque ali estão as decisões finais.
>
> A primeira extração falhou por escape de aspas no comando. Vou refazer com uma saída mais simples.
>
> Agora está claro que a pasta `archives` contém decisões que explicam boa parte dos documentos atuais. Ainda preciso ler as respostas geradas depois dessas decisões para entender quais arquivos foram efetivamente propostos/criados e se os docs atuais refletem isso.
</details>

Acessei `archives/` e li o histórico principal.

O ponto mais importante: minha observação anterior sobre [docs/CONTEXT.md](./docs/CONTEXT.md:1) precisa ser ajustada. Pelo histórico, você decidiu explicitamente que `CONTEXT.md` deveria ser um arquivo para AIs/devs com **stack + decisões + domínio + workflow SDD + como criar specs**, dentro de `docs/`. Então ele não precisa ser um glossário puro. O glossário puro já está corretamente separado em [docs/glossary.md](./docs/glossary.md:1).

Também confirmei a linha evolutiva do projeto:

- Os arquivos antigos de `ChatGPT-*` são majoritariamente de um projeto anterior de networking. Servem como histórico técnico, mas não são fonte de verdade do NYXO.
- O histórico relevante é `archives/Claude-Organização de projeto com base em HTML.json`.
- NYXO começou com escopo grande: AI Assistant, recruiting, reputação, skills, availability, Discord OAuth, MFA.
- Depois você pediu corte agressivo de escopo para V1, e os docs atuais refletem isso: AI/recruiting/reputation foram empurrados para V2/V3.
- Decisões finais confirmadas no histórico: `nyxo-api` + `nyxo-web`, sem monorepo; NestJS no lugar de Fastify; Biome no lugar de ESLint/Prettier; Drizzle + Neon; Upstash Redis; Cloudflare R2; Resend; Vercel para web; Render para API; SDD obrigatório antes de codar.
- A decisão `Work -> Serie` e `ChapterRelease` veio diretamente de uma discussão sua, e o ADR-004 está bem justificado.

Com isso, a primeira pergunta muda: não é mais “qual arquivo deve ser fonte canônica da linguagem?”. Isso já está resolvido.

A próxima pergunta real é: **o V1 atual deve continuar cortando AI/recruiting/reputation para V2/V3, ou você quer voltar com alguma dessas áreas para o escopo inicial?**

Minha recomendação: manter fora do V1. O V1 já é grande com identity, catalog, collaboration, production, publishing, reader, realtime, SDD e observabilidade.

> ok, e pode considerar o archives/Claude-Organização de projeto com base em HTML.json como principal mas consulte nos outros tambem

Fechado. Vou tratar assim:

- Fonte principal de histórico: `archives/Claude-Organização de projeto com base em HTML.json`
- Fontes secundárias: demais arquivos em `archives/`, só para decisões técnicas reaproveitáveis ou contexto de origem
- Fonte atual de verdade: arquivos em `docs/`, `api/docs` e `web/docs`
- Se histórico e docs atuais conflitarem, vou considerar que a decisão mais recente e mais específica vence, mas vou te chamar para confirmar antes de alterar docs.

**Pergunta 2:** o V1 deve continuar mantendo AI, recruiting, reputação/skills, Discord OAuth e MFA fora do escopo inicial?

Minha recomendação: **sim, manter fora do V1**. O V1 atual já é grande o suficiente: identity, catalog, collaboration, production workflow, publishing, reader, realtime, observability e SDD. Colocar AI/recruiting/reputation agora aumenta muito o risco de nunca chegar numa primeira versão usável.

> ok

<details><summary>1 previous message</summary>

> Registrado. Isso já está refletido nos docs atuais, então não preciso editar agora: AI, recruiting, reputação/skills, Discord OAuth e MFA ficam fora do V1.
</details>

**Pergunta 3:** `Project Leader` é um papel do time inteiro ou é escopado por `Serie`?

Hoje há ambiguidade: o glossário diz que `Project Leader` é escopado a uma `Serie`, mas o modelo coloca `project_leader` dentro de `TeamMembership`, o que parece permissão no time inteiro.

Minha recomendação: **`Project Leader` deve ser escopado por `Serie`**. Então `TeamMembership.teamRole` deveria ser só `team_admin | member`, e a liderança por série deveria virar algo como `ProjectLeaderAssignment` ou uma role separada por `(user, team, serie)`. Isso evita que alguém líder em Naruto tenha poder automaticamente sobre todas as séries do time.

> ok

<details><summary>9 previous messages</summary>

> Perfeito. Como isso resolve uma ambiguidade real de domínio, vou atualizar os documentos agora: `Project Leader` fica escopado por `(user, team, serie)`, e `TeamMembership` deixa de carregar `project_leader` como role global do time.
>
> Achei as ocorrências principais. A mudança toca mais documentos do que parecia: domínio, PRD, API e Web assumem `project_leader` como role de membership em alguns pontos. Vou ajustar só a documentação, mantendo a decisão estreita.
>
> Vou registrar isso como decisão de domínio, não como ADR: é reversível e não parece surpreendente o suficiente para um ADR separado. Vou atualizar os documentos onde havia a contradição direta.
>
> Vou aplicar a decisão com quatro mudanças conceituais: adicionar `ProjectLeaderAssignment`, remover `project_leader` de `TeamMembership.teamRole`, deixar permissões de líder sempre condicionadas à `Serie`, e ajustar a UI para não tratar liderança como role global do membro.
>
> O `apply_patch` integrado falhou por um erro interno do sandbox (`bubblewrap digest mismatch`). Vou aplicar o mesmo patch via comando `apply_patch` fora do sandbox, porque é necessário para registrar a decisão nos arquivos.
>
> O comando `apply_patch` do sistema também está acoplado ao mesmo helper quebrado. Vou fazer a edição com um script pequeno e verificável que só faz substituições exatas; é um fallback técnico, não uma mudança de abordagem.
>
> A atualização foi aplicada. Vou fazer uma varredura agora para garantir que não sobrou `project_leader` tratado como `teamRole` global.
>
> A verificação mostrou um resíduo no `spec-web.md` e alguns textos que ainda podem ficar mais precisos. Vou limpar esses pontos para não deixar margem para interpretar `project_leader` como permissão global.
>
> Vou fazer a checagem final das ocorrências para fechar essa decisão antes da próxima pergunta.
</details>

Atualizei a decisão nos docs. Agora `Project Leader` está documentado como escopo por `Serie`, via `ProjectLeaderAssignment`, e não como `teamRole` global.

Arquivos ajustados:
- [docs/glossary.md](./docs/glossary.md:45)
- [docs/domain-model.md](./docs/domain-model.md:339)
- [docs/prd.md](./docs/prd.md:548)
- [api/docs/prd-api.md](./api/docs/prd-api.md:295)
- [api/docs/spec-api.md](./api/docs/spec-api.md:654)
- [web/docs/prd-web.md](./web/docs/prd-web.md:145)
- [web/docs/spec-web.md](./web/docs/spec-web.md:86)
- [docs/CONTEXT.md](./docs/CONTEXT.md:112)

**Pergunta 4:** o progresso de uma `ChapterRelease` no workflow deve ser representado por `status` apenas, ou por `status` + `currentWorkflowStageId`?

Minha recomendação: usar os dois. `status` representa o ciclo de vida geral (`draft`, `in_progress`, `in_review`, `approved`, `published`, `archived`), enquanto `currentWorkflowStageId` representa a coluna/etapa atual no workflow customizável do time. Sem isso, o workflow board fica ambíguo, porque as colunas são `WorkflowStage`, mas a release só tem `status`.
