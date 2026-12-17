/**
 * 场景方案内容：面向民宿、露营地、别墅庭院与商业项目的户外厨房配置说明。
 * 页面只从本文件读取文案，中文与英文同源；数据均来自现有产品资料与工厂事实，
 * 不写没有依据的案例、认证或承诺。
 */
import { images } from '../lib/images';

export interface SolutionPoint {
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
}

export interface SolutionRecommend {
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  href: string;
  linkZh: string;
  linkEn: string;
}

export interface SolutionFaq {
  id: string;
  q: { zh: string; en: string };
  a: { zh: string; en: string };
}

export interface SolutionLink {
  zh: string;
  en: string;
  href: string;
}

export interface Solution {
  slug: string;
  no: string;
  nameZh: string;
  nameEn: string;
  titleZh: string;
  titleEn: string;
  metaTitleZh: string;
  metaTitleEn: string;
  metaDescZh: string;
  metaDescEn: string;
  ledeZh: string;
  ledeEn: string;
  badges: { zh: string; en: string }[];
  image: keyof typeof images;
  imageAltZh: string;
  imageAltEn: string;
  imageCaptionZh: string;
  imageCaptionEn: string;
  introZh: string[];
  introEn: string[];
  needs: SolutionPoint[];
  recommends: SolutionRecommend[];
  config: SolutionPoint[];
  site: SolutionPoint[];
  faq: SolutionFaq[];
  related: SolutionLink[];
}

export const solutions: Solution[] = [
  {
    slug: 'homestay',
    no: '01',
    nameZh: '民宿与农家乐',
    nameEn: 'Homestays & Farm Stays',
    titleZh: '民宿与农家乐户外厨房方案',
    titleEn: 'Outdoor Kitchen for Homestays & Farm Stays',
    metaTitleZh: '民宿户外厨房方案：烧烤区、公共厨房与庭院餐厨配置｜ZERUI 泽锐',
    metaTitleEn: 'Outdoor Kitchen for Homestays, Guesthouses & Farm Stays | ZERUI',
    metaDescZh:
      '面向民宿、农家乐与客栈的户外厨房方案：说明整机与模块怎么选、烤炉水槽冰箱怎么配、220V 水电与排水预留、防雨防锈与维护要点。',
    metaDescEn:
      'Outdoor kitchens for homestays, guesthouses and farm stays: layouts, equipment, 220V utilities, drainage, canopy cover and maintenance.',
    ledeZh:
      '民宿的户外厨房既要好用，也要好管：客人自助操作要简单，旺季连续使用要耐得住，淡季闲置也不能生锈、发霉。',
    ledeEn:
      'A guesthouse outdoor kitchen has to be easy for guests and easy to manage: simple to operate, durable through peak season, and still sound after a quiet winter.',
    badges: [
      { zh: '1 台起订', en: '1 unit minimum' },
      { zh: '标准配置约 30 天', en: 'About 30 days standard' },
      { zh: '按图纸定制', en: 'Made to drawings' },
    ],
    image: 'project01',
    imageAltZh: '夜晚亮灯的 ZERUI 户外厨房，位于庭院木围栏旁',
    imageAltEn: 'A lit ZERUI outdoor kitchen beside a timber fence at night',
    imageCaptionZh: '带顶篷的整机方案：展开即可遮雨遮阳',
    imageCaptionEn: 'A complete outdoor kitchen with canopy: opens for rain and sun cover',
    introZh: [
      '民宿、农家乐与客栈增加户外餐厨或烧烤区，通常不是为了堆设备，而是给住客一个愿意停留、愿意拍照、愿意二次消费的公共空间。它要同时满足三件事：厨房功能完整、客人不需要培训就会用、保洁与维护足够省心。',
      '我们通常建议从一套完整的户外厨房开始：工厂把柜体、台面、烤炉、水槽、冰箱与照明整合在同一结构里，展开顶篷即可遮雨遮阳；现场只需要硬化基础与水电接入。如果场地通道较窄，或打算分期投入，再考虑模块化或简版。',
    ],
    introEn: [
      'A guesthouse, farm stay or small inn adds an outdoor cooking area to give guests a place to linger, take photos and spend a little more — not to stack up equipment. It has to do three things at once: work as a complete kitchen, be obvious enough for guests to use without a briefing, and stay easy to clean and maintain.',
      'We usually recommend starting with a complete outdoor kitchen: cabinets, worktop, grill, sink, fridge and lighting are built into one structure, and the canopy opens for rain and sun cover. On site you only need a hard base and utility connections. If access is narrow or the investment is phased, look at modular systems or the open-frame Simple model instead.',
    ],
    needs: [
      {
        titleZh: '自助操作要简单',
        titleEn: 'Simple for guests',
        descZh:
          '设备按清洗、备餐、烹饪的顺序排布，常用功能集中在一臂之内；交付时把开关、插座与清洁方式一次说明清楚。',
        descEn:
          'Equipment follows the order of washing, preparation and cooking, with everyday functions within arm’s reach. Switches, sockets and cleaning are explained once at handover.',
      },
      {
        titleZh: '抗高频与抗天气',
        titleEn: 'Built for frequent use and weather',
        descZh:
          '304 不锈钢柜体与台面耐刮、易清洁；带顶篷的整机在雨天也能继续使用，沿海与潮湿场地按环境增加清洁频率。',
        descEn:
          '304 stainless steel cabinets and worktops resist scratches and clean down easily. An outdoor kitchen with a canopy stays usable in rain; coastal and humid sites need more frequent cleaning.',
      },
      {
        titleZh: '夜间与氛围',
        titleEn: 'Evening lighting and atmosphere',
        descZh:
          '顶篷内的操作照明让晚上也能看清台面；二代、三代与部分配置包含音响，公共区的音量与时段可以在运营中管理。',
        descEn:
          'Lighting under the canopy keeps the worktop visible after dark. The 2nd and 3rd Generation models and some configurations include audio, with volume and hours managed as part of operations.',
      },
      {
        titleZh: '好维护、好交接',
        titleEn: 'Easy to maintain and hand over',
        descZh:
          '按装箱单清点、按使用说明维护；保修 1 年并提供备件，易损件与清洁方式在交付时确认，减少旺季停用。',
        descEn:
          'Counted against the packing list and maintained from the instructions. A 1-year warranty and spare parts are provided, with wear items and cleaning agreed at handover to limit downtime.',
      },
    ],
    recommends: [
      {
        titleZh: '二代 / 三代户外厨房',
        titleEn: '2nd / 3rd Generation outdoor kitchen',
        descZh:
          '一体化完整配置，带可展开顶篷，台面、烤炉、水槽、冰箱与照明一次到位，适合作为民宿公共餐厨或烧烤区的主设备。',
        descEn:
          'A complete integrated unit with an opening canopy: worktop, grill, sink, fridge and lighting in one. A good main unit for a shared guest kitchen or barbecue area.',
        href: '/products/configuration/#gen2',
        linkZh: '查看二代与三代配置',
        linkEn: 'See 2nd and 3rd Generation',
      },
      {
        titleZh: '简版（开放框架）',
        titleEn: 'Simple open-frame model',
        descZh:
          '场地已有雨棚、屋檐或廊架时，不需要再买一套顶篷。2.85 m 台面含烤炉、水槽、柜体与冰箱，把预算集中在设备与台面上。',
        descEn:
          'For sites that already have a roof, eave or pergola, there is no need to pay for a second canopy. The 2.85 m run includes grill, sink, cabinets and fridge, keeping budget in equipment and worktop.',
        href: '/products/configuration/#simple',
        linkZh: '查看简版配置',
        linkEn: 'See the Simple model',
      },
      {
        titleZh: '模块化系统与折叠款',
        titleEn: 'Modular system or Foldable',
        descZh:
          '通道窄、需要上楼，或计划按客流分期增加设备时，模块化更灵活；折叠款收合高度 1.16 m，搬运与收纳更方便。',
        descEn:
          'Where access is narrow, stairs are involved or capacity is added in phases, modular is more flexible. The Foldable model closes to 1.16 m for easier moving and storage.',
        href: '/products/modular/',
        linkZh: '查看模块化系统',
        linkEn: 'See modular systems',
      },
    ],
    config: [
      {
        titleZh: '烹饪核心',
        titleEn: 'Cooking core',
        descZh:
          '烤炉按客群规模与菜单选择；是否加电磁炉、油烟机，取决于厨房是否贴近客房或室内空间。',
        descEn:
          'Choose the grill around guest numbers and the menu; whether to add induction or a hood depends on how close the kitchen sits to guest rooms or indoor space.',
      },
      {
        titleZh: '清洗与储存',
        titleEn: 'Washing and storage',
        descZh:
          '水槽、龙头、嵌入式冰箱与垃圾桶的位置，按备餐动线与保洁习惯确定，避免客人来回走动。',
        descEn:
          'Sink, tap, built-in fridge and bin positions follow the preparation flow and cleaning routine, so guests are not walking back and forth.',
      },
      {
        titleZh: '台面与外观',
        titleEn: 'Worktop and finish',
        descZh:
          '岩板、石英石更接近室内质感，304 不锈钢更耐候；外观可选拉丝本色或按色板喷涂，与建筑立面协调。',
        descEn:
          'Sintered stone and quartz read closer to an indoor kitchen; 304 stainless is more weather-tolerant. Brushed steel or a coated colour can be matched to the building.',
      },
      {
        titleZh: '照明与用电',
        titleEn: 'Lighting and power',
        descZh:
          '顶篷照明与操作照明分路控制；国内项目按 220V 预留，设备功率与回路在确认图纸时一并核对。',
        descEn:
          'Canopy and task lighting are switched separately. Domestic projects are prepared for 220V, with equipment loads and circuits checked on the approved drawings.',
      },
    ],
    site: [
      {
        titleZh: '基础',
        titleEn: 'Foundation',
        descZh:
          '平整、硬化的混凝土地面或稳定平台，承载力按整机重量（约 530–1000 kg，按型号）与使用荷载确认。',
        descEn:
          'A level, solid concrete slab or stable platform, sized for the unit weight (about 530–1000 kg by model) and the loads of use.',
      },
      {
        titleZh: '给排水',
        titleEn: 'Water and drainage',
        descZh:
          '水槽位置就近预留给水与排水；北方冬季需要做防冻处理，或按可排空的方式使用。',
        descEn:
          'Supply and drainage are prepared close to the sink position. Northern winters need frost protection or a drain-down routine.',
      },
      {
        titleZh: '燃气与电气',
        titleEn: 'Gas and electricity',
        descZh:
          '气源类型（天然气、液化气或电）按当地条件确认；燃气与电气接入由当地持证人员完成。',
        descEn:
          'Gas type (natural gas, LPG or electric) is confirmed for the site; gas and electrical connections are made by licensed local trades.',
      },
      {
        titleZh: '通道与吊装',
        titleEn: 'Access and lifting',
        descZh:
          '确认门洞、台阶、转角与叉车或吊车落点；通道不足时改用模块化交付。',
        descEn:
          'Check doorways, steps, corners and the forklift or crane landing position; where access is insufficient, switch to modular delivery.',
      },
    ],
    faq: [
      {
        id: 'homestay-form',
        q: {
          zh: '民宿户外厨房选整机还是模块？',
          en: 'Should a guesthouse choose a complete outdoor kitchen or modules?',
        },
        a: {
          zh: '通道允许、希望一次成型并减少现场施工，选整机；通道窄、需要分期或经常调整位置，选模块化或折叠款。最终按现场尺寸与确认图纸决定。',
          en: 'Where access allows and you want one finished unit with less site work, choose a complete outdoor kitchen. For narrow access, phased investment or frequent repositioning, choose modular or the Foldable model. The decision follows site dimensions and approved drawings.',
        },
      },
      {
        id: 'homestay-equipment',
        q: {
          zh: '一套民宿户外厨房通常包含哪些设备？',
          en: 'What equipment does a guesthouse outdoor kitchen usually include?',
        },
        a: {
          zh: '常见包含柜体、台面、烤炉、水槽与龙头、嵌入式冰箱、照明与储物；油烟机、电磁炉与音响按系列和配置不同，报价单会逐项列明包含与不含。',
          en: 'Typically cabinets, worktop, grill, sink and tap, built-in fridge, lighting and storage. Hoods, induction and audio vary by series and configuration, and the quotation lists what is included and excluded item by item.',
        },
      },
      {
        id: 'homestay-utilities',
        q: {
          zh: '民宿户外厨房需要提前准备哪些水电？',
          en: 'What utilities should be prepared for a guesthouse outdoor kitchen?',
        },
        a: {
          zh: '需要预留 220V 电源、给排水，以及按设备确定的燃气或电。接口位置按确认图纸预留，燃气与电气接入由当地持证人员完成。',
          en: 'Prepare a 220V supply, water and drainage, plus gas or power as the chosen equipment requires. Positions follow the approved drawings, and gas and electrical connections are made by licensed local trades.',
        },
      },
      {
        id: 'homestay-price',
        q: {
          zh: '民宿户外厨房的价格与交期大概怎样？',
          en: 'What do price and lead time look like for a guesthouse kitchen?',
        },
        a: {
          zh: '基础配置人民币两万元起，按系列、宽度与设备选配变化；标准配置生产约 30 天，1 件起订。运费与安装按项目地点和现场条件单独核算，以书面报价为准。',
          en: 'Base configurations start from CNY 20,000 and vary with series, width and equipment. Standard production takes about 30 days with a one-unit minimum. Freight and installation are quoted separately for the site, with the written quotation prevailing.',
        },
      },
    ],
    related: [
      { zh: '户外厨房价格与报价说明', en: 'Outdoor kitchen pricing explained', href: '/guides/price/' },
      { zh: '露营地户外厨房方案', en: 'Outdoor kitchens for campsites', href: '/solutions/camping/' },
      { zh: '安装前准备清单', en: 'Installation preparation checklist', href: '/resources/installation/' },
      { zh: '完整产品目录 2026', en: 'Full catalogue 2026', href: '/products/catalogue/' },
      { zh: '关于临沂工厂与专利', en: 'About our Linyi factory and patents', href: '/about/' },
    ],
  },
  {
    slug: 'camping',
    no: '02',
    nameZh: '露营地与户外基地',
    nameEn: 'Campsites & Outdoor Bases',
    titleZh: '露营地户外厨房方案',
    titleEn: 'Outdoor Kitchen for Campsites',
    metaTitleZh: '露营地户外厨房方案：公共烧烤区与共享厨房配置｜ZERUI 泽锐',
    metaTitleEn: 'Outdoor Kitchen for Campsites, Glamping & Outdoor Bases | ZERUI',
    metaDescZh:
      '面向露营地、营地酒店与户外基地的户外厨房方案：公共厨房与烧烤区怎么规划、电烤与燃气怎么选、地面基础、防雨防风与高频维护要点。',
    metaDescEn:
      'Outdoor kitchens for campsites, glamping sites and outdoor bases: shared cooking areas, power and gas choices, foundations, weather cover and maintenance.',
    ledeZh:
      '营地的厨房面对的是集中使用的旺季、说变就变的天气和高频保洁：设备要耐用，操作要直接，维护要简单。',
    ledeEn:
      'A campsite kitchen faces concentrated peak-season use, changeable weather and frequent cleaning: equipment has to last, operation has to be obvious and maintenance has to stay simple.',
    badges: [
      { zh: '集中或分散点位', en: 'Central or dispersed' },
      { zh: '1 台起订，可分期', en: 'Start with one unit' },
      { zh: '按现场条件选气源', en: 'Fuel chosen for the site' },
    ],
    image: 'heroNight',
    imageAltZh: '夜晚庭院中的多台 ZERUI 户外厨房与篝火',
    imageAltEn: 'Several ZERUI outdoor kitchens around a fire pit at night',
    imageCaptionZh: '公共烧烤区：多台组合或分期增加点位',
    imageCaptionEn: 'A shared barbecue area: several units or a phased roll-out',
    introZh: [
      '露营地的餐饮点通常有两种做法：一种是集中式公共厨房或烧烤区，靠近营地主路与服务台，取餐、清洗、丢垃圾都在一条动线上；另一种是分散在几个营位组团的小型点位，强调就近使用。前者管理效率高，后者体验更私密，也可以分期投入。',
      '营地往往没有室内厨房条件，甚至没有固定燃气。方案阶段要先确认电力和气源，再决定烤炉与设备的加热方式；结构上优先选择防雨、防风、易冲洗的方案，地面则根据木平台、碎石或硬地分别处理基础。',
    ],
    introEn: [
      'Campsite food areas usually follow one of two patterns: a central shared kitchen or barbecue area near the main path and service desk, with serving, washing and waste in one flow; or smaller units dispersed across camping clusters for closer use. Central is easier to manage; dispersed feels more private and can be rolled out in phases.',
      'Campsites often lack an indoor kitchen, and sometimes a fixed gas supply. Confirm power and fuel first, then decide how the grill and equipment are heated. Prefer structures that shed rain, handle wind and wash down easily, and prepare the base according to whether it sits on timber decking, gravel or hard ground.',
    ],
    needs: [
      {
        titleZh: '旺季高频使用',
        titleEn: 'Peak-season demand',
        descZh:
          '台面与柜体要耐刮、耐清洗；304 不锈钢适合长期户外使用，日常用清水与中性清洁剂即可打理。',
        descEn:
          'Worktops and cabinets need to resist scratches and repeated washing. 304 stainless suits long-term outdoor use and cleans with water and a mild detergent.',
      },
      {
        titleZh: '天气与遮雨',
        titleEn: 'Weather and cover',
        descZh:
          '可展开顶篷的整机在雨天仍能操作；已有大棚、廊架或雨棚的场地可选简版，把预算放在设备与台面上。',
        descEn:
          'An outdoor kitchen with an opening canopy stays usable in rain. Where a large shelter, pergola or roof already exists, the Simple open-frame model keeps budget in equipment and worktop.',
      },
      {
        titleZh: '气源与用电',
        titleEn: 'Fuel and power',
        descZh:
          '没有固定燃气的营地可选电烤或电磁设备，并按 220V 规划回路；使用液化气瓶时需预留通风、固定与存放位置。',
        descEn:
          'Sites without fixed gas can choose electric grilling or induction on 220V circuits. Where LPG cylinders are used, allow for ventilation, securing and storage.',
      },
      {
        titleZh: '分期投入与维护',
        titleEn: 'Phased investment and upkeep',
        descZh:
          '可以先配置一套主厨房，再按客流增加模块或点位；按装箱单清点、按说明清洁，淡季维护更轻松。',
        descEn:
          'Start with one main kitchen, then add modules or points as guest numbers grow. Count against the packing list and clean to the instructions to make off-season upkeep easier.',
      },
    ],
    recommends: [
      {
        titleZh: '折叠款户外厨房',
        titleEn: 'Foldable outdoor kitchen',
        descZh:
          '收合高度 1.16 m，运输与收纳方便，适合点位需要随季节调整或通道受限的营地；2250 出货含壳体、台面与烤炉。',
        descEn:
          'The Foldable closes to 1.16 m, easy to move and store where points change with the season or access is limited. The 2250 ships as shell, worktop and grill.',
        href: '/products/configuration/#fold',
        linkZh: '查看折叠款配置',
        linkEn: 'See the Foldable model',
      },
      {
        titleZh: '二代带顶篷户外厨房',
        titleEn: '2nd Generation outdoor kitchen with canopy',
        descZh:
          '展开即可遮雨遮阳，台面、烤炉、水槽、冰箱与照明一体，适合作为营地主公共厨房或烧烤区。',
        descEn:
          'Opens to cover rain and sun, with worktop, grill, sink, fridge and lighting integrated — suited to a main shared kitchen or barbecue area.',
        href: '/products/configuration/#gen2',
        linkZh: '查看二代配置',
        linkEn: 'See 2nd Generation',
      },
      {
        titleZh: '简版 / 模块化组合',
        titleEn: 'Simple or modular',
        descZh:
          '已有遮雨棚的场地选简版更直接；需要按多个营位分批布置、后期扩建，模块化系统更容易拆分运输与组合。',
        descEn:
          'Where a shelter already exists, the Simple model is the direct choice. For several camping clusters or later expansion, modular systems split for transport and combine easily.',
        href: '/products/modular/',
        linkZh: '查看模块化系统',
        linkEn: 'See modular systems',
      },
    ],
    config: [
      {
        titleZh: '加热方式',
        titleEn: 'Heat source',
        descZh:
          '燃气与电按营地条件选择，也可做组合；对应开孔、功率与通风要求在图纸确认。',
        descEn:
          'Choose gas or electric around what the site can supply, or combine both; cut-outs, loads and ventilation are confirmed on drawings.',
      },
      {
        titleZh: '清洗与垃圾',
        titleEn: 'Washing and waste',
        descZh:
          '水槽、台面长度与垃圾桶位置按客流峰值设计，让取餐、清洗、丢弃垃圾顺着一条动线完成。',
        descEn:
          'Sink, worktop length and bin positions are sized for peak flow so serving, washing and waste follow one route.',
      },
      {
        titleZh: '遮雨与照明',
        titleEn: 'Cover and lighting',
        descZh:
          '顶篷或固定雨棚与夜间照明一起规划，避免天黑后只靠场地路灯操作。',
        descEn:
          'Plan the canopy or fixed shelter together with night lighting, so cooking does not depend on distant site lamps after dark.',
      },
      {
        titleZh: '地面与固定',
        titleEn: 'Ground and fixing',
        descZh:
          '木平台需校核承载与防潮，碎石地需做硬化垫层，风大区域按图纸确认抗风固定方式。',
        descEn:
          'Timber decks need load and moisture checks, gravel needs a hard base layer, and windy sites need wind fixing confirmed on drawings.',
      },
    ],
    site: [
      {
        titleZh: '电力距离',
        titleEn: 'Power distance',
        descZh:
          '先确认营地配电到点位的距离与余量；电烤、电磁炉、冰箱与照明同时使用时，按总功率预留回路。',
        descEn:
          'Check the distance and spare capacity from the site distribution to the point. Size circuits for the combined load of grill, induction, fridge and lighting.',
      },
      {
        titleZh: '给排水条件',
        titleEn: 'Water and drainage',
        descZh:
          '没有固定给排水的点位，可按现场条件接临时水箱或只配操作台与烤炉；具体方式在方案阶段确认。',
        descEn:
          'Where fixed water and drainage are absent, a temporary tank or a worktop-and-grill-only setup can be agreed at planning stage.',
      },
      {
        titleZh: '液化气安全',
        titleEn: 'LPG safety',
        descZh:
          '使用液化气瓶时，气瓶存放、通风与固定按当地规定执行，接管由持证人员完成。',
        descEn:
          'Where LPG cylinders are used, storage, ventilation and securing follow local rules, with connections made by licensed personnel.',
      },
      {
        titleZh: '搬运与吊装',
        titleEn: 'Moving and lifting',
        descZh:
          '确认营地道路、卸货点与点位间通道；整机重约 530–1000 kg（按型号），需要叉车或吊车配合。',
        descEn:
          'Check site roads, the unloading point and routes between pitches. Units weigh about 530–1000 kg by model and need a forklift or crane.',
      },
    ],
    faq: [
      {
        id: 'camping-water',
        q: {
          zh: '露营地没有自来水怎么办？',
          en: 'What if the campsite has no mains water?',
        },
        a: {
          zh: '水槽可以按现场条件接临时水箱或拉水使用，也可以先只配操作台与烤炉；具体方案在图纸阶段确认。',
          en: 'The sink can run from a temporary tank or delivered water where conditions allow, or the unit can start with worktop and grill only. The arrangement is confirmed at drawing stage.',
        },
      },
      {
        id: 'camping-deck',
        q: {
          zh: '户外厨房能放在木平台上吗？',
          en: 'Can an outdoor kitchen sit on a timber deck?',
        },
        a: {
          zh: '可以，但要先确认平台承载与防潮；整机重量约 530–1000 kg（按型号），承载不足时需做独立硬化基础。',
          en: 'Yes, but check the deck’s load capacity and moisture protection first. Units weigh about 530–1000 kg by model; if capacity is short, build a separate hard base.',
        },
      },
      {
        id: 'camping-coastal',
        q: {
          zh: '海边或山区潮湿环境怎么防锈？',
          en: 'How do we prevent rust in coastal or damp mountain sites?',
        },
        a: {
          zh: '箱体与台面使用 304 不锈钢，但并非不生锈；海边盐雾和长期潮湿需要增加清水冲洗与擦干频率，并在图纸中注明防腐要求。',
          en: 'The body and worktop use 304 stainless steel, which is not rust-proof. Coastal salt and constant damp need more frequent rinsing and drying, with corrosion requirements noted on the drawings.',
        },
      },
      {
        id: 'camping-one-unit',
        q: {
          zh: '可以只买一台先试用吗？',
          en: 'Can we start with a single unit?',
        },
        a: {
          zh: '可以，1 件起订，标准配置生产约 30 天；后续可按同一规格补货，或增加模块与点位。',
          en: 'Yes. The minimum is one unit and standard production takes about 30 days; you can reorder the same specification later or add modules and further points.',
        },
      },
    ],
    related: [
      { zh: '户外厨房价格与报价说明', en: 'Outdoor kitchen pricing explained', href: '/guides/price/' },
      { zh: '民宿与农家乐户外厨房方案', en: 'Outdoor kitchens for homestays', href: '/solutions/homestay/' },
      { zh: '安装前准备清单', en: 'Installation preparation checklist', href: '/resources/installation/' },
      { zh: '完整产品目录 2026', en: 'Full catalogue 2026', href: '/products/catalogue/' },
      { zh: '关于临沂工厂与专利', en: 'About our Linyi factory and patents', href: '/about/' },
    ],
  },
  {
    slug: 'villa',
    no: '03',
    nameZh: '别墅庭院与自建房',
    nameEn: 'Villas, Courtyards & Terraces',
    titleZh: '别墅庭院与自建房户外厨房方案',
    titleEn: 'Outdoor Kitchen for Villas & Courtyards',
    metaTitleZh: '别墅庭院户外厨房方案：庭院烧烤区与露台厨房配置｜ZERUI 泽锐',
    metaTitleEn: 'Outdoor Kitchen for Villas, Courtyards & Terraces | ZERUI',
    metaDescZh:
      '面向别墅、自建房与顶层露台的户外厨房方案：按庭院尺寸选 2.25–3.50 m 宽度与进深，说明设备配置、台面材质、水电燃气预留与基础施工要点。',
    metaDescEn:
      'Outdoor kitchen options for villas, self-built houses and terraces: widths, depths, equipment, worktop materials, utilities and foundation preparation.',
    ledeZh:
      '庭院厨房要配合建筑、景观与一家人的使用习惯：尺寸合适、动线顺手、下雨能用，比堆设备更重要。',
    ledeEn:
      'A courtyard kitchen has to fit the house, the garden and how the family actually cooks: the right size, a sensible flow and rain cover matter more than a long equipment list.',
    badges: [
      { zh: '2.25–3.50 m 宽度', en: '2.25–3.50 m widths' },
      { zh: '304 不锈钢', en: '304 stainless steel' },
      { zh: '颜色按色板定制', en: 'Colours to sample' },
    ],
    image: 'islands',
    imageAltZh: '展开顶篷的不锈钢户外厨房，配烤炉、水槽与嵌入式冰箱',
    imageAltEn: 'A stainless steel outdoor kitchen with canopy open, grill, sink and built-in fridge',
    imageCaptionZh: '整机展开状态：操作台、设备与顶篷连成一体',
    imageCaptionEn: 'A complete outdoor kitchen opened: worktop, equipment and canopy in one unit',
    introZh: [
      '别墅与自建房的庭院空间通常更完整，但真正决定好不好用的是三件事：厨房放在庭院哪一侧、展开顶篷后会不会挡路、从室内端菜出来要走几步。我们建议先把场地尺寸与动线画出来，再定宽度、进深与设备位置。',
      '自建房项目还要考虑外立面的统一：拉丝不锈钢本色耐看、易修补，喷涂颜色可以贴近墙面或门窗；台面可选岩板、石英石或不锈钢，分别对应不同的触感、耐候性与清洁习惯。',
    ],
    introEn: [
      'Villas and self-built houses usually have more room, but three things decide how well the kitchen works: which side of the garden it sits on, whether the open canopy blocks the path, and how many steps it takes to carry food out from the house. Sketch the site dimensions and flow first, then set width, depth and equipment positions.',
      'Self-built projects also need to fit the façade. Brushed stainless is understated and easy to repair, while a coated colour can match walls or window frames. Worktops can be sintered stone, quartz or stainless, each with its own feel, weather resistance and cleaning routine.',
    ],
    needs: [
      {
        titleZh: '尺寸与动线贴合院子',
        titleEn: 'Sized to the courtyard',
        descZh:
          '2.25 / 2.85 / 3.50 m 宽度覆盖常见庭院与露台；0.96 m 深（二代）与 0.73 m 深（三代、折叠款）按可用进深选择。',
        descEn:
          'Widths of 2.25, 2.85 and 3.50 m cover common gardens and terraces; choose 0.96 m depth (2nd Generation) or 0.73 m (3rd Generation, Foldable) to suit the available space.',
      },
      {
        titleZh: '下雨也能用',
        titleEn: 'Usable in rain',
        descZh:
          '带顶篷的整机能展开遮雨遮阳；要预留顶篷打开后的净高与回转空间，已有屋檐或廊架的庭院可选简版。',
        descEn:
          'An outdoor kitchen with a canopy opens for rain and sun cover, so allow clear height and swing space with it open. Courtyards with existing eaves or pergolas can use the Simple model.',
      },
      {
        titleZh: '与建筑立面协调',
        titleEn: 'Matches the house',
        descZh:
          '拉丝不锈钢、按色板喷涂与台面材质一起确认；颜色与材质样块确认后再排产。',
        descEn:
          'Brushed steel, a coated colour and the worktop material are agreed together; production starts after colour and material samples are approved.',
      },
      {
        titleZh: '一次做好水电',
        titleEn: 'Utilities done once',
        descZh:
          '水槽给排水、烤炉气源或电源、冰箱与照明回路，在确认图纸时一次定好，减少后期开墙改线。',
        descEn:
          'Sink supply and drainage, grill gas or power, fridge and lighting circuits are fixed on the approved drawings, avoiding later opening of walls and rerouting.',
      },
    ],
    recommends: [
      {
        titleZh: '二代 / 三代一体化户外厨房',
        titleEn: '2nd / 3rd Generation integrated outdoor kitchen',
        descZh:
          '宽度 2.25–3.50 m，完整配置台面、烤炉、水槽、冰箱与照明，适合作为别墅庭院的主操作区。',
        descEn:
          'Widths from 2.25 to 3.50 m with worktop, grill, sink, fridge and lighting, suited to the main cooking area of a villa garden.',
        href: '/products/configuration/#gen2',
        linkZh: '查看二代与三代配置',
        linkEn: 'See 2nd and 3rd Generation',
      },
      {
        titleZh: '简版（开放框架）',
        titleEn: 'Simple open-frame model',
        descZh:
          '2.85 m 平顶开放框架，适合已有雨棚、廊架或避风庭院的家庭，配置集中在台面、水槽、柜体与烤炉。',
        descEn:
          'A 2.85 m open pergola with flat roof for sheltered patios and courtyards, focused on worktop, sink, cabinets and grill.',
        href: '/products/configuration/#simple',
        linkZh: '查看简版配置',
        linkEn: 'See the Simple model',
      },
      {
        titleZh: '模块化系统 / 不锈钢柜体',
        titleEn: 'Modular system / stainless cabinets',
        descZh:
          '需要沿墙布置、分期扩建，或与既有台面和设备衔接时，可按现场尺寸组合模块与柜体。',
        descEn:
          'For wall-side layouts, phased additions or matching existing worktops and equipment, combine modules and cabinets to site dimensions.',
        href: '/products/modular/',
        linkZh: '查看模块化系统',
        linkEn: 'See modular systems',
      },
    ],
    config: [
      {
        titleZh: '台面',
        titleEn: 'Worktop',
        descZh:
          '岩板与石英石观感接近室内厨房，不锈钢更耐候、易清洁；厚度、收边与开孔按图纸加工。',
        descEn:
          'Sintered stone and quartz look closer to an indoor kitchen; stainless is more weather-tolerant and easier to clean. Thickness, edges and cut-outs are machined to drawings.',
      },
      {
        titleZh: '设备',
        titleEn: 'Equipment',
        descZh:
          '烤炉尺寸按家庭人数与聚会频率选择；水槽、冰箱、电磁炉、油烟机与音响按需选配。',
        descEn:
          'Size the grill around household numbers and how often you host; add sink, fridge, induction, hood and audio as needed.',
      },
      {
        titleZh: '颜色与表面',
        titleEn: 'Colour and finish',
        descZh:
          '拉丝本色或按色板喷涂，与建筑立面协调；样块确认后投产。',
        descEn:
          'Brushed steel or a coated colour matched to the façade, with production following sample approval.',
      },
      {
        titleZh: '照明',
        titleEn: 'Lighting',
        descZh:
          '操作面照明与环境照明分开控制，夜里备餐看得清，座位区也不会刺眼。',
        descEn:
          'Task and ambient lighting are controlled separately, so the worktop is clear at night without glaring at the seating area.',
      },
    ],
    site: [
      {
        titleZh: '基础与承重',
        titleEn: 'Base and load',
        descZh:
          '硬化平整、能承受整机重量（约 530–1000 kg，按型号）的地面；软土、坡地或架空木平台需先做结构处理。',
        descEn:
          'A hard, level surface able to carry the unit weight (about 530–1000 kg by model). Soft ground, slopes or raised timber decks need structural preparation first.',
      },
      {
        titleZh: '水电与燃气',
        titleEn: 'Utilities',
        descZh:
          '预留 220V 电源、给排水与按设备选择的燃气或电；接口位置按图纸预留，由当地持证人员接入。',
        descEn:
          'Prepare 220V power, water and drainage, and gas or electric as the equipment requires. Positions follow the drawings, with connections by licensed local trades.',
      },
      {
        titleZh: '通道与吊装',
        titleEn: 'Access and lifting',
        descZh:
          '量好庭院门、侧道与转角净宽，以及吊车或叉车能否到达；无法整机进场的改模块化交付。',
        descEn:
          'Measure the garden gate, side path and corners, and check crane or forklift reach. Where a complete unit cannot enter, switch to modular delivery.',
      },
      {
        titleZh: '气候与维护',
        titleEn: 'Climate and care',
        descZh:
          '沿海盐雾、多雨或北方冻融环境，在图纸中写明防腐、防水与防冻要求；不锈钢表面定期清水冲洗并擦干。',
        descEn:
          'For coastal salt, high rain or northern freeze–thaw, state corrosion, waterproofing and frost requirements on the drawings. Rinse stainless with fresh water and dry it regularly.',
      },
    ],
    faq: [
      {
        id: 'villa-width',
        q: {
          zh: '庭院户外厨房选多宽合适？',
          en: 'What width suits a courtyard outdoor kitchen?',
        },
        a: {
          zh: '2–3 人日常使用可看 2.25 m；家庭聚会与较多设备看 2.85 m；需要完整操作面与吧台可看 3.50 m。最终按场地实测与确认图纸决定。',
          en: 'For two to three people day to day, look at 2.25 m; for family gatherings and more equipment, 2.85 m; for a full worktop and bar area, 3.50 m. The final choice follows site measurements and approved drawings.',
        },
      },
      {
        id: 'villa-rust',
        q: {
          zh: '户外厨房会生锈吗？',
          en: 'Will an outdoor kitchen rust?',
        },
        a: {
          zh: '箱体与台面使用 304 不锈钢，正常户外使用不易生锈；但海边盐雾、含氯清洁剂会留下水痕甚至点蚀，需要更频繁地用清水冲洗并擦干。',
          en: 'The body and worktop use 304 stainless steel, which resists rust in normal outdoor use. Coastal salt and chlorine cleaners can still leave water marks or pitting, so rinse with fresh water and dry more often.',
        },
      },
      {
        id: 'villa-access',
        q: {
          zh: '整机怎么进院子？',
          en: 'How does a complete unit get into the garden?',
        },
        a: {
          zh: '需要确认门洞、侧道、转角与吊装落点；整机重约 530–1000 kg，可由当地有资质人员操作吊车或叉车。通道不足时改用模块化交付。',
          en: 'Check doorways, side paths, corners and the lifting position. Units weigh about 530–1000 kg and can be moved by a crane or forklift operated by qualified local personnel. Where access is short, switch to modular delivery.',
        },
      },
      {
        id: 'villa-lead-time',
        q: {
          zh: '生产要多久？可以定制颜色吗？',
          en: 'How long is production, and can the colour be customised?',
        },
        a: {
          zh: '标准配置生产约 30 天，按图纸与色板书面确认后计算；颜色可提供样块，确认后生产，定制项目按改动范围评估排期。',
          en: 'Standard production takes about 30 days, counted from written approval of drawings and colour samples. Colour swatches are available and production follows approval; custom changes are scheduled by scope.',
        },
      },
    ],
    related: [
      { zh: '户外厨房价格与报价说明', en: 'Outdoor kitchen pricing explained', href: '/guides/price/' },
      { zh: '采购与安装指南', en: 'Buying and installation guide', href: '/guides/' },
      { zh: '完整产品目录 2026', en: 'Full catalogue 2026', href: '/products/catalogue/' },
      { zh: '在线配置与实时看价', en: 'Configure online', href: '/products/configurator/' },
      { zh: '安装前准备清单', en: 'Installation preparation checklist', href: '/resources/installation/' },
    ],
  },
  {
    slug: 'commercial',
    no: '04',
    nameZh: '餐饮外摆与文旅项目',
    nameEn: 'Commercial & Hospitality',
    titleZh: '餐饮外摆与文旅项目户外厨房方案',
    titleEn: 'Outdoor Kitchens for Commercial Projects',
    metaTitleZh: '餐饮外摆与文旅项目户外厨房方案｜ZERUI 泽锐',
    metaTitleEn: 'Outdoor Kitchens for Restaurant Terraces & Commercial Projects | ZERUI',
    metaDescZh:
      '面向餐饮外摆、景区、商业街区与文旅项目的户外厨房方案：按出品动线配置设备、规划排烟与水电，说明整机、模块化与定制柜体选择及合规确认要点。',
    metaDescEn:
      'Outdoor kitchens for restaurant terraces, scenic areas and commercial projects: workflow, ventilation, utilities, compliance, durability and custom sizes.',
    ledeZh:
      '商业项目看的是出品效率与长期稳定运行：动线要短、设备要好修、结构和表面要经得住高频使用。',
    ledeEn:
      'Commercial projects are judged on output efficiency and reliable daily operation: short routes, serviceable equipment and surfaces that stand up to heavy use.',
    badges: [
      { zh: '按出品动线定制', en: 'Layouts built around service' },
      { zh: '整机 / 模块 / 柜体', en: 'Outdoor Kitchens, modular, cabinets' },
      { zh: '批量项目单独排期', en: 'Batch scheduling per project' },
    ],
    image: 'project02',
    imageAltZh: '靠墙安装的不锈钢户外厨房，顶篷展开，配烤炉、水槽与冰箱',
    imageAltEn: 'A stainless steel outdoor kitchen against a wall with canopy open, grill, sink and fridge',
    imageCaptionZh: '展开后的操作面：清洗、备餐、烹饪与冷藏在一排内完成',
    imageCaptionEn: 'Opened worktop: washing, prep, cooking and cold storage in one run',
    introZh: [
      '餐饮外摆、景区餐饮点、商业街区与文旅项目，使用强度通常高于家庭庭院：连续出品、多人轮换操作、清洁频率高，还要面对日常天气和活动档期。结构和设备的选型要从出品动线倒推，而不是先选外观。',
      '我们提供整机式户外厨房、模块化系统与不锈钢柜体定制，可按项目图纸调整尺寸、台面、设备开孔与水电位置；公司关联主体另持有户外厨房、售卖亭、啤酒吧等 5 项外观设计专利，可为商业场景的结构外观提供参考。',
    ],
    introEn: [
      'Restaurant terraces, scenic-area food points, commercial streets and hospitality projects usually run harder than a home garden: continuous service, shifting operators, frequent cleaning, weather and event schedules. Structure and equipment should be chosen backwards from the service flow, not from appearance first.',
      'We supply complete outdoor kitchens, modular systems and custom stainless cabinets, with dimensions, worktops, equipment cut-outs and utility positions adjusted to project drawings. The affiliated company also holds five design patents covering an outdoor kitchen, beer bar and kiosks, which can inform the look of commercial structures.',
    ],
    needs: [
      {
        titleZh: '出品动线',
        titleEn: 'Service flow',
        descZh:
          '清洗、备餐、烹饪、出餐按顺序排布，减少交叉走动；台面长度与设备位置按菜单和峰值客流确定。',
        descEn:
          'Washing, prep, cooking and serving are laid out in order to cut cross-traffic; worktop length and equipment positions follow the menu and peak flow.',
      },
      {
        titleZh: '排烟与通风',
        titleEn: 'Extraction and ventilation',
        descZh:
          '涉及明火或高温烹饪时，按现场条件规划油烟机、排风与补风；具体方案由项目方与当地专业单位确认。',
        descEn:
          'Where open flame or high-heat cooking is involved, plan hoods, extraction and make-up air for the site; the project team confirms the scheme with local specialists.',
      },
      {
        titleZh: '高频清洁与耐用',
        titleEn: 'Heavy cleaning and durability',
        descZh:
          '304 不锈钢柜体与台面易清洁、耐磕碰；台面可选岩板、石英石或不锈钢，按清洁方式与观感选择。',
        descEn:
          '304 stainless cabinets and worktops clean easily and resist knocks; worktops can be sintered stone, quartz or stainless depending on cleaning and appearance.',
      },
      {
        titleZh: '合规与现场条件',
        titleEn: 'Compliance and site conditions',
        descZh:
          '外摆、景区与商业街区的用电、燃气、消防、环保与报批要求各地不同，由项目方按当地规定确认并委托持证单位接入。',
        descEn:
          'Power, gas, fire, environmental and approval rules for terraces, scenic areas and commercial streets vary by location; the project team confirms them locally and uses licensed contractors.',
      },
    ],
    recommends: [
      {
        titleZh: '模块化户外厨房系统',
        titleEn: 'Modular outdoor kitchen system',
        descZh:
          '适合按出品流程组合柜体、台面与设备，也可分期扩展；可在图纸中预留水电气与检修空间。',
        descEn:
          'Combine cabinets, worktop and equipment around the service flow, with phased expansion and utility or service space reserved on drawings.',
        href: '/products/modular/',
        linkZh: '查看模块化系统',
        linkEn: 'See modular systems',
      },
      {
        titleZh: '二代 / 三代户外厨房',
        titleEn: '2nd / 3rd Generation outdoor kitchen',
        descZh:
          '一体化结构，展开顶篷可遮雨，适合作为外摆档口、景区餐饮点或活动场地的主操作区。',
        descEn:
          'An integrated unit whose canopy opens for rain cover — suited to terrace food points, scenic-area catering or event spaces.',
        href: '/products/configuration/#gen2',
        linkZh: '查看二代与三代配置',
        linkEn: 'See 2nd and 3rd Generation',
      },
      {
        titleZh: '不锈钢柜体与定制',
        titleEn: 'Stainless cabinets and custom builds',
        descZh:
          '需要与既有台面、设备或档口结构衔接时，按现场尺寸定制柜体、台面与设备开孔。',
        descEn:
          'Where units must meet existing worktops, equipment or stall structures, cabinets, worktops and cut-outs are made to site dimensions.',
        href: '/products/cabinets/',
        linkZh: '查看柜体与配件',
        linkEn: 'See cabinets and accessories',
      },
    ],
    config: [
      {
        titleZh: '设备清单',
        titleEn: 'Equipment list',
        descZh:
          '烤炉、电磁炉、保温或油炸设备由项目指定，按设备尺寸与功率预留开孔与回路。',
        descEn:
          'Grills, induction, holding or frying equipment are specified by the project; cut-outs and circuits are reserved to their size and load.',
      },
      {
        titleZh: '台面与收纳',
        titleEn: 'Worktop and storage',
        descZh:
          '按备餐量与器具尺寸确定台面长度、层板、抽屉与垃圾桶位置，让出品动作更顺。',
        descEn:
          'Worktop length, shelves, drawers and bin positions follow prep volume and utensil sizes so service moves smoothly.',
      },
      {
        titleZh: '表面与品牌',
        titleEn: 'Finish and branding',
        descZh:
          '拉丝不锈钢或按色板喷涂；铭牌、标签与包装可按项目品牌确认。',
        descEn:
          'Brushed stainless or a coated colour; nameplates, labels and packing can follow the project brand.',
      },
      {
        titleZh: '交期与批量',
        titleEn: 'Lead time and batches',
        descZh:
          '单台与批量项目分别评估排期；标准配置约 30 天，批量按数量与改动范围确认。',
        descEn:
          'Single units and batches are scheduled separately; standard builds take about 30 days, with batch timing set by quantity and scope.',
      },
    ],
    site: [
      {
        titleZh: '基础与固定',
        titleEn: 'Base and fixing',
        descZh:
          '地面需平整硬化并满足承载；户外长期摆放要确认防风固定与排水坡度。',
        descEn:
          'The ground must be level, hard and load-bearing; long-term outdoor siting needs wind fixing and drainage falls confirmed.',
      },
      {
        titleZh: '用电与燃气',
        titleEn: 'Power and gas',
        descZh:
          '按设备总功率规划回路与配电；燃气类型与存放按当地规范执行，由持证人员接入。',
        descEn:
          'Plan circuits and distribution around total equipment load; gas type and storage follow local rules, with connections by licensed personnel.',
      },
      {
        titleZh: '运输与吊装',
        titleEn: 'Transport and lifting',
        descZh:
          '整机重量约 530–1000 kg（按型号），提前确认卸货点、通道与吊装设备。',
        descEn:
          'Units weigh about 530–1000 kg by model; confirm the unloading point, route and lifting equipment in advance.',
      },
      {
        titleZh: '维护',
        titleEn: 'Maintenance',
        descZh:
          '日常清洁并定期检查紧固件、密封件与推杆；保修 1 年并提供备件，具体条款按订单确认。',
        descEn:
          'Clean routinely and check fasteners, seals and actuators; a 1-year warranty and spare parts are provided, with terms confirmed per order.',
      },
    ],
    faq: [
      {
        id: 'commercial-trading',
        q: {
          zh: '户外厨房可以用于餐饮经营吗？',
          en: 'Can an outdoor kitchen be used for commercial food service?',
        },
        a: {
          zh: '结构上可以按商业场景配置，但能否经营取决于当地对场地、排烟、消防、环保与报批的要求，需由项目方按当地规定确认。',
          en: 'The structure can be configured for commercial use, but whether a site may trade depends on local rules for premises, extraction, fire, environment and approvals, which the project team must confirm locally.',
        },
      },
      {
        id: 'commercial-custom',
        q: {
          zh: '可以按我们的档口尺寸定制吗？',
          en: 'Can you build to our stall dimensions?',
        },
        a: {
          zh: '可以。宽度、进深、台面、设备开孔与水电位置可按现场图纸调整，最终以书面确认图纸为准。',
          en: 'Yes. Width, depth, worktop, equipment cut-outs and utility positions can follow site drawings, with the approved written drawings prevailing.',
        },
      },
      {
        id: 'commercial-coastal',
        q: {
          zh: '景区或海边项目的防腐怎么做？',
          en: 'How is corrosion handled for scenic or coastal projects?',
        },
        a: {
          zh: '304 不锈钢适合常规户外环境；海边或高湿环境需要增加清洁频率，并在图纸中明确防腐、防水与紧固件要求。',
          en: '304 stainless suits normal outdoor conditions. Coastal or very humid sites need more frequent cleaning, with corrosion, waterproofing and fastener requirements stated on the drawings.',
        },
      },
      {
        id: 'commercial-batch',
        q: {
          zh: '批量采购的交期怎么算？',
          en: 'How is lead time calculated for batch orders?',
        },
        a: {
          zh: '标准配置约 30 天，批量与定制项目按数量、改动范围和排产单独确认；1 件起订，可以先做一台样机再补批量。',
          en: 'Standard builds take about 30 days; batches and custom projects are confirmed by quantity, scope and production schedule. The minimum is one unit, so a sample can precede a batch.',
        },
      },
    ],
    related: [
      { zh: '户外厨房价格与报价说明', en: 'Outdoor kitchen pricing explained', href: '/guides/price/' },
      { zh: '定制流程与项目合作', en: 'Custom process and project work', href: '/custom/' },
      { zh: '模块化户外厨房系统', en: 'Modular outdoor kitchen systems', href: '/products/modular/' },
      { zh: '完整产品目录 2026', en: 'Full catalogue 2026', href: '/products/catalogue/' },
      { zh: '关于临沂工厂与专利', en: 'About our Linyi factory and patents', href: '/about/' },
    ],
  },
];

export const solutionsBySlug = Object.fromEntries(solutions.map((item) => [item.slug, item]));
