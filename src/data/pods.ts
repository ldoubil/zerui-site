export type PodSpec = {
  labelZh: string;
  labelEn: string;
  valueZh: string;
  valueEn: string;
};

export type Pod = {
  slug: string;
  fullEn: string;
  seriesZh: string;
  seriesEn: string;
  /** 参考起价（人民币），与 src/data/range.ts 的目录价同源：三代系列起价 28000、2850 为 31000、3500 为 37000 */
  priceCNY: number;
  nameZh: string;
  nameEn: string;
  image: string;
  altZh: string;
  altEn: string;
  leadZh: string;
  leadEn: string;
  featuresZh: string[];
  featuresEn: string[];
  asideZh?: string;
  asideEn?: string;
  specs: PodSpec[];
  bodyZh: string[];
  bodyEn: string[];
  related: string[];
};

export const pods: Pod[] = [
  {
    slug: 'obsidian',
    fullEn: 'Obsidian integrated outdoor kitchen pod',
    seriesZh: '可定制',
    seriesEn: 'Made to order',
    priceCNY: 28000,
    nameZh: '黑曜石',
    nameEn: 'Obsidian',
    image: 'islands',
    altZh: '黑曜石一体化户外厨房舱，抬起式顶篷，深色柜体，集成烤炉、水槽与冷藏',
    altEn: 'Obsidian integrated outdoor kitchen pod with lift-up canopy, dark cabinets, built-in grill, sink and refrigeration',
    leadZh: '深色饰面的户外厨房舱，带抬升式顶篷、烧烤区、水槽、收纳和冰箱位。整机出厂，适合庭院与经销商展厅。',
    leadEn:
      'A dark-finished kitchen pod with a lift-up canopy, grill, sink, storage and space for a fridge. Built as one unit, for courtyards and showrooms.',
    featuresZh: ['内外深色饰面', '可抬升顶篷与照明', '烧烤、水槽与收纳一体', '冰箱位按配置预留'],
    featuresEn: [
      'Dark finish inside and out',
      'Lift-up canopy with lighting',
      'Grill, sink and storage in one unit',
      'Fridge space reserved to your specification',
    ],
    specs: [
      {
        labelZh: '结构',
        labelEn: 'Structure',
        valueZh: '内外均为 304 不锈钢结构',
        valueEn: '304 stainless steel construction, inside and out',
      },
      {
        labelZh: '尺寸',
        labelEn: 'Dimensions',
        valueZh: '可定制与标准占地面积；可索取图纸',
        valueEn: 'Custom and standard footprints available; drawing on request',
      },
      {
        labelZh: '顶篷',
        labelEn: 'Canopy',
        valueZh: '可升降结构；操作系统在生产前书面确认',
        valueEn: 'Lift-up configuration; operating system confirmed in writing before production',
      },
      {
        labelZh: '设备',
        labelEn: 'Appliances',
        valueZh: '按目的地市场约定',
        valueEn: 'As agreed for destination market',
      },
      {
        labelZh: '电气与燃气',
        labelEn: 'Electrical & gas',
        valueZh: '按目的地设备与接口要求配置',
        valueEn: 'Destination-specific equipment and connection requirements',
      },
      {
        labelZh: '包装与运输',
        labelEn: 'Packing & shipping',
        valueZh: '包装尺寸、毛重与装柜方案在报价时确认',
        valueEn: 'Packed size, gross weight and container plan confirmed at quotation',
      },
      {
        labelZh: '最小起订',
        labelEn: 'Minimum order',
        valueZh: '1 台',
        valueEn: '1 unit',
      },
      {
        labelZh: '标准生产',
        labelEn: 'Standard production',
        valueZh: '20 天，以订单确认为准',
        valueEn: '20 days, subject to order confirmation',
      },
    ],
    bodyZh: [
      '黑曜石在临沂工厂按单制造为一台完整的户外厨房舱：结构、顶篷、柜体与约定设备作为同一单元装配、检验，然后进行出口包装。尺寸、饰面与设备位置可在舱体结构内调整，最终配置在生产前书面确认。',
      '订购从一台开始。告诉我们目的港与安装计划，报价里会一并确认包装尺寸、毛重、装柜方案，以及现场需要做的准备：平整基础、给排水点位与电气或燃气。',
      '经销商可以先放一台黑曜石做展厅样机，再围绕它配齐区域产品线；项目买家可以把同一配置复制到多个场地，安装与饰面保持一致。',
    ],
    bodyEn: [
      'Obsidian is made to order in Linyi as one complete pod: structure, canopy, cabinets and the agreed equipment are assembled and checked together before export packing. Sizes, finishes and equipment positions can change within the pod structure; the final configuration is confirmed in writing before production.',
      'Orders start from one unit. Tell us the destination port and installation plan, and the quotation will include packed size, gross weight, container loading, and the site preparation your configuration needs: a level base, water and drainage, and an electrical or gas supply.',
      'A dealer can start with one Obsidian as a showroom unit and build a regional range around it. Project buyers can repeat the same configuration across several sites.',
    ],
    related: ['lumiere', 'copper-studio', 'chef-edition'],
  },
  {
    slug: 'lumiere',
    fullEn: 'Lumière integrated outdoor kitchen pod',
    seriesZh: '可定制',
    seriesEn: 'Made to order',
    priceCNY: 31000,
    nameZh: '卢米埃尔',
    nameEn: 'Lumière',
    image: 'project01',
    altZh: '夜间灯光下的卢米埃尔户外厨房舱，庭院铺装与木质围栏',
    altEn: 'Lumière outdoor kitchen pod lit at night on a paved courtyard with timber fencing',
    leadZh: '浅色饰面厨房舱，带周边照明和紧凑的烹饪区。适合别墅、露台和户外餐饮使用，可按项目定尺寸。',
    leadEn:
      'A light-finish kitchen pod with perimeter lighting and a compact cooking zone. Made for villas, terraces and outdoor dining.',
    featuresZh: ['浅色柜体饰面', '集成氛围照明', '烹饪与备餐区', '可选冷藏与实用配置'],
    featuresEn: [
      'Light cabinet finish',
      'Integrated ambient lighting',
      'Cooking and preparation area',
      'Refrigeration and utility options',
    ],
    asideZh: '顶篷收起时，卢米埃尔收拢为带锁万向轮上的整洁、耐候柜体。',
    asideEn: 'Canopy closed: the Lumière seals into a clean, weather-tight cabinet on lockable castors.',
    specs: [
      {
        labelZh: '结构',
        labelEn: 'Structure',
        valueZh: '内外均为 304 不锈钢结构；台面为 304 不锈钢或石英石',
        valueEn:
          '304 stainless steel construction, inside and out; countertop in 304 stainless steel or quartz stone',
      },
      {
        labelZh: '尺寸',
        labelEn: 'Dimensions',
        valueZh: '2.85 × 0.73 × 2.28 m（112 × 29 × 90 in，宽 × 深 × 高）；单台重量 800 kg（1,764 lb）',
        valueEn: '2.85 × 0.73 × 2.28 m (112 × 29 × 90 in, W × D × H); unit weight 800 kg (1,764 lb)',
      },
      {
        labelZh: '顶篷',
        labelEn: 'Canopy',
        valueZh: '可升降顶篷，带氛围与操作照明',
        valueEn: 'Lift-up canopy with ambient and task lighting',
      },
      {
        labelZh: '设备',
        labelEn: 'Appliances',
        valueZh:
          '304 不锈钢燃气/炭烤炉、电磁炉、烟机、冰箱、水槽、吊柜与嵌入式蓝牙音响',
        valueEn:
          '304 stainless steel gas/charcoal grill, induction hob, range hood, refrigerator, sink, wall cabinet and embedded Bluetooth audio',
      },
      {
        labelZh: '移动',
        labelEn: 'Mobility',
        valueZh: '可调支撑脚 × 4 与带刹车重型万向轮 × 4',
        valueEn: 'Adjustable support legs × 4 and heavy-duty swivel castors with brakes × 4',
      },
      {
        labelZh: '电气与燃气',
        labelEn: 'Electrical & gas',
        valueZh:
          '电气规格可选 110V 或 220V，按目的地市场接线；燃气设备与接口按目的地确认',
        valueEn:
          'Electrical specification available in 110V or 220V, wired for your destination market; gas equipment and connection requirements confirmed per destination',
      },
      {
        labelZh: '包装与运输',
        labelEn: 'Packing & shipping',
        valueZh: '包装尺寸 2.93 × 0.78 × 2.46 m（115 × 31 × 97 in）；包装重量 900 kg（1,984 lb）；装柜方案在报价时确认',
        valueEn:
          'Packed size 2.93 × 0.78 × 2.46 m (115 × 31 × 97 in); packed weight 900 kg (1,984 lb); container plan confirmed at quotation',
      },
      {
        labelZh: '最小起订',
        labelEn: 'Minimum order',
        valueZh: '1 台',
        valueEn: '1 unit',
      },
      {
        labelZh: '标准生产',
        labelEn: 'Standard production',
        valueZh: '20 天，以订单确认为准',
        valueEn: '20 days, subject to order confirmation',
      },
    ],
    bodyZh: [
      '每台按订单生产，尺寸、饰面与设备位置以确认图纸为准。',
      '卢米埃尔在临沂工厂按单制造为一台完整的户外厨房舱：结构、顶篷、柜体与约定设备作为同一单元装配、检验，然后进行出口包装。尺寸、饰面与设备位置可在舱体结构内调整，最终配置在生产前书面确认。',
      '订购从一台开始。告知目的港与安装计划，包装尺寸与包装重量已列在上表，我们会在报价中确认装柜方案，以及你的配置所需的现场准备——平整基础、给排水点位与电气或燃气供应。',
      '经销商可以先以一台卢米埃尔作为展厅样机，再围绕它建立区域产品线；项目买家可以把同一配置复制到多个场地，保持一致的安装与饰面。',
    ],
    bodyEn: [
      'Each pod is made to order; dimensions, finishes and equipment positions follow the approved drawing.',
      'The Lumière is built to order at our Linyi factory as a complete outdoor kitchen pod: the structure, canopy, cabinetry and agreed equipment are assembled and checked as one unit before export packing. Dimensions, finishes and equipment positions can be adjusted within the pod structure, and the final configuration is confirmed in writing before production.',
      'Ordering starts with a single unit. Share your destination port and installation plans, and the packed dimensions and packed weight are listed above, and we will confirm a container loading plan with your quotation, together with the site preparation your configuration needs — a level foundation, water and drainage points, and the electrical or gas supply.',
      'Dealers can start with one Lumière unit as a showroom display and build a regional range around it; project buyers can repeat the same configuration across multiple sites with identical fit and finish.',
    ],
    related: ['copper-studio', 'chef-edition', 'mirror-edition'],
  },
  {
    slug: 'copper-studio',
    fullEn: 'Copper Studio integrated outdoor kitchen pod',
    seriesZh: '可定制',
    seriesEn: 'Made to order',
    priceCNY: 28000,
    nameZh: 'Copper Studio',
    nameEn: 'Copper Studio',
    image: 'cabinets',
    altZh: 'Copper Studio 户外厨房舱，铜色木纹饰面，集成烤炉、电视与冷藏',
    altEn:
      'Copper Studio outdoor kitchen pod with copper-toned timber finish, built-in grill, TV and refrigeration',
    leadZh: '铜色外观配木纹柜门，可作为户外娱乐台使用。图示配置含屏幕、烤炉、水槽和冰箱，尺寸可按场地调整。',
    leadEn:
      'A copper-tone kitchen pod with wood-look cabinet fronts, set up as an outdoor entertaining station. The pictured unit has a screen, grill, sink and fridge.',
    featuresZh: ['铜色外观', '木纹柜体门板', '可选屏幕与音响配置', '集成照明与收纳'],
    featuresEn: [
      'Copper-tone exterior',
      'Wood-look cabinet fronts',
      'Screen and audio configuration available',
      'Integrated lighting and storage',
    ],
    specs: [
      {
        labelZh: '结构',
        labelEn: 'Structure',
        valueZh: '不锈钢结构，铜色与木纹饰面；烧结石台面',
        valueEn:
          'Stainless steel construction with copper-tone and wood-look finishes; sintered stone countertop',
      },
      {
        labelZh: '尺寸',
        labelEn: 'Dimensions',
        valueZh: '可定制与标准占地面积；可索取图纸',
        valueEn: 'Custom and standard footprints available; drawing on request',
      },
      {
        labelZh: '顶篷',
        labelEn: 'Canopy',
        valueZh: '手动液压升降顶篷',
        valueEn: 'Manual hydraulic lift-up canopy',
      },
      {
        labelZh: '标准配置',
        labelEn: 'Standard configuration',
        valueZh:
          '304 不锈钢炭烤炉、冰箱、烟机、电磁炉、烧结石台面、304 不锈钢台下盆与即热龙头、蓝牙音响、可调脚与万向轮、配电箱与内部水路',
        valueEn:
          '304 stainless steel charcoal grill, refrigerator, range hood, induction hob, sintered stone countertop, 304 stainless steel undermount sink with instant hot-water faucet, Bluetooth audio, adjustable feet and swivel castors, distribution box and integrated internal water lines',
      },
      {
        labelZh: '可选升级',
        labelEn: 'Optional upgrades',
        valueZh:
          '电视屏幕、电动拉篮、玻璃盖可视烤炉、六头烤炉、燃气边炉、陶瓷 Kamado 炉、披萨炉、铁板与铁板烧盘、地锅、遥控电动门与星空顶',
        valueEn:
          'Television screen, electric pull-out basket, glass-lid visual grill, six-burner grill, gas side burner, ceramic kamado cooker, pizza oven, griddle and teppanyaki plates, ground pot cooker, remote-controlled electric opening doors and starlight ceiling',
      },
      {
        labelZh: '电气与燃气',
        labelEn: 'Electrical & gas',
        valueZh: '按目的地设备与接口要求配置',
        valueEn: 'Destination-specific equipment and connection requirements',
      },
      {
        labelZh: '包装与运输',
        labelEn: 'Packing & shipping',
        valueZh: '包装尺寸、毛重与装柜方案在报价时确认',
        valueEn: 'Packed size, gross weight and container plan confirmed at quotation',
      },
      {
        labelZh: '最小起订',
        labelEn: 'Minimum order',
        valueZh: '1 台',
        valueEn: '1 unit',
      },
      {
        labelZh: '标准生产',
        labelEn: 'Standard production',
        valueZh: '20 天，以订单确认为准',
        valueEn: '20 days, subject to order confirmation',
      },
    ],
    bodyZh: [
      '每台按订单生产，尺寸、饰面与设备位置以确认图纸为准。',
      'Copper Studio 在临沂工厂按单制造为一台完整的户外厨房舱：结构、顶篷、柜体与约定设备作为同一单元装配、检验，然后进行出口包装。尺寸、饰面与设备位置可在舱体结构内调整，最终配置在生产前书面确认。',
      '订购从一台开始。告知目的港与安装计划，我们会在报价中确认包装尺寸、毛重与装柜方案，以及你的配置所需的现场准备——平整基础、给排水点位与电气或燃气供应。',
      '经销商可以先以一台 Copper Studio 作为展厅样机，再围绕它建立区域产品线；项目买家可以把同一配置复制到多个场地，保持一致的安装与饰面。',
    ],
    bodyEn: [
      'Each pod is made to order; dimensions, finishes and equipment positions follow the approved drawing.',
      'The Copper Studio is built to order at our Linyi factory as a complete outdoor kitchen pod: the structure, canopy, cabinetry and agreed equipment are assembled and checked as one unit before export packing. Dimensions, finishes and equipment positions can be adjusted within the pod structure, and the final configuration is confirmed in writing before production.',
      'Ordering starts with a single unit. Share your destination port and installation plans, and we will confirm packed dimensions, gross weight and a container loading plan with your quotation, together with the site preparation your configuration needs — a level foundation, water and drainage points, and the electrical or gas supply.',
      'Dealers can start with one Copper Studio unit as a showroom display and build a regional range around it; project buyers can repeat the same configuration across multiple sites with identical fit and finish.',
    ],
    related: ['chef-edition', 'mirror-edition', 'obsidian'],
  },
  {
    slug: 'chef-edition',
    fullEn: 'Chef Edition integrated outdoor kitchen pod',
    seriesZh: '可定制',
    seriesEn: 'Made to order',
    priceCNY: 37000,
    nameZh: '厨师版',
    nameEn: 'Chef Edition',
    image: 'grills',
    altZh: '厨师版户外厨房舱，双烹饪设备，不锈钢烤炉与嵌入式烟机',
    altEn: 'Chef Edition outdoor kitchen pod with dual cooking equipment, stainless grill and built-in hood',
    leadZh: '以烹饪为主的布局，图示配置把烤炉和陶瓷炉并排放置，旁边是水槽、操作台和冷藏位，整机在临沂工厂装配出厂。',
    leadEn:
      'A cooking-led layout. The pictured unit places a grill and a ceramic cooker side by side, with a sink, worktop and fridge space next to them.',
    featuresZh: ['多炉具布局', '专属备餐台面', '集成水槽与柜体', '可升降顶篷'],
    featuresEn: [
      'Multi-cooker layout',
      'Dedicated preparation surface',
      'Integrated sink and cabinetry',
      'Lift-up canopy',
    ],
    specs: [
      {
        labelZh: '结构',
        labelEn: 'Structure',
        valueZh: '内外均为 304 不锈钢结构；台面为 304 不锈钢或石英石',
        valueEn:
          '304 stainless steel construction, inside and out; countertop in 304 stainless steel or quartz stone',
      },
      {
        labelZh: '尺寸',
        labelEn: 'Dimensions',
        valueZh: '3.50 × 0.73 × 2.28 m（宽 × 深 × 高）；单台重量 900 kg',
        valueEn: '3.50 × 0.73 × 2.28 m (W × D × H); unit weight 900 kg',
      },
      {
        labelZh: '顶篷',
        labelEn: 'Canopy',
        valueZh: '可升降顶篷，带氛围与操作照明',
        valueEn: 'Lift-up canopy with ambient and task lighting',
      },
      {
        labelZh: '设备',
        labelEn: 'Appliances',
        valueZh:
          '304 不锈钢燃气/炭烤炉、电磁炉、烟机、冰箱、水槽、吊柜与嵌入式蓝牙音响；可选陶瓷炉',
        valueEn:
          '304 stainless steel gas/charcoal grill, induction hob, range hood, refrigerator, sink, wall cabinet and embedded Bluetooth audio; ceramic cooker available as an option',
      },
      {
        labelZh: '移动',
        labelEn: 'Mobility',
        valueZh: '可调支撑脚 × 4 与带刹车重型万向轮 × 4',
        valueEn: 'Adjustable support legs × 4 and heavy-duty swivel castors with brakes × 4',
      },
      {
        labelZh: '电气与燃气',
        labelEn: 'Electrical & gas',
        valueZh:
          '电气规格可选 110V 或 220V，按目的地市场接线；燃气设备与接口按目的地确认',
        valueEn:
          'Electrical specification available in 110V or 220V, wired for your destination market; gas equipment and connection requirements confirmed per destination',
      },
      {
        labelZh: '包装与运输',
        labelEn: 'Packing & shipping',
        valueZh: '包装尺寸 3.58 × 0.78 × 2.46 m；包装重量 1,030 kg；装柜方案在报价时确认',
        valueEn:
          'Packed size 3.58 × 0.78 × 2.46 m; packed weight 1,030 kg; container plan confirmed at quotation',
      },
      {
        labelZh: '最小起订',
        labelEn: 'Minimum order',
        valueZh: '1 台',
        valueEn: '1 unit',
      },
      {
        labelZh: '标准生产',
        labelEn: 'Standard production',
        valueZh: '20 天，以订单确认为准',
        valueEn: '20 days, subject to order confirmation',
      },
    ],
    bodyZh: [
      '每台按订单生产，尺寸、饰面与设备位置以确认图纸为准。',
      '厨师版在临沂工厂按单制造为一台完整的户外厨房舱：结构、顶篷、柜体与约定设备作为同一单元装配、检验，然后进行出口包装。尺寸、饰面与设备位置可在舱体结构内调整，最终配置在生产前书面确认。',
      '订购从一台开始。告知目的港与安装计划，包装尺寸与包装重量已列在上表，我们会在报价中确认装柜方案，以及你的配置所需的现场准备——平整基础、给排水点位与电气或燃气供应。',
      '经销商可以先以一台厨师版作为展厅样机，再围绕它建立区域产品线；项目买家可以把同一配置复制到多个场地，保持一致的安装与饰面。',
    ],
    bodyEn: [
      'Each pod is made to order; dimensions, finishes and equipment positions follow the approved drawing.',
      'The Chef Edition is built to order at our Linyi factory as a complete outdoor kitchen pod: the structure, canopy, cabinetry and agreed equipment are assembled and checked as one unit before export packing. Dimensions, finishes and equipment positions can be adjusted within the pod structure, and the final configuration is confirmed in writing before production.',
      'Ordering starts with a single unit. Share your destination port and installation plans, and the packed dimensions and packed weight are listed above, and we will confirm a container loading plan with your quotation, together with the site preparation your configuration needs — a level foundation, water and drainage points, and the electrical or gas supply.',
      'Dealers can start with one Chef Edition unit as a showroom display and build a regional range around it; project buyers can repeat the same configuration across multiple sites with identical fit and finish.',
    ],
    related: ['mirror-edition', 'obsidian', 'lumiere'],
  },
  {
    slug: 'mirror-edition',
    fullEn: 'Mirror Edition integrated outdoor kitchen pod',
    seriesZh: '可定制',
    seriesEn: 'Made to order',
    priceCNY: 28000,
    nameZh: '镜像版',
    nameEn: 'Mirror Edition',
    image: 'project02',
    altZh: '镜像版户外厨房舱，镜面不锈钢外壳，抬起式顶篷与集成烤炉',
    altEn: 'Mirror Edition outdoor kitchen pod with mirror-polished stainless shell, lift-up canopy and built-in grill',
    leadZh: '镜面不锈钢外观配现代柜体。图示配置整合了烧烤、备餐、收纳和冷藏功能，尺寸与饰面可按项目定制。',
    leadEn:
      'Mirror-polished stainless steel with modern cabinetry. The pictured unit combines grilling, prep, storage and refrigeration.',
    featuresZh: ['反光金属饰面', '集成烧烤台', '可选附加烹饪设备', '收纳与冷藏布局'],
    featuresEn: [
      'Reflective metal finish',
      'Integrated grill station',
      'Additional cooking appliance option',
      'Storage and refrigeration layout',
    ],
    specs: [
      {
        labelZh: '结构',
        labelEn: 'Structure',
        valueZh: '内外均为 304 不锈钢结构',
        valueEn: '304 stainless steel construction, inside and out',
      },
      {
        labelZh: '尺寸',
        labelEn: 'Dimensions',
        valueZh: '可定制与标准占地面积；可索取图纸',
        valueEn: 'Custom and standard footprints available; drawing on request',
      },
      {
        labelZh: '顶篷',
        labelEn: 'Canopy',
        valueZh: '可升降结构；操作系统在生产前书面确认',
        valueEn: 'Lift-up configuration; operating system confirmed in writing before production',
      },
      {
        labelZh: '设备',
        labelEn: 'Appliances',
        valueZh: '按目的地市场约定',
        valueEn: 'As agreed for destination market',
      },
      {
        labelZh: '电气与燃气',
        labelEn: 'Electrical & gas',
        valueZh: '按目的地设备与接口要求配置',
        valueEn: 'Destination-specific equipment and connection requirements',
      },
      {
        labelZh: '包装与运输',
        labelEn: 'Packing & shipping',
        valueZh: '包装尺寸、毛重与装柜方案在报价时确认',
        valueEn: 'Packed size, gross weight and container plan confirmed at quotation',
      },
      {
        labelZh: '最小起订',
        labelEn: 'Minimum order',
        valueZh: '1 台',
        valueEn: '1 unit',
      },
      {
        labelZh: '标准生产',
        labelEn: 'Standard production',
        valueZh: '20 天，以订单确认为准',
        valueEn: '20 days, subject to order confirmation',
      },
    ],
    bodyZh: [
      '每台按订单生产，尺寸、饰面与设备位置以确认图纸为准。',
      '镜像版在临沂工厂按单制造为一台完整的户外厨房舱：结构、顶篷、柜体与约定设备作为同一单元装配、检验，然后进行出口包装。尺寸、饰面与设备位置可在舱体结构内调整，最终配置在生产前书面确认。',
      '订购从一台开始。告知目的港与安装计划，我们会在报价中确认包装尺寸、毛重与装柜方案，以及你的配置所需的现场准备——平整基础、给排水点位与电气或燃气供应。',
      '经销商可以先以一台镜像版作为展厅样机，再围绕它建立区域产品线；项目买家可以把同一配置复制到多个场地，保持一致的安装与饰面。',
    ],
    bodyEn: [
      'Each pod is made to order; dimensions, finishes and equipment positions follow the approved drawing.',
      'The Mirror Edition is built to order at our Linyi factory as a complete outdoor kitchen pod: the structure, canopy, cabinetry and agreed equipment are assembled and checked as one unit before export packing. Dimensions, finishes and equipment positions can be adjusted within the pod structure, and the final configuration is confirmed in writing before production.',
      'Ordering starts with a single unit. Share your destination port and installation plans, and we will confirm packed dimensions, gross weight and a container loading plan with your quotation, together with the site preparation your configuration needs — a level foundation, water and drainage points, and the electrical or gas supply.',
      'Dealers can start with one Mirror Edition unit as a showroom display and build a regional range around it; project buyers can repeat the same configuration across multiple sites with identical fit and finish.',
    ],
    related: ['obsidian', 'lumiere', 'copper-studio'],
  },
];

/** 系列 → 型号页：只放尺寸/结构与 range.ts 对得上的（gen3 2850 → Lumière，gen3 3500 → Chef Edition） */
export const podFamilies: Record<string, string[]> = {
  gen2: [],
  gen3: ['lumiere', 'chef-edition'],
  fold: [],
  simple: [],
};

/** 品类 → 相关型号页：分类页底部的「相关型号」入口，可互换配置 */
export const podCategories: Record<string, string[]> = {
  islands: ['obsidian', 'lumiere', 'chef-edition'],
  modular: ['mirror-edition', 'copper-studio', 'obsidian'],
  grills: ['chef-edition', 'copper-studio', 'obsidian'],
  cabinets: ['copper-studio', 'mirror-edition', 'lumiere'],
};

export const podBySlug = (slug: string) => pods.find((pod) => pod.slug === slug);
