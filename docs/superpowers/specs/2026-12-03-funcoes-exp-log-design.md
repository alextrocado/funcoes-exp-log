# Funções Exponenciais e Logarítmicas — Slides + Apps Interativas (AE 2023)

Data: 2026-12-03 · Autor do pedido: Prof. Alexandre Trocado · Matemática A, 12.º ano

## 1. Intenção

O professor vai lecionar a unidade de funções exponenciais e logarítmicas segundo as
**Aprendizagens Essenciais de Matemática A, 12.º ano (janeiro 2023)** — ficheiro
`Aulas_12º_AE_2023/AEs/mat_a_12_-_vf.pdf`, págs. 24–26. Já tem materiais Beamer das AE
antigas em `Aulas_12º/Funcoes_Exp_Log/` (sobretudo `funcoes_exp_log.tex`, 35 slides).

Quer:
1. **Slides novos** para as aulas, alinhados com as novas AE.
2. **Apps interativas de nível "top mundial"**, uma por tema, que tornem os conceitos
   *manipuláveis* — os alunos mexem, veem e conjeturam, em vez de só ouvirem.
3. As apps **publicadas no GitHub e no Vercel**, com um link público para os alunos.

Porquê: as AE 2023 pedem explicitamente "recurso sistemático à tecnologia" e
"abordagem exploratória" (ideia-chave 3), modelação (ideia-chave 1) e exploração
gráfica com tecnologia em quase todos os descritores desta unidade.

## 2. Âmbito curricular (o que as AE 2023 pedem vs. o material antigo)

Carga prevista nas AE: Função exponencial 6 aulas · Função inversa 4 · Função
logarítmica 16 · (+ derivadas de eˣ e ln x, dentro do tópico Derivadas).

| Tema | Descritores AE 2023 | Ação estratégica do professor (AE) |
|---|---|---|
| Exponencial | f(x)=aˣ, a∈ℝ⁺; regras das potências; família f(x)=b·aˣ⁻ᶜ+d: domínio, contradomínio, interseções com eixos, monotonia, comportamento em ±∞; resolver **graficamente** equações em contexto | crescimento de bactérias, arrefecimento do café, decaimento radioativo; taxa de juro anual nominal; **função logística** (capacidade de carga) |
| Inversa | raízes de índice n como inversa da potência; aᵖ/ᑫ = ᑫ√aᵖ; invertível / não invertível, **teste da reta horizontal**; domínio ↔ contradomínio; simetria em y=x | quadrática como não invertível; restrições do domínio; refletir em y=x funções polinomiais, racionais, exponenciais |
| Logarítmica | logaritmo como inversa da exponencial da mesma base; estudo intuitivo com tecnologia de funções com logaritmos; regras operatórias + **mudança de base**; resolver equações exp/log analítica e graficamente | **escalas logarítmicas**: pH, decibéis, acuidade visual; modelação |
| Derivada de eˣ | e é a única base em que o gráfico de aˣ coincide com o da derivada; (eˣ)′=eˣ | família aˣ, a∈[2,3], e as derivadas com tecnologia; referência a Euler (provou que e é irracional) |
| Derivada de ln x | ln como inversa de eˣ; relação geométrica das tangentes em pontos simétricos | construção em 6 passos: refletir, marcar (x, ln x) e (ln x, x), tangentes, produto dos declives = 1, concluir (ln x)′ = 1/x |

**Diferenças face aos slides antigos:**
- **Saem:** inequações exponenciais e logarítmicas (as AE só falam em *equações*) e
  o limite notável lim (eˣ−1)/x (limites ficam informais nas novas AE).
- **Entram:** família b·aˣ⁻ᶜ+d; resolução gráfica; função inversa como tópico próprio;
  modelação (juro nominal, logística, Newton, meia-vida); escalas logarítmicas; e
  introduzido via derivada; derivada de ln por simetria.
- **Mantêm-se (reaproveitar texto/TikZ quando válido):** potências de expoente real,
  regras operatórias, definição e gráficos de aˣ e logₐx, propriedades dos logaritmos,
  equações exponenciais e logarítmicas, derivadas de aˣ e logₐx.

## 3. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- 8 apps interativas (secção 5), cada uma ligada a descritores concretos das AE.
- Funciona bem **projetada na aula** (modo projetor) e **no telemóvel dos alunos**.
- Interface e notação matemática em **português de Portugal**, com a notação usada nas
  escolas portuguesas (D_f, D′_f, logₐ, ln, ℝ⁺, "assíntota", "monotonia", "contradomínio").
- Matemática **rigorosa**: valores, propriedades e gráficos corretos (incl. assíntotas,
  domínios, casos-limite como a→1, b<0).
- Cada app tem: objetivo AE visível, zona interativa, perguntas "Explora" que guiam a
  descoberta, e um "Desafio" com feedback imediato.
- QR code por app, também incluído nos slides.
- Slides Beamer novos, no estilo do professor.

**Não-objetivos**
- Sem contas, login, registo de notas ou recolha de dados dos alunos. Sem backend.
- Não substitui o manual nem os exercícios de exame; não gera fichas em PDF.
- Inequações não fazem parte do núcleo (fora das AE 2023).

**Anti-objetivos** (falhar nisto é falhar, mesmo que "funcione")
- Erros matemáticos ou notação estrangeira (ex.: "range", vírgula decimal errada).
- Animações vistosas que escondem a matemática ou distraem.
- Lento ou ilegível num PC de escola fraco / projetor de baixa resolução.
- Interface em inglês, ou textos com ar de gerados por IA.

## 4. Abordagens consideradas

| | Abordagem | Trade-off |
|---|---|---|
| **A (escolhida)** | App web própria: **React + TypeScript + Vite**, gráficos próprios em SVG, fórmulas em **KaTeX** | Controlo total de interação, design e desempenho; deploy estático no Vercel. Mais trabalho de construção (do lado do Claude). |
| B | Página com applets **GeoGebra** embutidos | Rápido e familiar, mas aspeto GeoGebra, pesado no telemóvel, dependente de serviço externo; dificilmente "top mundial". |
| C | HTML único com **JSXGraph** | Sem build, mas difícil de manter e polir com 8 módulos. |

Escolha do Claude (o professor deixou o "como" em aberto, focado no resultado): **A**.

## 5. As 8 apps (módulos)

**Critérios obrigatórios** (pedido explícito do professor):
1. **Sempre a partir das AE 2023.** Cada módulo cita, no cabeçalho, o texto exato dos
   descritores e ações estratégicas das AE que serve (secção 2). Nada entra só porque
   estava no programa antigo.
2. **Mais-valia real.** Uma interação só entra se mostrar algo que um slide estático
   ou o quadro não mostra bem: variação contínua de parâmetros, arrastar e ver o
   efeito, comparar ao vivo, descobrir um valor por exploração. O que o slide já faz
   bem (definições, regras para memorizar, exemplos resolvidos) fica nos slides.
   Por isso, as regras operatórias das potências ficam só nos slides.
3. Cada módulo deixa o aluno com **uma conjetura ou conclusão** que ele próprio
   descobriu (pergunta "Explora" → resposta que o aluno escreve/escolhe → confirmação).

Rotas: `/` (início) e `/m/<slug>`. Cada módulo tem cabeçalho com nº, título, descritores
AE (colapsável), e separadores internos quando há várias atividades.

### 1. Crescimento exponencial — `/m/crescimento`
- Animação de bactérias a dividirem-se; slider do tempo; contagem e tabela ao vivo.
- Comparação lado a lado **linear vs exponencial**: diferenças constantes vs razões
  constantes (visualizadas com setas "+k" vs "×a" entre pontos consecutivos).
- Também decrescimento (a<1).
- Desafio: "Ao fim de quanto tempo há mais de 1 milhão?"; "Qual cresce mais depressa?".

### 2. Laboratório b·aˣ⁻ᶜ+d — `/m/laboratorio`
- Sliders a (∈]0,5], a≠1 — ao aproximar de 1 mostra aviso), b (≠0), c, d.
- Gráfico com fantasma de y=aˣ e animação da transformação (translação, dilatação, reflexão).
- **Painel de propriedades ao vivo**, em notação PT: D_f = ℝ; D′_f = ]d,+∞[ ou ]−∞,d[;
  assíntota y=d; interseção com Oy (0, b·a⁻ᶜ+d); zero x = c + logₐ(−d/b) quando existe
  (senão "não tem zeros"); monotonia; lim em ±∞.
- Desafio "Acerta no gráfico": aparece um gráfico-alvo; o aluno ajusta os sliders até
  coincidir (tolerância), ou indica a expressão.

### 3. Modelação — `/m/modelacao`
Separadores, cada um com contexto real, parâmetros editáveis e **resolução gráfica**
(reta horizontal y=k arrastável; ponto de interseção com coordenadas):
- **Café a arrefecer** (Newton): T(t)=Tₐ+(T₀−Tₐ)e^(−kt). "Quando chega a 60 °C?"
- **Decaimento radioativo**: N(t)=N₀(1/2)^(t/T), meia-vida T; ex. carbono-14.
- **Juro**: C(t)=C₀(1+r/n)^(nt); slider n (anual, semestral, …, diária) → contínuo
  C₀e^(rt); taxa nominal vs taxa efetiva.
- **Logística**: P(t)=K/(1+A·e^(−rt)), comparada com o modelo exponencial; capacidade
  de carga K.

### 4. Função inversa — `/m/inversa`
- Galeria de funções: x², x³, √x, 1/x, 2ˣ, (x−1)²+1, … e "a minha função" (escolha de
  família com parâmetros).
- **Teste da reta horizontal**: reta arrastável; destaca as interseções e diz se a
  função é invertível.
- **Restringir o domínio** (ex.: x² em [0,+∞[) com intervalo arrastável.
- **Reflexão animada em y=x**; ponto P(a,b) arrastável e P′(b,a); D_f ↔ D′_{f⁻¹}.
- Raízes como inversas de potências (ⁿ√x vs xⁿ, n par restringe o domínio); aᵖ/ᑫ=ᑫ√aᵖ.

### 5. Logaritmo — `/m/logaritmo`
Separadores:
- **O que é um logaritmo**: logₐx é o expoente; "escada" visual aʸ = x; y=aˣ e y=logₐx
  com a mesma base, refletidas.
- **Família b·logₐ(x−c)+d**: laboratório como no módulo 2 (domínio ]c,+∞[, assíntota
  vertical x=c, zero, monotonia, limites).
- **Regras operatórias**: produto→soma, quociente→diferença, potência→produto,
  verificadas no gráfico (comprimentos de segmentos) e numericamente; **mudança de
  base** como dilatação vertical do gráfico de ln.
- **Equações**: gerador de equações exponenciais e logarítmicas simples (tipo exame,
  sem inequações), com resolução analítica passo a passo revelável e verificação gráfica
  (interseção de duas curvas); atenção ao domínio (soluções que não servem).

### 6. Escalas logarítmicas — `/m/escalas`
- **pH**: concentração [H⁺] de 10⁰ a 10⁻¹⁴; substâncias do dia a dia num eixo
  logarítmico; pH = −log[H⁺].
- **Decibéis**: L = 10·log(I/I₀); sons do dia a dia; "+10 dB = ×10 intensidade".
- **Acuidade visual**: escala logMAR / decimal, tabela de optotipos que muda de tamanho.
- Interruptor **eixo linear ↔ eixo logarítmico** para mostrar porque se usa a escala log.

### 7. O número e — `/m/numero-e`
- Slider a∈[2,3]; gráfico de aˣ e da sua derivada (declive da tangente calculado
  numericamente, apresentado como "declive da tangente"); tangente arrastável.
- Indicador de quão "longe" estão as duas curvas; o aluno procura o a em que coincidem
  → e≈2,71828…
- Ligação ao juro contínuo: (1+1/n)ⁿ → e.
- Cartão histórico: Euler, primeiro estudo sistemático de e, prova da irracionalidade.

### 8. Derivada de ln x — `/m/derivada-ln`
- A construção das AE em **6 passos** (botões Anterior/Seguinte), com o ponto (x, ln x)
  arrastável em todos os passos.
- Mostra ao vivo os declives m (em g) e m′ (em f) e o produto m·m′ = 1.
- Conclusão (ln x)′ = 1/x, com gráfico de 1/x sobreposto como confirmação.

### Página inicial `/`
- Grelha de 8 cartões com mini-gráfico animado, título e ligação.
- Botão "Modo projetor" global; ligação para o QR de cada módulo.

## 6. Experiência e design

- Visual limpo, moderno, com uma linguagem gráfica coerente (paleta própria; azul
  do professor `RGB(40,70,150)` como cor principal, laranja `RGB(255,140,0)` como destaque,
  para ligar à identidade dos slides).
- Tema claro por omissão (melhor em projetores); tema escuro opcional.
- **Modo projetor**: letra e traços maiores, esconde texto secundário, atalhos de
  teclado (← → para separadores/passos, F para ecrã inteiro).
- **Telemóvel**: layout de coluna, gráfico em cima, controlos em baixo; toque e arrasto
  com alvos ≥ 44 px; sem zoom acidental.
- Gráficos: zoom/pan com roda e pinça, grelha com unidades, eixos rotulados, números
  com vírgula decimal (formato pt-PT).
- Acessibilidade: contraste AA, sliders com teclado, `aria-label` em controlos.
- Desempenho: carrega rápido num PC fraco; módulos com carregamento preguiçoso.

## 7. Arquitetura técnica

- **Stack**: Vite + React + TypeScript; KaTeX; react-router; `qrcode` para QR codes.
  Estilos em CSS próprio com variáveis (sem dependência de framework pesado).
- **Motor de gráficos próprio** (`src/plot/`): componente `<Plot>` com sistema de
  coordenadas, eixos, grelha, zoom/pan; `<FunctionGraph>` com amostragem adaptativa
  e quebra em descontinuidades/fora do domínio; `<DraggablePoint>`, `<Line>`,
  `<Tangent>`, `<HLine>`, `<Asymptote>`, `<Label>`.
- **Núcleo matemático** (`src/math/`), puro e testado: propriedades da família
  exponencial e logarítmica, interseções numéricas (bisseção/Newton), derivada numérica,
  formatação pt-PT de números e intervalos, gerador de equações.
- **Testes**: Vitest para `src/math/` (casos-limite incluídos); verificação visual de
  cada módulo no browser (desktop + telemóvel) antes de publicar.
- **Repositório**: `Funcoes_Exp_Log/funcoes-exp-log/` → GitHub `alextrocado/funcoes-exp-log`
  (público). **Deploy**: projeto Vercel ligado ao repo (deploy automático a cada push);
  `vercel.json` com rewrite para SPA.

## 8. Slides e ficheiro de reforço

Pedido explícito do professor: slides de **teoria das aulas, com exemplos e aplicações
interativas**; logo a seguir aos exemplos, os **exercícios de margem do manual**, para
resolver na aula; num **ficheiro à parte**, os exercícios do **Aprende Fazendo** e do
**Aprende Fazendo Global**; e, junto de cada conteúdo, a **indicação de que exercícios
do AF e do AF Global** o aluno deve fazer para reforçar esse conteúdo. Os PDFs vão
para o **OneNote**, onde os alunos escrevem por cima.

**Fonte dos enunciados:** capturas do manual *Domínio 12* dadas pelo professor
(98 capturas de páginas duplas, págs. 10–204, em `manual/`; as 4 capturas de
novembro nessa pasta não são do manual e ignoram-se). As resoluções oficiais em
`Resolucao_ASA/Resoluções Manual Tema 3 - Funções.pdf` servem para confirmar
soluções e para classificar cada exercício por conteúdo.

**Mapa do manual (Tema 3) usado nesta unidade:**

| Capítulo | Págs. | Margem | Aprende Fazendo |
|---|---|---|---|
| 1 Função exponencial (Tarefa "Os fungos") | 10–27 | 10–24 | AF1 25–27 |
| 2 Função inversa (Tarefa "O número desconhecido") | 28–39 | 29–37 | AF2 38–39 |
| 3 Função logarítmica (Tarefa "As dobragens até à Lua") | 40–61 | 42–56 | AF3 58–61 |
| 4 Função composta (Tarefa "O automóvel") | 62–67 | 63–65 | AF4 66–67 |
| AF Global caps. 1–4 | 74–77 | | AFG 74–77 |
| 5 Derivadas — só a parte de eˣ, aˣ, ln x, logₐx | 87–113 | as dessa parte | itens de AF5 109–113 e do AFG 188–196 sobre exp/log |

**Apresentações** (`Aulas_12º_AE_2023/Funcoes_Exp_Log/slides/`), uma por capítulo,
pela ordem do manual (que coincide com a das AE):
`exp_log1.tex` (cap. 1), `exp_log2.tex` (cap. 2), `exp_log3.tex` (cap. 3),
`exp_log4.tex` (cap. 4, função composta — 2 aulas nas AE, sem app),
`exp_log5.tex` (derivadas de eˣ e ln x e regras para aˣ e logₐx).

**Estrutura de cada conteúdo, dentro de cada apresentação:**
1. Teoria (definições, propriedades) — conforme as AE 2023; o que o programa antigo
   tinha e as AE retiraram (inequações, limite notável) não entra.
2. Exemplos resolvidos (do manual — "Exercícios resolvidos" — e/ou próprios).
3. **Aplicação interativa**: slide "Explora na app" com QR code e link para o
   módulo certo, e a pergunta a explorar.
4. **Exercícios de margem** do manual sobre esse conteúdo, transcritos (com `\exn`,
   `\opcoes`, `\exsrc{p. …, ex. …}` como nos decks dos Complexos).
5. A seguir a cada slide de exercício, um **slide de resolução com grelha**
   (`\resolucao`) com espaço adequado para o aluno resolver no OneNote; exercícios
   longos têm mais espaço.
6. Caixa **"Para reforçar"**: "Aprende Fazendo 1: ex. …; Aprende Fazendo Global: ex. …"
   com os exercícios que treinam esse conteúdo.

**Ficheiro de reforço** (um por capítulo, `exp_log1_reforco.tex` …, ou um único
`exp_log_reforco.tex` com uma secção por capítulo — escolha do construtor):
todos os exercícios do Aprende Fazendo e do AF Global da unidade, transcritos,
agrupados pela ordem do manual e etiquetados com o conteúdo que treinam (o mesmo
mapeamento usado nas caixas "Para reforçar"), cada um com espaço para resolver.

**Estilo:** o preâmbulo dos decks AE 2023 recentes (`Complexos/complexos1.tex`):
mainblue/accentorange, marca de água, `\exn`, `\opcoes`, `\exsrc`, `\resolucao`.
Figuras do manual redesenhadas em TikZ; não se colam capturas do manual.
Sem decks `_solucoes` (não pedidos).

**Direitos de autor:** o manual e os slides com os seus enunciados são para uso do
professor na turma (OneNote). **Não vão para o repositório público**: a pasta
`manual/` sai de dentro de `funcoes-exp-log/` para `Funcoes_Exp_Log/manual/`, e as
apps nunca reproduzem conteúdo do manual — só citam as AE.

Compilar tudo com `pdflatex` sem erros.

## 9. Ordem de entrega

1. Núcleo matemático + motor de gráficos + layout + página inicial.
2. Módulos 1–3 (exponencial) → `exp_log1` + reforço do cap. 1.
3. Módulo 4 → `exp_log2` + reforço.
4. Módulos 5–6 → `exp_log3` + reforço; `exp_log4` (composta) + reforço + AF Global.
5. Módulos 7–8 → `exp_log5` + reforço.
6. Verificação no browser, publicação GitHub + Vercel, QR codes com o URL final,
   recompilar slides.

## 9b. Decisões tomadas após a revisão (chamadas do Claude, corrigíveis)

- **URL fixo desde o início.** O site é publicado logo no passo 1 (esqueleto + página
  inicial), para os QR codes dos slides apontarem para um URL que não muda; cada
  módulo aparece online quando fica pronto.
- **Publicação.** Repositório público `alextrocado/funcoes-exp-log` no GitHub, projeto
  Vercel na equipa `alexandre-trocados-projects` ligado ao repositório (deploy
  automático). Se o deploy via Git ficar "not ready" (problema já anotado em
  `Probabilidades/Ferramentas/publicar_tres_moedas.sh`), recorre-se ao método do
  professor: deploy a partir de uma cópia do `dist/` fora do repositório.
- **Derivadas.** Nas AE 2023 as derivadas de eˣ e ln x pertencem ao tópico Derivadas,
  que vem depois da logarítmica. Os módulos 7–8 só exigem a noção de declive da
  tangente (11.º ano); a apresentação 04 é para usar já dentro do tópico Derivadas
  e abre com uma revisão curta da derivada como declive da tangente.

## 10. Deixado ao construtor

- Paleta exata, tipografia, microanimações (dentro dos anti-objetivos).
- Valores numéricos dos contextos (constantes de arrefecimento, meias-vidas reais,
  sons e pH de referência) — devem ser plausíveis e, quando reais, corretos.
- Formulação exata das perguntas "Explora" e dos desafios.
- Nº exato de slides por apresentação.
