import { lazy } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'

export type ModuloMeta = {
  n: number
  slug: string
  titulo: string
  resumo: string
  tema: 'Função exponencial' | 'Função inversa' | 'Função logarítmica' | 'Derivadas'
  /** texto exato das Aprendizagens Essenciais 2023 (Matemática A, 12.º ano, págs. 24–26) */
  ae: { descritores: string[]; acoes: string[] }
  /** mini-gráfico da página inicial */
  mini: (x: number) => number
  Componente: LazyExoticComponent<ComponentType>
}

export const MODULOS: ModuloMeta[] = [
  {
    n: 1,
    slug: 'crescimento',
    titulo: 'Crescimento exponencial',
    resumo: 'Bactérias que duplicam: porque é que somar sempre o mesmo e multiplicar sempre pelo mesmo dão mundos tão diferentes.',
    tema: 'Função exponencial',
    ae: {
      descritores: ['Identificar função exponencial, como função do tipo f(x) = aˣ, a ∈ ℝ⁺ que verifica as propriedades: a⁰ = 1, 1ˣ = 1, aˣaʸ = aˣ⁺ʸ, aˣbˣ = (ab)ˣ, a⁻ˣ = 1/aˣ, aˣ/aʸ = aˣ⁻ʸ, aˣ/bˣ = (a/b)ˣ, (aˣ)ʸ = aˣ·ʸ, a, b ∈ ℝ⁺, x, y ∈ ℝ'],
      acoes: ['Apresentar a função exponencial num contexto de resolução de problemas de crescimento e decrescimento exponencial, como por exemplo o crescimento de bactérias, o arrefecimento de um café e o decaimento radioativo.'],
    },
    mini: x => Math.pow(2, x),
    Componente: lazy(() => import('./crescimento')),
  },
  {
    n: 2,
    slug: 'laboratorio',
    titulo: 'Laboratório b·aˣ⁻ᶜ + d',
    resumo: 'Mexe nos parâmetros e vê ao vivo o domínio, o contradomínio, a assíntota, os zeros e a monotonia.',
    tema: 'Função exponencial',
    ae: {
      descritores: ['Identificar, em funções do tipo f(x) = b.aˣ⁻ᶜ + d, a ∈ ℝ⁺, c, d ∈ ℝ e b ∈ ℝ\\{0}, domínio, contradomínio, coordenadas dos pontos de interseção com os eixos coordenados, monotonia e comportamento quando x tende para mais infinito e menos infinito.'],
      acoes: [],
    },
    mini: x => -2 * Math.pow(0.6, x - 1) + 3,
    Componente: lazy(() => import('./laboratorio')),
  },
  {
    n: 3,
    slug: 'modelacao',
    titulo: 'Modelação',
    resumo: 'Café a arrefecer, carbono-14, juros e populações: modelos reais e resolução gráfica de equações.',
    tema: 'Função exponencial',
    ae: {
      descritores: ['Resolver, graficamente, equações envolvendo funções exponenciais em contexto de resolução de problemas.'],
      acoes: [
        'Apresentar a função exponencial num contexto de resolução de problemas de crescimento e decrescimento exponencial, como por exemplo o crescimento de bactérias, o arrefecimento de um café e o decaimento radioativo.',
        'Promover a resolução gráfica de equações envolvendo funções exponenciais.',
        'Propor a resolução de problemas de modelação que envolvam a função exponencial, como por exemplo o cálculo da taxa de juro anual nominal, ou que envolvam a função logística, por exemplo o crescimento de uma população limitado pela capacidade de carga do meio.',
      ],
    },
    mini: x => 4 / (1 + 12 * Math.exp(-1.6 * x)),
    Componente: lazy(() => import('./modelacao')),
  },
  {
    n: 4,
    slug: 'inversa',
    titulo: 'Função inversa',
    resumo: 'Teste da reta horizontal, restrição do domínio e a reflexão na bissetriz dos quadrantes ímpares.',
    tema: 'Função inversa',
    ae: {
      descritores: [
        'Conhecer as raízes de índice natural, nomeadamente, a radiciação de índice natural como inversa da potenciação de expoente natural.',
        'Identificar funções invertíveis e não invertíveis, nomeadamente recorrendo aos gráficos das funções e ao “teste da reta horizontal” e à sua formulação algébrica, em casos simples.',
        'Estabelecer as relações entre o domínio e o contradomínio de funções inversas, bem como a simetria das respetivas representações gráficas, relativamente à bissetriz dos quadrantes ímpares.',
      ],
      acoes: [
        'Mencionar a relação entre as potências de expoente fracionário e as raízes de índice natural: a^(p/q) = ᑫ√aᵖ, a > 0, q ∈ ℕ e p ∈ ℤ.',
        'Estudar a função quadrática como exemplo de função não invertível no seu domínio.',
        'Propor a formulação algébrica do “teste da reta horizontal” para identificar funções inversas, ou restrições do domínio onde a função é invertível.',
        'Promover a utilização da tecnologia para estudar funções invertíveis e comparar gráficos de funções com os das suas inversas. Por exemplo, determinar a imagem pela reflexão em relação à reta y = x de funções diversas (polinomiais, racionais e exponenciais), em casos simples, e encontrar a expressão algébrica das funções obtidas, caso existam.',
      ],
    },
    mini: x => (x >= 0 ? Math.sqrt(x) * 1.6 : NaN),
    Componente: lazy(() => import('./inversa')),
  },
  {
    n: 5,
    slug: 'logaritmo',
    titulo: 'Logaritmo',
    resumo: 'O logaritmo é um expoente: a inversa da exponencial, as regras operatórias, a mudança de base e as equações.',
    tema: 'Função logarítmica',
    ae: {
      descritores: [
        'Identificar a função logarítmica como a inversa da função exponencial com a mesma base.',
        'Estudar intuitivamente, com recurso à tecnologia, o comportamento de funções com logaritmos.',
        'Conhecer e aplicar as propriedades e regras operatórias dos logaritmos, em casos simples, e em contexto de resolução de problemas e de modelação.',
        'Resolver equações, envolvendo funções exponenciais e funções logarítmicas, em contexto de resolução de problemas, tanto analiticamente como graficamente.',
      ],
      acoes: [
        'Propor a exploração de modelos exponenciais e conduzir os alunos na identificação da relação inversa.',
        'Promover a utilização das propriedades e regras operatórias dos logaritmos, incluindo a fórmula da mudança de base.',
        'Promover a resolução de problemas e a modelação, com tecnologia ou analiticamente, que envolvam a função exponencial e a função logarítmica.',
      ],
    },
    mini: x => Math.log(x) * 1.3 + 1,
    Componente: lazy(() => import('./logaritmo')),
  },
  {
    n: 6,
    slug: 'escalas',
    titulo: 'Escalas logarítmicas',
    resumo: 'pH, decibéis e acuidade visual: porque é que algumas grandezas só cabem numa régua logarítmica.',
    tema: 'Função logarítmica',
    ae: {
      descritores: ['Conhecer e aplicar as propriedades e regras operatórias dos logaritmos, em casos simples, e em contexto de resolução de problemas e de modelação.'],
      acoes: ['Referir as escalas logarítmicas na medição de certas grandezas, como por exemplo o pH de uma solução, a magnitude do som em decibéis, ou a escala logarítmica usada na medição da acuidade visual.'],
    },
    mini: x => Math.log10(Math.max(1e-9, x)) * 1.5 + 2,
    Componente: lazy(() => import('./escalas')),
  },
  {
    n: 7,
    slug: 'numero-e',
    titulo: 'O número e',
    resumo: 'Entre 2 e 3 há uma única base em que a função coincide com a sua derivada. Encontra-a.',
    tema: 'Derivadas',
    ae: {
      descritores: [
        'Identificar o número e (número de Euler) como a única base da função exponencial em que o seu gráfico coincide com o gráfico da respetiva função derivada.',
        'Conhecer a derivada da função f(x) = eˣ.',
      ],
      acoes: [
        'Promover a utilização da tecnologia para representar funções da família f(x) = aˣ, a ∈ [2,3] e respectivas derivadas (calculadas usando funções específicas da tecnologia para derivadas ou tangentes ao gráfico) e verificar que só existe um valor de a para o qual a função e a sua derivada coincidem.',
        'Fazer referência ao trabalho pioneiro de Euler, o primeiro a estudar de forma sistemática o número e, que provou ser irracional.',
      ],
    },
    mini: x => Math.exp(x * 0.9) * 0.5,
    Componente: lazy(() => import('./numero-e')),
  },
  {
    n: 8,
    slug: 'derivada-ln',
    titulo: 'Derivada de ln x',
    resumo: 'Tangentes simétricas em relação a y = x: a construção que mostra que (ln x)′ = 1/x.',
    tema: 'Derivadas',
    ae: {
      descritores: [
        'Identificar g(x) = ln x como a função inversa de f(x) = eˣ',
        'Saber relacionar geometricamente a derivada da função logarítmica com a derivada da função exponencial, tendo por base a simetria das retas tangentes aos gráficos em pontos simétricos, relativamente à bissetriz dos quadrantes ímpares.',
        'Conhecer a derivada da função g(x) = ln x',
      ],
      acoes: [
        'Ilustrar a determinação da derivada de g(x) = ln x, através da construção seguinte, usando tecnologia gráfica:',
        '1. Construir a representação gráfica de f(x) = eˣ e, por meio de uma simetria relativa à bissetriz dos quadrantes ímpares, obter o gráfico da função g(x) = ln x;',
        '2. Marcar um ponto de coordenadas (x, g(x)) e o seu simétrico relativamente à reta y = x;',
        '3. Traçar a reta tangente ao gráfico de g em (x, g(x)) e, por simetria, traçar a tangente ao gráfico de f em (g(x), x);',
        '4. Verificar que o produto dos declives das retas tangentes é igual a 1, qualquer que seja x;',
        '5. Observar que o declive da tangente ao gráfico de f em (g(x), x) é x, porque (eˣ)′ = eˣ;',
        '6. Concluir que o declive da tangente ao gráfico de g em (x, g(x)) é 1/x, ou seja (ln x)′ = 1/x',
      ],
    },
    mini: x => Math.log(x) * 1.4 + 1.2,
    Componente: lazy(() => import('./derivada-ln')),
  },
]

export const porSlug = (slug: string) => MODULOS.find(m => m.slug === slug)
