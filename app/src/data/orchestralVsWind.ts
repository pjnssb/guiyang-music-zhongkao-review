export type EnsembleKind = 'orchestral' | 'wind';

export interface EnsembleKindMeta {
  id: EnsembleKind;
  label: string;
  shortTag: string;
  composition: string;
  bassRole: string;
  coreCue: string;
  trapWarning: string;
  accent: string;
}

export interface EnsembleTrack {
  id: string;
  title: string;
  composerOrSource: string;
  kind: EnsembleKind;
  kindLabel: string;
  audioUrl: string;
  genreTag: string;
  isTrap?: boolean;
  instrumentation: string;
  /** Listening guidance shown BEFORE answering (no spoilers) */
  listenHint: string;
  /** Detailed explanation shown AFTER answering */
  earCue: string;
  /** Partner track ID of the opposite kind for instant A/B contrast */
  contrastTrackId: string;
}

export interface EnsemblePair {
  id: string;
  title: string;
  subtitle: string;
  leftId: string;
  rightId: string;
  howToTell: string;
}

export interface EnsembleFoundationDemo {
  id: string;
  title: string;
  badge: string;
  audioUrl: string;
  instruments: string;
  earCue: string;
  accent: string;
}

export interface EnsembleDimension {
  dimension: string;
  orchestral: string;
  wind: string;
}

export const ENSEMBLE_KIND_META: Record<EnsembleKind, EnsembleKindMeta> = {
  orchestral: {
    id: 'orchestral',
    label: '管弦乐合奏',
    shortTag: '西洋交响乐队（有弦 + 有管）',
    composition: '弦乐组（核心底座）+ 木管组 + 铜管组 + 打击乐组',
    bassRole: '大提琴、低音提琴弓弦拉奏/拨奏铺底（丝滑厚重）',
    coreCue: '一定能听见小提琴、大提琴连绵起伏的“弓弦摩擦与歌唱感”！',
    trapWarning: '别被开头的号角或曲名里的“军队/进行曲”迷惑，听见弦乐就是管弦乐合奏。',
    accent: '#c83e3b',
  },
  wind: {
    id: 'wind',
    label: '管乐合奏',
    shortTag: '军乐团 / 管乐团（纯管 + 打击，无弦乐）',
    composition: '木管组（长笛/单簧管/萨克斯）+ 铜管组 + 打击乐组（绝无弦乐）',
    bassRole: '大号、长号铜管吐音“嗡—咚”托底（金属气息脉冲）',
    coreCue: '全曲靠气息吹奏，起音干脆整齐、铜管号角与军鼓突出，听不到一丝拉弦声。',
    trapWarning: '管乐合奏不止有铜管！单簧管、长笛等木管吹柔美旋律时，只要没弦乐铺底依然是管乐合奏。',
    accent: '#2563eb',
  },
};

export const ENSEMBLE_TRACKS: EnsembleTrack[] = [
  // === 管弦乐合奏 (8) ===
  {
    id: 'ow-orch-march',
    title: '《军队进行曲》',
    composerOrSource: '舒伯特（奥地利）· Slide 19 管弦乐合奏',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media104.mp3',
    genreTag: '进行曲',
    isTrap: true,
    instrumentation: '小提琴等弦乐组 + 木管组 + 铜管组 + 打击乐',
    listenHint: '先听前 5 秒的伴奏声部：是金属铜管齐轰，还是弹性十足的弓弦跳动？',
    earCue: '名字虽带“军队”，但不是军乐团！开头立刻出现小提琴与弦乐组的轻快跳弓伴奏，随后木管、铜管依次响应，属于典型管弦乐合奏。',
    contrastTrackId: 'ow-wind-loyal',
  },
  {
    id: 'ow-orch-redflag',
    title: '《红旗颂》',
    composerOrSource: '吕其明 · Slide 19 管弦乐合奏',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media72.mp3',
    genreTag: '管弦乐序曲',
    isTrap: true,
    instrumentation: '铜管号角引子 + 大型弦乐群主奏 + 木管 + 打击乐',
    listenHint: '前 5 秒小号响完之后，重点听主旋律是由哪一大片乐器接手展开的！',
    earCue: '高频陷阱！前 5 秒小号吹出嘹亮号角引子，但第 6 秒起大片饱满的小提琴与大提琴弓弦群如红旗展开——有弦乐领衔就是管弦乐合奏。',
    contrastTrackId: 'ow-wind-cpc',
  },
  {
    id: 'ow-orch-waltz2',
    title: '《第二圆舞曲》',
    composerOrSource: '肖斯塔科维奇（苏联）· Slide 19 管弦乐合奏',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media105.mp3',
    genreTag: '圆舞曲',
    isTrap: true,
    instrumentation: '弦乐“嘭-嚓-嚓”伴奏 + 木管/萨克斯 + 小提琴主奏',
    listenHint: '仔细听“1-2-3”伴奏声部和后半段主旋律：有没有大提琴拨/拉弦与小提琴群？',
    earCue: '前段由萨克斯/木管吹出摇曳主旋律，但下方一直有弦乐组拉奏“嘭-嚓-嚓”伴奏，中段更由大片小提琴群接过主旋律，属管弦乐合奏。',
    contrastTrackId: 'ow-wind-woodwind',
  },
  {
    id: 'ow-orch-carmen',
    title: '《卡门序曲》',
    composerOrSource: '比才（法国）· Slide 7 歌剧序曲',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media43.mp3',
    genreTag: '序曲',
    isTrap: true,
    instrumentation: '弦乐组 + 铜管组 + 木管组 + 钹/定音鼓',
    listenHint: '别只盯着大钹和小号，听听高频部分是不是有一群弦乐在快速奔跑！',
    earCue: '虽然有欢腾的铜管和钹声（容易误以为是庆典管乐），但快速飞驰的十六分音符旋律是由小提琴领衔的弦乐组奏出的，实为管弦乐合奏。',
    contrastTrackId: 'ow-wind-steel',
  },
  {
    id: 'ow-orch-wedding',
    title: '《婚礼进行曲》',
    composerOrSource: '门德尔松（德国）· Slide 7 管弦乐版',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media49.mp3',
    genreTag: '进行曲',
    isTrap: true,
    instrumentation: '小号/圆号开篇号角 + 全弦乐群华丽齐奏',
    listenHint: '坚持听过前 4 秒！注意看第 4 秒之后谁接管了庄严的旋律与和声。',
    earCue: '最经典的“铜管骗局”！开头 3 秒确是纯铜管号角，但紧接着丝滑厚重的弦乐全奏华丽涌入，是完整的西洋管弦乐合奏。',
    contrastTrackId: 'ow-wind-steel-brass',
  },
  {
    id: 'ow-orch-pictures',
    title: '《图画展览会·漫步主题》',
    composerOrSource: '穆索尔斯基 / 拉威尔配器 · Slide 7 交响音画',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media38.mp3',
    genreTag: '交响音画',
    isTrap: true,
    instrumentation: '小号独奏与铜管群开篇 + 弦乐与木管全编制接棒',
    listenHint: '前段确实像纯铜管，继续往后听到中段，留意有没有柔和的弦乐群接进来！',
    earCue: '拉威尔管弦乐配器名作：开头先用独奏小号和铜管群模仿观画踱步，到中段（约 34 秒后）弦乐与木管陆续加入合鸣，整首作品属管弦乐合奏。',
    contrastTrackId: 'ow-wind-loyal',
  },
  {
    id: 'ow-orch-skaters',
    title: '《溜冰圆舞曲》',
    composerOrSource: '瓦尔德退费尔（法国）· Slide 7 圆舞曲',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media33.mp3',
    genreTag: '圆舞曲',
    isTrap: false,
    instrumentation: '弦乐组领衔歌唱 + 圆号/木管点缀',
    listenHint: '听一听主旋律那像冰刀划过冰面的顺滑线条，是由什么乐器组拉出来的？',
    earCue: '标准的弦乐主导型管弦乐合奏：小提琴群拉出如冰上滑翔般连绵悠长的圆舞曲旋律，弦乐底色极其明显。',
    contrastTrackId: 'ow-wind-woodwind',
  },
  {
    id: 'ow-orch-moldau',
    title: '交响诗《沃尔塔瓦河》',
    composerOrSource: '斯美塔那（捷克）· Slide 7 交响诗',
    kind: 'orchestral',
    kindLabel: '管弦乐合奏',
    audioUrl: '/media/media50.mp3',
    genreTag: '交响诗',
    isTrap: false,
    instrumentation: '长笛/单簧管流水音型 + 弦乐拨奏与弓弦主旋律',
    listenHint: '除了水流般的木管声，留意下方拨弦和随后涌现的大片弓弦主旋律！',
    earCue: '木管（长笛、单簧管）模拟源头溪流，弦乐组用清脆拨弦配合，紧接着小提琴拉出宽广的母亲河主题——“木管+弦乐”完美交融的管弦乐合奏。',
    contrastTrackId: 'ow-wind-cpc',
  },

  // === 管乐合奏 (5) ===
  {
    id: 'ow-wind-cpc',
    title: '《没有共产党就没有新中国》',
    composerOrSource: '军乐团演奏 · Slide 19 管乐合奏',
    kind: 'wind',
    kindLabel: '管乐合奏',
    audioUrl: '/media/media109.mp3',
    genreTag: '管乐进行曲',
    isTrap: true,
    instrumentation: '短笛/长笛 + 单簧管 + 萨克斯 + 小号/圆号/长号/大号 + 军鼓（无弦乐）',
    listenHint: '注意听低音伴奏和中段稍微柔和的旋律：有没有拉弦乐器？低音是不是铜管吹出来的？',
    earCue: '考纲标准管乐合奏真题！虽然中段有木管与圆号带来较柔和的色彩变化，但从头到尾没有小提琴和大提琴，低音全靠大号吐音和军鼓推进。',
    contrastTrackId: 'ow-orch-redflag',
  },
  {
    id: 'ow-wind-steel',
    title: '《钢铁洪流进行曲》（军乐合奏版）',
    composerOrSource: '阅兵军乐团 · Slide 19 管乐合奏',
    kind: 'wind',
    kindLabel: '管乐合奏',
    audioUrl: '/media/media110.mp3',
    genreTag: '阅兵军乐',
    isTrap: false,
    instrumentation: '铜管群主力 + 木管高音点缀 + 小军鼓/大鼓（无弦乐）',
    listenHint: '感受每一次节奏切入：是弓毛在琴弦上揉动，还是金属铜管与军鼓整齐喷薄？',
    earCue: '典型管乐合奏！小号、长号、圆号与大号构筑出如钢铁城墙般的金属质感，搭配密集军鼓滚奏，全程找不到一丝弓弦摩擦音。',
    contrastTrackId: 'ow-orch-carmen',
  },
  {
    id: 'ow-wind-loyal',
    title: '《人民军队忠于党》',
    composerOrSource: '中国人民解放军军乐团 · Slide 19 管乐合奏',
    kind: 'wind',
    kindLabel: '管乐合奏',
    audioUrl: '/media/media111.mp3',
    genreTag: '军乐合奏',
    isTrap: false,
    instrumentation: '高音木管 + 小号/圆号/长号/大号 + 小军鼓（无弦乐）',
    listenHint: '和《军队进行曲》比一比：这首的音头和低音节奏，有弦乐的“丝滑揉音”吗？',
    earCue: '纯正军乐团管乐合奏：高音由短笛/长笛和小号明亮吹出，低音是干脆的“嗡-咚”大号吐音，颗粒感与气浪感十足，无任何弦乐器。',
    contrastTrackId: 'ow-orch-march',
  },
  {
    id: 'ow-wind-steel-brass',
    title: '《钢铁洪流进行曲》（铜管主奏段）',
    composerOrSource: 'Slide 7 / Slide 25 铜管与管乐示范',
    kind: 'wind',
    kindLabel: '管乐合奏',
    audioUrl: '/media/media30.mp3',
    genreTag: '管乐进行曲',
    isTrap: false,
    instrumentation: '全编制军乐管乐（铜管主导 + 木管 + 打击乐，无弦乐）',
    listenHint: '聚焦铜管齐鸣的金属光泽和脚下踏步般的低音，听听有没有弦乐伴奏层。',
    earCue: '音头爆发出闪亮锐利的铜管金属光泽，低音大号与军鼓步伐铿锵，完全没有弦乐群的柔和垫底，属于管乐合奏。',
    contrastTrackId: 'ow-orch-wedding',
  },
  {
    id: 'ow-wind-woodwind',
    title: '西洋木管组示范（纯木管合奏）',
    composerOrSource: 'Slide 25 器乐组示范',
    kind: 'wind',
    kindLabel: '管乐合奏',
    audioUrl: '/exam/inst_woodwinds_demo.mp3',
    genreTag: '纯木管合奏',
    isTrap: true,
    instrumentation: '长笛 + 双簧管 + 单簧管 + 大管（纯木管，无弦乐）',
    listenHint: '这首一点也不喧闹，反而很温柔！别用“响不响”来猜，请听发声材质是“气吹木管”还是“弓拉琴弦”？',
    earCue: '破除“管乐=吵闹铜管”误区的关键一题！全曲音色清澈温柔，但它是由长笛气声、双簧管鼻音和单簧管木腔吹奏出的纯管乐（无任何弦乐器）。',
    contrastTrackId: 'ow-orch-waltz2',
  },
];

export const ENSEMBLE_TRACK_BY_ID: Record<string, EnsembleTrack> = Object.fromEntries(
  ENSEMBLE_TRACKS.map((t) => [t.id, t])
);

export const ENSEMBLE_PAIRS: EnsemblePair[] = [
  {
    id: 'pair-march-army',
    title: '易混对决 ①：都有“军队”，编制却截然不同！',
    subtitle: '曲名都像军乐进行曲，怎么一耳朵分辨谁有弦乐、谁是纯管乐？',
    leftId: 'ow-orch-march',
    rightId: 'ow-wind-loyal',
    howToTell:
      '舒伯特《军队进行曲》第 1 秒就是小提琴弓弦轻快起跳，属于【管弦乐合奏】；而《人民军队忠于党》没有半把提琴，由长笛/小号吹主旋律、大号吹“嗡咚”低音、小军鼓打节奏，属于纯正【管乐合奏】。',
  },
  {
    id: 'pair-anthem-horn',
    title: '易混对决 ②：宏大颂歌，都会响起小号！',
    subtitle: '《红旗颂》开头小号超响，为什么还是管弦乐？',
    leftId: 'ow-orch-redflag',
    rightId: 'ow-wind-cpc',
    howToTell:
      '《红旗颂》前 5 秒是小号号角引子，但紧接着大片【小提琴+大提琴弓弦群】如浪潮般托起主题；而《没有共产党就没有新中国》军乐版哪怕到中段柔和部分，也只有木管与圆号呼应，全程听不到弓弦擦音。',
  },
  {
    id: 'pair-brass-cymbal',
    title: '易混对决 ③：铜管大钹齐鸣时，怎么听底下的弦？',
    subtitle: '都很气势磅礴、打击乐都很响，关键听声部织体！',
    leftId: 'ow-orch-carmen',
    rightId: 'ow-wind-steel',
    howToTell:
      '《卡门序曲》大钹铿锵、铜管亮眼，但高频线条里有一大片【小提琴快速奔跑的拉弦音】；《钢铁洪流进行曲》则全靠铜管金属强奏与军鼓推进，听不到丝滑弦乐线条。',
  },
  {
    id: 'pair-gentle-myth',
    title: '易混对决 ④：温柔抒情就一定是管弦乐吗？',
    subtitle: '破除“温柔=管弦乐、激昂=管乐”的常见误区！',
    leftId: 'ow-orch-waltz2',
    rightId: 'ow-wind-woodwind',
    howToTell:
      '《第二圆舞曲》虽先由管乐吹主题，但底下始终垫着弦乐“嘭嚓嚓”，后半段更交给小提琴群；而右边的《木管组示范》虽然柔美田园，却是长笛、双簧管等纯气息吹管合奏，没有弦乐底座！',
  },
  {
    id: 'pair-fanfare-intro',
    title: '易混对决 ⑤：警惕“前 3 秒纯铜管开篇”陷阱！',
    subtitle: '考场听力切忌只听前 3 秒就急着点提交！',
    leftId: 'ow-orch-wedding',
    rightId: 'ow-wind-steel-brass',
    howToTell:
      '《婚礼进行曲》前 3 秒完全是小号、圆号齐吹号角，但第 4 秒立刻切入如丝绸般华丽的【弦乐全奏】；而《钢铁洪流进行曲》铜管主题段一直延续铜管+军鼓的管乐编制，从头到尾无弦乐接棒。',
  },
];

export const ENSEMBLE_FOUNDATION_DEMOS: EnsembleFoundationDemo[] = [
  {
    id: 'demo-strings',
    title: '纯弦乐底座：《弦乐组示范》',
    badge: '记住这股“擦弦丝滑感”',
    audioUrl: '/exam/inst_strings_demo.mp3',
    instruments: '小提琴、中提琴、大提琴、低音提琴',
    earCue: '只要你在合奏里听见这种连绵不断、带揉弦波浪感的弓弦底色，就一定是「管弦乐合奏」！',
    accent: '#c83e3b',
  },
  {
    id: 'demo-woodwinds',
    title: '纯木管合奏：《木管组示范》',
    badge: '管乐不止有铜管！',
    audioUrl: '/exam/inst_woodwinds_demo.mp3',
    instruments: '长笛、双簧管、单簧管、大管',
    earCue: '管乐合奏里常由木管组承担柔和细腻的旋律，特点是“气息感+鼻音/木腔”，没有弓弦摩擦声。',
    accent: '#2563eb',
  },
  {
    id: 'demo-folk-contrast',
    title: '考场防串台对照：《彩云追月》（民乐合奏）',
    badge: '别把“管弦乐”和“民乐合奏”混了',
    audioUrl: '/media/media107.mp3',
    instruments: '二胡、竹笛、琵琶、古筝、扬琴等中国民族乐器',
    earCue: '真卷常把“管乐合奏 / 管弦乐合奏 / 民乐合奏”放在同一题选项：听到二胡、古筝、琵琶颗粒弹拨与五声音阶韵味，选民乐合奏！',
    accent: '#7c3aed',
  },
];

export const ENSEMBLE_COMPARE_DIMENSIONS: EnsembleDimension[] = [
  {
    dimension: '乐队四大组编制',
    orchestral: '弦乐组 + 木管组 + 铜管组 + 打击乐组（弦乐人数最多，占一半以上）',
    wind: '木管组 + 铜管组 + 打击乐组（完全没有小提琴、大提琴等弦乐器）',
  },
  {
    dimension: '耳朵抓手（最核心）',
    orchestral: '能听出丝滑连绵、富有揉弦起伏的“弓弦擦音”，音色层次丰富立体',
    wind: '全靠气息吹动空气柱/哨片发声，起音干脆整齐，铜管号角与木管吐音突出',
  },
  {
    dimension: '低音谁来托底',
    orchestral: '大提琴、低音提琴（温润厚重的木腔擦弦或拨弦）',
    wind: '大号、长号、低音单簧管（“嗡—咚”的金属或木管吹奏低音）',
  },
  {
    dimension: '中考高频易错点',
    orchestral: '名字带“军队”或开头铜管号角响（如《军队进行曲》《红旗颂》《婚礼进行曲》）',
    wind: '有木管吹奏柔和旋律段时（如《没有共产党就没有新中国》中段）仍无弦乐，别误选管弦乐',
  },
];
