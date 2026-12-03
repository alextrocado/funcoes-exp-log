# Funções Exponenciais e Logarítmicas — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 8 apps interativas (site Vercel) + 5 apresentações Beamer + ficheiro de reforço para a unidade Exp/Log do 12.º ano, segundo as AE 2023.

**Architecture:** SPA React estática com núcleo matemático puro e testado (`src/math`), motor de gráficos SVG próprio (`src/plot`), componentes de UI partilhados (`src/ui`) e um módulo por app (`src/modules/<slug>`), registados em `src/modules/registry.ts`. Slides e transcrições do manual ficam FORA do repositório.

**Tech Stack:** Vite, React 19, TypeScript, react-router, KaTeX, qrcode, Vitest. Beamer/pdflatex.

**Spec:** `docs/superpowers/specs/2026-12-03-funcoes-exp-log-design.md`

## Global Constraints

- Toda a interface em **português de Portugal**; notação PT: D_f, D′_f, logₐ, ln, ℝ⁺, "assíntota", "contradomínio", "monotonia"; intervalos `]a, b[`; vírgula decimal (`2,5`); sinal menos `−`.
- Cada módulo cita no cabeçalho o **texto exato** dos descritores/ações AE 2023 que serve (spec §2; fonte `Aulas_12º_AE_2023/AEs/mat_a_12_-_vf.pdf` págs. 24–26).
- Mais-valia: só interações que um slide estático não mostra; cada módulo termina numa conjetura do aluno (Explora → resposta → confirmação).
- Sem inequações, sem limite notável, sem backend, sem recolha de dados.
- Cores: principal `rgb(40,70,150)`, destaque `rgb(255,140,0)`. Tema claro por omissão.
- Modo projetor (traços/letra maiores, atalhos ← → F) e telemóvel (alvos ≥ 44 px) obrigatórios em todos os módulos.
- Nenhum conteúdo do manual (enunciados, imagens) entra no repositório.
- Rotas: `/` e `/m/<slug>`; slugs: `crescimento`, `laboratorio`, `modelacao`, `inversa`, `logaritmo`, `escalas`, `numero-e`, `derivada-ln`.
- `SITE_URL` único em `src/config.ts` (usado pelos QR codes); os slides usam o mesmo URL.

## Review Focus

1. Parâmetros degenerados (a→1, a=1, b=0, b<0, d de sinal oposto a b): propriedades e gráfico nunca mostram `NaN`, `Infinity` ou texto vazio — mostram a frase PT correta ("não tem zeros", aviso "a ≠ 1"). Teste em `expFamily.test.ts`/`logFamily.test.ts`.
2. Funções com assíntota vertical ou domínio limitado (ln, 1/x, √x, logₐ(x−c)): o gráfico não liga ramos nem desenha fora do domínio. Teste em `sample.test.ts`.
3. Arrastar com o dedo no telemóvel não faz scroll da página nem zoom; pan/zoom do gráfico não "foge" (limites de zoom). Verificação no browser (Task 13).
4. Números muito grandes/pequenos (bactérias 10⁹, [H⁺]=10⁻¹⁴, juro diário): formatação pt-PT legível (notação científica `3,2 × 10⁹`). Teste em `format.test.ts`.
5. Interseções para resolução gráfica quando não existem ou são várias: mensagem clara, todas as soluções no intervalo. Teste em `numeric.test.ts`.

---

## Parte A — Site (repositório `funcoes-exp-log/`)

### Task 1: Esqueleto, repositório, primeiro deploy

**Files:** Create `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `vercel.json`, `.gitignore`, `README.md`, `src/main.tsx`, `src/config.ts`, `src/App.tsx` (placeholder). Move `manual/` → `../manual/`.

- [ ] Mover `funcoes-exp-log/manual` para `Funcoes_Exp_Log/manual` (fora do repo). `.gitignore` inclui `node_modules`, `dist`, `manual/`, `*.png` na raiz.
- [ ] `npm create vite` (react-ts) adaptado; deps: `react-router-dom katex qrcode`; dev: `vitest @types/katex @types/qrcode`. Scripts: `dev`, `build` (`tsc -b && vite build`), `test` (`vitest run`).
- [ ] `vercel.json`: `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`.
- [ ] `src/config.ts`: `export const SITE_URL = 'https://funcoes-exp-log.vercel.app'` (ajustar após deploy).
- [ ] `npm run build` passa.
- [ ] `git init`, commit; `gh repo create alextrocado/funcoes-exp-log --public --source . --push`.
- [ ] Vercel: criar projeto ligado ao repo na equipa `alexandre-trocados-projects` (MCP Vercel); confirmar deploy READY e URL. Se ficar "not ready", fallback: deploy de cópia de `dist/` (método `publicar_tres_moedas.sh`). Atualizar `SITE_URL` com o URL real; commit.

### Task 2: Núcleo matemático (`src/math`)

**Interfaces — Produces:**
- `format.ts`: `fmt(x: number, casas = 2): string` (pt-PT, vírgula, `−`, remove zeros finais, `±∞` → `+∞`/`−∞`, |x| ≥ 1e6 ou 0<|x|<1e-3 → `3,2 × 10⁹`); `fmtTex(x, casas=2): string` (versão KaTeX, `2{,}5`, `3{,}2\times10^{9}`); `fmtIntervalo(lo, hi, loAberto, hiAberto): string` (`]−∞, 3]`).
- `expFamily.ts`: `type ExpParams = {a,b,c,d: number}`; `expEval(p, x)`; `expProps(p): ExpProps` com `{ contradominio: {lo, hi, loAberto, hiAberto}, assintota: number, intercecaoOy: number, zero: number | null, monotonia: 'crescente'|'decrescente', limMaisInf: number, limMenosInf: number, degenerado: null | 'a=1' | 'b=0' }` (limites como número ou ±Infinity).
- `logFamily.ts`: `type LogParams = {a,b,c,d}` para `b·logₐ(x−c)+d`; `logEval`, `logProps(p)` → `{ dominio: {lo:c, ...}, assintotaVertical: c, zero: number|null, intercecaoOy: number|null, monotonia, limDireitaC: number, limMaisInf: number, degenerado }`.
- `numeric.ts`: `bissecao(f, lo, hi, tol=1e-10): number|null`; `raizes(f, lo, hi, n=800): number[]` (mudanças de sinal, ignora NaN/saltos de assíntota); `intersecoes(f, g, lo, hi): number[]`; `derivadaNum(f, x, h=1e-5): number`.
- `models.ts`: `newton(Ta,T0,k)(t)`, `decaimento(N0, meiaVida)(t)`, `juroComposto(C0, r, n)(t)`, `juroContinuo(C0, r)(t)`, `logistica(K, A, r)(t)`, `taxaEfetiva(r, n)`.
- `equations.ts`: `rng(seed): () => number` (mulberry32); `type Equacao = { tex: string; passos: string[]; solucoes: number[]; rejeitadas: number[]; f: (x:number)=>number; g: (x:number)=>number }`; `gerarEquacao(tipo: 'exp-base' | 'exp-mudanca' | 'log-def' | 'log-props', seed: number): Equacao`.

- [ ] Testes primeiro (`src/math/*.test.ts`), valores-chave:
  - `fmt(2.5) === '2,5'`, `fmt(-3) === '−3'`, `fmt(1/3, 3) === '0,333'`, `fmt(3.2e9) === '3,2 × 10⁹'`, `fmt(Infinity) === '+∞'`.
  - `expProps({a:2,b:1,c:0,d:-4})`: zero 2, assíntota −4, contradomínio `]−4, +∞[`, crescente, limMenosInf −4, limMaisInf +∞.
  - `expProps({a:0.5,b:-2,c:1,d:3})`: crescente (a<1 e b<0), contradomínio `]−∞, 3[`, zero `1 + log_{0,5}(1,5)`.
  - `expProps({a:2,b:1,c:0,d:1}).zero === null`; `expProps({a:1,...}).degenerado === 'a=1'`.
  - `logProps({a:2,b:1,c:1,d:0})`: domínio `]1,+∞[`, zero 2, intercecaoOy null, limDireitaC −∞.
  - `logProps({a:Math.E,b:-1,c:-1,d:0})`: decrescente, intercecaoOy 0.
  - `raizes(x=>Math.log(x), 0.01, 5)` ≈ [1]; `raizes(x=>1/x, -1, 1)` = [] (não conta a assíntota); `intersecoes(x=>2**x, x=>x+1, -2, 3)` ≈ [0, 1].
  - `newton(20,90,0.1)(0) === 90`; `decaimento(100,5730)(5730) ≈ 50`; `juroComposto(1000,0.04,12)(1) ≈ 1040.74`; `taxaEfetiva(0.04,12) ≈ 0.04074`.
  - Para 50 seeds de cada tipo: `gerarEquacao` devolve soluções que satisfazem `f(s) ≈ g(s)` e rejeitadas fora do domínio.
- [ ] Correr `npm test` → falham. Implementar. Correr → passam. Commit.

### Task 3: Motor de gráficos (`src/plot`)

**Interfaces — Produces:**
- `sample.ts`: `amostrar(f, xMin, xMax, larguraPx): [number, number][][]` — segmentos; parte em NaN/±∞/fora de domínio e em saltos verticais > 3 × altura da janela; refinamento adaptativo perto de assíntotas.
- `Plot.tsx`: `<Plot view={{xMin,xMax,yMin,yMax}} onViewChange? altura? mesmaEscala? grelha? eixos? rotulosEixos?={x:'x',y:'y'}>` + contexto `usePlot(): { toPx(x,y): [px,py], fromPx(px,py): [x,y], view, largura, altura }`. Pan por arrasto no fundo, zoom com roda/pinça (limites 1e-3..1e4 unidades), `touch-action: none`, responsivo (ResizeObserver). Números dos eixos com `fmt`.
- `primitives.tsx`: `<Curva f cor? espessura? tracejado? dominio?=[lo,hi]>`, `<Ponto x y cor? r? rotulo?>`, `<PontoArrastavel x y onChange(x,y) restringir?(x,y)=>[x,y] cor rotulo?>` (pointer capture, alvo 44 px), `<Segmento x1 y1 x2 y2>`, `<Reta x0 y0 declive>`, `<RetaH y arrastavel? onChange?>`, `<RetaV x>`, `<Assintota h?|v?>` (tracejado), `<Rotulo x y tex>` (KaTeX em `foreignObject`), `<Seta>`.
- [ ] Testes `sample.test.ts`: `amostrar(Math.log, -2, 5, 500)` não tem pontos com x ≤ 0; `amostrar(x=>1/x, -2, 2, 500)` devolve 2 segmentos; `amostrar(x=>2**x, -5, 5, 500)` 1 segmento.
- [ ] Implementar; testes passam; página de teste temporária `/dev/plot` com todas as primitivas verificada no browser (pan, zoom, arrastar em desktop e no tamanho telemóvel). Commit.

### Task 4: Shell da app e componentes UI

**Files:** `src/App.tsx`, `src/styles/{tokens.css,global.css}`, `src/ui/{Tex.tsx,Slider.tsx,ModuleLayout.tsx,Explora.tsx,Desafio.tsx,Separadores.tsx,QrCode.tsx,Projetor.tsx}`, `src/modules/registry.ts`, `src/pages/Home.tsx`.

**Interfaces — Produces:**
- `<Tex>{'f(x)=a^x'}</Tex>` / `<Tex bloco>`.
- `<Slider rotulo(tex) valor min max passo onChange formato? evitar?: number[]>` (evitar: ex. `[1]` para a≠1, salta o valor).
- `registry.ts`: `type ModuloMeta = { n: number; slug: string; titulo: string; resumo: string; ae: { descritores: string[]; acoes: string[] }; Componente: React.LazyExoticComponent<React.FC> }`; `export const MODULOS: ModuloMeta[]`.
- `<ModuleLayout meta separadores?: {id, titulo}[] ativo onSeparador>` — cabeçalho (nº, título, botão "AE 2023" que abre as citações, QR, projetor, ecrã inteiro), área gráfico + painel lateral (coluna única < 900 px).
- `<Explora perguntas: { pergunta: string; opcoes?: string[]; correta?: number; conclusao: string }[]>` — o aluno escolhe/escreve, depois vê a conclusão.
- `<Desafio titulo verificar: () => boolean | {ok:boolean, dica:string} onNovo?>`.
- `useProjetor(): [boolean, toggle]` (classe `projetor` em `<html>`, persiste em localStorage; tecla F = ecrã inteiro; ← → navegam separadores).
- `<QrCode url tamanho?>`.
- [ ] Home: grelha de 8 cartões (nº, título, resumo, mini-gráfico SVG estático), cabeçalho "Funções Exponenciais e Logarítmicas · 12.º ano · AE 2023".
- [ ] Módulos registados com componente placeholder; navegação funciona; build passa; deploy. Commit + push.

### Tasks 5–12: Os 8 módulos

Cada módulo: `src/modules/<slug>/index.tsx` (+ ficheiros auxiliares na mesma pasta; matemática nova com teste `*.test.ts` na pasta). Usa só as interfaces das Tasks 2–4. O conteúdo de cada um é o da spec §5 (implementar tudo o que lá está, sem acrescentar fora do âmbito AE). Os textos `ae.descritores`/`ae.acoes` copiados do PDF das AE. Cada módulo inclui ≥ 3 perguntas Explora e ≥ 1 Desafio. Passos de cada task:
- [ ] Testes para a matemática específica do módulo (ex.: tolerância do "Acerta no gráfico"; m·m′=1 no módulo 8; pH ↔ [H⁺]; dB ↔ I).
- [ ] Implementar; `npm test` e `npm run build` passam.
- [ ] Verificar no browser (1280×800 e 375×812, modo projetor): sem erros na consola, arrastos funcionam, textos PT.
- [ ] Commit + push (deploy automático).

| Task | Slug | Notas que a spec não fixa |
|---|---|---|
| 5 | `crescimento` | Bactérias: P(t)=P₀·2^(t/T), slider t ∈ [0, 24] h; linear vs exponencial com setas "+k"/"×a". |
| 6 | `laboratorio` | Alvos do desafio gerados com `rng`, parâmetros "bonitos" (a ∈ {½, 2, 3, e}, b,c,d inteiros). Tolerância: parâmetros dentro de 0,05. |
| 7 | `modelacao` | Valores: café Tₐ=20 °C, T₀=90 °C, k=0,05 min⁻¹; C-14 meia-vida 5730 anos; juro 4 % nominal; logística K=1000, P₀=50, r=0,5. |
| 8 | `inversa` | `mesmaEscala` obrigatório (reflexão em y=x). |
| 9 | `logaritmo` | Separadores: O que é / Família / Regras / Equações (usa `gerarEquacao`). |
| 10 | `escalas` | pH: suco gástrico 1,5; limão 2; café 5; água pura 7; sangue 7,4; lixívia 12,5. dB: limiar 0; sussurro 30; conversa 60; trânsito 85; concerto 110; avião a jato 140. Acuidade: decimal 0,1–1,0 ↔ logMAR 1,0–0,0. |
| 11 | `numero-e` | Medida de distância: max |aˣ − (aˣ)′| em [−2, 2]; "coincidem" quando \|a − e\| < 0,005. |
| 12 | `derivada-ln` | Stepper de 6 passos com o texto dos passos das AE (pág. 26). |

### Task 13: Verificação final do site

- [ ] Percorrer os 8 módulos + home no browser em desktop, telemóvel e modo projetor; consola sem erros; Lighthouse/perf razoável (bundle inicial < 300 kB gz, módulos lazy).
- [ ] Revisão matemática independente (subagente): confirmar fórmulas, propriedades e notação PT de cada módulo contra as AE.
- [ ] Corrigir, commit, push, confirmar deploy READY e URLs `/m/<slug>` acessíveis diretamente.

## Parte B — Slides (fora do repositório: `Funcoes_Exp_Log/slides/`)

### Task 14: Transcrição e catálogo do manual

**Files:** Create `Funcoes_Exp_Log/slides/catalogo/cap{1..5}.md`.

- [ ] Para cada capítulo (tabela da spec §8), ler as capturas em `Funcoes_Exp_Log/manual/` e transcrever para LaTeX: teoria-chave e exercícios resolvidos (para exemplos), **todos os exercícios de margem**, **todos os Aprende Fazendo** do capítulo, e os do **AF Global** (74–77; e do 188–196 só os de exp/log). Para cada exercício: página, número, enunciado LaTeX, figura (descrição para TikZ), solução (confirmar com `Resolucao_ASA/Resoluções Manual Tema 3 - Funções.pdf`), **conteúdo** que treina (etiqueta da secção do manual).
- [ ] Capítulos em paralelo (um subagente por capítulo). Verificação: contagem de exercícios por bloco bate com a numeração do manual.

### Task 15–19: Apresentações `exp_log1..5.tex` + reforço

Preâmbulo: copiar o de `Aulas_12º_AE_2023/Complexos/complexos1.tex` (cores, marca de água, `\exn`, `\ali`, `\alineas`, `\opcoes`, `\exsrc`, `\resolucao`, `\exb`), e acrescentar:
- `\usepackage{qrcode}`; `\newcommand{\app}[2]{...}` → slide "Explora na app" com `\qrcode{SITE_URL/m/#1}`, link e a pergunta #2.
- `\newcommand{\reforco}[2]{...}` → caixa "Para reforçar" (`\reforco{AF1: ex. 3, 5}{AFG: ex. 2}`).

Para cada capítulo (Task 15 = cap. 1 … Task 19 = cap. 5): slide de percurso do capítulo; por cada secção do manual: teoria (AE 2023) → exemplos → `\app` (se houver módulo) → exercícios de margem (com `\exsrc`) → `\resolucao` a seguir a cada slide de exercícios → `\reforco`. Ficheiro `exp_log<N>_reforco.tex` com todos os AF do capítulo (e AF Global no 4 e no 5), cada slide de exercícios seguido de `\resolucao`.
- [ ] Escrever; `pdflatex` duas vezes sem erros; ver 3–4 páginas renderizadas (PNG) para conferir layout e espaço de resolução.
- [ ] Verificar que cada exercício de margem do catálogo aparece e que cada exercício AF/AFG aparece pelo menos numa caixa `\reforco`.

### Task 20: Fecho

- [ ] Recompilar slides com o `SITE_URL` final; testar um QR com o telemóvel (pelo professor).
- [ ] README do repo (o que é, módulos, como correr). Push final.
