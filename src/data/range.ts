/**
 * 产品线数据 · 来源：ZeRui Outdoor Kitchen Catalogue 2026
 * 以后换型号 / 改价格 / 加系列，只改这个文件即可。
 * 价格单位为人民币（priceCNY / fromCNY），英文页美元由 src/lib/price.ts 折算。
 */
export type RangeModel = {
  model: string;
  styleZh: string;
  styleEn: string;
  size: string;
  /** 整机宽度 / 深度 / 高度（米），用于尺寸对比与装柜计算 */
  w: number;
  d: number;
  h: number;
  weight: number;
  carton: string;
  gross: number;
  priceCNY: number;
  image?: string;
};

export type RangeFamily = {
  id: string;
  no: string;
  nameZh: string;
  nameEn: string;
  tagZh: string;
  tagEn: string;
  image: string;
  fromCNY: number;
  descZh: string;
  descEn: string;
  featuresZh: string[];
  featuresEn: string[];
  models: RangeModel[];
};

export const rangeFamilies: RangeFamily[] = [
  {
    id: 'gen2',
    no: '01',
    nameZh: '二代',
    nameEn: '2nd Generation',
    tagZh: '外置推杆 · 0.96 m 深',
    tagEn: 'Surface actuators · 0.96 m deep',
    image: '/images/catalogue/family-1.webp',
    fromCNY: 27000,
    descZh: '外置推杆、四个吊装点、更深的顶篷挑檐。三种宽度覆盖 2.25–3.50 m 的露台动线。',
    descEn:
      'Surface-mounted actuators, four lifting eyes and a deeper canopy overhang. Three widths cover a terrace run from 2.25 to 3.50 m.',
    featuresZh: ['304 台面、烤炉、水槽、油烟机、冰箱与音响', '2850 / 3500 增加吊柜与嵌入式电磁炉', '合上即运输状态'],
    featuresEn: [
      '304 worktop, grill, sink, hood, fridge and audio',
      '2850 and 3500 add wall units and induction',
      'Closed roof doubles as the transport position'
    ],
    models: [
      { model: '2250', styleZh: '缩小款', styleEn: 'Compact', size: '2.25 × 0.96 × 2.30 m', w: 2.25, d: 0.96, h: 2.3, weight: 670, carton: '2.33 × 1.04 × 2.54 m', gross: 780, priceCNY: 27000 },
      { model: '2850', styleZh: '标准款', styleEn: 'Standard', size: '2.85 × 0.96 × 2.30 m', w: 2.85, d: 0.96, h: 2.3, weight: 820, carton: '2.93 × 1.04 × 2.50 m', gross: 980, priceCNY: 30000 },
      { model: '3500', styleZh: '旗舰款', styleEn: 'Flagship', size: '3.50 × 0.96 × 2.30 m', w: 3.5, d: 0.96, h: 2.3, weight: 1000, carton: '3.58 × 1.04 × 2.50 m', gross: 1170, priceCNY: 36000 }
    ]
  },
  {
    id: 'gen3',
    no: '02',
    nameZh: '三代',
    nameEn: '3rd Generation',
    tagZh: '隐藏推杆 · 0.73 m 深',
    tagEn: 'Concealed actuators · 0.73 m deep',
    image: '/images/catalogue/family-6.webp',
    fromCNY: 28000,
    descZh: '推杆隐藏，机身浅 23 cm，占用更少露台面积；宽度与开合方式不变。',
    descEn:
      'Concealed actuators and a 23 cm shallower body, so the unit takes less of the terrace floor. Same widths, same opening action.',
    featuresZh: ['两组电动推杆，后铰链抬起顶篷', '2250 不含吊柜与电磁炉', '2850 / 3500 增加吊柜与电磁炉'],
    featuresEn: [
      'Two electric actuators lift the roof on a rear hinge',
      '2250 comes without wall units or induction',
      '2850 and 3500 add wall units and induction'
    ],
    models: [
      { model: '2250', styleZh: '缩小款', styleEn: 'Compact', size: '2.25 × 0.73 × 2.28 m', w: 2.25, d: 0.73, h: 2.28, weight: 650, carton: '2.33 × 0.78 × 2.46 m', gross: 760, priceCNY: 28000 },
      { model: '2850', styleZh: '标准款', styleEn: 'Standard', size: '2.85 × 0.73 × 2.28 m', w: 2.85, d: 0.73, h: 2.28, weight: 800, carton: '2.93 × 0.78 × 2.46 m', gross: 900, priceCNY: 31000 },
      { model: '3500', styleZh: '旗舰款', styleEn: 'Flagship', size: '3.50 × 0.73 × 2.28 m', w: 3.5, d: 0.73, h: 2.28, weight: 900, carton: '3.58 × 0.78 × 2.46 m', gross: 1030, priceCNY: 37000 }
    ]
  },
  {
    id: 'fold',
    no: '03',
    nameZh: '折叠款',
    nameEn: 'Foldable',
    tagZh: '收合高度 1.16 m',
    tagEn: '1.16 m closed height',
    image: '/images/catalogue/family-7.webp',
    fromCNY: 20000,
    descZh: '收合高度降到 1.16 m，运输更扁、装柜更密，展开后仍是同样的操作高度。',
    descEn:
      'The foldable family drops the closed height to 1.16 m. It travels flatter and loads denser, then opens to the same working height.',
    featuresZh: ['40 尺柜可装 30 台 2250', '2250 出货含壳体、台面与烤炉', '2850 增加水槽、电磁炉、冰箱与音响'],
    featuresEn: [
      'A 40 ft container takes 30 units of the 2250',
      '2250 ships as shell, worktop and grill',
      '2850 adds sink, induction, fridge and audio'
    ],
    models: [
      { model: '2250', styleZh: '缩小款', styleEn: 'Compact', size: '2.24 × 0.73 × 1.16 m', w: 2.24, d: 0.73, h: 1.16, weight: 530, carton: '2.28 × 0.77 × 1.25 m', gross: 600, priceCNY: 20000 },
      { model: '2850', styleZh: '标准款', styleEn: 'Standard', size: '2.85 × 0.73 × 1.16 m', w: 2.85, d: 0.73, h: 1.16, weight: 700, carton: '2.90 × 0.77 × 1.25 m', gross: 780, priceCNY: 25000 }
    ]
  },
  {
    id: 'simple',
    no: '04',
    nameZh: '简版',
    nameEn: 'Simple',
    tagZh: '开放框架 · 2.85 m',
    tagEn: 'Open pergola · 2.85 m',
    image: '/images/catalogue/family-13.webp',
    fromCNY: 25000,
    descZh: '开放框架配平顶，没有封闭顶篷与升降结构，适合有顶庭院与避风露台。',
    descEn:
      'An open pergola over a counter run. No enclosed roof and no lift, so the kitchen stays open on both sides — for covered patios and sheltered terraces.',
    featuresZh: ['四根立柱与平顶，长边开放', '304 台面、水槽、柜体、双燃料烤炉与冰箱', '不含油烟机、吊柜与音响'],
    featuresEn: [
      'Four posts and a flat roof, open on the long sides',
      '304 worktop, sink, cabinets, dual-fuel grill and fridge',
      'No hood, wall units or audio'
    ],
    models: [
      { model: '2850', styleZh: '露台款', styleEn: 'Terrace', size: '2.85 × 0.91 × 2.37 m', w: 2.85, d: 0.91, h: 2.37, weight: 600, carton: '2.93 × 1.12 × 2.47 m', gross: 700, priceCNY: 25000 }
    ]
  }
];

export const rangeModels = rangeFamilies.flatMap((family) =>
  family.models.map((model) => ({ ...model, family }))
);

/* ---------- 集装箱装载计算 ---------- */
export type ContainerSpec = {
  id: '40HQ' | '20GP';
  nameZh: string;
  nameEn: string;
  L: number;
  W: number;
  H: number;
};

export const containers: ContainerSpec[] = [
  { id: '40HQ', nameZh: '40 尺高柜', nameEn: '40 ft High-Cube', L: 12.03, W: 2.35, H: 2.69 },
  { id: '20GP', nameZh: '20 尺普柜', nameEn: '20 ft Standard', L: 5.9, W: 2.35, H: 2.39 }
];

const GAP = 0.04;

export type PackResult = {
  count: number;
  nx: number;
  ny: number;
  layers: number;
  a: number;
  b: number;
  util: number;
  positions: { x: number; y: number; z: number }[];
};

/** 贪心算法：尝试水平旋转 90°，比较两种朝向与堆叠层数，取最大装载量 */
export function packModel(model: { w: number; d: number; h: number }, container: ContainerSpec): PackResult {
  const orientations: [number, number][] = [
    [model.w, model.d],
    [model.d, model.w]
  ];

  let best = { count: 0, nx: 0, ny: 0, layers: 0, a: 0, b: 0 };

  for (const [a, b] of orientations) {
    const nx = Math.floor((container.L + GAP) / (a + GAP));
    const ny = Math.floor((container.W + GAP) / (b + GAP));
    const layers = Math.floor((container.H + GAP) / (model.h + GAP));
    if (nx <= 0 || ny <= 0 || layers <= 0) continue;
    const count = nx * ny * layers;
    if (count > best.count) best = { count, nx, ny, layers, a, b };
  }

  const positions: PackResult['positions'] = [];
  for (let l = 0; l < best.layers; l++) {
    for (let j = 0; j < best.ny; j++) {
      for (let i = 0; i < best.nx; i++) {
        positions.push({
          x: +(best.a / 2 + i * (best.a + GAP)).toFixed(3),
          y: +(model.h / 2 + l * (model.h + GAP)).toFixed(3),
          z: +(best.b / 2 + j * (best.b + GAP)).toFixed(3)
        });
      }
    }
  }

  const containerVol = container.L * container.W * container.H;
  const util = containerVol > 0 ? (best.count * model.w * model.d * model.h) / containerVol : 0;

  return { ...best, util: +util.toFixed(3), positions };
}

