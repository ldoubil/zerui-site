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
  /** 可选：仅用于 head 的 meta description（正文与列表仍用 summary） */
  metaDescEn?: string;
  /** 可选：仅用于 head 的 SEO 标题与中文 meta description */
  metaTitleZh?: string;
  metaTitleEn?: string;
  metaDescZh?: string;
  bodyZh: string[];
  bodyEn: string[];
  /** 可选配图：放在 public/ 下的图片路径，如 '/canopy-factory.jpg'；无图则不填 */
  image?: string;
  imageAltZh?: string;
  imageAltEn?: string;
  /** 可选视频：放在 public/ 下，如 '/videos/wiring-conduit.mp4' */
  video?: string;
  videoPoster?: string;
  videoAltZh?: string;
  videoAltEn?: string;
  /** 视频时长（ISO 8601，如 PT5S），用于 VideoObject.duration */
  videoDuration?: string;
  /** 可选多段视频：文章顶部以竖屏卡片组展示 */
  videos?: {
    src: string;
    poster?: string;
    altZh: string;
    altEn: string;
    duration?: string;
  }[];
  /** 文末图集（可选）：正文之后、「相关页面」之前展示 */
  gallery?: { src: string; altZh: string; altEn: string }[];
  /** 文末「相关页面」内链：产品页会反向链回引用它的动态 */
  related?: { href: string; zh: string; en: string }[];
}

export const newsPosts: NewsPost[] = [
  {
    slug: 'snow-in-the-yard',
    date: '2026-12-30',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '一觉醒来院子下雪了，两台户外厨房站在雪里❄️',
    titleEn: 'Woke up to snow in the yard — two outdoor kitchens standing in it ❄️',
    metaTitleZh: '下雪了！院子里的两台户外厨房站在雪里❄️｜ZERUI 泽锐',
    metaTitleEn: 'Snow in the Yard: Two Outdoor Kitchens Standing in the Snow | ZERUI News',
    metaDescZh:
      '早上到厂里，院子一夜之间白了：地面、花坛、棕榈树全盖着雪，两台户外厨房就站在雪里，雪花还在往下落。',
    metaDescEn:
      'Arrived at the factory to a yard turned white overnight: paving, planters and palm all under snow, two outdoor kitchens standing in it.',
    summaryZh:
      '早上到厂里，院子一夜之间白了：地面、花坛、棕榈树全盖着雪，两台户外厨房就站在雪里，雪花还在往下落。',
    summaryEn:
      'Arrived at the factory to a yard turned white overnight: paving, planters and palm all under snow, two outdoor kitchens standing in it.',
    bodyZh: [
      '一觉醒来，院子下雪了❄️ 地面、花坛、棕榈树，全盖上了一层白。',
      '两台户外厨房就站在雪里，一台黑的，一台灰蓝的，顶棚上落了一层，台面上也是。雪花还在往下飘，落在镜头前，落在烤炉边上。',
      '院子中间那只小长颈鹿还站在那儿，头顶也戴了一撮雪，莫名可爱。',
      '平时看惯了晴天和雨天的院子，下雪这天还是忍不住多拍了几段——雪落在不锈钢上，一点不违和❄️',
    ],
    bodyEn: [
      'Woke up to snow in the yard ❄️ The paving, the planters, the palm — everything under a layer of white.',
      'Two outdoor kitchens stood in it, one black, one grey-blue, snow settling on the canopies and on the worktops. Flakes kept falling past the lens and past the grill.',
      'The little giraffe figure in the middle of the yard was still standing there too, a tuft of snow on its head — somehow very cute.',
      'We’re used to the yard in sun and rain, but on a snow day I couldn’t stop filming — snow on stainless steel looks just right ❄️',
    ],
    image: '/videos/poster-yard-snow-hero.webp',
    imageAltZh: '雪中的黑色户外厨房，顶棚下是烤炉、台面与小冰箱，雪花飘落',
    imageAltEn: 'The black outdoor kitchen in falling snow, with grill, worktop and fridge under the canopy',
    videos: [
      {
        src: '/videos/yard-snow-1.mp4',
        poster: '/videos/poster-yard-snow-1.webp',
        altZh: '下雪的院子全景：两台户外厨房分列两侧，中间棕榈树和小长颈鹿都落满了雪，雪花不停飘落',
        altEn: 'Snowy yard: two outdoor kitchens on either side, the palm and the little giraffe figure covered in snow as flakes keep falling',
        duration: 'PT5S',
      },
      {
        src: '/videos/yard-snow-2.mp4',
        poster: '/videos/poster-yard-snow-2.webp',
        altZh: '镜头靠近黑色户外厨房，顶棚下烤炉、水槽与小冰箱清晰可见，雪花在镜头前飘落',
        altEn: 'Close on the black outdoor kitchen in falling snow, grill, sink and glass-door fridge under the canopy',
        duration: 'PT3S',
      },
    ],
    related: [
      { href: '/news/winter-packing-and-frost/', zh: '院子结冰那天，车间里在装箱', en: 'The day the yard froze over' },
      { href: '/products/', zh: '户外厨房产品', en: 'Outdoor kitchens' },
    ],
  },
  {
    slug: 'rainy-yard-walk',
    date: '2026-12-27',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '雨还没停，走到这一台前面就走不动了🌧️',
    titleEn: 'It was still raining, and I couldn’t walk past this one 🌧️',
    metaTitleZh: '下雨天的院子：灰蓝柜门配镜面背板，走到这一台就走不动了🌧️｜ZERUI 泽锐',
    metaTitleEn: 'A Rainy Walk Around the Yard: Grill, Pizza Oven and Mirror Back Panel | ZERUI News',
    metaDescZh:
      '雨还没停，慢慢走过院子：灰蓝色柜门、镜面背板、烤炉和披萨炉并排，旁边一只红瓶子，灯亮着。下雨天的院子，越看越好看。',
    metaDescEn:
      'Still raining, walking slowly across the yard: grey-blue doors, mirror back panel, grill and pizza oven side by side, a red bottle, lights on.',
    summaryZh:
      '雨还没停，慢慢走过院子：灰蓝色柜门、镜面背板、烤炉和披萨炉并排，旁边一只红瓶子，灯亮着。下雨天的院子，越看越好看。',
    summaryEn:
      'Still raining, walking slowly across the yard: grey-blue doors, mirror back panel, grill and pizza oven side by side, a red bottle, lights on.',
    bodyZh: [
      '雨还没停，地上全是水光。慢慢走过院子，走到这一台前面就走不动了。',
      '灰蓝色的柜门，配一整面镜面背板——院子里那排木栅栏、屋顶、还有天，全被它收了进去。',
      '中间是烤炉，旁边并排一台披萨炉，再往右是个小冰箱。台面上还放着一只红瓶子，灰蓝配一点红，莫名好看。',
      '灯开着，蓝蓝的一排。下雨天没什么事，就站在檐下看它，越看越好看🌧️',
    ],
    bodyEn: [
      'The rain hadn’t stopped and the ground was all water and light. Walking slowly across the yard, I couldn’t walk past this one.',
      'Grey-blue doors under a full mirror back panel — the wooden fence, the roof and the sky all got caught in it.',
      'A grill in the middle, a pizza oven right beside it, a small fridge further right. A red bottle left on the worktop — grey-blue with a touch of red, somehow just right.',
      'The lights are on, a row of blue. Nothing much to do on a rainy day — just standing under the eave looking at it, and it keeps looking better 🌧️',
    ],
    image: '/videos/poster-rainy-walk-hero.webp',
    imageAltZh: '下雨天的院子里，灰蓝色柜门的户外厨房，镜面背板映着木栅栏与天，烤炉旁放着一只红瓶子',
    imageAltEn: 'Grey-blue outdoor kitchen in the rain, its mirror back panel reflecting the fence and sky, a red bottle beside the grill',
    videos: [
      {
        src: '/videos/rainy-walk.mp4',
        poster: '/videos/poster-rainy-walk.webp',
        altZh: '镜头沿雨中户外厨房缓慢横移：烤炉、披萨炉、玻璃门小冰箱依次出现，镜面背板映着院子',
        altEn: 'The camera pans slowly along the outdoor kitchen in the rain: grill, pizza oven and a glass-door fridge, with the yard reflected in the mirror back panel',
        duration: 'PT6S',
      },
    ],
    related: [
      { href: '/news/rain-in-the-yard/', zh: '下雨了，它还在院子里站着', en: 'Rain in the yard' },
      { href: '/products/', zh: '户外厨房产品', en: 'Outdoor kitchens' },
    ],
  },
  {
    slug: 'rain-in-the-yard',
    date: '2026-12-26',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '下雨了，它还在院子里站着，灯还亮着🌧️',
    titleEn: 'It rained this morning, and it just stood there in the yard with the lights on 🌧️',
    metaTitleZh: '下雨天的院子：户外厨房还在淋雨，灯还亮着🌧️｜ZERUI 泽锐',
    metaTitleEn: 'Rain in the Yard: The Outdoor Kitchen Still Standing | ZERUI News',
    metaDescZh:
      '早上到厂里天就在下雨，院子里的户外厨房还站在那儿，顶棚边上滴答滴答往下掉水珠，灯还亮着。下雨天的院子，安静得有点治愈。',
    metaDescEn:
      'It rained at the factory this morning: the outdoor kitchen stood in the yard, water dripping off the canopy, lights still on. A quiet, soothing rain.',
    summaryZh:
      '早上到厂里天就在下雨，院子里的户外厨房还站在那儿，顶棚边上滴答滴答往下掉水珠，灯还亮着。下雨天的院子，安静得有点治愈。',
    summaryEn:
      'It rained at the factory this morning: the outdoor kitchen stood in the yard, water dripping off the canopy, lights still on. A quiet, soothing rain.',
    bodyZh: [
      '早上到厂里，天就在下雨。路过院子，看到它还在那儿站着，顶棚边上挂着一排水珠，滴答滴答往下掉。',
      '地是湿的，顶棚是湿的，台面上也是湿的——但它看起来一点都不狼狈，反而比晴天更好看，不锈钢台面被雨一洗，亮得像新的。',
      '里面灯还开着，蓝蓝的一排。雨在外面，灯在里面，画面安静得有点治愈。',
      '下雨天也不用急着搬，院子里的东西，本来就该经得起院子里的天气🌧️',
    ],
    bodyEn: [
      'Got to the factory this morning and it was already raining. Walking past the yard, there it was, still standing, a row of drops hanging off the edge of the canopy, drip by drip.',
      'The ground was wet, the canopy was wet, the worktop was wet — but it didn’t look the least bit sorry for itself. If anything it looked better than on a sunny day: the stainless worktop washed clean and bright.',
      'The lights inside were still on, a little row of blue. Rain outside, light inside, quiet enough to feel soothing.',
      'No need to rush it indoors on a rainy day. Things made for the garden should stand up to the garden’s weather 🌧️',
    ],
    image: '/videos/poster-rain-noon-hero.webp',
    imageAltZh: '下雨天的院子里，黑色户外厨房顶棚上挂着水珠，水从棚边滴落',
    imageAltEn: 'Water dripping off the canopy of the black outdoor kitchen in the rain',
    videos: [
      {
        src: '/videos/rain-noon.mp4',
        poster: '/videos/poster-rain-noon.webp',
        altZh: '雨中的户外厨房，顶棚边缘不断滴水，柜内灯亮着，地面湿透',
        altEn: 'The outdoor kitchen in the rain, water dripping from the canopy edge, interior lights on and wet paving below',
        duration: 'PT1S',
      },
    ],
    related: [
      { href: '/news/stainless-steel-vs-aluminium/', zh: '为什么我们用不锈钢，不用铝', en: 'Why we use stainless steel, not aluminium' },
      { href: '/products/', zh: '户外厨房产品', en: 'Outdoor kitchens' },
    ],
  },
  {
    slug: 'mirror-noon',
    date: '2026-12-24',
    tagZh: '产品',
    tagEn: 'Product',
    titleZh: '这是镜子嘛嘿嘿，这是我们的镜面款哦，真的非常漂亮',
    titleEn: 'Is it a mirror? Hehe — this is our mirror edition, and it’s really beautiful',
    metaTitleZh: '这是镜子嘛嘿嘿！我们的镜面款户外厨房也太漂亮了｜ZERUI 泽锐',
    metaTitleEn: 'Is It a Mirror? Our Mirror Edition Outdoor Kitchen | ZERUI News',
    metaDescZh:
      '中午路过院子被反光晃了一下，定睛一看：这是镜子嘛嘿嘿，原来是镜面款户外厨房，把棕榈树、屋顶和蓝天全照进去了，真的非常漂亮。',
    metaDescEn:
      'Walked past the yard and got flashed by the sun — it was our mirror edition outdoor kitchen, reflecting the palm, the roof and the blue sky.',
    summaryZh:
      '路过院子被闪了一下眼睛，定睛一看：这是镜子嘛嘿嘿，是我们家的镜面款户外厨房，把整个院子都照进去了，真的非常漂亮～',
    summaryEn:
      'Walked past the yard, got flashed by the sun and looked twice: is it a mirror? It’s our mirror edition outdoor kitchen, reflecting the whole yard — honestly beautiful.',
    bodyZh: [
      '中午去院子，被一道反光晃了一下眼睛。定睛一看：这是镜子嘛嘿嘿。',
      '凑近了才发现，是我们家的镜面款户外厨房。抛光不锈钢的表面，把院子里的棕榈树、屋顶和蓝天全照进去了，连旁边的烧烤炉和灯都清清楚楚。',
      '最神奇的是站在它面前，它把整个院子还给你——树在动，云在动，它也跟着动。怪不得每次路过都忍不住多看两眼。',
      '真的非常漂亮，不是我说，是太阳说的✨',
    ],
    bodyEn: [
      'Went out to the yard at noon and got flashed by a reflection. Took a second look: is it a mirror?',
      'Up close it turned out to be our mirror edition outdoor kitchen. The polished stainless surface caught the palm, the roof and the blue sky — even the grill and the lights beside it.',
      'The best part is standing in front of it: it hands the whole yard back to you — the tree moves, the clouds move, and it moves with them. No wonder I can’t walk past without looking twice.',
      'It really is beautiful — don’t take my word for it, the sun says so ✨',
    ],
    image: '/videos/poster-mirror-noon-hero.webp',
    imageAltZh: '镜面款户外厨房的抛光不锈钢表面映出院子里的棕榈树与天空',
    imageAltEn: 'The polished stainless surface of the mirror edition outdoor kitchen reflecting the palm tree and sky in the yard',
    videos: [
      {
        src: '/videos/mirror-noon.mp4',
        poster: '/videos/poster-mirror-noon.webp',
        altZh: '镜面款户外厨房外壳映出院子的棕榈树、屋顶、烧烤炉与灯，镜头沿镜面移动',
        altEn: 'The mirror edition outdoor kitchen reflecting the palm, roof, grill and lights as the camera moves along its surface',
        duration: 'PT5S',
      },
    ],
    related: [
      { href: '/news/mirror-outdoor-kitchen-at-night/', zh: '镜面户外厨房的夜晚', en: 'The mirror kitchen at night' },
      { href: '/products/', zh: '户外厨房产品', en: 'Outdoor kitchens' },
    ],
  },
  {
    slug: 'yard-noon-skewers',
    date: '2026-12-18',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '谁懂啊！中午在院子里烤串晒太阳也太治愈了吧🌞',
    titleEn: 'We grilled skewers in the yard at noon and it was the best kind of break 🌞',
    metaTitleZh: '中午在院子里烤串晒太阳也太治愈了吧｜户外厨房工厂日常｜ZERUI 泽锐',
    metaTitleEn: 'Skewers in the Yard at Noon: A Factory Afternoon | ZERUI News',
    metaDescZh:
      '中午太阳一出来就坐不住了：桌子搬到院子，切盘草莓、烤点肉串，狗子在脚边转来转去。记录 ZERUI 临沂工厂里一个松弛的午后。',
    metaDescEn:
      'The sun came out at noon and nobody could stay inside: table into the yard, strawberries cut, skewers on the grill, the dog circling our feet.',
    summaryZh:
      '中午太阳一出来就坐不住了！桌子搬到院子，切盘草莓、烤点肉串，狗子在脚边转来转去，谁懂这种松弛感啊～',
    summaryEn:
      'The sun came out at noon and nobody could stay inside. Table out in the yard, strawberries cut, skewers on, the dog circling our feet — that easy afternoon feeling.',
    bodyZh: [
      '谁懂啊！中午太阳一出来，屋里根本待不住，直接把桌子搬到院子里，今日份小确幸安排上了～',
      '先切一盘草莓🍓 红彤彤摆上桌，氛围感一下就来了；肉串是早上就穿好的，油纸上倒点蘸料，看着就很有食欲。',
      '炉子一点，油滴下去滋滋响，这个声音也太解压了吧！有人翻串，有人先偷吃一串，院里的狗子在脚边转来转去，赶都赶不走，可爱到犯规🐶',
      '晒着太阳吃串，风也是暖暖的，大家也没聊什么正事，就随便唠唠嗑，时间好像都慢下来了。',
      '吃完把东西收了收，桌椅还留在院子里，太阳也还在。普通的一个中午，但真的会被这种小日子治愈到✨',
    ],
    bodyEn: [
      'Nobody warned me how good it feels when the sun comes out at noon and you just can’t stay indoors — table straight out into the yard, tiny joy of the day sorted.',
      'Strawberries first 🍓 a plate of red on the table sets the whole mood; the skewers were threaded in the morning, seasoning poured onto paper, and it already looked like a good lunch.',
      'Once the grill was lit the fat dripped and sizzled — honestly the most satisfying sound. Someone turned the skewers, someone else sneaked one early, and the yard dog wove around our feet and refused to leave 🐶',
      'We ate in the warm sun, the wind was mild, nobody talked about anything serious, just small talk while the afternoon slowed down.',
      'We tidied a little and left the table and chairs out there, sun still shining. Just an ordinary midday, but the kind that quietly fixes your mood ✨',
    ],
    image: '/videos/poster-yard-noon-hero.webp',
    imageAltZh: '院子里的木桌上放着切好的草莓和肉串，一人站在桌边切水果，狗在旁边',
    imageAltEn: 'A wooden table in the yard with cut strawberries and skewers while someone slices fruit and the dog stands nearby',
    videos: [
      {
        src: '/videos/yard-noon-fruit.mp4',
        poster: '/videos/poster-yard-noon-fruit.webp',
        altZh: '一人在院子里的木桌旁切草莓，桌上摆着水果和肉串，狗在脚边转',
        altEn: 'Someone cutting strawberries at a wooden table in the yard, fruit and skewers laid out, the dog circling at their feet',
        duration: 'PT3S',
      },
      {
        src: '/videos/yard-noon-grill.mp4',
        poster: '/videos/poster-yard-noon-grill.webp',
        altZh: '炉子上烤着肉串，有人伸手翻面，旁边放着蘸料和垫了油纸的盘子',
        altEn: 'Skewers cooking on the grill while someone turns them, seasoning and a paper-lined plate beside it',
        duration: 'PT4S',
      },
      {
        src: '/videos/yard-noon-yard.mp4',
        poster: '/videos/poster-yard-noon-yard.webp',
        altZh: '院子里摆着木桌和椅子，旁边是开着顶棚的户外厨房，狗走过碎石边',
        altEn: 'The yard with the wooden table and chairs beside the open-canopy outdoor kitchen as the dog walks past the gravel',
        duration: 'PT3S',
      },
    ],
    related: [
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/products/', zh: '户外厨房产品', en: 'Outdoor kitchens' },
    ],
  },
  {
    slug: 'winter-packing-and-frost',
    date: '2026-12-14',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '院子结冰那天，车间里在装箱',
    titleEn: 'The Day the Yard Froze Over',
    metaTitleZh: '院子结冰那天，车间里在装箱｜户外厨房工厂日常｜ZERUI 泽锐',
    metaTitleEn: 'The Day the Yard Froze Over: Packing Outdoor Kitchens | ZERUI News',
    metaDescZh:
      '这两天降温，院子里的地面结了冰；车间里两台户外厨房开着顶棚在打包，木箱已经立在旁边了。记录 ZERUI 临沂工厂在降温天里的真实打包与出货准备过程，了解户外厨房如何包装与保护。',
    summaryZh:
      '这两天降温，院子里的地面结了冰；车间里两台户外厨房开着顶棚在打包，木箱已经立在旁边了。',
    summaryEn:
      'Ice on the yard, two outdoor kitchens open in the workshop, a fitter wrapping a grill — a short note from the factory floor.',
    metaDescEn:
      'Ice on the yard, two outdoor kitchens open in the workshop, one fitter wrapping a grill in bubble wrap: a short note from the ZERUI factory floor.',
    bodyZh: [
      '这两天降温，院子里的地面结了一层冰，车轮压过去的印子冻在里头，走两步就得放慢。车间里没停，两台户外厨房开着顶棚，等着打包。',
      '师傅蹲在整机前，把烤炉和控制面板用铝箔气泡膜裹上，一段一段缠蓝色胶带，边角也压住。里面的灯带和冰箱灯亮着，另一台里面还有人蹲着收尾；地上的工具、料框和梯子摊了一片，谁也没顾上收。',
      '左边那个木箱已经立好了，一人多高，胶合板面，四边钉着木方。这两台装进去，这票货就算发出去了；外面地还硬着，柜子到了再装车。',
    ],
    bodyEn: [
      'A cold snap this week. The concrete in the yard has a skin of ice on it, wheel tracks frozen in, and everyone walks a little slower. Work carries on inside, with two outdoor kitchens standing open, waiting to be packed.',
      'A fitter crouches at the grill and wraps it, and the control panel beside it, in foil bubble wrap, a length of blue tape at a time, pressing the corners down. The light strip and the fridge light are on; in the second outdoor kitchen someone is still finishing up. Tools, crates and a step ladder are spread across the floor, and nobody has stopped to tidy them.',
      'The crate on the left is already standing, taller than a person — plywood over a timber frame. Once these two go in, this order is on its way; the ground outside is still hard, so the container can wait.',
    ],
    image: '/news-winter-packing-workshop.jpg',
    imageAltZh: '车间里两台户外厨房顶棚打开，师傅正把烤炉包上铝箔气泡膜并用蓝胶带固定，左侧是整机木箱',
    imageAltEn:
      'Two outdoor kitchens with canopies open in the workshop while a fitter wraps the grill in foil-faced bubble wrap and blue tape, the timber crate at left',
    gallery: [
      {
        src: '/news-winter-frost-yard.jpg',
        altZh: '厂区院子地面结霜结冰，留着车轮压过的痕迹，一侧沿墙停着一排设备，远处是厂房楼房',
        altEn:
          'The factory yard under frost: ice on the concrete, frozen wheel tracks, a row of units parked along the wall and the factory buildings behind',
      },
    ],
    related: [
      { href: '/resources/shipping/', zh: '包装与运输', en: 'Packing & shipping' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
    ],
  },
  {
    slug: 'yard-at-dusk',
    date: '2026-12-08',
    tagZh: '场景',
    tagEn: 'Scene',
    titleZh: '先看院子，再选户外厨房',
    titleEn: 'Look at the Yard Before the Outdoor Kitchen',
    metaTitleZh: '先看院子，再选户外厨房：傍晚看场地的三个要点｜ZERUI 户外厨房',
    metaTitleEn: 'Look at the Yard Before You Choose the Outdoor Kitchen | ZERUI News',
    metaDescZh:
      '傍晚的院子最能看出一个位置好不好：光从哪来、风从哪边过、地面排不排水。选户外厨房之前，先在院子里站十分钟，从采光、风向与排水判断场地是否适合安装户外厨房，帮助买家选到更适合场地的型号。',
    summaryZh:
      '傍晚的院子最能看出一个位置好不好：光从哪来、风从哪边过、地面排不排水。选户外厨房之前，先在院子里站十分钟。',
    summaryEn:
      'A yard at dusk tells you whether a spot actually works: where the light falls, where the wind comes from, whether the ground drains. Before choosing an outdoor kitchen, stand in your yard for ten minutes.',
    metaDescEn:
      'Before choosing an outdoor kitchen, stand in your yard at dusk: check the light, the wind and whether the ground drains properly.',
    bodyZh: [
      '视频拍的是傍晚的院子：深色的顶棚把光挡在外檐，木格栅隔开风，地面铺着碎石。这个时间点最能看出一块户外空间好不好用——光线斜下来，哪里晒、哪里暗、风从哪边来，都藏不住。',
      '很多人选户外厨房，先看型号、尺寸和配置。其实第一件事是看院子：户外厨房放在哪一面墙，顶棚朝哪个方向抬，人站在操作位时背对什么、面对什么。位置选错，再好的户外厨房也用得少。',
      '顶棚抬起来，就是操作区的屋顶，挡太阳也挡小雨。院子本来就有屋檐或廊架，户外厨房可以贴着放；如果完全空旷，最好加一面挡风的格栅或矮墙，火才稳，人也坐得住。',
      '地面：碎石、木平台、瓷砖都能放，关键是平整、能排水。箱体背后要留出检修和走线的空间，别贴死墙——电线穿管、检修口都在背板这一侧。',
      '光：傍晚最舒服的是自然光加一两盏低位的灯。如果里面预留了照明和插座，灯挂在哪里、开关放在哪里，最好在安装之前就想好。',
      '选户外厨房之前，可以先在自家院子里站一会儿，看看傍晚的光和风从哪边来，再决定放在哪里。',
    ],
    bodyEn: [
      'The video shows a yard at dusk: a dark canopy holding the light off the eaves, a timber screen breaking the wind, gravel underfoot. This is the hour that shows whether an outdoor space actually works — the light comes in low, and there is nowhere to hide which side is sunlit, which is dark, and where the wind comes from.',
      'Most people start with the model, the size and the options. The first thing to look at is the yard: which wall the outdoor kitchen goes against, which way the canopy should open, what you face and what is behind you at the cooking position. Pick the wrong spot and even a good outdoor kitchen gets used rarely.',
      'The canopy, raised, is the roof over the cooking area — it blocks sun and light rain. If the yard already has eaves or a pergola, the outdoor kitchen can sit under it; if it is completely open, add a windbreak screen or a low wall so the fire stays steady and people stay seated.',
      'Ground: gravel, timber deck and tile all work; what matters is a level surface that drains. Leave service and cable space behind the outdoor kitchen rather than pushing it flat to the wall — the conduit runs and the access panel are on the back side.',
      'Light: the most comfortable evening light is daylight plus one or two low fixtures. If the outdoor kitchen has lighting and sockets, decide where the lights hang and where the switches sit before installation, not after.',
      'Before choosing an outdoor kitchen, spend a few minutes in your own yard at dusk and see where the light and wind come from. That usually settles where the outdoor kitchen should go.',
    ],
    image: '/videos/poster-yard.webp',
    imageAltZh: '傍晚的院子：顶棚、木格栅与碎石地面',
    imageAltEn: 'A yard at dusk: canopy, timber screen and gravel ground',
    video: '/videos/yard-dusk.mp4',
    videoPoster: '/videos/poster-yard.webp',
    videoAltZh: '傍晚的院子，光从顶棚下斜进来',
    videoAltEn: 'The yard at dusk, with light slanting in under the canopy',
    videoDuration: 'PT5S',
    related: [
      { href: '/products/', zh: '产品系列', en: 'Product range' },
      { href: '/resources/installation', zh: '安装与基础', en: 'Installation & base' },
      { href: '/contact/', zh: '联系我们', en: 'Contact us' },
    ],
  },
  {
    slug: 'wiring-in-conduit',
    date: '2026-12-08',
    tagZh: '工艺',
    tagEn: 'Craft',
    titleZh: '看不见的线路，也走管',
    titleEn: 'Wiring You Cannot See, Still in Conduit',
    metaTitleZh: '看不见的线路也走管：户外厨房电线穿管与保护做法｜ZERUI 泽锐',
    metaDescZh:
      '装好柜门和台面之后，里面的电线基本看不见。看不见，不代表可以随便走——我们的每一根线都穿管，进盒处加护圈。了解 ZERUI 在防水、防潮与线路保护上的工厂做法。',
    summaryZh:
      '装好柜门和台面之后，里面的电线基本看不见。看不见，不代表可以随便走——我们的每一根线都穿管，进盒处加护圈。',
    summaryEn:
      'Once the doors and worktop go on, you barely see the wiring inside an outdoor kitchen. Out of sight does not mean it can be done carelessly — every cable runs in conduit, with a protective collar where it enters a box.',
    metaDescEn:
      'Inside a ZERUI outdoor kitchen every cable runs in conduit, with a protective collar where it enters a box — wiring you cannot see is still done properly.',
    bodyZh: [
      '视频拍的是箱体背面，柜门和台面还没装。红色的是阻燃穿线管，所有电线都从管子里走，沿背板横向固定，再分到各个接线盒。',
      '为什么要穿管：户外温差大、湿度高，箱体在运输和推杆启停时还会有震动。线皮长期贴着钢板磨，或者在穿孔处被毛刺划开，一开始不会出问题，两三年后才突然短路。穿管等于给每一根线加了一层保护。',
      '细节在接口：管子进接线盒的位置都加了护圈，线不会直接蹭金属边；管身用固定卡扣压住，不会因为震动松脱、下垂。这些零件不贵，费的是工时。',
      '装好之后，柜门一关、台面一盖，这些线路就看不见了。护圈和卡扣不会因为客户看不到就省掉。',
      '这样做也方便以后维修：线在管子里，哪一路出问题可以抽出来换，不用拆整面背板。户外厨房要用很多年，线路要经得起修，也要经得起改。',
      '装好后我们会再检查一遍，确认线管固定牢靠，没有下垂和松动。',
    ],
    bodyEn: [
      'The video shows the back of an outdoor kitchen before the doors and worktop go on. The red parts are flame-retardant conduits; every cable runs inside them, fixed horizontally along the back panel and then split off to the junction boxes.',
      'Why conduit: outdoors there is a wide temperature range, high humidity, and vibration from transport and from the strut opening and closing. A cable sheath rubbing against steel, or cut by a burr at a pass-through hole, will not fail straight away — it fails two or three years later, suddenly. Conduit gives every cable a protective layer.',
      'The details are at the joints: every conduit entry into a box has a collar, so the cable never rubs on a bare metal edge; the conduit itself is held by clips so it cannot work loose or sag under vibration. These parts are cheap; the cost is in the labour.',
      'Once the doors and worktop are on, none of this is visible. We still fit every collar and clip; they are not left out because the customer will not see them.',
      'It also makes future service easier: with the cable inside conduit, a faulty run can be pulled out and replaced without stripping the whole back panel. An outdoor kitchen is used for years, and its wiring has to survive repair and modification.',
      'After assembly we check again that every conduit is fixed in place, with no sagging or loose clips.',
    ],
    image: '/videos/poster-wiring.webp',
    imageAltZh: '箱体背面：电线穿管后进入接线盒',
    imageAltEn: 'Back of the outdoor kitchen: wiring running in conduit into junction boxes',
    video: '/videos/wiring-conduit.mp4',
    videoPoster: '/videos/poster-wiring.webp',
    videoAltZh: '箱体背板背面，所有内部线路穿红色阻燃管并固定',
    videoAltEn: 'The back panel of an outdoor kitchen, with all internal wiring run in red flame-retardant conduit',
    videoDuration: 'PT4S',
    related: [
      { href: '/products/configuration', zh: '配置与电路', en: 'Configuration & electrics' },
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/contact/', zh: '联系我们', en: 'Contact us' },
    ],
  },
  {
    slug: 'stainless-steel-vs-aluminium',
    date: '2026-12-08',
    tagZh: '工艺',
    tagEn: 'Craft',
    titleZh: '为什么我们用不锈钢，不用铝',
    titleEn: 'Why We Use Stainless Steel, Not Aluminium',
    metaTitleZh: '为什么我们用不锈钢，不用铝？户外厨房材质对比｜ZERUI 泽锐',
    metaDescZh:
      '铝更轻、更便宜，也常见——入门级箱体里常见的是夹芯铝板。但一台常年放在户外的户外厨房，要承重、要靠近炉火、还要能修，这几件事上，不锈钢更合适。从承重、耐热与维修角度了解材质差异。',
    summaryZh:
      '铝更轻、更便宜，也常见——入门级箱体里常见的是夹芯铝板。但一台常年放在户外的户外厨房，要承重、要靠近炉火、还要能修，这几件事上，不锈钢更合适。',
    summaryEn:
      'Aluminium is lighter, cheaper and common — often as a sandwich panel in entry-level outdoor kitchens. But an outdoor kitchen that stays outside all year has to carry weight, sit next to a hot grill and be repairable, and on those points stainless steel is the better fit.',
    metaDescEn:
      'Why ZERUI builds outdoor kitchens from 304 stainless steel rather than aluminium sandwich panels: weight, heat and repairability.',
    bodyZh: [
      '铝更轻、更便宜，这没什么好回避的。只是便宜通常有便宜的代价：市面上不少入门级箱体用的是夹芯铝板，看上去很厚，其实一磕就凹。我们不会为了省成本改用铝。不是铝不能用，而是这台户外厨房常年放在户外，要承重、要靠近炉火、还要能修。这几件事上，不锈钢更合适。',
      '刚性：箱体要挂柜门、台面、油烟机和顶棚推杆。夹芯铝板的面板通常只有零点几毫米，铰链和推杆的固定点一受力就下陷；要做到和不锈钢一样的刚性，得加厚、加筋、加背板，重量和成本优势也就没了。我们的箱体是 304 不锈钢板，日常磕碰不容易留下坑。',
      '热：烤炉和油烟机附近温度高。铝受热后强度掉得比不锈钢快，夹芯板中间的塑料或泡沫芯更怕长期烘烤，会老化、脱层。不锈钢在高温下更稳，箱体包着烹饪设备，这个余量很重要。',
      '切边和接缝：夹芯板切开后芯材是露在外面的，潮气从缝里进去，芯材老化、面板起鼓；铝皮和不锈钢紧固件在潮湿含盐的环境里接触，还会有电偶腐蚀。整机用一种金属，就少一个隐患。但 304 不是不生锈：海边盐雾、含氯清洁剂会留下水痕甚至点蚀，定期用清水冲洗、擦干，比什么涂层都管用。',
      '修复：不锈钢可以焊接、打磨、重新拉丝，局部修复后不明显；夹芯铝板凹了基本只能换板，换板还得拆台面、拆设备。',
      '如果只是要一个轻便、短期使用的柜子，铝也够用；常年放在院子里的户外厨房，我们选用 304 不锈钢。',
    ],
    bodyEn: [
      'Aluminium is lighter and cheaper — there is no point pretending otherwise. But cheaper usually comes at a price: many entry-level outdoor kitchens use aluminium sandwich panels that look thick but dent easily. We would not switch to aluminium to save cost. It is not that aluminium cannot work; it is that this outdoor kitchen lives outdoors all year, carries equipment and a canopy, sits next to a hot grill and has to be repairable. On those points, stainless steel is the better fit.',
      'Rigidity: the body carries cabinet doors, the worktop, the range hood and the canopy strut. The skins on a sandwich panel are often under a millimetre thick, so hinge and strut anchor points sink under load. Matching stainless stiffness means thicker skins, stiffeners and backing plates — which erodes the weight and cost advantage. Our body is 304 stainless, which resists dents in daily use.',
      'Heat: around the grill and the hood, temperatures are high. Aluminium loses strength faster than stainless as it heats up, and the plastic or foam core of a sandwich panel ages and delaminates under long-term heat. Stainless stays more stable; for a body that surrounds cooking equipment, that margin matters.',
      'Cut edges and joints: once a sandwich panel is cut, the core is exposed, moisture gets in and the skins start to blister. Aluminium in contact with stainless fasteners in a damp, salty environment also invites galvanic corrosion. Building the body in one metal removes that risk. But 304 is not rust-proof: coastal salt and chlorine-based cleaners can leave tea staining or pitting. Rinsing with fresh water and drying is more effective than any coating.',
      'Repair: stainless can be welded, ground and re-brushed; a local repair is hard to spot. A dented sandwich panel usually means a new panel, and replacing it means stripping the worktop and equipment.',
      'If you need a light, short-term cabinet, aluminium is fine. For a kitchen that stays in a garden year after year, we use 304 stainless steel.',
    ],
    image: '/stainless-steel-sheets.jpg',
    imageAltZh: '车间里码放的 304 不锈钢板材与液压冷压设备',
    imageAltEn: '304 stainless steel panels stacked in the workshop beside the hydraulic press',
    related: [
      { href: '/products/catalogue/', zh: '完整目录', en: 'Full catalogue' },
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/custom/oem/', zh: '定制与 OEM', en: 'Custom & OEM' },
    ],
  },
  {
    slug: 'canopy-lift-strut',
    date: '2026-11-30',
    tagZh: '工艺',
    tagEn: 'Craft',
    titleZh: '顶棚是靠什么撑起来的',
    titleEn: 'What Holds the Canopy Up',
    metaTitleZh: '顶棚靠什么撑起来？户外厨房电动推杆结构与使用说明｜ZERUI 泽锐',
    metaTitleEn: 'What Holds the Outdoor Kitchen Canopy Up | ZERUI News',
    metaDescZh:
      '顶棚不是靠人推的。撑起它的，是箱内的一根电动推杆——开关一开，慢慢升起，到位停住。介绍 ZERUI 户外厨房顶篷的电动升降结构与使用方式，帮助买家了解顶棚开合与维护要点。',
    summaryZh:
      '顶棚不是靠人推的。撑起它的，是箱内的一根电动推杆——开关一开，慢慢升起，到位停住。',
    summaryEn:
      'The canopy is not pushed up by hand. An electric strut inside the outdoor kitchen does the lifting — press the switch, and it rises slowly and stops in place.',
    bodyZh: [
      '买家问得最多的，除了价格，就是顶棚：这么大一片，是怎么打开的，靠人推吗？',
      '不是人推的。顶棚靠电动推杆撑起来，就是照片里这根。开关一开，推杆慢慢把顶棚顶上去，到位停住；合上的时候再收回来。',
      '推杆装在箱体里面，不淋雨、不晒太阳。顶棚合紧之后，能挡雨防尘，户外厨房可以一直放在户外。',
      '拍这张照片时，炉具旋钮上的保护膜还没撕。每台户外厨房出厂前，推杆的升降都要再试一遍：顺不顺、有没有异响，试过才装箱。',
    ],
    bodyEn: [
      'Apart from price, the canopy is what buyers ask about most: a panel that big — how does it open? Do you push it up by hand?',
      "You don't. The canopy is lifted by an electric strut — the one in this photo. Press the switch and the strut raises the canopy slowly and stops in place; closing brings it back down.",
      'The strut sits inside the outdoor kitchen, out of the rain and sun. With the canopy closed tight, the worktop and equipment inside stay dry and dust-free, and the outdoor kitchen can live outdoors.',
      'When this photo was taken, the protective film was still on the grill knobs. Before any outdoor kitchen is crated, we run the strut up and down once more — checking it moves smoothly and quietly.',
    ],
    image: '/news-copper-lift.jpg',
    imageAltZh: '顶棚电动推杆特写，就是它把顶棚撑起来',
    imageAltEn: 'Close-up of the electric lift strut that raises the canopy',
    related: [
      { href: '/products/', zh: '九款户外厨房', en: 'The nine outdoor kitchens' },
      { href: '/about/#factory', zh: '工厂与工艺', en: 'Factory & process' },
      { href: '/custom/', zh: '定制与 OEM', en: 'Custom & OEM' },
    ],
  },
  {
    slug: 'mirror-outdoor-kitchen-at-night',
    date: '2026-12-03',
    tagZh: '产品',
    tagEn: 'Product',
    titleZh: '镜面户外厨房的夜晚',
    titleEn: 'The Mirror Outdoor Kitchen at Night',
    metaTitleZh: '镜面户外厨房的夜晚：工厂实拍照片与夜间效果｜ZERUI 泽锐',
    metaTitleEn: 'The Mirror Outdoor Kitchen at Night | ZERUI News',
    metaDescZh:
      '镜面款的外壳是抛光不锈钢，白天照人影，晚上照院子。这组照片是前几天晚上在厂里院子里拍的。镜面不锈钢外壳适合别墅、露台与商业空间，支持尺寸与饰面定制，欢迎联系了解定制方案。',
    summaryZh:
      '镜面款的外壳是抛光不锈钢，白天照人影，晚上照院子。这组照片是前几天晚上在厂里院子里拍的。',
    summaryEn:
      'The mirror model has a polished stainless steel shell — it reflects people by day and the yard by night. These photos were taken in our factory yard a few nights ago.',
    metaDescEn:
      'The mirror-finish outdoor kitchen reflects people by day and the yard by night; these photographs were taken in our factory yard.',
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
    imageAltZh: '镜面户外厨房在夜里，镜面外壳映着院子的灯光',
    imageAltEn: 'The mirror outdoor kitchen at night, its polished shell reflecting the yard lights',
    gallery: [
      { src: '/news-barbecue-fire.jpg', altZh: '镜面户外厨房旁边的篝火，镜面外壳映着火光', altEn: 'Bonfire beside the mirror outdoor kitchen, firelight reflected in its shell' },
    ],
    related: [
      { href: '/products/', zh: '九款户外厨房', en: 'The nine outdoor kitchens' },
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
    metaTitleZh: '怎么做户外厨房经销商？展厅样机与订货合作方式｜ZERUI 泽锐',
    metaDescZh:
      '想卖户外厨房，先拿一台放展厅。价格按量谈，素材免费给，区域独家可以谈条件——这是我们工厂这边的经销做法。了解 ZERUI 面向海外经销商与进口商的样机、价格梯度与支持方式。',
    summaryZh:
      '想卖户外厨房，先拿一台放展厅。价格按量谈，素材免费给，区域独家可以谈条件——这是我们工厂这边的经销做法。',
    summaryEn:
      'Start with one showroom unit. Pricing steps down with volume, marketing assets are free, and territory exclusivity can be discussed — here is how dealing works with our factory.',
    metaDescEn:
      'Start with one showroom unit: pricing steps down with volume, marketing assets are free, and territory exclusivity can be discussed with our factory.',
    bodyZh: [
      '如果你经营展厅、网店或建筑公司，想卖户外厨房，下面是我们这边的做法。我们是山东临沂的一家户外厨房工厂，每台户外厨房都在我们自己的车间里做成一台整机，水电接好、测好，再整机发走。',
      '先拿一台。不用一下订很多，大部分经销商先拿一台放展厅，摆在店里，让客户打开顶棚，试试烤炉和水槽，看看做工。卖得动再批量订。展厅里摆的那台，就是客户收到的那台。',
      '申请之前，先把三件事告诉我们，方便报价：第一，你在哪里卖，国家和城市，是展厅、网店还是工程渠道；第二，打算怎么卖，放店里、在网站上卖，还是做到工程项目里；第三，第一年大概能卖多少。不用精确数字，有个大概范围就能谈价格和区域。',
      '价格怎么定：我们没有公开价目表，价格按数量阶梯走，按市场和量来谈。把你预计的量告诉我们，我们直接给你报阶梯价。展厅样机按经销优惠价走，在报价里一起确认。区域独家可以谈，要对应销量条件，具体按区域大小和预计量来定。',
      '我们提供什么：产品图、视频、参数表、画册免费提供，你拿去就能上架和宣传。也可以贴你的牌子（OEM）。尺寸、布局和配置可以按你的市场改，开工之前都在图纸上定好。标准生产周期约 30 天，整机装箱，海运发出，附安装说明。',
      '怎么开始，一共四步：第一，发询盘，告诉我们你的国家和城市、销售方式和预计数量；第二，我们报价，和你谈价格、样机和区域条件；第三，第一台约 30 天后发出，摆进店里或上线开卖；第四，卖得动就按阶梯价补货，量越大价格越低。',
      '经销商常问的三个问题：做经销最低要订多少？一台就可以，大部分经销商先拿一台样机，确认当地卖得动再批量订。能用自己的牌子吗？可以，OEM 贴牌和定制配置都做，细节在报价时谈。交期多久？下单后约 30 天生产，整机装箱，海运发出。',
      '想谈经销，通过经销商计划页面把你的国家、城市和销售方式发我们，我们直接回报价。WhatsApp +86 178 5399 3611。',
    ],
    bodyEn: [
      'If you run a showroom, an online store, or a building company, and you want to sell outdoor kitchens, this is how it works with us. We are an outdoor kitchen factory in Linyi, China. We build each outdoor kitchen as one complete unit in our own workshop, connect the water and power here, test them, and ship the unit whole.',
      'Start with one unit. You do not need a large opening order. Most dealers start with one unit for the showroom. Put it on your floor, let customers open the canopy, use the grill and the sink, and see how it is built. When it sells, you order more. That first unit is the same unit your customer receives — what is in the showroom is what arrives.',
      'Three things help us quote you properly. First, where you sell: your country and city, and whether you sell from a showroom, online, or through building projects. Second, how you plan to sell it: on your floor, on your website, or specified into a project. Third, how many you expect to sell in the first year. We do not need exact numbers. A rough range is enough to talk about pricing and territory.',
      'We do not publish a price list. Prices step down with volume, and they are agreed per market and quantity. Tell us the quantities you expect and we will quote the tiers directly. Showroom display units are priced at a dealer discount, confirmed in your quotation. Territory exclusivity is available for dealers who meet agreed conditions, and we discuss it case by case — it depends on the size of the territory and the volume you expect.',
      'Product photos, videos, spec sheets and catalog files are free to use for your listings and advertising. We can also build the unit under your own brand. Sizes, layouts and equipment can be changed to fit your market, and we agree all of it on drawings before production starts. A standard build takes about 30 days. The unit ships whole in a crate, by sea, with installation guidance included.',
      'How to start, in four steps. One: send an enquiry — tell us your country and city, how you sell, and the quantities you expect. Two: we quote and agree the terms with you — pricing tiers, display terms and territory. Three: your first unit ships, about 30 days after order; put it in your showroom or list it online. Four: reorder at volume pricing as sales grow.',
      'Questions dealers ask us. How many do I need to order to become a dealer? One unit — most dealers start with a single showroom unit and move to volume orders once it sells. Can I sell under my own brand? Yes, private label and custom configurations are available, agreed at quotation. How long does delivery take? About 30 days to produce after order, then shipped whole by sea.',
      'If you want to talk about dealing, send us your country, city and how you sell through our dealer program page, and we will reply with a quotation. WhatsApp +86 178 5399 3611.',
    ],
    image: '/news-dealer-guide.jpg',
    imageAltZh: '夜里厂区院子里的三台户外厨房，顶棚打开，灯带亮着，前面生着篝火',
    imageAltEn: 'Three outdoor kitchens open in the factory yard at night, lights on, bonfire burning in front',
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
    metaTitleZh: '一台整机就是一间完整户外厨房：工厂预制交付｜ZERUI 泽锐',
    metaDescZh:
      '不用打地基、砌筑，也不用多工种排队施工：整间厨房在工厂里做成一台整机，水电接通测试后再出厂，到场只需就位接通。适合庭院与露台改造，减少现场施工与多工种协调，欢迎联系了解交付方案。',
    summaryZh:
      '不用打地基、砌筑，也不用多工种排队施工：整间厨房在工厂里做成一台整机，水电接通测试后再出厂，到场只需就位接通。',
    summaryEn:
      'No foundations, no masonry, no weeks of trades: the whole kitchen is built as one unit at our factory, plumbed and wired before it ships — on site it is just positioning and connection.',
    metaDescEn:
      'No foundations, no masonry, no weeks of trades: the whole outdoor kitchen is built as one unit at our factory, plumbed and wired before shipping.',
    bodyZh: [
      '常见的户外厨房做法是先打地基、砌筑，再由水工、电工依次进场，工期往往要几周。我们的做法是把整间厨房在工厂里做成一台整机，运到场地时已经是成品。',
      '在这一个整体结构里：烧烤台、水槽、灶台、冰箱和储物，全在顶棚之下——顶棚打开做饭，合上罩住设备。水和电在工厂车间里就接通并测试过，所以到现场要做的只是把整机就位、接通接口。',
      '整机高 2.3 米，宽度从 2.25 米到 3.5 米，有直排、L 型和岛台三种布局。尺寸、台面、设备和表面处理都在生产前用图纸确认；标准生产周期约 30 天，最低一台起订。',
      '对经销商来说，这意味着展厅里摆的那台就是交付的产品——样品和货没有差距。对业主和工程项目来说，这意味着一次送货、一次上门安装，而且场地有变化时这间厨房还能整体移走。把你的场地尺寸通过 WhatsApp 发给我们，我们会给你推荐配置。',
    ],
    bodyEn: [
      'A typical outdoor kitchen is built on site: foundations, masonry, then plumbing and electrical trades one after another, often over several weeks. With our outdoor kitchens, the whole kitchen is built as one unit in the factory and arrives finished.',
      'Inside the single structure: a grill station, sink, hob, fridge and storage, under a canopy that opens for cooking and closes over the equipment. Water and power are connected and tested on our factory floor, so on site the work is just positioning the unit and hooking up the connections.',
      'The unit stands 2.3 m high, with widths from 2.25 m to 3.5 m and straight, L-shaped or island layouts. Size, countertop, equipment and finish are confirmed on drawings before production; a standard build takes about 30 days, and the minimum order is one unit.',
      'For dealers, that means the showroom piece is the product — no gap between sample and delivery. For homeowners and projects, it means one delivery, one installation visit, and a kitchen that can be moved if the site changes. Send us your site size on WhatsApp and we will suggest a configuration.',
    ],
    image: '/canopy-factory.jpg',
    imageAltZh: '带顶棚的户外厨房整机，停放在工厂院内',
    imageAltEn: 'Complete canopy outdoor kitchen standing in the factory yard',
    gallery: [
      { src: '/news-obsidian-side.jpg', altZh: '黑色户外厨房侧面，顶棚打开，箱内设备一览', altEn: 'Side view of the black outdoor kitchen, canopy open, equipment visible inside' },
      { src: '/news-obsidian-front.jpg', altZh: '黑色户外厨房正面，停放在厂门口', altEn: 'Front view of the black outdoor kitchen at the factory gate' },
    ],
    related: [
      { href: '/products/', zh: '九款户外厨房', en: 'The nine outdoor kitchens' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
      { href: '/custom/', zh: '定制与 OEM', en: 'Custom & OEM' },
    ],
  },
  {
    slug: 'canopy-factory-video',
    date: '2026-11-30',
    tagZh: '工厂日常',
    tagEn: 'Factory life',
    titleZh: '院子里的烧烤夜',
    titleEn: 'A Barbecue Night in the Yard',
    metaTitleZh: '院子里的烧烤夜：三台户外厨房工厂实拍记录｜ZERUI 泽锐',
    metaTitleEn: 'A Barbecue Night in the Yard: Factory Video | ZERUI News',
    metaDescZh:
      '上周四下班后，我们在公司院子里打开三台户外厨房，烧烤、篝火、星空灯，热热闹闹过了一晚。记录 ZERUI 团队在厂区院子里测试户外厨房、烧烤与夜间照明氛围的真实场景。',
    summaryZh:
      '上周四下班后，我们在公司院子里打开三台户外厨房，烧烤、篝火、星空灯，热热闹闹过了一晚。',
    summaryEn:
      'Last Thursday after work we opened the three outdoor kitchens in our yard — barbecue, bonfire and starlight ceilings, and a yard full of people.',
    bodyZh: [
      '上周四下班后，我们把院子里的三台户外厨房都打开，在院子里支起了烧烤。肉和菜是下午去买的，啤酒提前放进里面的冰箱冰着。',
      '天一黑，灯带和顶棚的星空灯打开，烤炉上的肉烤得滋滋响，院子里的篝火也生起来了。大家端着盘子围在旁边，边吃边聊。',
      '平时这几台户外厨房停在院子里是产品，那天晚上就是我们的烧烤摊。十几个人，吃饱喝足，聊到很晚才散场。',
    ],
    bodyEn: [
      'Last Thursday after work, we opened up all three outdoor kitchens in the yard and had a barbecue. The meat and vegetables were bought that afternoon, and the beer had been chilling in the fridges.',
      'Once it got dark, the light strips and starlight ceilings came on, meat was sizzling on the grills, and the bonfire was going in the yard. Everyone stood around the outdoor kitchens with a plate, eating and talking.',
      'Most days those outdoor kitchens sit in the yard as products. That night they were our barbecue stall. A dozen or so of us ate and drank our fill and stayed late.',
    ],
    image: '/news-barbecue-night.jpg',
    imageAltZh: '夜晚，公司院子里的户外厨房亮着灯，篝火和烧烤正热闹',
    imageAltEn: 'An outdoor kitchen lit up in our yard at night, bonfire and barbecue in full swing',
    gallery: [
      { src: '/news-barbecue-trio.jpg', altZh: '三台户外厨房在夜里并排打开，灯带全开，前面生着篝火', altEn: 'Three outdoor kitchens open side by side at night, light strips on, bonfire in front' },
      { src: '/news-barbecue-fire.jpg', altZh: '黑色户外厨房与镜面户外厨房之间，篝火烧得正旺', altEn: 'Bonfire burning between the black outdoor kitchen and the mirror outdoor kitchen' },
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
    titleZh: '一台铜色户外厨房的客户现场安装',
    titleEn: "A Copper Outdoor Kitchen, Installed at a Customer's Site",
    metaTitleZh: '一台铜色户外厨房的客户现场安装记录｜整机交付与安装流程｜ZERUI 泽锐',
    metaDescZh:
      '上周为客户安装了一台铜色户外厨房：整机运抵、叉车卸货、推送到位、打开顶棚，当天即可使用，全程无需现场施工。从运输到就位，了解 ZERUI 户外厨房的交付与安装流程。',
    summaryZh:
      '上周为客户安装了一台铜色户外厨房：整机运抵、叉车卸货、推送到位、打开顶棚，当天即可使用，全程无需现场施工。',
    summaryEn:
      'A copper outdoor kitchen installed for a customer last week: delivered whole, unloaded by forklift, pushed into place and opened up — ready the same day, with no construction on site.',
    metaDescEn:
      'A copper outdoor kitchen installed for a customer: delivered whole, unloaded by forklift and ready the same day, with no site construction.',
    bodyZh: [
      '上周，我们为一位客户完成了一台铜色户外厨房的安装。箱体位于客户办公楼外的院子里，周围是秋天的树木，照片为安装当天所拍。',
      '这台户外厨房以整机形式从工厂运出，出厂前已完成组装，水电均已接好。运抵现场后，箱体保持合拢状态，由叉车卸下，再由工人推送到预定位置。',
      '定位完成后打开顶棚，烤炉、水槽、冰箱和储物柜均可直接使用，客户当天即投入使用，整个过程无需现场施工。',
      '该客户是一家公司，这台户外厨房将用于员工日常聚餐和接待客人。同样的整机交付方式，也适用于家庭院落、营地和度假村。',
    ],
    bodyEn: [
      'Last week we completed the installation of a copper outdoor kitchen for a customer. It stands in the yard outside their office building, among the autumn trees. The photos were taken on the day.',
      'The outdoor kitchen left our factory as one finished unit, fully assembled, with the plumbing and electrics already connected. On site it stayed closed while the forklift unloaded it, and our workers then pushed it into its final position.',
      'Once in place, the canopy opens and the grill, sink, fridge and storage are ready to use. The customer cooked on it the same day. No construction work was needed on site.',
      'This customer is a company; the outdoor kitchen will be used for staff meals and for receiving their guests. The same whole-unit delivery also works for a home backyard, a campsite or a resort.',
    ],
    image: '/news-copper-install.jpg',
    imageAltZh: '铜色户外厨房安装在客户办公楼外的院子里，秋树环绕，顶棚打开',
    imageAltEn: "Copper outdoor kitchen installed in the yard outside a customer's office building, canopy open among autumn trees",
    gallery: [
      { src: '/news-copper-closed.jpg', altZh: '铜色户外厨房合拢的样子，工人正推着它移动位置，旁边是叉车', altEn: 'The copper outdoor kitchen closed up, being pushed into position by hand, forklift alongside' },
      { src: '/news-copper-lift.jpg', altZh: '顶棚的电动推杆特写，就是它把顶棚撑起来', altEn: 'Close-up of the electric lift strut that raises the canopy' },
    ],
    related: [
      { href: '/products/', zh: '九款户外厨房', en: 'The nine outdoor kitchens' },
      { href: '/resources/installation/', zh: '安装前准备', en: 'Installation preparation' },
      { href: '/resources/shipping/', zh: '包装与运输', en: 'Packing & shipping' },
    ],
  },
];
