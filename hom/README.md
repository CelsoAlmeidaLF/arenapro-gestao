# ArenaPro • App de Gestão

Projeto separado do App do Aluno. Os dois conversam pelo mesmo banco Firebase (Firestore).

## Módulos
Chamada por QR (câmera, foto ou código) • Alunos (cadastrar, editar, cancelar, excluir) • Professores • Turmas e grade de horários •
Agenda (eventos, cancelar treino) • Campeonatos (jogos e placares) • Avisos (por turma, por aluno ou todos) •
Financeiro (mensalidades, baixas, cobranças avulsas, despesas, inadimplentes, conferência de comprovantes).

## Arquivos
- `index.html`: o app inteiro (HTML/CSS/JS, leitor de QR embutido)
- `config.js`: configuração do Firebase (a MESMA usada no projeto do Aluno)
- `firestore.rules`: regras do Firestore para a prova de conceito
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: PWA

## Como ligar os dois projetos
1. Crie um projeto no Firebase e ative o **Cloud Firestore**.
2. Em Configurações do projeto > Seus apps, adicione um **App da Web** e copie a config.
3. Cole a config em `config.js` **nos dois projetos** (ou na tela Mais > Conexão de cada app).
4. Publique `firestore.rules` (Console > Firestore > Regras).
5. Abra a Gestão: com o banco vazio, toque em **Carregar dados de exemplo** ou comece do zero.
6. Abra o Aluno e entre com AP-1042 / 11/02/2016 (dados de exemplo).

Sem config, a Gestão funciona só no aparelho, com dados de exemplo.

## Coleções no Firestore
ap_alunos, ap_turmas, ap_profs, ap_cob, ap_desp, ap_eventos, ap_camps, ap_avisos, ap_reg (chamadas),
ap_cancel (treinos cancelados), ap_just (faltas avisadas pelo aluno), ap_comp (comprovantes).

## Antes de produção
- Firebase Authentication + regras por perfil (hoje as regras são abertas até 31/01/2027)
- Pix real via gateway (Mercado Pago, Asaas, Efí) e upload do arquivo do comprovante (Firebase Storage)
- Notificação push dos avisos (Firebase Cloud Messaging)
- Empacotamento: Capacitor (câmera nativa para o leitor de QR) para Android/iOS

## Design system
`design-system.css` é o design system Gramado (template Fit Systekna nas cores de campo: verde-gramado, creme, carvão e amarelo de destaque), organizado em 3 camadas como o Adobe Spectrum: primitivos (paleta), semânticos (accent, informative, positive, negative, notice, neutral; presença e resultado de jogo) e de componente (botão, barra, folha). Claro e escuro, com botão de tema. O mesmo arquivo vale para os dois apps e já está embutido no `index.html`.
