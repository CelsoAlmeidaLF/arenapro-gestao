# Documentação Técnica — ArenaPro Gestão (`v2.3.1`)

**Projeto:** ArenaPro Gestão (Painel Administrativo & Operacional da Escolinha)  
**Repositório:** `CelsoAlmeidaLF/arenapro-gestao`  
**URL de Homologação:** https://celsoalmeidalf.github.io/arenapro-gestao/  
**Arquitetura:** Hexagonal (Ports & Adapters) · PWA Local-First  
**Data:** 2026-12-10  

---

## 1. Índice

1. [Índice](#1-índice)
2. [Apresentação](#2-apresentação)
3. [Arquitetura](#3-arquitetura)
4. [Regras de Negócio](#4-regras-de-negócio)
5. [Regras Técnicas](#5-regras-técnicas)
6. [Requisitos Funcionais](#6-requisitos-funcionais)
7. [Requisitos Não Funcionais](#7-requisitos-não-funcionais)
8. [Critérios de Aceite](#8-critérios-de-aceite)
9. [Critérios de Teste](#9-critérios-de-teste)
10. [Glossário](#10-glossário)
11. [Referências](#11-referências)

---

## 2. Apresentação

O **ArenaPro Gestão** é o painel administrativo e operacional (PWA responsivo para desktop e celular) destinado a diretores, coordenadores e professores de escolinhas de futebol. Ele centraliza toda a operação diária e sincroniza em tempo real com o **ArenaPro Aluno**:

- **Chamada Inteligente por QR Code:** leitura via câmera ao vivo (`jsQR`), upload de foto do QR, digitação de código (`AP-XXXX`) ou marcação manual em lista, com fechamento rápido de ausentes.
- **Gestão Acadêmica:** cadastro completo de alunos (com matrícula, posição, camisa, responsável, dados de emergência e cancelamento), turmas/horários e professores.
- **Agenda & Campeonatos:** calendário de treinos extras, avaliações, reuniões, cancelamentos de treino e controle de campeonatos com jogos e placares.
- **Comunicação (Avisos):** disparo segmentado de avisos para toda a escolinha, por turma ou para alunos específicos.
- **Módulo Financeiro:** geração e baixa de mensalidades, cobranças avulsas, conferência/recusa de comprovantes enviados pelo aluno, estornos e controle de despesas.
- **Histórico de Presença:** visão consolidada das últimas 3 semanas por turma e sessão.
- **Tela de Configurações (`#configuracoes`):** identidade visual white-label (4 temas de clube + Campo Claro / Tático Escuro), regras operacionais de chamada, conexão Firebase, backup (Exportar/Importar JSON) e gestão de cache.

---

## 3. Arquitetura

O sistema adota **Arquitetura Hexagonal (Ports & Adapters)** em Vanilla JS modularizado, sem etapa de build obrigatória, com separação estrita entre domínio, aplicação, infraestrutura e interface.

```mermaid
flowchart TD
    UI["UI Layer (index.html, AppShell.js, Icons.js, ThemeSwitcher.js, CSS)"]
    APP["Application Layer (ThemeService.js)"]
    DOM["Domain Layer (FormatUtils.js, AttendancePolicy.js, BillingPolicy.js)"]
    INFRA["Infrastructure Layer (DataLayerAdapter.js, QrVendorAdapter.js, sw.js)"]
    EXT["External (Firebase Firestore / LocalStorage / Camera API / File API)"]

    UI --> APP
    UI --> DOM
    UI --> INFRA
    APP --> DOM
    INFRA --> EXT
```

### Mapa de Diretórios

| Camada | Arquivo | Responsabilidade |
| :--- | :--- | :--- |
| **Entrada** | `index.html` | Shell responsivo (sidebar desktop + bottom nav mobile), 0 `<style>` inline e 0 `<script>` inline, assets com *cache-busting* (`?v=2.3.1`). |
| **Domain** | `src/domain/FormatUtils.js` | Sanitização HTML (`esc`), formatação monetária BRL, datas e normalização de códigos. |
| **Domain** | `src/domain/AttendancePolicy.js` | Regras de frequência, janela de justificativa e validação de janela temporal do QR Code (10 min). |
| **Domain** | `src/domain/BillingPolicy.js` | Classificação de status financeiro (`paga`, `aberta`, `atrasada`, `cancelada`) e consolidação de receitas/despesas. |
| **Application** | `src/application/ThemeService.js` | Normalização dos 4 temas de clube (`gramado`, `volt`, `royal`, `crimson`) e modo claro/escuro. |
| **Infrastructure** | `src/infrastructure/DataLayerAdapter.js` | Sincronização bidirecional com Firestore, fallback `localStorage`, seed de exemplo e validação de assinatura do QR. |
| **Infrastructure** | `src/infrastructure/QrVendorAdapter.js` | Decodificação de QR Code (`jsQR`) a partir de frames de vídeo (`<canvas>`) ou imagem estática. |
| **Infrastructure** | `sw.js` | Service Worker (`arenapro-gestao-v6`) com *network-first*, invalidação automática de caches antigos e auto-reload via `controllerchange`. |
| **UI** | `src/ui/Icons.js` | Catálogo centralizado de ícones Lucide SVG 24×24 (`stroke-width="2"`, `currentColor`). |
| **UI** | `src/ui/ThemeSwitcher.js` | Controlador `window.APTheme` integrado à tela de Configurações. |
| **UI** | `src/ui/AppShell.js` | Roteador de 12 views (`inicio`, `chamada`, `alunos`, `turmas`, `professores`, `agenda`, `campeonatos`, `avisos`, `financeiro`, `historico`, `configuracoes`, `mais`), modais (*bottom sheet*), câmera e ações CRUD. |

---

## 4. Regras de Negócio

| ID | Regra | Detalhamento |
| :--- | :--- | :--- |
| **RN-01** | Validação de QR na Chamada | O scanner valida assinatura (`AP.sig`) e janela de validade de **10 minutos** do payload `AP1\|<ID>\|<TS>\|<SIG>` antes de registrar presença. |
| **RN-02** | Fechamento de Ausentes | A ação "Marcar quem não veio como falta" registra `F` apenas para alunos ativos da turma que ainda não possuem registro (`P`, `F` ou `J`) naquela data. |
| **RN-03** | Cancelamento de Matrícula | Ao cancelar um aluno, grava-se data e motivo; opcionalmente todas as cobranças com status `aberta` desse aluno são canceladas. |
| **RN-04** | Conferência de Comprovantes | Comprovantes enviados pelo App do Aluno ficam em `analise`; a diretoria pode **Confirmar pagamento** (dando baixa automática) ou **Recusar** informando o motivo. |
| **RN-05** | Estorno e Reabertura | Cobranças pagas podem ser estornadas; cobranças canceladas podem ser reabertas mantendo integridade do histórico. |
| **RN-06** | Aviso Automático de Eventos | Ao criar um evento ou cancelar um treino, a diretoria pode acionar o envio automático de aviso para os alunos impactados. |
| **RN-07** | Despesa Automática de Campeonato | Ao cadastrar um campeonato com taxa de inscrição `> 0`, o sistema lança automaticamente a despesa correspondente em `Arbitragem e inscrições`. |
| **RN-08** | Backup e Restauração | A exportação gera snapshot JSON completo do estado; a importação valida a estrutura mínima (`Array.isArray(d.alunos)`) antes de sobrescrever. |

---

## 5. Regras Técnicas

- **RT-01 — Zero Inline Code:** `index.html` proíbe `<style>` e `<script>` inline (validado em teste automatizado).
- **RT-02 — Segurança contra XSS:** Toda renderização dinâmica usa `esc()` para escapar caracteres especiais HTML.
- **RT-03 — Iconografia Lucide Obrigatória:** Zero emojis na interface; 100% dos ícones são SVGs 24×24 (`stroke-width: 2`, `currentColor`) provenientes de `src/ui/Icons.js`.
- **RT-04 — Cache-Busting & Auto-Update PWA:** Assets referenciados com `?v=X.Y.Z`, Service Worker versionado (`arenapro-gestao-v6`) e recarregamento automático no evento `controllerchange`.
- **RT-05 — Proteção de Digitação em Sync Remoto:** `remoteRender()` adia re-renderizações remotas enquanto o usuário está com foco em `INPUT`, `SELECT` ou `TEXTAREA`, evitando perda de digitação.
- **RT-06 — Desfazer (Undo):** Ações críticas de mutação oferecem toast com botão **Desfazer** antes de consolidação definitiva.

---

## 6. Requisitos Funcionais

| ID | Requisito | View / Módulo |
| :--- | :--- | :--- |
| **RF-01** | Painel inicial com indicadores operacionais, alertas de comprovantes pendentes e atalhos rápidos. | `#inicio` |
| **RF-02** | Chamada por câmera ao vivo, foto de QR, código manual ou lista nominal, com barra de progresso em tempo real. | `#chamada` |
| **RF-03** | CRUD de alunos com busca, filtro por turma, visualização de ficha e fluxo de cancelamento de matrícula. | `#alunos` |
| **RF-04** | CRUD de turmas (dias da semana, horários, campo, professor e valor de mensalidade) e professores. | `#turmas`, `#professores` |
| **RF-05** | Agenda de eventos e cancelamento de treinos com notificação opcional aos alunos. | `#agenda` |
| **RF-06** | Gestão de campeonatos, jogos, mandos de campo e placares. | `#campeonatos` |
| **RF-07** | Envio de avisos segmentados (todos, turma ou seleção individual de alunos). | `#avisos` |
| **RF-08** | Gestão financeira completa: mensalidades, cobranças avulsas, baixas, conferência de comprovantes e despesas. | `#financeiro` |
| **RF-09** | Histórico consolidado de presença das últimas 3 semanas expansível por sessão. | `#historico` |
| **RF-10** | Tela de Configurações com 4 temas de clube, modo claro/escuro, regras de chamada, conexão Firebase, exportar/importar JSON, limpar cache e restaurar dados de exemplo. | `#configuracoes` |

---

## 7. Requisitos Não Funcionais

| ID | Categoria | Requisito |
| :--- | :--- | :--- |
| **RNF-01** | Performance | Execução direta no navegador sem transpilação; leitura de QR em loop controlado (`220ms`) com redimensionamento de canvas (`max 720px`). |
| **RNF-02** | Responsividade | Layout adaptativo com sidebar fixa em desktop e barra inferior + FAB de chamada em dispositivos móveis. |
| **RNF-03** | Offline / PWA | Funcionamento local completo sem servidor (dados persistidos em `localStorage`) e atualização automática do Service Worker. |
| **RNF-04** | Usabilidade | Feedback imediato (visual, sonoro opcional e tátil) na leitura de QR Code e confirmação de ações destrutivas. |
| **RNF-05** | Portabilidade de Dados | Exportação e importação em JSON aberto, sem *vendor lock-in*. |
| **RNF-06** | Confiabilidade | Cobertura de testes unitários de domínio e verificação de integridade arquitetural via `node --test`. |

---

## 8. Critérios de Aceite

- **CA-01:** Ao abrir `https://celsoalmeidalf.github.io/arenapro-gestao/?v=2.3.1`, o app carrega dados de exemplo automaticamente em modo local e exibe `v2.3.1` em **Configurações › Sobre o Sistema**.
- **CA-02:** A tela **Configurações** é acessível pelo ícone de engrenagem no topo, pela sidebar (desktop) e pelo menu **Mais** (mobile).
- **CA-03:** A troca de tema do clube e modo claro/escuro reflete instantaneamente em todas as telas e persiste entre sessões.
- **CA-04:** Exportar JSON gera download válido (`arenapro-backup-AAAA-MM-DD.json`) e Importar JSON restaura o estado sem erros.
- **CA-05:** 100% dos ícones da sidebar, barra inferior, scanner, cards e configurações utilizam o padrão Lucide 24×24 (zero emojis).

---

## 9. Critérios de Teste

| Camada | Ferramenta | Escopo & Critério de Aprovação |
| :--- | :--- | :--- |
| **Sintaxe** | `node --check` | 0 erros de sintaxe em `Icons.js`, `ThemeSwitcher.js`, `AppShell.js`, `DataLayerAdapter.js`. |
| **Unitários (Domínio)** | `npm test` (`node --test test/`) | 100% PASS (`5/5`): `FormatUtils`, `AttendancePolicy`, `BillingPolicy`, `ThemeService` e invariante hexagonal do `index.html`. |
| **Runtime / E2E** | Chrome Headless CDP | 0 erros de runtime e 0 respostas HTTP `>= 400`. |
| **Mobile / PWA** | Navegador Mobile (GitHub Pages) | Validação do auto-reload do SW `v6`, scanner de chamada, backup JSON e tela **Configurações**. |

---

## 10. Glossário

- **Baixa Financeira:** Registro de quitação de uma cobrança com data, forma de pagamento e valor recebido.
- **Cache-Busting:** Técnica de versionamento de URLs (`?v=2.3.1`) para forçar navegadores a baixarem arquivos atualizados.
- **Controllerchange:** Evento do ciclo de vida do Service Worker disparado quando uma nova versão assume o controle da página.
- **Firestore:** Banco de dados NoSQL em tempo real do Firebase utilizado para sincronização opcional entre Gestão e Aluno.
- **jsQR:** Biblioteca JavaScript pura utilizada para decodificação de QR Codes diretamente de pixels de `<canvas>`.
- **Local-First:** Abordagem em que o aplicativo opera plenamente com dados locais e sincroniza com a nuvem quando disponível.

---

## 11. Referências

- **Repositório GitHub:** https://github.com/CelsoAlmeidaLF/arenapro-gestao
- **Homologação (GitHub Pages):** https://celsoalmeidalf.github.io/arenapro-gestao/
- **Ecossistema Integrado:** `ArenaPro Aluno` (`CelsoAlmeidaLF/arenapro-aluno`)
- **Padrão de Ícones:** Lucide Icons (`24×24`, `stroke-width="2"`)
- **Tipografia:** Space Grotesk & IBM Plex Mono (Google Fonts)
- **Diretrizes Globais Systekna:** `GEMINI.md` (Arquitetura Hexagonal, Zero-Emoji, SemVer e Design System Canônico)
