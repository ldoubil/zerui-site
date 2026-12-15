/**
 * 配置差异矩阵 · 来源：2026 配置差异 PPT
 * 只维护「有哪些配置」的布尔值，页面自动生成对比表。
 */
export type FeatureKey =
  | 'actuator'
  | 'lighting'
  | 'water'
  | 'electrics'
  | 'worktop'
  | 'sink'
  | 'baseCabinet'
  | 'wallCabinet'
  | 'fridge'
  | 'induction'
  | 'hood'
  | 'audio'
  | 'liftingEyes';

export const featureDefs: { key: FeatureKey; zh: string; en: string }[] = [
  { key: 'actuator', zh: '电动推杆', en: 'Electric actuators' },
  { key: 'lighting', zh: '氛围照明', en: 'Ambient lighting' },
  { key: 'water', zh: '内部水路', en: 'Plumbed water' },
  { key: 'electrics', zh: '专用配电箱', en: 'Power distribution' },
  { key: 'worktop', zh: '304 不锈钢台面', en: '304 worktop' },
  { key: 'sink', zh: '水槽', en: 'Sink' },
  { key: 'baseCabinet', zh: '地柜 / 收纳', en: 'Base cabinets' },
  { key: 'wallCabinet', zh: '吊柜', en: 'Wall units' },
  { key: 'fridge', zh: '嵌入式冰箱', en: 'Fridge' },
  { key: 'induction', zh: '嵌入式电磁炉', en: 'Induction hob' },
  { key: 'hood', zh: '抽油烟机', en: 'Range hood' },
  { key: 'audio', zh: '蓝牙音响', en: 'Bluetooth audio' },
  { key: 'liftingEyes', zh: '吊装环', en: 'Lifting eyes' }
];

export type ConfigModel = {
  id: string;
  familyId: string;
  familyZh: string;
  familyEn: string;
  model: string;
  include: FeatureKey[];
};

const base = ['lighting', 'water', 'electrics', 'worktop', 'sink', 'baseCabinet', 'fridge', 'hood', 'audio'] as FeatureKey[];

export const configModels: ConfigModel[] = [
  {
    id: 'gen2-2250',
    familyId: 'gen2',
    familyZh: '二代',
    familyEn: '2nd Gen',
    model: '2250',
    include: [...base, 'actuator', 'liftingEyes']
  },
  {
    id: 'gen2-2850',
    familyId: 'gen2',
    familyZh: '二代',
    familyEn: '2nd Gen',
    model: '2850',
    include: [...base, 'actuator', 'liftingEyes', 'wallCabinet', 'induction']
  },
  {
    id: 'gen2-3500',
    familyId: 'gen2',
    familyZh: '二代',
    familyEn: '2nd Gen',
    model: '3500',
    include: [...base, 'actuator', 'liftingEyes', 'wallCabinet', 'induction']
  },
  {
    id: 'gen3-2250',
    familyId: 'gen3',
    familyZh: '三代',
    familyEn: '3rd Gen',
    model: '2250',
    include: [...base, 'actuator', 'liftingEyes']
  },
  {
    id: 'gen3-2850',
    familyId: 'gen3',
    familyZh: '三代',
    familyEn: '3rd Gen',
    model: '2850',
    include: [...base, 'actuator', 'liftingEyes', 'wallCabinet', 'induction']
  },
  {
    id: 'gen3-3500',
    familyId: 'gen3',
    familyZh: '三代',
    familyEn: '3rd Gen',
    model: '3500',
    include: [...base, 'actuator', 'liftingEyes', 'wallCabinet', 'induction']
  },
  {
    id: 'fold-2250',
    familyId: 'fold',
    familyZh: '折叠款',
    familyEn: 'Foldable',
    model: '2250',
    include: ['worktop']
  },
  {
    id: 'fold-2850',
    familyId: 'fold',
    familyZh: '折叠款',
    familyEn: 'Foldable',
    model: '2850',
    include: [
      'actuator',
      'lighting',
      'water',
      'electrics',
      'worktop',
      'sink',
      'baseCabinet',
      'fridge',
      'induction',
      'audio'
    ]
  },
  {
    id: 'simple-2850',
    familyId: 'simple',
    familyZh: '简版',
    familyEn: 'Simple',
    model: '2850',
    include: ['lighting', 'water', 'electrics', 'worktop', 'sink', 'baseCabinet', 'fridge', 'induction']
  }
];

export const configFamilies = [
  { id: 'gen2', zh: '二代', en: '2nd Generation' },
  { id: 'gen3', zh: '三代', en: '3rd Generation' },
  { id: 'fold', zh: '折叠款', en: 'Foldable' },
  { id: 'simple', zh: '简版', en: 'Simple' }
];
