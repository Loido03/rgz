import { CircuitTopology } from '../types/rgz';

/**
 * Топология и координаты всех 20 электрических схем (Рис. 1 – Рис. 20)
 * строго по методическим указаниям «РГЗ № 1. Линейные цепи постоянного тока» (КГТУ / СибГУ).
 * Система координат SVG: viewBox="0 0 520 340".
 */
export const CIRCUIT_TOPOLOGIES: Record<number, CircuitTopology> = {
  // Рис. 1 (стр. 3): d(лево), a(центр), b(верх), c(низ); активные: R2(d->b), R3(d->c); I1: d->a
  1: {
    figure: 1,
    layoutType: 'rect_bridge',
    nodes: {
      d: { x: 85, y: 170 },
      a: { x: 335, y: 170 },
      b: { x: 335, y: 78 },
      c: { x: 335, y: 262 },
    },
    nodeLabelOffset: {
      d: { x: -18, y: 5 },
      a: { x: 16, y: 5 },
      b: { x: 12, y: -12 },
      c: { x: 12, y: 18 },
    },
    branches: [
      { id: 1, from: 'd', to: 'a', labelSide: -1 },
      {
        id: 2, from: 'd', to: 'b',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        waypoints: [{ x: 85, y: 78 }], jLoopSide: -1,
      },
      {
        id: 3, from: 'd', to: 'c',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'from',
        waypoints: [{ x: 85, y: 262 }], jLoopSide: 1,
      },
      { id: 4, from: 'b', to: 'a', labelSide: 1 },
      {
        id: 5, from: 'b', to: 'c',
        waypoints: [{ x: 440, y: 78 }, { x: 440, y: 262 }], labelSide: 1,
      },
      { id: 6, from: 'a', to: 'c', labelSide: 1 },
    ],
  },

  // Рис. 2 (стр. 3): ромб a-b-c-d + верхняя дуга a-c; активные: R1(b->d, E1↑, Iи1↑), R3(a->c, E3->, Iи3->); I1: b->d
  2: {
    figure: 2,
    layoutType: 'diamond_outer',
    nodes: {
      a: { x: 110, y: 205 },
      b: { x: 260, y: 112 },
      c: { x: 410, y: 205 },
      d: { x: 260, y: 305 },
    },
    nodeLabelOffset: {
      a: { x: -18, y: 5 },
      b: { x: 14, y: -10 },
      c: { x: 18, y: 5 },
      d: { x: 14, y: 16 },
    },
    branches: [
      {
        id: 1, from: 'b', to: 'd',
        eIdx: 1, eDir: -1, jIdx: 1, jDir: -1, midNode: 'm', resistorSide: 'from',
        jLoopSide: 1,
      },
      { id: 2, from: 'a', to: 'd', labelSide: 1 },
      {
        id: 3, from: 'a', to: 'c',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        waypoints: [{ x: 110, y: 58 }, { x: 410, y: 58 }], jLoopSide: -1,
      },
      { id: 4, from: 'c', to: 'd', labelSide: 1 },
      { id: 5, from: 'b', to: 'c', labelSide: -1 },
      { id: 6, from: 'a', to: 'b', labelSide: -1 },
    ],
  },

  // Рис. 3 (стр. 4): d(лево), a(центр), b(право), c(низ); активные: R3(d->a), R2(b->c); I1: a->c
  3: {
    figure: 3,
    layoutType: 'rect_bridge',
    nodes: {
      d: { x: 80, y: 145 },
      a: { x: 300, y: 145 },
      b: { x: 440, y: 145 },
      c: { x: 300, y: 280 },
    },
    nodeLabelOffset: {
      d: { x: -18, y: 5 },
      a: { x: 0, y: -15 },
      b: { x: 16, y: 5 },
      c: { x: 0, y: 18 },
    },
    branches: [
      { id: 1, from: 'a', to: 'c', labelSide: -1 },
      {
        id: 2, from: 'b', to: 'c',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'n', resistorSide: 'to',
        waypoints: [{ x: 440, y: 280 }], jLoopSide: -1,
      },
      {
        id: 3, from: 'd', to: 'a',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: -1,
      },
      {
        id: 4, from: 'd', to: 'b',
        waypoints: [{ x: 80, y: 50 }, { x: 440, y: 50 }], labelSide: -1,
      },
      { id: 5, from: 'a', to: 'b', labelSide: -1 },
      {
        id: 6, from: 'd', to: 'c',
        waypoints: [{ x: 80, y: 280 }], labelSide: 1,
      },
    ],
  },

  // Рис. 4 (стр. 4): d(лево), a(центр), b(верх), c(низ); активные: R2(d->a), R3(c->b справа); I1: d->c
  4: {
    figure: 4,
    layoutType: 'rect_bridge',
    nodes: {
      d: { x: 78, y: 170 },
      a: { x: 315, y: 170 },
      b: { x: 315, y: 65 },
      c: { x: 315, y: 275 },
    },
    nodeLabelOffset: {
      d: { x: -18, y: 5 },
      a: { x: 15, y: 5 },
      b: { x: 0, y: -14 },
      c: { x: 0, y: 18 },
    },
    branches: [
      {
        id: 1, from: 'd', to: 'c',
        waypoints: [{ x: 78, y: 275 }], labelSide: -1,
      },
      {
        id: 2, from: 'd', to: 'a',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'c', to: 'b',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        waypoints: [{ x: 420, y: 275 }, { x: 420, y: 65 }], jLoopSide: 1,
      },
      { id: 4, from: 'b', to: 'a', labelSide: 1 },
      { id: 5, from: 'a', to: 'c', labelSide: 1 },
      {
        id: 6, from: 'd', to: 'b',
        waypoints: [{ x: 78, y: 65 }], labelSide: -1,
      },
    ],
  },

  // Рис. 5 (стр. 4): b(лево), c(центр), a(верх), d(право); активные: R1(a->d, E1↑=-1, Iи1->=+1), R2(d->b, E2<-, Iи2<-); I1: a->d
  5: {
    figure: 5,
    layoutType: 'rect_bridge',
    nodes: {
      b: { x: 80, y: 175 },
      a: { x: 215, y: 80 },
      c: { x: 215, y: 175 },
      d: { x: 430, y: 175 },
    },
    nodeLabelOffset: {
      b: { x: -18, y: 5 },
      a: { x: 0, y: -14 },
      c: { x: -12, y: 18 },
      d: { x: 16, y: 5 },
    },
    branches: [
      {
        id: 1, from: 'a', to: 'd',
        eIdx: 1, eDir: -1, jIdx: 1, jDir: 1, midNode: 'm', resistorSide: 'from',
        waypoints: [{ x: 430, y: 80 }], jLoopSide: -1,
      },
      {
        id: 2, from: 'd', to: 'b',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'n', resistorSide: 'to',
        waypoints: [{ x: 430, y: 280 }, { x: 80, y: 280 }], jLoopSide: -1,
      },
      { id: 3, from: 'b', to: 'c', labelSide: -1 },
      {
        id: 4, from: 'b', to: 'a',
        waypoints: [{ x: 80, y: 80 }], labelSide: -1,
      },
      { id: 5, from: 'c', to: 'd', labelSide: -1 },
      { id: 6, from: 'a', to: 'c', labelSide: -1 },
    ],
  },

  // Рис. 6 (стр. 4): ромб a-b-c-d + правая ветвь R6(b-d); активные: R2(a->b), R3(d->c); I1: a->d
  6: {
    figure: 6,
    layoutType: 'diamond_outer',
    nodes: {
      a: { x: 80, y: 170 },
      b: { x: 245, y: 52 },
      c: { x: 400, y: 170 },
      d: { x: 245, y: 290 },
    },
    nodeLabelOffset: {
      a: { x: -18, y: 5 },
      b: { x: 0, y: -14 },
      c: { x: 14, y: -12 },
      d: { x: 0, y: 18 },
    },
    branches: [
      { id: 1, from: 'a', to: 'd', labelSide: 1 },
      {
        id: 2, from: 'a', to: 'b',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'to',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'd', to: 'c',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        jLoopSide: 1,
      },
      { id: 4, from: 'a', to: 'c', labelSide: -1 },
      { id: 5, from: 'b', to: 'c', labelSide: -1 },
      {
        id: 6, from: 'b', to: 'd',
        waypoints: [{ x: 455, y: 52 }, { x: 455, y: 290 }], labelSide: 1,
      },
    ],
  },

  // Рис. 7 (стр. 4): b(верх), a(центр), d(низ), c(право); активные: R1(b->d, E1↑, Iи1↑), R2(b->c, E2->, Iи2->); I1: b->d
  7: {
    figure: 7,
    layoutType: 'rect_bridge',
    note: 'В печатном издании методички на рис. 7 ветвь b–m–c ошибочно подписана как R3, E3, Iи3 (при наличии R3 на ветви a–c); в соответствии с таблицей исходных данных (E1, E2, Iи1, Iи2) ветвь b–m–c содержит элементы R2, E2, Iи2.',
    nodes: {
      b: { x: 185, y: 78 },
      a: { x: 185, y: 175 },
      d: { x: 185, y: 272 },
      c: { x: 445, y: 175 },
    },
    nodeLabelOffset: {
      b: { x: -12, y: -14 },
      a: { x: -18, y: 5 },
      d: { x: -12, y: 18 },
      c: { x: 18, y: 5 },
    },
    branches: [
      {
        id: 1, from: 'b', to: 'd',
        eIdx: 1, eDir: -1, jIdx: 1, jDir: -1, midNode: 'n', resistorSide: 'from',
        waypoints: [{ x: 92, y: 78 }, { x: 92, y: 272 }], jLoopSide: -1,
      },
      {
        id: 2, from: 'b', to: 'c',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        waypoints: [{ x: 445, y: 78 }], jLoopSide: -1,
      },
      { id: 3, from: 'a', to: 'c', labelSide: 1 },
      {
        id: 4, from: 'd', to: 'c',
        waypoints: [{ x: 445, y: 272 }], labelSide: 1,
      },
      { id: 5, from: 'b', to: 'a', labelSide: 1 },
      { id: 6, from: 'a', to: 'd', labelSide: 1 },
    ],
  },

  // Рис. 8 (стр. 4): a(лево), c(центр), b(верх), d(низ); активные: R2(b->d справа), R3(c->a); I1: c->b (вверх!)
  8: {
    figure: 8,
    layoutType: 'rect_bridge',
    nodes: {
      a: { x: 85, y: 170 },
      c: { x: 315, y: 170 },
      b: { x: 315, y: 65 },
      d: { x: 315, y: 275 },
    },
    nodeLabelOffset: {
      a: { x: -18, y: 5 },
      c: { x: 16, y: 5 },
      b: { x: 0, y: -14 },
      d: { x: 0, y: 18 },
    },
    branches: [
      { id: 1, from: 'c', to: 'b', labelSide: 1 },
      {
        id: 2, from: 'b', to: 'd',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'n', resistorSide: 'from',
        waypoints: [{ x: 422, y: 65 }, { x: 422, y: 275 }], jLoopSide: 1,
      },
      {
        id: 3, from: 'c', to: 'a',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'm', resistorSide: 'to',
        jLoopSide: -1,
      },
      {
        id: 4, from: 'a', to: 'b',
        waypoints: [{ x: 85, y: 65 }], labelSide: -1,
      },
      {
        id: 5, from: 'a', to: 'd',
        waypoints: [{ x: 85, y: 275 }], labelSide: 1,
      },
      { id: 6, from: 'c', to: 'd', labelSide: 1 },
    ],
  },

  // Рис. 9 (стр. 5): b(верх), a(центр), d(низ), c(право); активные: R2(a->b вверх), R3(d->c); I1: b->d (слева вниз)
  9: {
    figure: 9,
    layoutType: 'rect_bridge',
    nodes: {
      b: { x: 205, y: 50 },
      a: { x: 205, y: 215 },
      d: { x: 205, y: 300 },
      c: { x: 395, y: 215 },
    },
    nodeLabelOffset: {
      b: { x: 0, y: -14 },
      a: { x: -16, y: 5 },
      d: { x: 0, y: 18 },
      c: { x: 16, y: -8 },
    },
    branches: [
      {
        id: 1, from: 'b', to: 'd',
        waypoints: [{ x: 95, y: 50 }, { x: 95, y: 300 }], labelSide: -1,
      },
      {
        id: 2, from: 'a', to: 'b',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'n', resistorSide: 'to',
        jLoopSide: 1,
      },
      {
        id: 3, from: 'd', to: 'c',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'm', resistorSide: 'to',
        waypoints: [{ x: 395, y: 300 }], jLoopSide: 1,
      },
      {
        id: 4, from: 'b', to: 'c',
        waypoints: [{ x: 395, y: 50 }], labelSide: 1,
      },
      { id: 5, from: 'a', to: 'c', labelSide: -1 },
      { id: 6, from: 'a', to: 'd', labelSide: -1 },
    ],
  },

  // Рис. 10 (стр. 5): треугольник a(верх), c(низ-лево), b(низ-право), d(центр); активные: R1(a->c), R2(b->a); I1: a->c
  10: {
    figure: 10,
    layoutType: 'triangle_star',
    nodes: {
      a: { x: 260, y: 40 },
      c: { x: 72, y: 295 },
      b: { x: 448, y: 295 },
      d: { x: 260, y: 205 },
    },
    nodeLabelOffset: {
      a: { x: 14, y: -6 },
      c: { x: -18, y: 12 },
      b: { x: 18, y: 12 },
      d: { x: 0, y: 20 },
    },
    branches: [
      {
        id: 1, from: 'a', to: 'c',
        eIdx: 1, eDir: 1, jIdx: 1, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: -1,
      },
      {
        id: 2, from: 'b', to: 'a',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'n', resistorSide: 'from',
        jLoopSide: 1,
      },
      { id: 3, from: 'a', to: 'd', labelSide: 1 },
      { id: 4, from: 'd', to: 'b', labelSide: 1 },
      { id: 5, from: 'd', to: 'c', labelSide: 1 },
      { id: 6, from: 'c', to: 'b', labelSide: -1 },
    ],
  },

  // Рис. 11 (стр. 5): треугольник a-c-b + центр d; активные: R2(b->a), R3(c->d); I1: a->d
  11: {
    figure: 11,
    layoutType: 'triangle_star',
    nodes: {
      a: { x: 260, y: 40 },
      c: { x: 72, y: 295 },
      b: { x: 448, y: 295 },
      d: { x: 260, y: 205 },
    },
    nodeLabelOffset: {
      a: { x: 14, y: -6 },
      c: { x: -18, y: 12 },
      b: { x: 18, y: 12 },
      d: { x: 0, y: 20 },
    },
    branches: [
      { id: 1, from: 'a', to: 'd', labelSide: -1 },
      {
        id: 2, from: 'b', to: 'a',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'to',
        jLoopSide: 1,
      },
      {
        id: 3, from: 'c', to: 'd',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        jLoopSide: -1,
      },
      { id: 4, from: 'a', to: 'c', labelSide: -1 },
      { id: 5, from: 'd', to: 'b', labelSide: 1 },
      { id: 6, from: 'c', to: 'b', labelSide: -1 },
    ],
  },

  // Рис. 12 (стр. 5): ромб a-b-c-d + левая ветвь R2(b->d); активные: R1(a->c), R2(b->d); I1: a->c
  12: {
    figure: 12,
    layoutType: 'diamond_outer',
    nodes: {
      b: { x: 300, y: 52 },
      a: { x: 165, y: 170 },
      c: { x: 435, y: 170 },
      d: { x: 300, y: 288 },
    },
    nodeLabelOffset: {
      b: { x: 0, y: -14 },
      a: { x: -16, y: 12 },
      c: { x: 18, y: 5 },
      d: { x: 0, y: 18 },
    },
    branches: [
      {
        id: 1, from: 'a', to: 'c',
        eIdx: 1, eDir: 1, jIdx: 1, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: 1,
      },
      {
        id: 2, from: 'b', to: 'd',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'n', resistorSide: 'from',
        waypoints: [{ x: 92, y: 52 }, { x: 92, y: 288 }], jLoopSide: -1,
      },
      { id: 3, from: 'b', to: 'a', labelSide: -1 },
      { id: 4, from: 'b', to: 'c', labelSide: -1 },
      { id: 5, from: 'a', to: 'd', labelSide: 1 },
      { id: 6, from: 'c', to: 'd', labelSide: 1 },
    ],
  },

  // Рис. 13 (стр. 5): a(лево), b(центр), c(право), d(низ); активные: R2(a->b), R3(c->d); I1: a->c (верх)
  13: {
    figure: 13,
    layoutType: 'rect_bridge',
    nodes: {
      a: { x: 80, y: 150 },
      b: { x: 300, y: 150 },
      c: { x: 440, y: 150 },
      d: { x: 300, y: 280 },
    },
    nodeLabelOffset: {
      a: { x: -18, y: 5 },
      b: { x: 0, y: -15 },
      c: { x: 16, y: 5 },
      d: { x: 0, y: 18 },
    },
    branches: [
      {
        id: 1, from: 'a', to: 'c',
        waypoints: [{ x: 80, y: 50 }, { x: 440, y: 50 }], labelSide: -1,
      },
      {
        id: 2, from: 'a', to: 'b',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'c', to: 'd',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        waypoints: [{ x: 440, y: 280 }], jLoopSide: -1,
      },
      { id: 4, from: 'b', to: 'd', labelSide: -1 },
      { id: 5, from: 'b', to: 'c', labelSide: -1 },
      {
        id: 6, from: 'a', to: 'd',
        waypoints: [{ x: 80, y: 280 }], labelSide: 1,
      },
    ],
  },

  // Рис. 14 (стр. 5): треугольник a-c-b + центр d; активные: R2(d->a), R3(c->b); I1: a->b
  14: {
    figure: 14,
    layoutType: 'triangle_star',
    nodes: {
      a: { x: 260, y: 38 },
      c: { x: 72, y: 282 },
      b: { x: 448, y: 282 },
      d: { x: 260, y: 206 },
    },
    nodeLabelOffset: {
      a: { x: 14, y: -6 },
      c: { x: -18, y: 12 },
      b: { x: 18, y: 12 },
      d: { x: 16, y: 8 },
    },
    branches: [
      { id: 1, from: 'a', to: 'b', labelSide: -1 },
      {
        id: 2, from: 'd', to: 'a',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'to',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'c', to: 'b',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        jLoopSide: -1,
      },
      { id: 4, from: 'd', to: 'b', labelSide: 1 },
      { id: 5, from: 'd', to: 'c', labelSide: -1 },
      { id: 6, from: 'a', to: 'c', labelSide: -1 },
    ],
  },

  // Рис. 15 (стр. 6): c(верх), b(центр), a(низ), d(право); активные: R2(a->c слева), R3(c->d); I1: b->a
  15: {
    figure: 15,
    layoutType: 'rect_bridge',
    nodes: {
      c: { x: 215, y: 60 },
      b: { x: 215, y: 170 },
      a: { x: 215, y: 285 },
      d: { x: 415, y: 170 },
    },
    nodeLabelOffset: {
      c: { x: 0, y: -15 },
      b: { x: -16, y: 5 },
      a: { x: 0, y: 18 },
      d: { x: 18, y: 5 },
    },
    branches: [
      { id: 1, from: 'b', to: 'a', labelSide: 1 },
      {
        id: 2, from: 'a', to: 'c',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        waypoints: [{ x: 105, y: 285 }, { x: 105, y: 60 }], jLoopSide: -1,
      },
      {
        id: 3, from: 'c', to: 'd',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        waypoints: [{ x: 415, y: 60 }], jLoopSide: 1,
      },
      {
        id: 4, from: 'd', to: 'a',
        waypoints: [{ x: 415, y: 285 }], labelSide: 1,
      },
      { id: 5, from: 'c', to: 'b', labelSide: -1 },
      { id: 6, from: 'b', to: 'd', labelSide: -1 },
    ],
  },

  // Рис. 16 (стр. 6): ромб c(верх)-b(лево)-d(право)-a(низ) + нижняя ветвь R2(b->d); активные: R2(b->d), R3(c->b); I1: a->d
  16: {
    figure: 16,
    layoutType: 'diamond_outer',
    nodes: {
      c: { x: 260, y: 42 },
      b: { x: 115, y: 145 },
      d: { x: 405, y: 145 },
      a: { x: 260, y: 240 },
    },
    nodeLabelOffset: {
      c: { x: 0, y: -14 },
      b: { x: -18, y: 5 },
      d: { x: 18, y: 5 },
      a: { x: -14, y: 14 },
    },
    branches: [
      { id: 1, from: 'a', to: 'd', labelSide: 1 },
      {
        id: 2, from: 'b', to: 'd',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        waypoints: [{ x: 115, y: 285 }, { x: 405, y: 285 }], jLoopSide: 1,
      },
      {
        id: 3, from: 'c', to: 'b',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'from',
        jLoopSide: -1,
      },
      { id: 4, from: 'c', to: 'a', labelSide: -1 },
      { id: 5, from: 'c', to: 'd', labelSide: -1 },
      { id: 6, from: 'b', to: 'a', labelSide: 1 },
    ],
  },

  // Рис. 17 (стр. 6): b(верх), d(лево), a(центр), c(низ); активные: R2(b->a), R3(c->d); I1: b->c (справа вниз)
  17: {
    figure: 17,
    layoutType: 'rect_bridge',
    nodes: {
      b: { x: 295, y: 50 },
      d: { x: 105, y: 205 },
      a: { x: 295, y: 205 },
      c: { x: 295, y: 300 },
    },
    nodeLabelOffset: {
      b: { x: 0, y: -14 },
      d: { x: -18, y: 5 },
      a: { x: 16, y: 5 },
      c: { x: 0, y: 18 },
    },
    branches: [
      {
        id: 1, from: 'b', to: 'c',
        waypoints: [{ x: 425, y: 50 }, { x: 425, y: 300 }], labelSide: 1,
      },
      {
        id: 2, from: 'b', to: 'a',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'c', to: 'd',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'from',
        waypoints: [{ x: 105, y: 300 }], jLoopSide: -1,
      },
      { id: 4, from: 'd', to: 'a', labelSide: -1 },
      {
        id: 5, from: 'd', to: 'b',
        waypoints: [{ x: 105, y: 50 }], labelSide: -1,
      },
      { id: 6, from: 'a', to: 'c', labelSide: 1 },
    ],
  },

  // Рис. 18 (стр. 6): d(верх), a(низ-лево), b(низ-центр), c(низ-право); активные: R2(d->b), R3(d->a); I1: c->b (влево!)
  18: {
    figure: 18,
    layoutType: 'rect_bridge',
    nodes: {
      d: { x: 270, y: 52 },
      a: { x: 115, y: 225 },
      b: { x: 270, y: 225 },
      c: { x: 425, y: 225 },
    },
    nodeLabelOffset: {
      d: { x: 0, y: -14 },
      a: { x: -18, y: 5 },
      b: { x: 12, y: 16 },
      c: { x: 18, y: 5 },
    },
    branches: [
      { id: 1, from: 'c', to: 'b', labelSide: 1 },
      {
        id: 2, from: 'd', to: 'b',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'from',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'd', to: 'a',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'from',
        waypoints: [{ x: 115, y: 52 }], jLoopSide: -1,
      },
      { id: 4, from: 'a', to: 'b', labelSide: -1 },
      {
        id: 5, from: 'a', to: 'c',
        waypoints: [{ x: 115, y: 300 }, { x: 425, y: 300 }], labelSide: 1,
      },
      {
        id: 6, from: 'd', to: 'c',
        waypoints: [{ x: 425, y: 52 }], labelSide: 1,
      },
    ],
  },

  // Рис. 19 (стр. 6-7): треугольник a-c-b + центр d; активные: R1(c->d), R3(b->a); I1: c->d
  19: {
    figure: 19,
    layoutType: 'triangle_star',
    nodes: {
      a: { x: 260, y: 40 },
      c: { x: 72, y: 295 },
      b: { x: 448, y: 295 },
      d: { x: 260, y: 205 },
    },
    nodeLabelOffset: {
      a: { x: 14, y: -6 },
      c: { x: -18, y: 12 },
      b: { x: 18, y: 12 },
      d: { x: 0, y: 20 },
    },
    branches: [
      {
        id: 1, from: 'c', to: 'd',
        eIdx: 1, eDir: 1, jIdx: 1, jDir: 1, midNode: 'n', resistorSide: 'to',
        jLoopSide: -1,
      },
      { id: 2, from: 'a', to: 'c', labelSide: -1 },
      {
        id: 3, from: 'b', to: 'a',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'm', resistorSide: 'to',
        jLoopSide: 1,
      },
      { id: 4, from: 'a', to: 'd', labelSide: 1 },
      { id: 5, from: 'd', to: 'b', labelSide: 1 },
      { id: 6, from: 'c', to: 'b', labelSide: -1 },
    ],
  },

  // Рис. 20 (стр. 6-7): ромб a(верх)-d(лево)-b(право)-c(низ) + нижняя ветвь R1(d->b); активные: R2(c->d), R3(b->a); I1: d->b
  20: {
    figure: 20,
    layoutType: 'diamond_outer',
    nodes: {
      a: { x: 260, y: 42 },
      d: { x: 115, y: 145 },
      b: { x: 405, y: 145 },
      c: { x: 260, y: 245 },
    },
    nodeLabelOffset: {
      a: { x: 0, y: -14 },
      d: { x: -18, y: 5 },
      b: { x: 18, y: 5 },
      c: { x: -14, y: 14 },
    },
    branches: [
      {
        id: 1, from: 'd', to: 'b',
        waypoints: [{ x: 115, y: 300 }, { x: 405, y: 300 }], labelSide: 1,
      },
      {
        id: 2, from: 'c', to: 'd',
        eIdx: 2, eDir: 1, jIdx: 2, jDir: 1, midNode: 'm', resistorSide: 'to',
        jLoopSide: -1,
      },
      {
        id: 3, from: 'b', to: 'a',
        eIdx: 3, eDir: 1, jIdx: 3, jDir: 1, midNode: 'n', resistorSide: 'to',
        jLoopSide: 1,
      },
      { id: 4, from: 'a', to: 'c', labelSide: 1 },
      { id: 5, from: 'a', to: 'd', labelSide: -1 },
      { id: 6, from: 'b', to: 'c', labelSide: 1 },
    ],
  },
};

export function getCircuitTopology(figure: number): CircuitTopology {
  return CIRCUIT_TOPOLOGIES[figure] || CIRCUIT_TOPOLOGIES[1];
}
