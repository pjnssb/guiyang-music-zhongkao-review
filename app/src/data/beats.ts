export type BeatType = '2/4' | '3/4' | '4/4';

export interface BeatMeta {
  id: BeatType;
  label: string;
  zhName: string;
  beatsPerMeasure: number;
  unitNote: string;
  patternText: string;
  /** 'strong' | 'sub' | 'weak' for each beat in a measure */
  patternLevels: Array<'strong' | 'sub' | 'weak'>;
  defaultBpm: number;
  feel: string;
  examTip: string;
  accent: string;
}

export interface BeatTrack {
  id: string;
  title: string;
  beat: BeatType;
  audioUrl: string;
  composerOrSource?: string;
  genreTag: string;
  hint: string;
  explanation: string;
  scoreImage?: string;
  highFreq?: boolean;
}

export const BEAT_METAS: BeatMeta[] = [
  {
    id: '2/4',
    label: '2/4 拍',
    zhName: '四二拍',
    beatsPerMeasure: 2,
    unitNote: '以四分音符为一拍，每小节 2 拍',
    patternText: '强、弱',
    patternLevels: ['strong', 'weak'],
    defaultBpm: 108,
    feel: '步伐感、进行曲、欢快果断（一二一二）',
    examTip: '听起来像齐步走或号子，“咚—哒、咚—哒”两拍一循环，多为进行曲、波尔卡或明快民歌。',
    accent: '#c83e3b',
  },
  {
    id: '3/4',
    label: '3/4 拍',
    zhName: '四三拍',
    beatsPerMeasure: 3,
    unitNote: '以四分音符为一拍，每小节 3 拍',
    patternText: '强、弱、弱',
    patternLevels: ['strong', 'weak', 'weak'],
    defaultBpm: 102,
    feel: '圆舞曲、抒情摇曳（嘭—嚓—嚓）',
    examTip: '三拍一循环，重拍后跟着两个轻拍，如旋转舞步或悠扬歌唱，“一二三、一二三”。',
    accent: '#d98a2b',
  },
  {
    id: '4/4',
    label: '4/4 拍',
    zhName: '四四拍',
    beatsPerMeasure: 4,
    unitNote: '以四分音符为一拍，每小节 4 拍',
    patternText: '强、弱、次强、弱',
    patternLevels: ['strong', 'weak', 'sub', 'weak'],
    defaultBpm: 92,
    feel: '庄严、舒展、宽广平稳（一二三四）',
    examTip: '四拍一循环，乐句较长而平稳，第 3 拍有轻微“次强”托举感，常见于颂歌、交响抒情主题与民歌。',
    accent: '#2e4a8d',
  },
];

export const BEAT_META_MAP: Record<BeatType, BeatMeta> = BEAT_METAS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BeatType, BeatMeta>
);

export const BEAT_TRACKS: BeatTrack[] = [
  // === 2/4 拍 ===
  {
    id: 'bt-24-1',
    title: '《天边有颗闪亮的星》',
    beat: '2/4',
    audioUrl: '/media/media157.mp3',
    composerOrSource: '民族歌剧《党的女儿》选曲',
    genreTag: '歌剧选曲',
    hint: '注意深情却坚定有力的两拍一步律动。',
    explanation: '《天边有颗闪亮的星》为 2/4 拍（强、弱），四个乐句，深情坚毅。',
    highFreq: true,
  },
  {
    id: 'bt-24-2',
    title: '《歌唱祖国》',
    beat: '2/4',
    audioUrl: '/media/media160.mp3',
    composerOrSource: '王莘 词曲',
    genreTag: '进行曲',
    hint: '弱起小节开篇，听它的行进踏步感。',
    explanation: '《歌唱祖国》是 2/4 拍进行曲（强、弱），弱起小节起唱，庄严雄伟。',
    highFreq: true,
  },
  {
    id: 'bt-24-3',
    title: '《中国人民志愿军战歌》',
    beat: '2/4',
    audioUrl: '/media/media161.mp3',
    composerOrSource: '周巍峙 曲',
    genreTag: '进行曲',
    hint: '雄赳赳气昂昂的行军节奏，“一二一二”。',
    explanation: '《中国人民志愿军战歌》采用 2/4 拍，强弱规律“强、弱”，铿锵有力。',
    highFreq: true,
  },
  {
    id: 'bt-24-4',
    title: '《军民大生产》',
    beat: '2/4',
    audioUrl: '/media/media59.mp3',
    composerOrSource: '陇东民歌 · 张寒晖改编',
    genreTag: '劳动号子',
    hint: '“一领众和”的欢快劳动节奏，像挥锄打夯。',
    explanation: '《军民大生产》为 2/4 拍劳动号子，“强、弱”交替干净利落。',
  },
  {
    id: 'bt-24-5',
    title: '《保卫黄河》',
    beat: '2/4',
    audioUrl: '/media/media71.mp3',
    composerOrSource: '冼星海 曲',
    genreTag: '大合唱 / 轮唱',
    hint: '风在吼马在叫，紧迫向前的两拍脉冲。',
    explanation: '《保卫黄河》选自《黄河大合唱》，为 2/4 拍，卡农式轮唱层层推进。',
    scoreImage: '/crops/score_yellowriver.png',
    highFreq: true,
  },
  {
    id: 'bt-24-6',
    title: '《卡门序曲》',
    beat: '2/4',
    audioUrl: '/media/media43.mp3',
    composerOrSource: '比才（法国）',
    genreTag: '歌剧序曲',
    hint: '热情欢腾的铜管与钹，短促有力的两拍感。',
    explanation: '比才《卡门序曲》为 2/4 拍回旋曲式，大量顿音记号“▼”表现热烈气氛。',
    scoreImage: '/crops/score_carmen.png',
    highFreq: true,
  },
  {
    id: 'bt-24-7',
    title: '《没有共产党就没有新中国》',
    beat: '2/4',
    audioUrl: '/media/media89.mp3',
    composerOrSource: '曹火星 词曲',
    genreTag: '群众歌曲',
    hint: '整齐有力的行进齐唱，跟着数“一二、一二”。',
    explanation: '《没有共产党就没有新中国》采用 2/4 拍（强、弱），坚定明快。',
  },
  {
    id: 'bt-24-8',
    title: '《钢铁洪流进行曲》',
    beat: '2/4',
    audioUrl: '/media/media30.mp3',
    composerOrSource: '李旭昊 曲',
    genreTag: '管乐进行曲',
    hint: '国庆阅兵正步方阵配乐，两拍步伐极为鲜明。',
    explanation: '《钢铁洪流进行曲》是典型的 2/4 拍进行曲，铜管与军鼓齐鸣。',
  },
  {
    id: 'bt-24-9',
    title: '《雷鸣电闪波尔卡》',
    beat: '2/4',
    audioUrl: '/media/media34.mp3',
    composerOrSource: '约翰·施特劳斯（奥地利）',
    genreTag: '波尔卡舞曲',
    hint: '快速活泼的两拍跳跃舞步，伴随定音鼓和钹。',
    explanation: '波尔卡（Polka）为源自捷克的 2/4 拍快速活泼民间舞曲。',
  },
  {
    id: 'bt-24-10',
    title: '《中国人民解放军军歌》',
    beat: '2/4',
    audioUrl: '/media/media180.mp3',
    composerOrSource: '郑律成 曲',
    genreTag: '军歌进行曲',
    hint: '开头连续同音重复，军步伐感极强。',
    explanation: '《中国人民解放军军歌》为 2/4 拍，开篇运用“同音重复”手法。',
  },

  // === 3/4 拍 ===
  {
    id: 'bt-34-1',
    title: '《雪绒花》',
    beat: '3/4',
    audioUrl: '/media/media158.mp3',
    composerOrSource: '理查德·罗杰斯（音乐剧《音乐之声》）',
    genreTag: '影视 / 音乐剧插曲',
    hint: '温柔摇摆，“一二三、一二三”像微风轻摇。',
    explanation: '《雪绒花》是 3/4 拍经典曲目，以四分音符为一拍、每小节 3 拍（强、弱、弱）。',
    highFreq: true,
  },
  {
    id: 'bt-34-2',
    title: '《阿里郎》',
    beat: '3/4',
    audioUrl: '/media/media87.mp3',
    composerOrSource: '朝鲜族民歌',
    genreTag: '少数民族民歌',
    hint: '朝鲜族长鼓典型三拍子韵律，“强-弱-弱”。',
    explanation: '《阿里郎》采用 3/4 拍，极具朝鲜族民歌婉转摇曳的三拍子特征。',
    highFreq: true,
  },
  {
    id: 'bt-34-3',
    title: '《彩色的中国》',
    beat: '3/4',
    audioUrl: '/media/media159.mp3',
    composerOrSource: '童声合唱经典',
    genreTag: '校园 / 童声合唱',
    hint: '轻快优雅的三拍圆舞曲律动。',
    explanation: '《彩色的中国》为 3/4 拍抒情歌曲，展现轻盈活泼的三拍摇曳感。',
  },
  {
    id: 'bt-34-4',
    title: '《我爱祖国的蓝天》',
    beat: '3/4',
    audioUrl: '/media/media162.mp3',
    composerOrSource: '羊鸣 曲',
    genreTag: '抒情独唱',
    hint: '宽广盘旋的三拍节奏，宛如战鹰在蓝天滑翔。',
    explanation: '《我爱祖国的蓝天》采用 3/4 拍（强、弱、弱），旋律舒展宽广。',
  },
  {
    id: 'bt-34-5',
    title: '《蓝色多瑙河圆舞曲》',
    beat: '3/4',
    audioUrl: '/media/media35.mp3',
    composerOrSource: '约翰·施特劳斯（奥地利）',
    genreTag: '圆舞曲',
    hint: '“圆舞曲之王”名作，听“嘭—嚓—嚓”的舞步感。',
    explanation: '《蓝色多瑙河》是 3/4 拍维也纳圆舞曲典范，强、弱、弱规律非常清晰。',
    highFreq: true,
  },
  {
    id: 'bt-34-6',
    title: '《溜冰圆舞曲》',
    beat: '3/4',
    audioUrl: '/media/media33.mp3',
    composerOrSource: '瓦尔德退费尔（法国）',
    genreTag: '圆舞曲',
    hint: '仿佛在冰面上画出优美的三拍弧线。',
    explanation: '《溜冰圆舞曲》为 3/4 拍（强、弱、弱），旋律连贯流畅。',
    scoreImage: '/crops/score_skaters.png',
    highFreq: true,
  },
  {
    id: 'bt-34-7',
    title: '《第二圆舞曲》',
    beat: '3/4',
    audioUrl: '/media/audio2.wav',
    composerOrSource: '肖斯塔科维奇（苏联）',
    genreTag: '管弦乐圆舞曲',
    hint: '低音管与弦乐奏出“咚—嚓—嚓”的优雅三拍伴奏。',
    explanation: '肖斯塔科维奇《第二圆舞曲》为 3/4 拍管弦乐，伴奏声部强弱弱十分明显。',
  },

  // === 4/4 拍 ===
  {
    id: 'bt-44-1',
    title: '《国际歌》',
    beat: '4/4',
    audioUrl: '/media/media86.mp3',
    composerOrSource: '比尔·狄盖特 曲',
    genreTag: '混声合唱',
    hint: '弱起进入后，感受每乐句四拍的庄严推进。',
    explanation: '《国际歌》为 4/4 拍（强、弱、次强、弱），第 3 拍有庄严的次强推动力。',
    scoreImage: '/crops/score_internationale.png',
    highFreq: true,
  },
  {
    id: 'bt-44-2',
    title: '《红河谷》',
    beat: '4/4',
    audioUrl: '/media/media166.mp3',
    composerOrSource: '加拿大民歌',
    genreTag: '外国民歌',
    hint: '弱起小节开唱，四拍一句，平和温暖。',
    explanation: '《红河谷》是 4/4 拍（强、弱、次强、弱），节奏平稳宽广。',
    highFreq: true,
  },
  {
    id: 'bt-44-3',
    title: '《彩云追月》',
    beat: '4/4',
    audioUrl: '/media/media164.mp3',
    composerOrSource: '任光 曲',
    genreTag: '民族管弦乐',
    hint: '悠闲舒缓的四拍切分律动，像云朵缓缓飘移。',
    explanation: '《彩云追月》采用 4/4 拍，强、弱、次强、弱，配合切分节奏富有诗意。',
    highFreq: true,
  },
  {
    id: 'bt-44-4',
    title: '《第九（自新大陆）交响曲》第二乐章',
    beat: '4/4',
    audioUrl: '/media/media70.mp3',
    composerOrSource: '德沃夏克（捷克）',
    genreTag: '交响曲广板',
    hint: '英国管吹出深情广板，速度慢、四拍沉稳悠长。',
    explanation: '《自新大陆交响曲》第二乐章（《念故乡》原型）为 4/4 拍广板。',
    scoreImage: '/crops/score_newworld.png',
    highFreq: true,
  },
  {
    id: 'bt-44-5',
    title: '《青春舞曲》',
    beat: '4/4',
    audioUrl: '/media/media165.mp3',
    composerOrSource: '新疆维吾尔族民歌 · 王洛宾改编',
    genreTag: '少数民族民歌',
    hint: '虽然欢快但每小节是稳健的 4 拍（切勿误选成 2/4）。',
    explanation: '《青春舞曲》是易错高频题：虽欢快却是 4/4 拍（强、弱、次强、弱），全曲共 5 个乐句。',
    highFreq: true,
  },
  {
    id: 'bt-44-6',
    title: '《游击队歌》',
    beat: '4/4',
    audioUrl: '/media/media163.mp3',
    composerOrSource: '贺绿汀 词曲',
    genreTag: '革命歌曲',
    hint: '小军鼓前奏虽有行进感，但实际拍号是 4/4 拍！',
    explanation: '《游击队歌》是中考易混重点曲目，为 4/4 拍（每小节 4 拍），机智轻快。',
    highFreq: true,
  },
  {
    id: 'bt-44-7',
    title: '《红旗颂》',
    beat: '4/4',
    audioUrl: '/media/media72.mp3',
    composerOrSource: '吕其明 曲',
    genreTag: '管弦乐序曲',
    hint: '庄严宏伟的四拍宽广旋律，由两个大乐句构成。',
    explanation: '《红旗颂》主题为 4/4 拍，强、弱、次强、弱，抒发庄严自豪的情感。',
    scoreImage: '/crops/score_redflag.png',
  },
];
