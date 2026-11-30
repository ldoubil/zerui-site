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
  /** 文末图集（可选）：正文之后、「相关页面」之前展示 */
  gallery?: { src: string; altZh: string; altEn: string }[];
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
    gallery: [
      { src: '/news-obsidian-side.jpg', altZh: '黑色厨房舱侧面，顶棚打开，舱内设备一览', altEn: 'Side view of the black kitchen pod, canopy open, equipment visible inside' },
      { src: '/news-obsidian-front.jpg', altZh: '黑色厨房舱正面，停放在厂门口', altEn: 'Front view of the black kitchen pod at the factory gate' },
    ],
    related: [
      { href: '/product/obsidian/', zh: 'Obsidian 户外厨房舱', en: 'The Obsidian kitchen pod' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
      { href: '/custom/', zh: '定制与 OEM', en: 'Custom & OEM' },
    ],
  },
  {
    slug: 'canopy-pod-factory-video',
    date: '2026-11-30',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '院子里的烧烤夜',
    titleEn: 'A Barbecue Night in the Yard',
    summaryZh:
      '上周四下班后，我们在公司院子里打开三台厨房舱，烧烤、篝火、星空灯，热热闹闹过了一晚。',
    summaryEn:
      'Last Thursday after work we opened the three pods in our yard — barbecue, bonfire and starlight ceilings, and a yard full of people.',
    bodyZh: [
      '上周四下班后，我们把院子里的三台厨房舱都打开，在院子里支起了烧烤。肉和菜是下午去买的，啤酒提前放进舱里的冰箱冰着。',
      '天一黑，灯带和顶棚的星空灯打开，烤炉上的肉烤得滋滋响，院子里的篝火也生起来了。大家端着盘子围在舱边，边吃边聊。',
      '平时这几台舱停在院子里是产品，那天晚上就是我们的烧烤摊。十几个人，吃饱喝足，聊到很晚才散场。',
      '这样的夜晚，不用跑多远，自家院子里就能有。',
    ],
    bodyEn: [
      'Last Thursday after work, we opened up all three kitchen pods in the yard and had a barbecue. The meat and vegetables were bought that afternoon, and the beer had been chilling in the pod fridges.',
      'Once it got dark, the light strips and starlight ceilings came on, meat was sizzling on the grills, and the bonfire was going in the yard. Everyone stood around the pods with a plate, eating and talking.',
      'Most days those pods sit in the yard as products. That night they were our barbecue stall. A dozen or so of us ate and drank our fill and stayed late.',
      'A night like that does not need a special place. A yard of your own is enough.',
    ],
    image: '/news-barbecue-night.jpg',
    imageAltZh: '夜晚，公司院子里的厨房舱亮着灯，篝火和烧烤正热闹',
    imageAltEn: 'A kitchen pod lit up in our yard at night, bonfire and barbecue in full swing',
    gallery: [
      { src: '/news-barbecue-trio.jpg', altZh: '三台厨房舱在夜里并排打开，灯带全开，前面生着篝火', altEn: 'Three kitchen pods open side by side at night, light strips on, bonfire in front' },
      { src: '/news-barbecue-fire.jpg', altZh: '黑色舱与镜面舱之间，篝火烧得正旺', altEn: 'Bonfire burning between the black pod and the mirror pod' },
    ],
    related: [
      { href: '/products/', zh: '产品系列', en: 'The product range' },
      { href: '/factory/', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/guides/', zh: '采购指南', en: 'Buying guides' },
    ],
  },
  {
    slug: 'website-live',
    date: '2026-11-27',
    tagZh: '交付安装',
    tagEn: 'Delivery & install',
    titleZh: '一台铜色厨房舱的客户现场安装',
    titleEn: "A Copper Kitchen Pod, Installed at a Customer's Site",
    summaryZh:
      '上周为客户安装了一台铜色厨房舱：整机运抵、叉车卸货、推送到位、打开顶棚，当天即可使用，全程无需现场施工。',
    summaryEn:
      'A copper pod installed for a customer last week: delivered whole, unloaded by forklift, pushed into place and opened up — ready the same day, with no construction on site.',
    bodyZh: [
      '上周，我们为一位客户完成了一台铜色厨房舱的安装。舱体位于客户办公楼外的院子里，周围是秋天的树木，照片为安装当天所拍。',
      '这台舱以整机形式从工厂运出，出厂前已完成组装，水电均已接好。运抵现场后，舱体保持合拢状态，由叉车卸下，再由工人推送到预定位置。',
      '定位完成后打开顶棚，烤炉、水槽、冰箱和储物柜均可直接使用，客户当天即投入使用，整个过程无需现场施工。',
      '该客户是一家公司，这台舱将用于员工日常聚餐和接待客人。同样的整机交付方式，也适用于家庭院落、营地和度假村。',
    ],
    bodyEn: [
      'Last week we completed the installation of a copper kitchen pod for a customer. It stands in the yard outside their office building, among the autumn trees. The photos were taken on the day.',
      'The pod left our factory as one finished unit, fully assembled, with the plumbing and electrics already connected. On site it stayed closed while the forklift unloaded it, and our workers then pushed it into its final position.',
      'Once in place, the canopy opens and the grill, sink, fridge and storage are ready to use. The customer cooked on it the same day. No construction work was needed on site.',
      'This customer is a company; the pod will be used for staff meals and for receiving their guests. The same whole-unit delivery also works for a home backyard, a campsite or a resort.',
    ],
    image: '/news-copper-install.jpg',
    imageAltZh: '铜色厨房舱安装在客户办公楼外的院子里，秋树环绕，顶棚打开',
    imageAltEn: "Copper kitchen pod installed in the yard outside a customer's office building, canopy open among autumn trees",
    gallery: [
      { src: '/news-copper-closed.jpg', altZh: '铜色舱合拢的样子，工人正推着它移动位置，旁边是叉车', altEn: 'The copper pod closed up, being pushed into position by hand, forklift alongside' },
      { src: '/news-copper-lift.jpg', altZh: '顶棚的电动推杆特写，就是它把顶棚撑起来', altEn: 'Close-up of the electric lift strut that raises the canopy' },
    ],
    related: [
      { href: '/product/copper-studio/', zh: 'Copper Studio 铜色厨房舱', en: 'The Copper Studio pod' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
      { href: '/resources/shipping/', zh: '包装与运输', en: 'Packing & shipping' },
    ],
  },
];
