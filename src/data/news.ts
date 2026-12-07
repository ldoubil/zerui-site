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
    slug: 'canopy-lift-strut',
    date: '2026-11-30',
    tagZh: '工艺',
    tagEn: 'Craft',
    titleZh: '顶棚是靠什么撑起来的',
    titleEn: 'What Holds the Canopy Up',
    summaryZh:
      '顶棚不是靠人推的。撑起它的，是舱内的一根电动推杆——开关一开，慢慢升起，到位停住。',
    summaryEn:
      'The canopy is not pushed up by hand. An electric strut inside the pod does the lifting — press the switch, and it rises slowly and stops in place.',
    bodyZh: [
      '买家问得最多的，除了价格，就是顶棚：这么大一片，是怎么打开的，靠人推吗？',
      '不是人推的。顶棚靠电动推杆撑起来，就是照片里这根。开关一开，推杆慢慢把顶棚顶上去，到位停住；合上的时候再收回来。',
      '推杆装在舱体里面，不淋雨、不晒太阳。顶棚合紧之后，能挡雨防尘，舱可以一直放在户外。',
      '拍这张照片时，炉具旋钮上的保护膜还没撕。每台舱出厂前，推杆的升降都要再试一遍：顺不顺、有没有异响，试过才装箱。',
    ],
    bodyEn: [
      'Apart from price, the canopy is what buyers ask about most: a panel that big — how does it open? Do you push it up by hand?',
      "You don't. The canopy is lifted by an electric strut — the one in this photo. Press the switch and the strut raises the canopy slowly and stops in place; closing brings it back down.",
      'The strut sits inside the pod, out of the rain and sun. With the canopy closed tight, the worktop and equipment inside stay dry and dust-free, and the pod can live outdoors.',
      'When this photo was taken, the protective film was still on the grill knobs. Before any pod is crated, we run the strut up and down once more — checking it moves smoothly and quietly.',
    ],
    image: '/news-copper-lift.jpg',
    imageAltZh: '顶棚电动推杆特写，就是它把顶棚撑起来',
    imageAltEn: 'Close-up of the electric lift strut that raises the canopy',
    related: [
      { href: '/product/copper-studio/', zh: 'Copper Studio 铜色厨房舱', en: 'The Copper Studio pod' },
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/custom/', zh: '定制与 OEM', en: 'Custom & OEM' },
    ],
  },
  {
    slug: 'mirror-pod-at-night',
    date: '2026-12-03',
    tagZh: '产品',
    tagEn: 'Product',
    titleZh: '镜面舱的夜晚',
    titleEn: 'The Mirror Pod at Night',
    summaryZh:
      '镜面款的外壳是抛光不锈钢，白天照人影，晚上照院子。这组照片是前几天晚上在厂里院子里拍的。',
    summaryEn:
      'The mirror model has a polished stainless steel shell — it reflects people by day and the yard by night. These photos were taken in our factory yard a few nights ago.',
    bodyZh: [
      '这台是镜面款，外壳是抛光不锈钢。白天能照出人影，晚上开灯之后，照出来的是院子和篝火。',
      '照片是前几天晚上在厂里院子里拍的。顶棚打开、灯带开着，这一台上装的是烤炉加披萨炉的组合，设备可以按需要搭配。',
      '镜面这种表面，除了好看，也好打理：不锈钢不怕晒、不怕淋，脏了一擦就干净。放在院子、营地或者度假村里，它照着周围的环境，不抢景。',
      '五个款式里，镜面是最出片的一个。',
    ],
    bodyEn: [
      'This is the mirror model, with a polished stainless steel shell. In the daytime it reflects whoever walks past; at night, with the lights on, it reflects the yard and the bonfire.',
      'The photos were taken a few nights ago in our factory yard. Canopy open, light strips on — this unit is fitted with a grill and a pizza oven together; the equipment can be combined to suit.',
      'A mirror finish is easy to live with, apart from how it looks: stainless steel does not mind sun or rain, and it wipes clean. In a garden, at a campsite or a resort, it reflects its surroundings instead of standing out.',
      'Of our five models, the mirror is the one that photographs best.',
    ],
    image: '/news-mirror-night.jpg',
    imageAltZh: '镜面厨房舱在夜里，镜面外壳映着院子的灯光',
    imageAltEn: 'The mirror kitchen pod at night, its polished shell reflecting the yard lights',
    gallery: [
      { src: '/news-barbecue-fire.jpg', altZh: '镜面舱旁边的篝火，镜面外壳映着火光', altEn: 'Bonfire beside the mirror pod, firelight reflected in its shell' },
    ],
    related: [
      { href: '/product/mirror-edition/', zh: 'Mirror Edition 镜面厨房舱', en: 'The Mirror Edition pod' },
      { href: '/products/', zh: '产品系列', en: 'The product range' },
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
    ],
  },
  {
    slug: 'how-to-become-outdoor-kitchen-dealer',
    date: '2026-12-02',
    tagZh: '经销商',
    tagEn: 'Dealers',
    titleZh: '怎么做户外厨房经销商',
    titleEn: 'How to Become an Outdoor Kitchen Dealer',
    summaryZh:
      '想卖户外厨房，先拿一台放展厅。价格按量谈，素材免费给，区域独家可以谈条件——这是我们工厂这边的经销做法。',
    summaryEn:
      'Start with one showroom unit. Pricing steps down with volume, marketing assets are free, and territory exclusivity can be discussed — here is how dealing works with our factory.',
    bodyZh: [
      '如果你经营展厅、网店或建筑公司，想卖户外厨房，下面是我们这边的做法。我们是山东临沂的一家户外厨房工厂，每台厨房舱都在我们自己的车间里做成一台整机，水电接好、测好，再整机发走。',
      '先拿一台。不用一下订很多，大部分经销商先拿一台放展厅，摆在店里，让客户打开顶棚，试试烤炉和水槽，看看做工。卖得动再批量订。展厅里摆的那台，就是客户收到的那台。',
      '申请之前，先把三件事告诉我们，方便报价：第一，你在哪里卖，国家和城市，是展厅、网店还是工程渠道；第二，打算怎么卖，放店里、在网站上卖，还是做到工程项目里；第三，第一年大概能卖多少。不用精确数字，有个大概范围就能谈价格和区域。',
      '价格怎么定：我们没有公开价目表，价格按数量阶梯走，按市场和量来谈。把你预计的量告诉我们，我们直接给你报阶梯价。展厅样机按经销优惠价走，在报价里一起确认。区域独家可以谈，要对应销量条件，具体按区域大小和预计量来定。',
      '我们提供什么：产品图、视频、参数表、画册免费提供，你拿去就能上架和宣传。也可以贴你的牌子（OEM）。尺寸、布局和配置可以按你的市场改，开工之前都在图纸上定好。标准生产周期约 20 天，整机装箱，海运发出，附安装说明。',
      '怎么开始，一共四步：第一，发询盘，告诉我们你的国家和城市、销售方式和预计数量；第二，我们报价，和你谈价格、样机和区域条件；第三，第一台约 20 天后发出，摆进店里或上线开卖；第四，卖得动就按阶梯价补货，量越大价格越低。',
      '经销商常问的三个问题：做经销最低要订多少？一台就可以，大部分经销商先拿一台样机，确认当地卖得动再批量订。能用自己的牌子吗？可以，OEM 贴牌和定制配置都做，细节在报价时谈。交期多久？下单后约 20 天生产，整机装箱，海运发出。',
      '想谈经销，通过经销商计划页面把你的国家、城市和销售方式发我们，我们直接回报价。WhatsApp +86 178 5399 3611。',
    ],
    bodyEn: [
      'If you run a showroom, an online store, or a building company, and you want to sell outdoor kitchens, this is how it works with us. We are an outdoor kitchen factory in Linyi, China. We build each kitchen pod as one complete unit in our own workshop, connect the water and power here, test them, and ship the unit whole.',
      'Start with one unit. You do not need a large opening order. Most dealers start with one unit for the showroom. Put it on your floor, let customers open the canopy, use the grill and the sink, and see how it is built. When it sells, you order more. That first unit is the same unit your customer receives — what is in the showroom is what arrives.',
      'Three things help us quote you properly. First, where you sell: your country and city, and whether you sell from a showroom, online, or through building projects. Second, how you plan to sell it: on your floor, on your website, or specified into a project. Third, how many you expect to sell in the first year. We do not need exact numbers. A rough range is enough to talk about pricing and territory.',
      'We do not publish a price list. Prices step down with volume, and they are agreed per market and quantity. Tell us the quantities you expect and we will quote the tiers directly. Showroom display units are priced at a dealer discount, confirmed in your quotation. Territory exclusivity is available for dealers who meet agreed conditions, and we discuss it case by case — it depends on the size of the territory and the volume you expect.',
      'Product photos, videos, spec sheets and catalog files are free to use for your listings and advertising. We can also build the unit under your own brand. Sizes, layouts and equipment can be changed to fit your market, and we agree all of it on drawings before production starts. A standard build takes about 20 days. The unit ships whole in a crate, by sea, with installation guidance included.',
      'How to start, in four steps. One: send an enquiry — tell us your country and city, how you sell, and the quantities you expect. Two: we quote and agree the terms with you — pricing tiers, display terms and territory. Three: your first unit ships, about 20 days after order; put it in your showroom or list it online. Four: reorder at volume pricing as sales grow.',
      'Questions dealers ask us. How many do I need to order to become a dealer? One unit — most dealers start with a single showroom unit and move to volume orders once it sells. Can I sell under my own brand? Yes, private label and custom configurations are available, agreed at quotation. How long does delivery take? About 20 days to produce after order, then shipped whole by sea.',
      'If you want to talk about dealing, send us your country, city and how you sell through our dealer program page, and we will reply with a quotation. WhatsApp +86 178 5399 3611.',
    ],
    image: '/news-dealer-guide.jpg',
    imageAltZh: '夜里厂区院子里的三台厨房舱，顶棚打开，灯带亮着，前面生着篝火',
    imageAltEn: 'Three kitchen pods open in the factory yard at night, lights on, bonfire burning in front',
    related: [
      { href: '/custom/#dealer', zh: '经销商计划', en: 'Dealer program' },
      { href: '/products/', zh: '产品系列', en: 'The product range' },
      { href: '/custom/oem/', zh: 'OEM 与自有品牌', en: 'OEM & private label' },
    ],
  },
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
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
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
