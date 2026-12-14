/* ============================================================
 * 在线配置 · 中英文字面
 * 数据本身（型号、价格、尺寸）来自 configurator.ts；
 * 这里只补界面与配置项名称，英文缺失时回退中文。
 * ============================================================ */
export type Bi = { zh: string; en: string };

const b = (zh: string, en: string): Bi => ({ zh, en });

export const CFG_I18N = {
  ui: {
    crumb: b('在线配置', 'Configurator'),
    title: b('在线配置', 'Build your unit'),
    intro: b(
      '选系列与宽度，勾选升级和加配，实时查看美元出厂价，并导出 A4 配置单图片。',
      'Choose a series and width, add upgrades and extras, see the factory price in USD live, and export an A4 configuration sheet.'
    ),
    step1: b('系列与宽度', 'Series & width'),
    step1Note: b('先选系列，再选具体宽度；宽度决定主体尺寸与基础价。', 'Pick a series, then a width. Width drives dimensions and the base price.'),
    step2: b('配置项', 'Configuration'),
    step2Note: b('标配已含；升级与加配可选，选装价格以最终确认为准。', 'Standard items are included. Upgrades and extras are optional; option pricing is confirmed on order.'),
    step3: b('总价与配置单', 'Total & sheet'),
    family: b('系列', 'Series'),
    width: b('宽度', 'Width'),
    grill: b('烧烤炉', 'Grill'),
    upgrades: b('升级配置', 'Upgrades'),
    extras: b('加配项目', 'Extras'),
    countertop: b('操作台面', 'Countertop'),
    included: b('本型号标配', 'Included as standard'),
    includedCount: b('项', 'items'),
    standard: b('已标配', 'Included'),
    available: b('可加装', 'Available'),
    confirm: b('以最终确认为准', 'Confirmed on order'),
    notIncluded: b('本型号不含', 'Not on this model'),
    selected: b('已选', 'Selected'),
    notSelected: b('未选', 'Not selected'),
    none: b('未选择', 'None selected'),
    base: b('整机', 'Base unit'),
    total: b('产品总价', 'Total'),
    priceNote: b('美元出厂价 · 不含税费、运费与安装', 'Factory price in USD · tax, freight and installation excluded'),
    export: b('导出配置单图片', 'Export sheet image'),
    exportNote: b('导出为 A4 竖版 PNG，可直接打印、保存或转发。', 'Exports an A4 portrait PNG, ready to print, save or share.'),
    modelSpec: b('本型号参数', 'Model specification'),
    actuator: b('推杆工艺', 'Actuator'),
    weight: b('整机重量', 'Net weight'),
    gross: b('打包重量', 'Gross weight'),
    dims: b('主体尺寸', 'Dimensions'),
    packing: b('包装尺寸', 'Crate size'),
    sheetTitle: b('配置单预览', 'Configuration sheet'),
    sheetPreviewNote: b('A4 竖版 · 高清 PNG', 'A4 portrait · high-resolution PNG'),
    generated: b('生成时间', 'Generated'),
    configNo: b('配置编号', 'Configuration No.'),
    model: b('型号', 'Model'),
    sheetIncluded: b('标准配置', 'Standard'),
    sheetUpgrades: b('升级配置', 'Upgrades'),
    sheetExtras: b('额外加配', 'Extras'),
    sheetCountertop: b('材质', 'Materials'),
    sheetTotal: b('产品总价', 'Total'),
    contact: b('联系方式', 'Contact'),
    close: b('关闭', 'Close'),
    download: b('下载 PNG', 'Download PNG'),
    noPrice: b('以最终确认为准', 'Final pricing on confirmation'),
    includedShort: b('已标配', 'Included'),
    shell: b('外壳 / 内柜', 'Shell / cabinets'),
    dimTitle: b('尺寸示意', 'Dimensions'),
    dimNote: b('示意尺寸，最终以确认图纸为准', 'Indicative dimensions; final drawing confirmed on order'),
    dimFront: b('正视', 'Front'),
    dimSide: b('侧视', 'Side'),
    dimOverall: b('主体尺寸', 'Overall size'),
    dimClosed: b('收合尺寸', 'Closed size'),
    dimOpenHeight: b('展开高度', 'Open height'),
    dimCounter: b('台面离地高度', 'Countertop height'),
    dimCanopy: b('顶篷展开进深', 'Canopy projection'),
    dimInner: b('内部可用宽度', 'Internal usable width'),
    dimInnerShort: b('内宽', 'Internal'),
    dimNet: b('净重', 'Net weight'),
    dimGross: b('毛重', 'Gross weight'),
    dimCarton: b('包装尺寸', 'Crate size'),
    dimWidth: b('总宽', 'Overall width'),
    dimDepth: b('总深', 'Overall depth'),
    dimHeight: b('总高', 'Overall height'),
    dimOpen: b('展开', 'Open'),
    dimCounterShort: b('台面', 'Counter'),
    dimPacking: b('装箱', 'Packing'),
    dimCrateL: b('外箱长', 'Crate length'),
    dimCrateW: b('外箱宽', 'Crate width'),
    dimCrateH: b('外箱高', 'Crate height'),
    shareNote: b('本配置单用于配置确认与初步报价，不构成合同要约。', 'This sheet records the selected configuration and an indicative price. It is not a contractual offer.')
  },
  families: {
    gen2: { tag: b('表面安装推杆 · 0.96 m 深', 'Surface-mounted actuators · 0.96 m deep') },
    gen3: { tag: b('暗装内嵌推杆 · 0.73 m 深', 'Concealed actuators · 0.73 m deep') },
    fold: { tag: b('收合高度 1.16 m', 'Folds to 1.16 m') },
    simple: { tag: b('开放框架 · 平顶', 'Open frame · flat top') }
  },
  styles: {
    缩小款: b('缩小款', 'Compact'),
    标准款: b('标准款', 'Standard'),
    旗舰款: b('旗舰款', 'Flagship'),
    露台款: b('露台款', 'Terrace')
  },
  actuator: {
    'surface-twin': b('表面安装双电动推杆', 'Twin surface-mounted actuators'),
    'concealed-twin': b('暗装内嵌双电动推杆', 'Twin concealed actuators'),
    'none-shell': b('无推杆（仅壳体、台面、烤炉）', 'No actuators (shell, worktop and grill only)'),
    twin: b('双电动推杆', 'Twin electric actuators'),
    'no-lift': b('无举升', 'No lift')
  },
  cats: {
    基础: b('基础', 'Base'),
    电器: b('电器', 'Appliances')
  },
  included: {
    '外壳/内壳': b('外壳/内壳', 'Shell / inner shell'),
    豪华氛围照明系统: b('豪华氛围照明系统', 'Premium ambient lighting'),
    户外防水设计: b('户外防水设计', 'Weatherproof construction'),
    厨房专用配电箱: b('厨房专用配电箱', 'Dedicated kitchen power box'),
    内部水路集成: b('内部水路集成', 'Integrated plumbing'),
    灯光调理架: b('灯光调理架', 'Lit prep shelf'),
    铝合金置物架: b('铝合金置物架', 'Aluminium storage shelf'),
    镜面开关: b('镜面开关', 'Mirrored switch'),
    筒灯照明: b('筒灯照明', 'Downlights'),
    地柜插座预留: b('地柜插座预留', 'Base-cabinet power provision'),
    操作台面: b('操作台面', 'Countertop'),
    水槽: b('水槽', 'Sink'),
    吊柜: b('吊柜', 'Wall cabinet'),
    橱柜: b('橱柜', 'Base cabinets'),
    吊装环: b('吊装环', 'Lifting rings'),
    支撑腿: b('支撑腿', 'Support legs'),
    万向轮: b('万向轮', 'Castors'),
    烧烤炉: b('烧烤炉', 'Grill'),
    插座: b('插座', 'Sockets'),
    音响: b('音响', 'Bluetooth audio'),
    小冰箱: b('小冰箱', 'Fridge'),
    嵌入式电磁炉: b('嵌入式电磁炉', 'Built-in induction hob'),
    油烟机: b('油烟机', 'Range hood')
  },
  specs: {
    不锈钢板: b('不锈钢板', 'Stainless steel'),
    '普通照明+顶部氛围灯': b('普通照明+顶部氛围灯', 'Standard lighting + top ambient strip'),
    '✓': b('标配', 'Included'),
    '304不锈钢台面/岩板台面': b('304不锈钢台面/岩板台面', '304 stainless / sintered stone'),
    '304不锈钢台面/石英石台面': b('304不锈钢台面/石英石台面', '304 stainless / quartz'),
    '吊装环X4': b('吊装环X4', '4 × lifting rings'),
    '可调节高度的支撑腿X4': b('可调节高度的支撑腿X4', '4 × height-adjustable legs'),
    '万向带刹车承重轮X4': b('万向带刹车承重轮X4', '4 × braked castors'),
    '可视烤炉（默认四头）': b('可视烤炉（默认四头）', 'Window grill (4-burner default)'),
    '轨道插座/普通插座': b('轨道插座/普通插座', 'Track / standard sockets'),
    '滑动轨道插座/普通插座': b('滑动轨道插座/普通插座', 'Sliding track / standard sockets'),
    '嵌入式蓝牙音响+液晶旋钮控制面板': b(
      '嵌入式蓝牙音响+液晶旋钮控制面板',
      'Built-in Bluetooth audio + LCD knob panel'
    ),
    '304不锈钢台面': b('304不锈钢台面', '304 stainless steel'),
    顶部边缘氛围灯: b('顶部边缘氛围灯', 'Top-edge ambient light')
  },
  grillNames: {
    4: b('标配四头', '4-burner standard'),
    5: b('五头烤炉', '5-burner grill'),
    6: b('六头烤炉', '6-burner grill')
  },
  grillNotes: {
    '可视烤炉 · 四头': b('可视烤炉 · 四头', 'Window grill · 4 burners'),
    '同款可视烤炉，仅头数不同': b('同款可视烤炉，仅头数不同', 'Same window grill, burner count only')
  },
  upgrades: {
    tv: b('电视机', 'Television'),
    basket: b('电动拉篮', 'Electric pull-down basket'),
    sideBurner: b('燃气边炉', 'Gas side burner'),
    ceramicOven: b('陶瓷烤炉', 'Ceramic oven'),
    pizzaOven: b('披萨炉', 'Pizza oven'),
    griddle: b('铁板', 'Griddle'),
    teppanyaki: b('铁板烧', 'Teppanyaki')
  },
  upgradeNotes: {
    含安装支架: b('含安装支架', 'Includes mounting bracket'),
    吊柜内电动升降: b('吊柜内电动升降', 'Power lift inside wall cabinet'),
    台面独立燃气灶: b('台面独立燃气灶', 'Freestanding gas hob on countertop'),
    台面陶瓷炉体: b('台面陶瓷炉体', 'Ceramic oven on countertop'),
    台面披萨炉: b('台面披萨炉', 'Pizza oven on countertop'),
    台面铁板: b('台面铁板', 'Griddle plate on countertop'),
    台面铁板烧: b('台面铁板烧', 'Teppanyaki plate on countertop')
  },
  extras: {
    fridge: b('冷藏冰箱', 'Fridge'),
    hood: b('油烟机', 'Range hood'),
    induction: b('嵌入式电磁炉', 'Built-in induction hob'),
    hotpot: b('地锅', 'Built-in wok'),
    starRoof: b('星空顶', 'Star ceiling')
  },
  extraNotes: {
    '规格 475 × 470 × 635 mm': b('规格 475 × 470 × 635 mm', '475 × 470 × 635 mm'),
    大吸力低噪: b('大吸力低噪', 'High extraction, low noise'),
    嵌入式单头电磁炉: b('嵌入式单头电磁炉', 'Built-in single-zone induction'),
    '适用于金属面板、上掀门': b('适用于金属面板、上掀门', 'For metal panels and lift-up doors')
  },
  status: {
    included: b('已标配', 'Included'),
    available: b('可加装', 'Available'),
    'available-range': b('全系可选', 'Available across the range'),
    confirm: b('以最终确认为准', 'Confirmed on order')
  },
  countertops: {
    '304': b('304 不锈钢台面', '304 stainless steel'),
    sintered: b('岩板台面', 'Sintered stone'),
    quartz: b('石英石台面', 'Quartz')
  }
};
