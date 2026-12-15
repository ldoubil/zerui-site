/* ============================================================
 * 在线配置 · 数据层（2026-12-10）
 * 基础价取自 2026 人民币价格表（priceCNY，单位 CNY），美元由 src/lib/price.ts 折算。
 * 选装、升级、台面价格按 2026 人民币价格表写入 priceCNY；未在表中的项目仍为 null，
 * 旧人民币值仅保存在 legacyPriceCNY（不渲染、不计价）。
 * 说明见 docs/internal-notes.md。
 * ============================================================ */
export const CFG = {
  "BRAND": {
    "name": "泽锐户外厨房",
    "latin": "ZERUI",
    "line": "OUTDOOR KITCHEN",
    "system": "CONFIGURATION",
    "slogan": "Crafted for outdoor living — engineered in stainless steel, built to last.",
    "sloganCn": "泽锐户外厨房 · 为户外生活而生",
    "contact": {
      "title": "ZeRui Outdoor Kitchen",
      "wechat": "",
      "phone": "+86 178 5399 3611",
      "wechatPhone": "",
      "website": "zeruioutdoor.com",
      "email": "zeruioutdoor@gmail.com",
      "address": "",
      "whatsapp": "+86 178 5399 3611",
      "configuratorPath": "/products/configurator/"
    },
    "qr": "/assets/qr/configurator.png"
  },
  "FAMILIES": [
    {
      "id": "gen2",
      "name": "2 代",
      "en": "GEN 2",
      "tag": "表面安装推杆 · 0.96 m 深",
      "image": "./assets/photos/gen2-dark-open.jpg",
      "desc": "表面安装推杆、四个吊装点与更深的顶篷挑檐，三种宽度覆盖 2.25–3.50 m 露台动线。",
      "models": [
        "gen2-2250",
        "gen2-2850",
        "gen2-3500"
      ],
      "fromCNY": 27000
    },
    {
      "id": "gen3",
      "name": "3 代",
      "en": "GEN 3",
      "tag": "暗装内嵌推杆 · 0.73 m 深",
      "image": "./assets/photos/gen3-cream-open-45.jpg",
      "desc": "推杆暗装内嵌，机身浅 23 cm，占用更少露台面积；宽度与开合方式不变。",
      "models": [
        "gen3-2250",
        "gen3-2850",
        "gen3-3500"
      ],
      "fromCNY": 28000
    },
    {
      "id": "fold",
      "name": "折叠款",
      "en": "FOLDABLE",
      "tag": "收合高度 1.16 m",
      "image": "./assets/photos/fold-rust-open.jpg",
      "desc": "收合高度降到 1.16 m，运输更扁、装柜更密，展开后仍是同样的操作高度。",
      "models": [
        "fold-2250",
        "fold-2850"
      ],
      "fromCNY": 20000
    },
    {
      "id": "simple",
      "name": "简版",
      "en": "SIMPLE",
      "tag": "开放框架 · 平顶",
      "image": "./assets/img/simple.webp",
      "desc": "开放框架配平顶，没有封闭顶篷与升降结构，适合有顶庭院与避风露台。",
      "models": [
        "simple-2850"
      ],
      "fromCNY": 25000
    }
  ],
  "MODELS": [
    {
      "id": "gen2-2250",
      "family": "gen2",
      "width": 2250,
      "style": "缩小款",
      "name": "2 代 2250",
      "fullName": "2 代 2250 · 缩小款",
      "priceCNY": 27000,
      "actuator": "surface-twin",
      "dims": {
        "w": 2.25,
        "d": 0.96,
        "h": 2.3
      },
      "weight": 670,
      "gross": 780,
      "carton": "2.33 × 1.04 × 2.54 m",
      "build": "glb",
      "countertops": [
        "304",
        "sintered"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "铝合金置物架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面/岩板台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "吊装环X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },,
        {
          "name": "油烟机",
          "spec": "✓",
          "cat": "电器",
          "on": true
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },,
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1300,
          "state": "available",
          "status": "available",
        }
      ],
    },
    {
      "id": "gen2-2850",
      "family": "gen2",
      "width": 2850,
      "style": "标准款",
      "name": "2 代 2850",
      "fullName": "2 代 2850 · 标准款",
      "priceCNY": 30000,
      "actuator": "surface-twin",
      "dims": {
        "w": 2.85,
        "d": 0.96,
        "h": 2.3
      },
      "weight": 820,
      "gross": 980,
      "carton": "2.93 × 1.04 × 2.50 m",
      "build": "glb",
      "countertops": [
        "304"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "铝合金置物架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "吊装环X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "滑动轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "嵌入式电磁炉",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "油烟机",
          "spec": "✓",
          "cat": "电器",
          "on": true
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "嵌入式电磁炉",
          "priceCNY": 300,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1500,
          "state": "available",
          "status": "available",
        }
      ],
    },
    {
      "id": "gen2-3500",
      "family": "gen2",
      "width": 3500,
      "style": "旗舰款",
      "name": "2 代 3500",
      "fullName": "2 代 3500 · 旗舰款",
      "priceCNY": 36000,
      "actuator": "surface-twin",
      "dims": {
        "w": 3.5,
        "d": 0.96,
        "h": 2.3
      },
      "weight": 1000,
      "gross": 1170,
      "carton": "3.58 × 1.04 × 2.50 m",
      "build": "glb",
      "countertops": [
        "304",
        "quartz"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "铝合金置物架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面/石英石台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "吊装环X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "嵌入式电磁炉",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "油烟机",
          "spec": "✓",
          "cat": "电器",
          "on": true
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "嵌入式电磁炉",
          "priceCNY": 300,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1800,
          "state": "available",
          "status": "available",
        }
      ],
    },
    {
      "id": "gen3-2250",
      "family": "gen3",
      "width": 2250,
      "style": "缩小款",
      "name": "3 代 2250",
      "fullName": "3 代 2250 · 缩小款",
      "priceCNY": 28000,
      "actuator": "concealed-twin",
      "dims": {
        "w": 2.25,
        "d": 0.73,
        "h": 2.28
      },
      "weight": 650,
      "gross": 760,
      "carton": "2.33 × 0.78 × 2.46 m",
      "build": "glb",
      "countertops": [
        "304"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "铝合金置物架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "吊装环X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "滑动轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },,
        {
          "name": "油烟机",
          "spec": "✓",
          "cat": "电器",
          "on": true
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },,
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1300,
          "state": "available",
          "status": "available",
        }
      ],
    },
    {
      "id": "gen3-2850",
      "family": "gen3",
      "width": 2850,
      "style": "标准款",
      "name": "3 代 2850",
      "fullName": "3 代 2850 · 标准款",
      "priceCNY": 31000,
      "actuator": "concealed-twin",
      "dims": {
        "w": 2.85,
        "d": 0.73,
        "h": 2.28
      },
      "weight": 800,
      "gross": 900,
      "carton": "2.93 × 0.78 × 2.46 m",
      "build": "glb",
      "countertops": [
        "304"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "铝合金置物架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "吊装环X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "滑动轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "嵌入式电磁炉",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "油烟机",
          "spec": "✓",
          "cat": "电器",
          "on": true
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "嵌入式电磁炉",
          "priceCNY": 300,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1500,
          "state": "available",
          "status": "available",
        }
      ],
    },
    {
      "id": "gen3-3500",
      "family": "gen3",
      "width": 3500,
      "style": "旗舰款",
      "name": "3 代 3500",
      "fullName": "3 代 3500 · 旗舰款",
      "priceCNY": 37000,
      "actuator": "concealed-twin",
      "dims": {
        "w": 3.5,
        "d": 0.73,
        "h": 2.28
      },
      "weight": 900,
      "gross": 1030,
      "carton": "3.58 × 0.78 × 2.46 m",
      "build": "glb",
      "countertops": [
        "304"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "铝合金置物架",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "吊装环X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "滑动轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "嵌入式电磁炉",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "油烟机",
          "spec": "✓",
          "cat": "电器",
          "on": true
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "嵌入式电磁炉",
          "priceCNY": 300,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1800,
          "state": "available",
          "status": "available",
        }
      ],
    },
    {
      "id": "fold-2250",
      "family": "fold",
      "width": 2250,
      "style": "缩小款",
      "name": "折叠款 2250",
      "fullName": "折叠款 2250 · 缩小款",
      "priceCNY": 20000,
      "actuator": "none-shell",
      "dims": {
        "w": 2.24,
        "d": 0.73,
        "h": 1.16
      },
      "weight": 530,
      "gross": 600,
      "carton": "2.28 × 0.77 × 1.25 m",
      "build": "fold",
      "countertops": [
        "304",
        "quartz"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "铝合金置物架",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面/石英石台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "支撑腿",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        },
        {
          "name": "音响",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        },
        {
          "name": "小冰箱",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        },,
        {
          "name": "油烟机",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "available",
          "status": "available",
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "available",
          "status": "available",
        },,
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1300,
          "state": "confirm",
          "status": "confirm"
        }
      ],
    },
    {
      "id": "fold-2850",
      "family": "fold",
      "width": 2850,
      "style": "标准款",
      "name": "折叠款 2850",
      "fullName": "折叠款 2850 · 标准款",
      "priceCNY": 25000,
      "actuator": "twin",
      "dims": {
        "w": 2.85,
        "d": 0.73,
        "h": 1.16
      },
      "weight": 700,
      "gross": 780,
      "carton": "2.90 × 0.77 × 1.25 m",
      "build": "fold",
      "countertops": [
        "304"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "顶部边缘氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "铝合金置物架",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "支撑腿",
          "spec": "可调节高度的支撑腿X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "万向轮",
          "spec": "万向带刹车承重轮X4",
          "cat": "基础",
          "on": true
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "滑动轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "嵌入式蓝牙音响+液晶旋钮控制面板",
          "cat": "电器",
          "on": true
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "嵌入式电磁炉",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "油烟机",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "available",
          "status": "available",
        },
        {
          "name": "嵌入式电磁炉",
          "priceCNY": 300,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1500,
          "state": "confirm",
          "status": "confirm"
        }
      ],
    },
    {
      "id": "simple-2850",
      "family": "simple",
      "width": 2850,
      "style": "露台款",
      "name": "简版 2850",
      "fullName": "简版 2850 · 露台款",
      "priceCNY": 25000,
      "actuator": "no-lift",
      "dims": {
        "w": 2.85,
        "d": 0.91,
        "h": 2.37
      },
      "weight": 600,
      "gross": 700,
      "carton": "2.93 × 1.12 × 2.47 m",
      "build": "glb",
      "countertops": [
        "304"
      ],
      "included": [
        {
          "name": "外壳/内壳",
          "spec": "不锈钢板",
          "cat": "基础",
          "on": true
        },
        {
          "name": "豪华氛围照明系统",
          "spec": "普通照明+顶部氛围灯",
          "cat": "基础",
          "on": true
        },
        {
          "name": "户外防水设计",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "厨房专用配电箱",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "内部水路集成",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "灯光调理架",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "铝合金置物架",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "镜面开关",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "筒灯照明",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "地柜插座预留",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "操作台面",
          "spec": "304不锈钢台面",
          "cat": "基础",
          "on": true
        },
        {
          "name": "水槽",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊柜",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "橱柜",
          "spec": "✓",
          "cat": "基础",
          "on": true
        },
        {
          "name": "吊装环",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "支撑腿",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "万向轮",
          "spec": "— 本型号不含",
          "cat": "基础",
          "on": false
        },
        {
          "name": "烧烤炉",
          "spec": "可视烤炉（默认四头）",
          "cat": "电器",
          "on": true
        },
        {
          "name": "插座",
          "spec": "滑动轨道插座/普通插座",
          "cat": "电器",
          "on": true
        },
        {
          "name": "音响",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        },
        {
          "name": "小冰箱",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "嵌入式电磁炉",
          "spec": "✓",
          "cat": "电器",
          "on": true
        },
        {
          "name": "油烟机",
          "spec": "— 本型号不含",
          "cat": "电器",
          "on": false
        }
      ],
      "extras": [
        {
          "name": "冷藏冰箱",
          "priceCNY": null,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "油烟机",
          "priceCNY": null,
          "state": "available",
          "status": "available",
        },
        {
          "name": "嵌入式电磁炉",
          "priceCNY": 300,
          "state": "standard",
          "status": "included"
        },
        {
          "name": "地锅",
          "priceCNY": 2000,
          "state": "available",
          "status": "available-range",
        },
        {
          "name": "星空顶",
          "priceCNY": 1500,
          "state": "confirm",
          "status": "confirm"
        }
      ],
    }
  ],
  "GRILL_OPTIONS": [
    {
      "id": "4",
      "name": "标配四头",
      "priceCNY": 0,
      "note": "可视烤炉 · 四头",
      "state": "included"
    },
    {
      "id": "5",
      "name": "五头烤炉",
      "priceCNY": 1000,
      "note": "同款可视烤炉，仅头数不同",
      "state": "confirm"
    },
    {
      "id": "6",
      "name": "六头烤炉",
      "priceCNY": 2000,
      "note": "同款可视烤炉，仅头数不同",
      "state": "confirm"
    }
  ],
  "UPGRADES": [
    {
      "id": "tv",
      "name": "电视机",
      "priceCNY": 1000,
      "note": "含安装支架",
      "state": "confirm"
    },
    {
      "id": "basket",
      "name": "电动拉篮",
      "priceCNY": 1300,
      "priceCNYByFamily": { "fold": 3000 },
      "note": "吊柜内电动升降",
      "state": "confirm"
    },
    {
      "id": "sideBurner",
      "name": "燃气边炉",
      "priceCNY": 1000,
      "note": "台面独立燃气灶",
      "state": "confirm"
    },
    {
      "id": "ceramicOven",
      "name": "陶瓷烤炉",
      "priceCNY": 1800,
      "note": "台面陶瓷炉体",
      "state": "confirm"
    },
    {
      "id": "pizzaOven",
      "name": "披萨炉",
      "priceCNY": 1300,
      "note": "台面披萨炉",
      "state": "confirm"
    },
    {
      "id": "griddle",
      "name": "铁板",
      "priceCNY": 150,
      "note": "台面铁板",
      "state": "confirm"
    },
    {
      "id": "teppanyaki",
      "name": "铁板烧",
      "priceCNY": 3700,
      "note": "台面铁板烧",
      "state": "confirm"
    }
  ],
  "EXTRA_DEFS": [
    {
      "id": "fridge",
      "name": "冷藏冰箱",
      "note": "规格 475 × 470 × 635 mm"
    },
    {
      "id": "hood",
      "name": "油烟机",
      "note": "大吸力低噪"
    },
    {
      "id": "induction",
      "name": "嵌入式电磁炉",
      "note": "嵌入式单头电磁炉"
    },
    {
      "id": "hotpot",
      "name": "地锅",
      "note": "",
      "internalNote": "A4 单页未标注型号限制"
    },
    {
      "id": "starRoof",
      "name": "星空顶",
      "note": "适用于金属面板、上掀门"
    }
  ],
  "COUNTERTOPS": [
    {
      "id": "304",
      "name": "304 不锈钢台面",
      "short": "304 不锈钢",
      "hex": "#C3C7CA",
      "metalness": 0.82,
      "roughness": 0.3
    },
    {
      "id": "sintered",
      "name": "岩板台面",
      "short": "岩板",
      "hex": "#2A2A2A",
      "metalness": 0.02,
      "roughness": 0.55
    },
    {
      "id": "quartz",
      "name": "石英石台面",
      "short": "石英石",
      "hex": "#EAE6DF",
      "metalness": 0.02,
      "roughness": 0.38
    }
  ],
  "SHELL_FINISH": {
    "name": "不锈钢板",
    "hex": "#C2C5C7",
    "internalNote": "配置总表仅提供「不锈钢板」，未提供外壳颜色 / 色卡"
  },
  "PRICE": {
    "currency": "CNY",
    "symbol": "¥",
    "usdCny": 6.692,
    "taxNoteZh": "参考价（人民币）· 不含税费、运费与安装，受汇率波动影响",
    "taxNoteEn": "Indicative price in USD · tax, freight and installation excluded, subject to exchange-rate fluctuation",
    "source": "ZERUI 2026 price list (CNY), USD converted at 6.692"
  },
  "DIM_REF": {
    "counterHeight": 0.9,
    "shellThickness": 0.06,
    "openRise": {
      "gen2": 0.14,
      "gen3": 0.14,
      "fold": 1.1,
      "simple": 0
    },
    "canopyOverhang": {
      "gen2": 0.3,
      "gen3": 0.24,
      "fold": 0.18,
      "simple": 0
    }
  }
} as const;

/* 系列中英文名与副标题以 src/data/range.ts 为唯一来源：
   本文件的 FAMILIES 只保留配置器特有的宽度/配置数据，名称在加载时覆盖。 */
import { rangeFamilies } from './range';
for (const family of CFG.FAMILIES) {
  const source = rangeFamilies.find((item) => item.id === family.id);
  if (!source) continue;
  family.name = source.nameZh;
  family.en = source.nameEn;
  family.tag = source.tagZh;
}
