// 公司动态：每加一条记录就多一个 /news/<slug>/ 页面，列表页自动更新。
// 发布新动态的步骤：
//   1) 在 newsPosts 数组顶部加一条（保持日期从新到旧）；
//   2) 在 scripts/build-i18n.mjs 的 SOURCE_FILES 里加一行
//      '/news/<slug>/': 'src/pages/news/[slug].astro',
//      让 sitemap 的 lastmod 与结构化数据的语言版 URL 对应正确。
// 正文按段落写：bodyZh 与 bodyEn 一一对应，段数必须相同。

export interface NewsPost {
  slug: string;
  /** ISO 日期，如 2026-11-30 */
  date: string;
  tagZh: string;
  tagEn: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  bodyZh: string[];
  bodyEn: string[];
  /** 可选配图：放在 public/ 下的图片路径，如 '/canopy-pod.jpg'；无图则不填 */
  image?: string;
  imageAltZh?: string;
  imageAltEn?: string;
  /** 文末「相关页面」内链：产品页会反向链回引用它的动态 */
  related?: { href: string; zh: string; en: string }[];
}

export const newsPosts: NewsPost[] = [
  {
    slug: 'complete-outdoor-kitchen-one-unit',
    date: '2026-12-01',
    tagZh: '产品',
    tagEn: 'Product',
    titleZh: '一台整机，就是一间完整的户外厨房',
    titleEn: 'One Unit, One Whole Outdoor Kitchen — No Construction on Site',
    summaryZh:
      '不用打地基、砌筑，也不用多工种排队施工：整间厨房在工厂里做成一台整机，水电接通测试后再出厂，到场只需就位接通。',
    summaryEn:
      'No foundations, no masonry, no weeks of trades: the whole kitchen is built as one unit at our factory, plumbed and wired before it ships — on site it is just positioning and connection.',
    bodyZh: [
      '大多数户外厨房走的是慢路子：打地基、砌筑，然后水工、电工一个工种接一个工种，拖上好几周。这台舱走的是另一条路——整间厨房在我们工厂里做成一台整机，运到你场地时就已经是成品。',
      '在这一个整体结构里：烧烤台、水槽、灶台、冰箱和储物，全在顶棚之下——顶棚打开做饭，合上罩住设备。水和电在工厂车间里就接通并测试过，所以到现场要做的只是把整机就位、接通接口。',
      '整机高 2.3 米，宽度从 2.25 米到 3.5 米，有直排、L 型和岛台三种布局。尺寸、台面、设备和表面处理都在生产前用图纸确认；标准生产周期约 20 天，最低一台起订。',
      '对经销商来说，这意味着展厅里摆的那台就是交付的产品——样品和货没有差距。对业主和工程项目来说，这意味着一次送货、一次上门安装，而且场地有变化时这间厨房还能整体移走。把你的场地尺寸通过 WhatsApp 发给我们，我们会给你推荐配置。',
    ],
    bodyEn: [
      'Most outdoor kitchens are built the slow way: foundations, masonry, then plumbing and wiring trades one after another, over weeks. This pod takes the other route — the whole kitchen is built as one unit in our factory, and what arrives at your site is already finished.',
      'Inside the single structure: a grill station, sink, hob, fridge and storage, under a canopy that opens for cooking and closes over the equipment. Water and power are connected and tested on our factory floor, so on site the work is just positioning the unit and hooking up the connections.',
      'The unit stands 2.3 m high, with widths from 2.25 m to 3.5 m and straight, L-shaped or island layouts. Size, countertop, equipment and finish are confirmed on drawings before production; a standard build takes about 20 days, and the minimum order is one unit.',
      'For dealers, that means the showroom piece is the product — no gap between sample and delivery. For homeowners and projects, it means one delivery, one installation visit, and a kitchen that can be moved if the site changes. Send us your site size on WhatsApp and we will suggest a configuration.',
    ],
    image: '/canopy-pod.jpg',
    imageAltZh: '带顶棚的户外厨房舱整机，停放在工厂院内',
    imageAltEn: 'Complete canopy outdoor kitchen pod standing in the factory yard',
    related: [
      { href: '/product/obsidian/', zh: 'Obsidian 户外厨房舱', en: 'The Obsidian kitchen pod' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
      { href: '/custom/', zh: '定制与 OEM', en: 'Custom & OEM' },
    ],
  },
  {
    slug: 'canopy-pod-factory-video',
    date: '2026-11-30',
    tagZh: '工厂实拍',
    tagEn: 'Factory video',
    titleZh: '带顶棚的户外厨房舱：厂内实拍',
    titleEn: 'The Canopy Kitchen Pod, Filmed at Our Factory',
    summaryZh:
      '在临沂工厂院内实拍的一段短视频：顶棚升起、落下，罩住一整套户外厨房——烧烤炉、水槽、灶台与冰箱，全在一个舱体里。',
    summaryEn:
      'A short video filmed in our Linyi factory yard: the canopy rises and closes over a complete outdoor kitchen — grill, sink, hob and fridge in one self-contained pod.',
    bodyZh: [
      '这段视频是在我们临沂工厂的院子里拍的：一台带顶棚的户外厨房舱，顶棚升起、落下，舱内是完整的一套厨房——烧烤炉、水槽、灶台和冰箱，全做在一个舱体里。',
      '顶棚是买家问得最多的部分。打开时，烹饪区有净高也有遮阳；合上后，台面和设备被完整罩住，不用时可以一直放在户外，不必每次收进室内。',
      '每台舱在出厂前都在厂内完成水电接驳与检查、再装箱，所以到场安装主要是就位与接通。这台舱高 2.3 米，宽度按布局在 2.25 米到 3.5 米之间。',
      '同一段视频也发在了我们的 Facebook 公共主页与 Instagram（@zeruioutdoor）。想按你的市场配置这台舱——炉型、电压、布局——把场地尺寸通过 WhatsApp 发给我们，我们会回复配置与报价。',
    ],
    bodyEn: [
      'We filmed this short video in our factory yard in Linyi: a canopy kitchen pod, its roof rising and closing over a complete outdoor kitchen — grill, sink, hob and fridge, all built into one self-contained unit.',
      'The canopy is the part buyers ask about most. Open, it gives headroom and shade while you cook; closed, it covers the worktop and equipment completely, so the pod can stay outside between uses instead of being packed away indoors.',
      'Every pod is plumbed and wired on the factory floor and checked before crating, so installation on site is mainly positioning and connection. This unit stands 2.3 m high, with widths from 2.25 m to 3.5 m depending on the layout.',
      'The same video is on our Facebook Page and Instagram (@zeruioutdoor). If you would like this pod configured for your market — grill type, voltage, layout — send us your site size on WhatsApp and we will reply with a configuration and a quote.',
    ],
    image: '/canopy-pod.jpg',
    imageAltZh: '带顶棚的户外厨房舱整机，停放在工厂院内',
    imageAltEn: 'Complete canopy outdoor kitchen pod standing in the factory yard',
    related: [
      { href: '/product/obsidian/', zh: 'Obsidian 户外厨房舱', en: 'The Obsidian kitchen pod' },
      { href: '/factory/', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
    ],
  },
  {
    slug: 'website-live',
    date: '2026-11-26',
    tagZh: '公司动态',
    tagEn: 'Company',
    titleZh: 'ZERUI 官网正式上线',
    titleEn: 'zeruioutdoor.com Is Live',
    summaryZh:
      '新官网把全系舱体、规格表、采购指南与工厂信息集中到一处：一台起订，直接向工厂询价。',
    summaryEn:
      'Our new website brings the full pod range, specification sheets, buying guides and factory information together in one place — with direct factory quotes from a single unit.',
    bodyZh: [
      '我们的官网 zeruioutdoor.com 已正式上线。网站集中了完整的产品线：一体化厨房舱、模块化系统、烧烤炉与不锈钢柜体，每个产品都有规格参数与可下载的规格表。',
      '指南与常见问题栏目回答买家最常问的问题：最小起订量（一台）、生产周期（标准配置约 20 天）、出口包装，以及定制尺寸与 OEM 贴牌的做法。',
      'ZERUI 是位于山东临沂的 2,000 平方米工厂，2019 年成立，专注户外厨房。网站上的产品全部由我们自己生产，中间没有贸易公司。',
      '这个动态栏目今后会持续发布生产进展、新款与出货记录。需要报价，通过 WhatsApp 或联系页面找我们即可。',
    ],
    bodyEn: [
      'Our website, zeruioutdoor.com, is now live. It brings the complete range together in one place: integrated kitchen pods, modular systems, grills and stainless steel cabinets, each with full specifications and a downloadable spec sheet.',
      'The guides and FAQ sections answer the questions buyers ask us most: minimum order (one unit), production time (about 20 days for a standard build), export packing, and how custom sizes and OEM branding work.',
      'ZERUI is a 2,000 m² factory in Linyi, Shandong, building outdoor kitchens since 2019. Everything on this site is made by us — there is no trading company in between.',
      'This News section is where we will post production updates, new models and shipments from now on. For a quote, message us on WhatsApp or through the contact page.',
    ],
    image: '/og-image.png',
    imageAltZh: 'ZERUI 户外厨房舱',
    imageAltEn: 'ZERUI outdoor kitchen pod',
    related: [
      { href: '/products/', zh: '产品系列', en: 'The product range' },
      { href: '/guides/', zh: '采购指南', en: 'Buying guides' },
      { href: '/factory/', zh: '工厂与工艺', en: 'Factory & process' },
    ],
  },
];
