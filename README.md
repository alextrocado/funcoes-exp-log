# Funções Exponenciais e Logarítmicas — apps interativas

Apps para explorar, manipular e conjeturar sobre funções exponenciais e logarítmicas,
alinhadas com as **Aprendizagens Essenciais de Matemática A, 12.º ano (2023)**.

Prof. Alexandre Trocado · **https://funcoes-exp-log.vercel.app**

## As 8 apps

| # | App | Endereço |
|---|---|---|
| 1 | Crescimento exponencial | `/m/crescimento` |
| 2 | Laboratório b·a^(x−c)+d | `/m/laboratorio` |
| 3 | Modelação (café, carbono-14, juro, logística) | `/m/modelacao` |
| 4 | Função inversa | `/m/inversa` |
| 5 | Logaritmo | `/m/logaritmo` |
| 6 | Escalas logarítmicas (pH, decibéis, acuidade visual) | `/m/escalas` |
| 7 | O número e | `/m/numero-e` |
| 8 | Derivada de ln x | `/m/derivada-ln` |

Cada app tem perguntas «Explora» (levam a uma conjetura), pelo menos um «Desafio» com verificação,
o painel «AE 2023» com as aprendizagens trabalhadas e um QR para os alunos abrirem no telemóvel.

**Na aula:** `P` modo projetor · `F` ecrã inteiro · `← →` separadores.

## Desenvolvimento

```bash
npm install
npm run dev     # servidor local
npm test        # testes (Vitest)
npm run build   # build de produção (dist/)
```

Cada `push` para `main` é publicado automaticamente no Vercel.
