# ArenaPro MVP: bloquear o Firestore do projeto de teste

Data: 2026-12-10 · Autor: Pedro (segurança) · Status: **pendente de decisão do Celso**. Nada foi publicado e o Firebase não foi acessado.

## Por que isso importa

`firestore.rules` do repositório libera `read, write` sem login em toda coleção `ap_*` até 2027-01-31. Os dois apps não usam Firebase Authentication, e `firebase-config.json` (`enabled: true`, `environment: test`) aponta para o projeto de teste `arenapro-test-stk`. A configuração do app web é pública por desenho: quem abre o app pega o `projectId` e fala direto com o Firestore.

- Se essas regras estiverem **publicadas**, qualquer pessoa na internet lê, altera e apaga tudo: alunos (menores de idade: nome, responsável, telefone, nascimento, tipo sanguíneo), cobranças, comprovantes e avisos.
- Gravidade: **Crítica, CVSS 3.1 9.8** (AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H) se houver dado real; **Média (cerca de 5.3 a 6.5)** se o banco só tiver os dados de exemplo do próprio app. Não dá para saber daqui qual dos dois vale: **só o console mostra**.
- O login do app do Aluno é código + data de nascimento conferidos **no navegador** contra a coleção inteira baixada. Isso não é autenticação; com regras abertas ou não, a regra do servidor é a única barreira real.
- A janela aberta acaba sozinha em 2027-01-31 (as regras passam a negar), mas até lá fica exposta.

## Passo a passo (5 minutos, só você, no console)

1. Abra o console do Firebase, projeto `arenapro-test-stk` > **Firestore Database** > aba **Regras**.
2. **Confirme se está aberto:** o texto publicado traz `allow read, write: if col.matches('ap_.*') && request.time < ...`? Se já estiver `if false`, não precisa fazer mais nada neste passo.
3. Aba **Dados**: se houver alunos reais (nome verdadeiro, telefone), **exporte e anote** antes de bloquear (menu de três pontos da coleção, ou `gcloud firestore export`), porque foram expostos. Avalie com o Paulo se precisa avisar os responsáveis (LGPD art. 48).
4. Aba **Regras**: apague o texto e cole o conteúdo de `firestore.rules.bloqueio-total` (mesma pasta). Clique **Publicar**.
5. Aba **Regras > Playground de regras**: simule uma leitura de `/ap_alunos/qualquer` sem autenticação. Deve dar **Negado**.
6. (Opcional, recomendado) Google Cloud Console > APIs e serviços > Credenciais: restrinja a chave de API do app web a referenciadores HTTP dos domínios do preview, e ative orçamento/alerta de uso.
7. Faça a mudança do item abaixo se quiser os apps em modo demonstração.

## Efeito exato nos dois apps (lido do código; não testado contra o Firebase)

Com o bloqueio e **sem** mexer nos apps:

| Item | Gestão | Aluno |
|---|---|---|
| Inicialização | O `onSnapshot` de cada coleção falha com `permission-denied`. Status "Erro de conexão (permission-denied)". O modo continua `firebase`, **não** cai em demonstração e o aviso de demonstração fica oculto. | Mesmo erro. Texto "Erro de conexão com a escolinha (permission-denied)". |
| Dados exibidos | O que já estava no `localStorage` do aparelho. Aparelho novo abre vazio (os dados de exemplo só entram em `local`/`fbfail`). | Cache local do aparelho (`arenapro_aluno_cache`). Aparelho novo fica vazio. |
| Gravar | Salva só no aparelho. A fila nunca sincroniza, pois `ready()` é falso. Sem erro visível. | Idem. **O aviso "Comprovante enviado" aparece mesmo sem envio** (o envio é descartado em silêncio). |
| Login | Não usa login do servidor. | Aparelho novo: "Aguarde a conexão com a escolinha." e não entra. Aparelho com sessão e cache: continua vendo os dados antigos. |
| Se reabrir as regras depois | Edições feitas só no aparelho podem sobrescrever o banco no próximo salvar. Limpe o armazenamento local dos aparelhos de teste antes. | Idem para just/comp. |

O bloqueio sozinho deixa os apps "quebrados" com mensagem de erro, sem vazar nada. Para um preview apresentável, faça também a mudança abaixo.

## Mudança opcional nos apps (não aplicada; seus ajustes locais 3.0.2 ficaram intactos)

Em `firebase-config.json` dos **dois** apps, troque `"enabled": true` por `"enabled": false`. O código (`loadServerConfig`) então ignora o Firebase, `config.js` já é `null`, e os apps entram em **modo demonstração**: Gestão salva só no aparelho e o Aluno usa dados de exemplo (login de teste que o próprio app mostra). Gestão e Aluno **deixam de conversar entre si** (sem banco compartilhado). Isso exige novo build/publicação, que fica com você.

## Recomendação: bloquear e deixar em demonstração até a fase 2

Não implantar Firebase Authentication agora. Motivos:

1. **Autenticar não autoriza.** Sem identidade por aluno e por perfil, qualquer regra "logado pode tudo" continua expondo todos os alunos a qualquer pessoa que crie uma conta anônima ou por e-mail. Regras por perfil exigem custom claims (função de servidor) e vínculo aluno-responsável: é exatamente o login, convite, papéis e segundo fator que a fase 2 (P3a/P3b) já prevê na API .NET.
2. **Trabalho descartável.** O destino é a API própria com autorização por registro. Montar Firebase Auth + regras por perfil agora seria refeito na migração, com risco de dois modelos de identidade.
3. **Dados de menores.** Enquanto não houver autenticação forte, a decisão mais segura para LGPD é não manter dado real de aluno no banco do MVP. Demonstração com dados de exemplo cumpre o propósito de mostrar o produto.
4. **Custo/benefício:** bloqueio total e `enabled: false` levam minutos e fecham 100% da exposição; Firebase Auth levaria dias e ainda deixaria abuso de contas gratuitas.

Se o MVP precisar mesmo de dados compartilhados entre Gestão e Aluno antes da fase 2, o mínimo aceitável é: Firebase Auth por e-mail no Gestão (conta de gestor única, `email_verified`, custom claim `admin`), regras `request.auth.token.admin == true` para escrever e **nenhuma leitura pública** de `ap_alunos`; o Aluno só consumiria um recorte publicado pelo gestor, sem dado pessoal. Isso ainda é provisório e não recomendado.

## O que não foi verificado

- Se as regras abertas estão de fato publicadas no projeto `arenapro-test-stk` (proibido acessar).
- Se o banco tem dado real.
- O comportamento em runtime com `permission-denied` (deduzido do código de `DataLayerAdapter.js` e `AppShell.js`).
