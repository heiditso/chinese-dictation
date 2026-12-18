/**
 * 詞語資料庫與兒童插畫生成器
 * 包含預載小學一年級默書主題、詞語解釋、貼近日常生活的例句，以及兒童繪本風 SVG 插畫。
 */

window.SVG_SCENES = {
  sun: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#E0F4FF"/>
    <path d="M0 95 Q40 80 80 92 T160 88 L160 120 L0 120 Z" fill="#8CD790"/>
    <circle cx="80" cy="52" r="24" fill="#FFD13B"/>
    <g stroke="#FFB000" stroke-width="4" stroke-linecap="round">
      <line x1="80" y1="16" x2="80" y2="23"/><line x1="80" y1="81" x2="80" y2="88"/>
      <line x1="44" y1="52" x2="51" y2="52"/><line x1="109" y1="52" x2="116" y2="52"/>
      <line x1="54" y1="26" x2="60" y2="32"/><line x1="100" y1="72" x2="106" y2="78"/>
      <line x1="106" y1="26" x2="100" y2="32"/><line x1="60" y1="72" x2="54" y2="78"/>
    </g>
    <circle cx="72" cy="49" r="2.6" fill="#5D4037"/><circle cx="88" cy="49" r="2.6" fill="#5D4037"/>
    <path d="M73 57 Q80 63 87 57" fill="none" stroke="#5D4037" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  flower: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FFF7E6"/>
    <path d="M0 98 Q80 86 160 98 L160 120 L0 120 Z" fill="#A5E887"/>
    <path d="M80 62 Q78 88 80 106" stroke="#43A047" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="64" cy="86" rx="13" ry="6" transform="rotate(-25 64 86)" fill="#66BB6A"/>
    <ellipse cx="96" cy="84" rx="13" ry="6" transform="rotate(25 96 84)" fill="#66BB6A"/>
    <circle cx="80" cy="34" r="14" fill="#FF7EB3"/><circle cx="98" cy="48" r="14" fill="#FF7EB3"/>
    <circle cx="91" cy="67" r="14" fill="#FF7EB3"/><circle cx="69" cy="67" r="14" fill="#FF7EB3"/>
    <circle cx="62" cy="48" r="14" fill="#FF7EB3"/>
    <circle cx="80" cy="52" r="13" fill="#FFD54F"/>
    <circle cx="76" cy="50" r="2" fill="#5D4037"/><circle cx="84" cy="50" r="2" fill="#5D4037"/>
    <path d="M76 55 Q80 59 84 55" fill="none" stroke="#5D4037" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  butterfly: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#F0F9FF"/>
    <ellipse cx="56" cy="48" rx="26" ry="20" transform="rotate(-20 56 48)" fill="#BA68C8"/>
    <ellipse cx="104" cy="48" rx="26" ry="20" transform="rotate(20 104 48)" fill="#BA68C8"/>
    <ellipse cx="60" cy="76" rx="19" ry="15" transform="rotate(15 60 76)" fill="#F48FB1"/>
    <ellipse cx="100" cy="76" rx="19" ry="15" transform="rotate(-15 100 76)" fill="#F48FB1"/>
    <circle cx="53" cy="46" r="7" fill="#FFF176"/><circle cx="107" cy="46" r="7" fill="#FFF176"/>
    <rect x="75" y="38" width="10" height="52" rx="5" fill="#5D4037"/>
    <path d="M77 38 Q68 24 62 27" stroke="#5D4037" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M83 38 Q92 24 98 27" stroke="#5D4037" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="62" cy="27" r="3" fill="#FF8A65"/><circle cx="98" cy="27" r="3" fill="#FF8A65"/>
  </svg>`,

  happy: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FFF2E2"/>
    <circle cx="32" cy="28" r="6" fill="#FF8A80"/><circle cx="132" cy="30" r="5" fill="#4FC3F7"/>
    <circle cx="126" cy="86" r="6" fill="#AED581"/><circle cx="34" cy="82" r="5" fill="#FFD54F"/>
    <circle cx="80" cy="62" r="34" fill="#FFD54F" stroke="#FFA726" stroke-width="3"/>
    <path d="M64 53 Q69 46 74 53" fill="none" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M86 53 Q91 46 96 53" fill="none" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="58" cy="64" r="5.5" fill="#FF8A80" opacity="0.7"/>
    <circle cx="102" cy="64" r="5.5" fill="#FF8A80" opacity="0.7"/>
    <path d="M64 68 Q80 86 96 68 Z" fill="#FF7043"/>
  </svg>`,

  rainbow: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#E6F7FF"/>
    <path d="M24 95 A56 56 0 0 1 136 95" fill="none" stroke="#FF6B6B" stroke-width="8"/>
    <path d="M32 95 A48 48 0 0 1 128 95" fill="none" stroke="#FFD93D" stroke-width="8"/>
    <path d="M40 95 A40 40 0 0 1 120 95" fill="none" stroke="#6BCB77" stroke-width="8"/>
    <path d="M48 95 A32 32 0 0 1 112 95" fill="none" stroke="#4D96FF" stroke-width="8"/>
    <circle cx="32" cy="95" r="14" fill="#FFFFFF"/><circle cx="48" cy="92" r="12" fill="#FFFFFF"/>
    <circle cx="128" cy="95" r="14" fill="#FFFFFF"/><circle cx="112" cy="92" r="12" fill="#FFFFFF"/>
  </svg>`,

  school: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#E8F5E9"/>
    <rect x="34" y="48" width="92" height="54" rx="4" fill="#FFF3E0" stroke="#FFB74D" stroke-width="3"/>
    <polygon points="26,50 80,20 134,50" fill="#EF5350"/>
    <circle cx="80" cy="38" r="8" fill="#FFFFFF" stroke="#5D4037" stroke-width="2"/>
    <line x1="80" y1="38" x2="80" y2="33" stroke="#5D4037" stroke-width="2"/>
    <line x1="80" y1="38" x2="84" y2="38" stroke="#5D4037" stroke-width="2"/>
    <rect x="69" y="72" width="22" height="30" rx="3" fill="#8D6E63"/>
    <rect x="44" y="60" width="16" height="16" rx="2" fill="#81D4FA"/>
    <rect x="100" y="60" width="16" height="16" rx="2" fill="#81D4FA"/>
  </svg>`,

  teacher: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#F3E5F5"/>
    <rect x="20" y="16" width="120" height="64" rx="6" fill="#2E7D32" stroke="#8D6E63" stroke-width="5"/>
    <text x="80" y="54" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="bold">好好學習</text>
    <circle cx="48" cy="96" r="14" fill="#FFCCBC"/>
    <path d="M32 120 Q48 102 64 120" fill="#42A5F5"/>
    <rect x="78" y="88" width="54" height="10" rx="3" fill="#FFB74D"/>
  </svg>`,

  friends: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FFF8E1"/>
    <circle cx="54" cy="46" r="18" fill="#FFCCBC"/>
    <path d="M36 44 Q54 22 72 44" fill="#5D4037"/>
    <path d="M34 102 Q54 70 74 102 Z" fill="#4FC3F7"/>
    <circle cx="106" cy="46" r="18" fill="#FFE0B2"/>
    <path d="M88 44 Q106 20 124 44" fill="#3E2723"/>
    <path d="M86 102 Q106 70 126 102 Z" fill="#FF8A65"/>
    <path d="M72 80 L88 80" stroke="#FFCCBC" stroke-width="7" stroke-linecap="round"/>
    <path d="M76 26 C76 21 84 21 80 30 C76 21 84 21 84 26" fill="#EF5350"/>
  </svg>`,

  reading: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#E3F2FD"/>
    <path d="M26 32 Q53 24 80 36 Q107 24 134 32 L134 92 Q107 84 80 94 Q53 84 26 92 Z" fill="#FFFFFF" stroke="#42A5F5" stroke-width="4"/>
    <line x1="80" y1="36" x2="80" y2="94" stroke="#90CAF9" stroke-width="3"/>
    <line x1="38" y1="48" x2="68" y2="48" stroke="#B0BEC5" stroke-width="4" stroke-linecap="round"/>
    <line x1="38" y1="60" x2="68" y2="60" stroke="#B0BEC5" stroke-width="4" stroke-linecap="round"/>
    <line x1="38" y1="72" x2="60" y2="72" stroke="#B0BEC5" stroke-width="4" stroke-linecap="round"/>
    <circle cx="107" cy="56" r="12" fill="#FFD54F"/>
    <line x1="92" y1="76" x2="122" y2="76" stroke="#B0BEC5" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  apple: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FFF3E0"/>
    <path d="M80 38 C52 28 36 52 42 78 C47 98 66 104 80 96 C94 104 113 98 118 78 C124 52 108 28 80 38 Z" fill="#EF5350"/>
    <path d="M80 36 Q82 22 90 18" stroke="#6D4C41" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="95" cy="27" rx="12" ry="6" transform="rotate(-20 95 27)" fill="#66BB6A"/>
    <ellipse cx="58" cy="56" rx="6" ry="11" transform="rotate(-20 58 56)" fill="#FFCDD2" opacity="0.6"/>
  </svg>`,

  banana: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FFFDE7"/>
    <path d="M40 76 Q78 106 122 52 Q126 42 118 36 Q96 76 44 64 Z" fill="#FDD835" stroke="#F9A825" stroke-width="3"/>
    <path d="M118 36 L124 28" stroke="#6D4C41" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  watermelon: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#E8F5E9"/>
    <path d="M26 46 A54 54 0 0 0 134 46 Z" fill="#43A047"/>
    <path d="M33 46 A47 47 0 0 0 127 46 Z" fill="#C8E6C9"/>
    <path d="M38 46 A42 42 0 0 0 122 46 Z" fill="#EF5350"/>
    <circle cx="62" cy="60" r="2.6" fill="#3E2723"/><circle cx="80" cy="68" r="2.6" fill="#3E2723"/>
    <circle cx="98" cy="60" r="2.6" fill="#3E2723"/><circle cx="72" cy="76" r="2.6" fill="#3E2723"/>
    <circle cx="90" cy="76" r="2.6" fill="#3E2723"/>
  </svg>`,

  cake: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FCE4EC"/>
    <rect x="40" y="64" width="80" height="34" rx="8" fill="#FFCC80"/>
    <path d="M40 66 Q53 78 66 66 Q80 78 94 66 Q107 78 120 66 L120 56 Q80 50 40 56 Z" fill="#F48FB1"/>
    <rect x="76" y="34" width="8" height="22" rx="2" fill="#4FC3F7"/>
    <path d="M80 20 Q86 28 80 34 Q74 28 80 20 Z" fill="#FFCA28"/>
  </svg>`,

  cat: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#FFF3E0"/>
    <polygon points="48,54 44,24 70,40" fill="#FFB74D"/>
    <polygon points="112,54 116,24 90,40" fill="#FFB74D"/>
    <circle cx="80" cy="64" r="32" fill="#FFCC80"/>
    <circle cx="68" cy="60" r="3.5" fill="#4E342E"/><circle cx="92" cy="60" r="3.5" fill="#4E342E"/>
    <polygon points="76,68 84,68 80,73" fill="#FF8A80"/>
    <line x1="40" y1="64" x2="58" y2="66" stroke="#8D6E63" stroke-width="2"/>
    <line x1="40" y1="72" x2="58" y2="71" stroke="#8D6E63" stroke-width="2"/>
    <line x1="120" y1="64" x2="102" y2="66" stroke="#8D6E63" stroke-width="2"/>
    <line x1="120" y1="72" x2="102" y2="71" stroke="#8D6E63" stroke-width="2"/>
  </svg>`,

  fish: `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="#E1F5FE"/>
    <polygon points="110,60 136,40 136,80" fill="#FF8A65"/>
    <ellipse cx="76" cy="60" rx="38" ry="24" fill="#FFA726"/>
    <circle cx="54" cy="54" r="4" fill="#FFFFFF"/><circle cx="53" cy="54" r="2" fill="#212121"/>
    <circle cx="28" cy="40" r="4" fill="#B3E5FC" stroke="#4FC3F7" stroke-width="1.5"/>
    <circle cx="22" cy="28" r="6" fill="#B3E5FC" stroke="#4FC3F7" stroke-width="1.5"/>
  </svg>`
};

// 預載詞語字典（含解釋、例句、配圖場景與卡通主題色）
window.WORD_LIBRARY = {
  "陽光": {
    meaning: "太陽照出來的溫暖光線。",
    example: "早上的陽光好溫暖，我們一起去公園玩吧！",
    scene: "sun",
    emoji: "☀️"
  },
  "花朵": {
    meaning: "植物開出來色彩鮮豔的花。",
    example: "花園裡開滿了紅紅黃黃的美麗花朵。",
    scene: "flower",
    emoji: "🌸"
  },
  "蝴蝶": {
    meaning: "有美麗大翅膀、喜歡採花蜜的小昆蟲。",
    example: "一隻紫色的蝴蝶停在花朵上休息。",
    scene: "butterfly",
    emoji: "🦋"
  },
  "開心": {
    meaning: "心裡覺得很快樂、很高興。",
    example: "今天和朋友一起去郊遊，我覺得好開心！",
    scene: "happy",
    emoji: "😄"
  },
  "彩虹": {
    meaning: "下完雨後，天空中出現的七彩彎彎光帶。",
    example: "雨停了，天上掛著一道漂亮的彩虹。",
    scene: "rainbow",
    emoji: "🌈"
  },
  "學校": {
    meaning: "小朋友每天去上課、學知識和交朋友的地方。",
    example: "我每天早上背著書包開心地去學校。",
    scene: "school",
    emoji: "🏫"
  },
  "老師": {
    meaning: "在學校教我們認字、寫字和做人道理的大人。",
    example: "陳老師教我們唱歌，大家都很喜歡她。",
    scene: "teacher",
    emoji: "👩‍🏫"
  },
  "朋友": {
    meaning: "互相喜歡、會一起玩耍和分享的好夥伴。",
    example: "小明是我最好的朋友，我們常一起看書。",
    scene: "friends",
    emoji: "🤝"
  },
  "讀書": {
    meaning: "打開書本認真看字、朗讀並學習新知識。",
    example: "吃完晚飯後，弟弟在書桌前專心讀書。",
    scene: "reading",
    emoji: "📖"
  },
  "禮貌": {
    meaning: "對人有客氣、尊重的說話和好行為。",
    example: "見到老師說早安，是一個有禮貌的好孩子。",
    scene: "friends",
    emoji: "🙇"
  },
  "蘋果": {
    meaning: "圓圓紅紅、咬起來又甜又脆的水果。",
    example: "媽媽幫我切了一個又香又甜的紅蘋果。",
    scene: "apple",
    emoji: "🍎"
  },
  "香蕉": {
    meaning: "黃色彎彎像月亮、剝皮就能吃的軟甜水果。",
    example: "小猴子最喜歡吃黃澄澄的香蕉。",
    scene: "banana",
    emoji: "🍌"
  },
  "西瓜": {
    meaning: "綠皮紅肉、夏天吃起來多汁解渴的大水果。",
    example: "夏天好熱，吃一片冰涼的西瓜真舒服！",
    scene: "watermelon",
    emoji: "🍉"
  },
  "蛋糕": {
    meaning: "鬆鬆軟軟、常用來慶祝生日的甜甜點心。",
    example: "妹妹生日時，我們一起吹蠟燭吃蛋糕。",
    scene: "cake",
    emoji: "🎂"
  },
  "小貓": {
    meaning: "會喵喵叫、長著軟毛和長鬍鬚的小動物。",
    example: "可愛的小貓正蜷在太陽底下睡午覺。",
    scene: "cat",
    emoji: "🐱"
  },
  "金魚": {
    meaning: "在水裡自由游來游去、尾巴像扇子的小魚。",
    example: "魚缸裡有兩條橘色的小金魚在吹泡泡。",
    scene: "fish",
    emoji: "🐠"
  }
};

// 預設學習主題包（小一馬上就能玩）
window.DEFAULT_DECKS = [
  {
    id: "spring",
    title: "第一課：春天公園",
    icon: "🌸",
    color: "#FF8A65",
    words: ["陽光", "花朵", "蝴蝶", "彩虹", "開心"]
  },
  {
    id: "school",
    title: "第二課：快樂校園",
    icon: "🏫",
    color: "#4FC3F7",
    words: ["學校", "老師", "朋友", "讀書", "禮貌"]
  },
  {
    id: "food",
    title: "第三課：美味點心",
    icon: "🍎",
    color: "#AED581",
    words: ["蘋果", "香蕉", "西瓜", "蛋糕", "小貓"]
  }
];

/**
 * 根據詞語取得完整學習資料；若是家長新輸入的詞語，自動即時生成圖畫、部件拆解與基礎解釋
 */
window.buildWordCard = function(wordText, customMeta = null) {
  const clean = (wordText || "").trim();
  const preset = window.WORD_LIBRARY[clean];
  const chars = Array.from(clean).map(ch => window.decomposeChar(ch));

  if (customMeta) {
    return {
      word: clean,
      chars,
      meaning: customMeta.meaning || preset?.meaning || `「${clean}」是我們今天要學會認讀和書寫的詞語。`,
      example: customMeta.example || preset?.example || `我學會了「${clean}」這個詞語。`,
      emoji: customMeta.emoji || preset?.emoji || "✨",
      svg: customMeta.svg || (preset ? window.SVG_SCENES[preset.scene] : window.generateCustomWordSVG(clean, customMeta.emoji || "✨"))
    };
  }

  if (preset) {
    return {
      word: clean,
      chars,
      meaning: preset.meaning,
      example: preset.example,
      emoji: preset.emoji,
      svg: window.SVG_SCENES[preset.scene]
    };
  }

  // 即時為未知詞語產生組字說明與兒童圖卡
  const partDesc = chars
    .map(c => c.known ? `「${c.char}」(${c.parts.join("＋")})` : `「${c.char}」`)
    .join("、");

  return {
    word: clean,
    chars,
    meaning: `由 ${partDesc} 組成的新詞語，記得聽讀音並跟著筆順寫一次喔！`,
    example: `今天默書我要練習寫「${clean}」這個詞語。`,
    emoji: "🌟",
    svg: window.generateCustomWordSVG(clean, "🌟")
  };
};

/**
 * 為家長自訂的新詞語即時生成彩色繪本風圖卡 SVG
 */
window.generateCustomWordSVG = function(word, emoji = "🌟") {
  const palette = [
    ["#FFF3E0", "#FF9800"],
    ["#E3F2FD", "#42A5F5"],
    ["#F3E5F5", "#AB47BC"],
    ["#E8F5E9", "#66BB6A"],
    ["#FCE4EC", "#EC407A"]
  ];
  const idx = word.charCodeAt(0) % palette.length;
  const [bg, accent] = palette[idx];
  return `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="160" height="120" rx="18" fill="${bg}"/>
    <circle cx="30" cy="26" r="10" fill="${accent}" opacity="0.22"/>
    <circle cx="134" cy="94" r="14" fill="${accent}" opacity="0.22"/>
    <rect x="28" y="20" width="104" height="80" rx="16" fill="#FFFFFF" stroke="${accent}" stroke-width="3"/>
    <text x="80" y="60" text-anchor="middle" font-size="30">${emoji}</text>
    <text x="80" y="88" text-anchor="middle" fill="#37474F" font-size="18" font-weight="bold">${word}</text>
  </svg>`;
};
