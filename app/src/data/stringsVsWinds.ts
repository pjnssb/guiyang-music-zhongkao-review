export type BroadFamily = 'string' | 'wind';

export type SubFamily =
  | '民族拉弦'
  | '西洋弦乐'
  | '弹拨弦乐'
  | '民族吹管'
  | '西洋木管'
  | '西洋铜管';

export interface SwInstrument {
  id: string;
  name: string;
  broad: BroadFamily;
  subFamily: SubFamily;
  origin: '中国民族乐器' | '西洋乐器';
  image: string;
  audioUrl: string;
  pieceAudioUrl?: string;
  pieceName?: string;
  /** How it produces sound */
  mechanism: string;
  /** Short acoustic cues for the ear */
  earCue: string;
  /** Confusable partner IDs to compare side-by-side in feedback */
  confusableWith: string[];
  /** High-confusion priority flag (bowed strings vs winds) */
  hardConfusable?: boolean;
}

export interface ConfusablePair {
  id: string;
  title: string;
  subtitle: string;
  leftId: string;
  rightId: string;
  howToTell: string;
}

export const SW_SUBFAMILY_META: Array<{
  id: SubFamily;
  broad: BroadFamily;
  label: string;
  shortHint: string;
  accent: string;
}> = [
  {
    id: '民族拉弦',
    broad: 'string',
    label: '民族拉弦',
    shortHint: '马尾弓擦弦 · 如泣如诉/滑音揉弦（二胡/高胡/板胡）',
    accent: '#c83e3b',
  },
  {
    id: '西洋弦乐',
    broad: 'string',
    label: '西洋弦乐',
    shortHint: '四弦弓擦 · 丝滑连绵/温润歌唱（小提琴/大提琴）',
    accent: '#e06b3d',
  },
  {
    id: '弹拨弦乐',
    broad: 'string',
    label: '弹拨弦乐',
    shortHint: '拨/击弦 · 颗粒起音+自然衰减（琵琶/古筝/古琴/吉他）',
    accent: '#d98a2b',
  },
  {
    id: '民族吹管',
    broad: 'wind',
    label: '民族吹管',
    shortHint: '气息+竹膜/哨片 · 脆亮笛膜或高亢穿云（竹笛/箫/唢呐/芦笙）',
    accent: '#0d9488',
  },
  {
    id: '西洋木管',
    broad: 'wind',
    label: '西洋木管',
    shortHint: '气柱/单双簧 · 清澈气声或甘美鼻音（长笛/单簧管/双簧管/英国管）',
    accent: '#2563eb',
  },
  {
    id: '西洋铜管',
    broad: 'wind',
    label: '西洋铜管',
    shortHint: '金属管杯嘴吹奏 · 辉煌号角与厚实金属感（小号/圆号/长号/大号）',
    accent: '#4f46e5',
  },
];

export const SW_INSTRUMENTS: SwInstrument[] = [
  // === 弦乐 · 民族拉弦 ===
  {
    id: 'erhu',
    name: '二胡',
    broad: 'string',
    subFamily: '民族拉弦',
    origin: '中国民族乐器',
    image: '/instruments/erhu.jpg',
    audioUrl: '/media/media118.mp3',
    pieceAudioUrl: '/media/media73.mp3',
    pieceName: '《二泉映月》',
    mechanism: '弓毛摩擦两根钢弦，蟒皮琴筒共鸣',
    earCue: '音头柔润带“丝擦感”，滑音、揉弦极像人声叹息，绝无管乐的气息声。',
    confusableWith: ['xiao', 'oboe', 'english_horn'],
    hardConfusable: true,
  },
  {
    id: 'gaohu',
    name: '高胡',
    broad: 'string',
    subFamily: '民族拉弦',
    origin: '中国民族乐器',
    image: '/instruments/gaohu.jpg',
    audioUrl: '/media/media119.mp3',
    pieceAudioUrl: '/media/media18.mp3',
    pieceName: '《雨打芭蕉》',
    mechanism: '高音二胡，两腿夹琴筒弓擦发声',
    earCue: '比二胡高四五度，清澈华丽又丝滑，没有竹笛那种“沙沙”的笛膜震动与吐音。',
    confusableWith: ['zhudi', 'violin', 'flute'],
    hardConfusable: true,
  },
  {
    id: 'banhu',
    name: '板胡',
    broad: 'string',
    subFamily: '民族拉弦',
    origin: '中国民族乐器',
    image: '/instruments/banhu.jpg',
    audioUrl: '/exam/inst_banhu_qinqiang.mp3',
    mechanism: '桐木面板+椰壳琴筒，弓擦发声',
    earCue: '音色高亢刚健、颗粒略带“脆木擦弦感”，不像唢呐那样依靠猛烈气息喷薄而出。',
    confusableWith: ['suona', 'erhu'],
    hardConfusable: true,
  },

  // === 弦乐 · 西洋弦乐 ===
  {
    id: 'violin',
    name: '小提琴',
    broad: 'string',
    subFamily: '西洋弦乐',
    origin: '西洋乐器',
    image: '/instruments/violin.jpg',
    audioUrl: '/media/media138.mp3',
    pieceAudioUrl: '/media/media74.mp3',
    pieceName: '《梁山伯与祝英台》',
    mechanism: '马尾弓摩擦四根琴弦，木质共鸣箱放大',
    earCue: '音色细腻连绵、换弓顺滑，高音甜美而有弓弦摩擦的松香质感，无长笛的气柱风声。',
    confusableWith: ['flute', 'clarinet', 'gaohu'],
    hardConfusable: true,
  },
  {
    id: 'cello',
    name: '大提琴',
    broad: 'string',
    subFamily: '西洋弦乐',
    origin: '西洋乐器',
    image: '/instruments/cello.jpg',
    audioUrl: '/media/media139.mp3',
    mechanism: '大型立式弓弦乐器，弓毛擦粗弦',
    earCue: '低沉温暖如男中音，能听出粗弦震动与弓毛擦弦的厚重木腔共鸣，无双簧哨片鼻音。',
    confusableWith: ['english_horn', 'french_horn', 'trombone'],
    hardConfusable: true,
  },

  // === 弦乐 · 弹拨弦乐 ===
  {
    id: 'pipa',
    name: '琵琶',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '中国民族乐器',
    image: '/instruments/pipa.jpg',
    audioUrl: '/media/media120.mp3',
    pieceAudioUrl: '/media/media145.mp3',
    pieceName: '《十面埋伏》',
    mechanism: '假指甲拨动梨形共鸣箱四弦',
    earCue: '颗粒起音清脆刚劲（扫弦/轮指密集），每个音拨响后迅速衰减，一听便是弹弦声。',
    confusableWith: ['liuqin', 'guzheng'],
  },
  {
    id: 'guzheng',
    name: '古筝',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '中国民族乐器',
    image: '/instruments/guzheng.jpg',
    audioUrl: '/media/media121.mp3',
    pieceAudioUrl: '/media/media144.mp3',
    pieceName: '《战台风》',
    mechanism: '拨动带琴码支撑的21弦长箱',
    earCue: '清越明亮、余韵悠长，常有行云流水般的刮奏琶音，起音有清晰弹拨点。',
    confusableWith: ['guqin', 'yangqin'],
  },
  {
    id: 'guqin',
    name: '古琴',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '中国民族乐器',
    image: '/instruments/guqin.jpg',
    audioUrl: '/media/media143.mp3',
    pieceAudioUrl: '/media/media21.mp3',
    pieceName: '《梅花三弄》',
    mechanism: '指腹拨按七弦无码长琴',
    earCue: '泛音空灵剔透如钟磬，按音带有独特的左手走音滑弦摩擦声，古朴静谧。',
    confusableWith: ['guzheng', 'xiao'],
  },
  {
    id: 'zhongruan',
    name: '中阮',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '中国民族乐器',
    image: '/instruments/zhongruan.jpg',
    audioUrl: '/media/media122.mp3',
    mechanism: '拨片弹拨圆形共鸣箱四弦',
    earCue: '柔和温暖的中音拨弦声，“咚咚”圆润而无锋芒，比琵琶更温柔醇厚。',
    confusableWith: ['guitar', 'pipa'],
  },
  {
    id: 'yangqin',
    name: '扬琴',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '中国民族乐器',
    image: '/instruments/yangqin.jpg',
    audioUrl: '/media/media123.mp3',
    mechanism: '竹制琴竹敲击梯形琴面金属弦',
    earCue: '虽用琴竹击弦但仍属弦乐（弹拨组），音色叮咚清脆如水珠落玉盘。',
    confusableWith: ['guzheng', 'pipa'],
  },
  {
    id: 'liuqin',
    name: '柳琴',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '中国民族乐器',
    image: '/instruments/liuqin.jpg',
    audioUrl: '/media/media124.mp3',
    mechanism: '拨片弹拨小型柳叶形四弦箱',
    earCue: '像小号的高音琵琶，音色尖脆活泼、穿透力强，起音干脆利落。',
    confusableWith: ['pipa', 'zhudi'],
  },
  {
    id: 'guitar',
    name: '西班牙吉他（古典吉他）',
    broad: 'string',
    subFamily: '弹拨弦乐',
    origin: '西洋乐器',
    image: '/instruments/guitar.jpg',
    audioUrl: '/media/media103.mp3',
    pieceName: '《爱的罗曼斯》',
    mechanism: '手指拨动六根尼龙琴弦',
    earCue: '温柔饱满的和声分解伴奏，拨弦触感与木箱共鸣十分典型。',
    confusableWith: ['zhongruan', 'guzheng'],
  },

  // === 管类 · 民族吹管 ===
  {
    id: 'zhudi',
    name: '竹笛',
    broad: 'wind',
    subFamily: '民族吹管',
    origin: '中国民族乐器',
    image: '/instruments/zhudi.jpg',
    audioUrl: '/media/media114.mp3',
    pieceAudioUrl: '/media/media153.mp3',
    pieceName: '《姑苏行》',
    mechanism: '横吹竹管，气息激振吹孔与笛膜',
    earCue: '最关键抓手：竹笛贴有笛膜，吹起来带有一点清脆“嗡/沙”的膜振感，且有吐音气口！',
    confusableWith: ['flute', 'gaohu', 'xiao'],
    hardConfusable: true,
  },
  {
    id: 'xiao',
    name: '箫（洞箫）',
    broad: 'wind',
    subFamily: '民族吹管',
    origin: '中国民族乐器',
    image: '/instruments/xiao.jpg',
    audioUrl: '/media/media116.mp3',
    mechanism: '竖吹竹管（无笛膜），气息吹入吹口',
    earCue: '虽也幽静绵长，但能听到明显的气流吹动声与管腔空鸣，不像二胡那样由弓弦擦出。',
    confusableWith: ['erhu', 'zhudi', 'english_horn'],
    hardConfusable: true,
  },
  {
    id: 'suona',
    name: '唢呐',
    broad: 'wind',
    subFamily: '民族吹管',
    origin: '中国民族乐器',
    image: '/instruments/suona.jpg',
    audioUrl: '/media/media117.mp3',
    pieceAudioUrl: '/media/media146.mp3',
    pieceName: '《百鸟朝凤》',
    mechanism: '嘴含芦苇双簧哨片吹奏，铜喇叭口扩音',
    earCue: '双簧哨片发声极为高亢尖锐、气势穿云，带浓郁民间吹打张力。',
    confusableWith: ['banhu', 'trumpet'],
    hardConfusable: true,
  },
  {
    id: 'lusheng',
    name: '芦笙',
    broad: 'wind',
    subFamily: '民族吹管',
    origin: '中国民族乐器',
    image: '/instruments/lusheng.jpg',
    audioUrl: '/media/media115.mp3',
    mechanism: '吹气激振多根竹管内的铜制簧片',
    earCue: '同时吹响多音形成醇厚丰满的民间和声，具有鲜明的簧片气流嗡鸣感。',
    confusableWith: ['suona', 'zhongruan'],
    hardConfusable: true,
  },

  // === 管类 · 西洋木管 ===
  {
    id: 'flute',
    name: '长笛',
    broad: 'wind',
    subFamily: '西洋木管',
    origin: '西洋乐器',
    image: '/instruments/flute.jpg',
    audioUrl: '/media/media129.mp3',
    mechanism: '横吹金属管（属木管组），气息边棱振动',
    earCue: '无笛膜故没有竹笛的沙哑脆响，音色如水晶般纯净透明，但长音中仍能听见空气气流声。',
    confusableWith: ['violin', 'zhudi', 'piccolo'],
    hardConfusable: true,
  },
  {
    id: 'piccolo',
    name: '短笛',
    broad: 'wind',
    subFamily: '西洋木管',
    origin: '西洋乐器',
    image: '/instruments/piccolo.jpg',
    audioUrl: '/media/media130.mp3',
    mechanism: '微型横吹木管，长笛的缩小高音版',
    earCue: '音域极高极其尖亮清脆，穿透整个交响乐队，气流啸鸣感强烈。',
    confusableWith: ['flute', 'zhudi'],
    hardConfusable: true,
  },
  {
    id: 'clarinet',
    name: '单簧管（黑管）',
    broad: 'wind',
    subFamily: '西洋木管',
    origin: '西洋乐器',
    image: '/instruments/clarinet.jpg',
    audioUrl: '/media/media131.mp3',
    pieceAudioUrl: '/exam/inst_clarinet_d.mp3',
    pieceName: '《主题 d》',
    mechanism: '单簧片贴合木质黑管吹奏',
    earCue: '中音区像木管版的温暖歌声，圆润木质管腔感强，吐音颗粒分明、无弓弦摩擦声。',
    confusableWith: ['violin', 'oboe', 'erhu'],
    hardConfusable: true,
  },
  {
    id: 'oboe',
    name: '双簧管',
    broad: 'wind',
    subFamily: '西洋木管',
    origin: '西洋乐器',
    image: '/instruments/oboe.jpg',
    audioUrl: '/media/media132.mp3',
    mechanism: '两片极薄竹哨片对夹吹振',
    earCue: '最容易辨认的双簧管特征：带着一丝甜美而又略带“扁亮鼻音”的田园哨声。',
    confusableWith: ['english_horn', 'erhu', 'violin'],
    hardConfusable: true,
  },
  {
    id: 'english_horn',
    name: '英国管',
    broad: 'wind',
    subFamily: '西洋木管',
    origin: '西洋乐器',
    image: '/instruments/english_horn.jpg',
    audioUrl: '/exam/inst_englishhorn_a.mp3',
    pieceName: '《自新大陆交响曲》第二乐章',
    mechanism: '中音双簧管，梨形喇叭口木管',
    earCue: '虽深沉如大提琴/二胡，但本质是木管双簧吹奏，细听仍能分辨出浓郁厚实的双簧“鼻音管鸣”。',
    confusableWith: ['cello', 'erhu', 'oboe'],
    hardConfusable: true,
  },

  // === 管类 · 西洋铜管 ===
  {
    id: 'trumpet',
    name: '小号',
    broad: 'wind',
    subFamily: '西洋铜管',
    origin: '西洋乐器',
    image: '/instruments/trumpet.jpg',
    audioUrl: '/media/media134.mp3',
    mechanism: '嘴唇贴金属号嘴振动黄铜管柱',
    earCue: '音头爆发出闪亮锐利的铜管金属光泽，充满号角召唤感。',
    confusableWith: ['suona', 'french_horn'],
    hardConfusable: true,
  },
  {
    id: 'french_horn',
    name: '圆号（法国号）',
    broad: 'wind',
    subFamily: '西洋铜管',
    origin: '西洋乐器',
    image: '/instruments/french_horn.jpg',
    audioUrl: '/media/media136.mp3',
    pieceAudioUrl: '/exam/gadameilin_horn.mp3',
    pieceName: '《嘎达梅林》主题',
    mechanism: '盘绕长铜管吹奏，右手伸入喇叭口调音',
    earCue: '铜管中最温柔圆润的音色，像从远处山谷传来的金属回响，比大提琴更有铜腔共鸣。',
    confusableWith: ['cello', 'english_horn', 'trombone'],
    hardConfusable: true,
  },
  {
    id: 'trombone',
    name: '长号',
    broad: 'wind',
    subFamily: '西洋铜管',
    origin: '西洋乐器',
    image: '/instruments/trombone.jpg',
    audioUrl: '/media/media137.mp3',
    mechanism: '伸缩 U 形铜拉管改变管长发声',
    earCue: '声音庄严宏亮厚重，铜管金属爆发感强，能够滑奏过渡音高。',
    confusableWith: ['tuba', 'cello'],
    hardConfusable: true,
  },
  {
    id: 'tuba',
    name: '大号',
    broad: 'wind',
    subFamily: '西洋铜管',
    origin: '西洋乐器',
    image: '/instruments/tuba.png',
    audioUrl: '/media/media135.mp3',
    mechanism: '嘴唇振动巨型盘绕铜管空气柱',
    earCue: '极低沉浑厚的铜管低音，每一声都有厚实的金属气息冲击力。',
    confusableWith: ['trombone', 'cello'],
    hardConfusable: true,
  },
];

export const SW_BY_ID: Record<string, SwInstrument> = Object.fromEntries(
  SW_INSTRUMENTS.map((i) => [i.id, i])
);

export const CONFUSABLE_PAIRS: ConfusablePair[] = [
  {
    id: 'pair-erhu-xiao',
    title: '最易混 ①：二胡（弦） vs 箫（管）',
    subtitle: '都是抒情古雅、悠长哀婉的线条，为什么常分不清？',
    leftId: 'erhu',
    rightId: 'xiao',
    howToTell:
      '二胡是【马尾擦弦】：音符连接丝滑粘连，能听见微弱的弓毛擦弦“沙沙声”与细腻揉弦颤音；箫是【竖吹气柱】：音头有轻轻“呼”的气流吐音，长音中有空灵的竹管呼吸气声。',
  },
  {
    id: 'pair-gaohu-zhudi',
    title: '最易混 ②：高胡（弦） vs 竹笛（管）',
    subtitle: '江南丝竹与广东音乐里的双主角，高音都清亮，怎么辨？',
    leftId: 'gaohu',
    rightId: 'zhudi',
    howToTell:
      '高胡拉起来像“高音二胡”，连音如水滑过琴弦；竹笛因贴了【笛膜】，吹奏快速跳跃音符时带着清脆的“嘎/嗡”膜振与明显吐音断口。',
  },
  {
    id: 'pair-violin-flute',
    title: '最易混 ③：小提琴（弦） vs 长笛（管）',
    subtitle: '交响乐队高音旋律常客，音域接近！',
    leftId: 'violin',
    rightId: 'flute',
    howToTell:
      '小提琴【弓弦擦奏】：高音带着木箱的温润厚度与左手揉弦颤动；长笛【气柱边棱音】：音色更加透明空灵（像吹瓶口放大版），几乎没有弦振粗糙质感，气息流动感明显。',
  },
  {
    id: 'pair-cello-englishhorn',
    title: '最易混 ④：大提琴（弦） vs 英国管（管）',
    subtitle: '中低音区的深情“男中音”对决！',
    leftId: 'cello',
    rightId: 'english_horn',
    howToTell:
      '大提琴靠【粗弦与大木箱】发出厚重宽广的擦弦低吟；英国管本质是中音双簧管，虽低沉哀婉（如《自新大陆》第二乐章），但仔细听有双簧哨片的独特【木管鼻音】。',
  },
  {
    id: 'pair-cello-horn',
    title: '最易混 ⑤：大提琴（弦） vs 圆号（管）',
    subtitle: '圆号音色温暖诗意，有时容易误当成柔和弦乐！',
    leftId: 'cello',
    rightId: 'french_horn',
    howToTell:
      '圆号虽然是铜管里最柔和的，但仍带有【金属喇叭口的远山回响感】，起音略圆润膨胀；大提琴则能听见明显的弓毛贴弦摩擦起音。',
  },
  {
    id: 'pair-banhu-suona',
    title: '最易混 ⑥：板胡（弦） vs 唢呐（管）',
    subtitle: '北方戏曲与民间音乐里最高亢嘹亮的一对！',
    leftId: 'banhu',
    rightId: 'suona',
    howToTell:
      '板胡虽然高亢，但本质是【弓擦两根钢弦】，每拉一下都有清脆硬朗的木板擦弦感；唢呐靠【双簧哨片猛吹】，声音如金属号角般穿云直上、气浪感极强。',
  },
];

export interface EnsembleGroupSample {
  id: string;
  title: string;
  broadLabel: string;
  audioUrl: string;
  instruments: string;
  earCue: string;
  accent: string;
}

export const ENSEMBLE_GROUP_SAMPLES: EnsembleGroupSample[] = [
  {
    id: 'grp-strings',
    title: '弦乐组（合奏示范）',
    broadLabel: '弦乐器组',
    audioUrl: '/exam/inst_strings_demo.mp3',
    instruments: '小提琴、中提琴、大提琴、低音提琴',
    earCue: '一大片连绵起伏、丝滑统一如波浪的弓弦合鸣，是交响乐队的“歌唱主体”。',
    accent: '#c83e3b',
  },
  {
    id: 'grp-woodwinds',
    title: '木管组（合奏示范）',
    broadLabel: '管类 · 木管组',
    audioUrl: '/exam/inst_woodwinds_demo.mp3',
    instruments: '长笛、双簧管、单簧管、大管',
    earCue: '每个声部音色个性分明（清澈气声+甜美鼻音+圆润木管），富于田园对话色彩。',
    accent: '#2563eb',
  },
  {
    id: 'grp-brass',
    title: '铜管组（《钢铁洪流进行曲》）',
    broadLabel: '管类 · 铜管组',
    audioUrl: '/media/media30.mp3',
    instruments: '小号、圆号、长号、大号',
    earCue: '金光闪闪、雄壮威武的金属齐鸣，具有强烈的号角冲击力与辉煌感。',
    accent: '#4f46e5',
  },
];
