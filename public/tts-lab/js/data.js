/* ===========================================================
   AI 生成语音测评 · 数据层
   34 段音频的元数据 / 对照关系 / 测评结论
   =========================================================== */

const CLIPS = [
  // ---------- 基础 · 准确度（1-5） ----------
  {
    id: 1, title: '常规1', src: 'assets/audio/clip-01.wav',
    category: '基础', group: '准确度', role: '基线',
    text: '春日的午后，阳光穿过窗棂，落在书桌一角。',
    instruction: '',
    note: '普通陈述句，转写完全一致',
    status: 'ok'
  },
  {
    id: 2, title: '常规2', src: 'assets/audio/clip-02.wav',
    category: '基础', group: '准确度', role: '基线',
    text: '他翻完最后一道题目，抬头看了看墙上的钟。',
    instruction: '',
    note: '「翻完」被识别为「发完」 · CER 5.56%',
    status: 'error'
  },
  {
    id: 3, title: '难度英中混', src: 'assets/audio/clip-03.wav',
    category: '基础', group: '准确度', role: '变体',
    text: '新版TTS系统在2026年发布，研究团队的ASR模型同期开源项目托管在GitHub。',
    instruction: '',
    note: '中英混读，转写完全一致',
    status: 'ok'
  },
  {
    id: 4, title: '难读符号', src: 'assets/audio/clip-04.wav',
    category: '基础', group: '准确度', role: '变体',
    text: '他愣了一下——说好的“明天见”、“不见不散”、可人呢？',
    instruction: '',
    note: '破折号与引号，转写完全一致',
    status: 'ok'
  },
  {
    id: 5, title: '难读行字', src: 'assets/audio/clip-05.wav',
    category: '基础', group: '准确度', role: '变体',
    text: '银行行长在重庆分行重新调整了行人通道。',
    instruction: '',
    note: '多音字密集，转写完全一致',
    status: 'ok'
  },

  // ---------- 基础 · 自然度（6-10） ----------
  {
    id: 6, title: '语气1.0', src: 'assets/audio/clip-06.wav',
    category: '基础', group: '自然度', role: '基线',
    text: '哎，你怎么才来啊？我都等了快半个小时了！......算了算了，先坐下点杯水吧。',
    instruction: '',
    note: '口语细节丰富 · 识别文本比参考多一个「哎」，CER 3.57%',
    status: 'warn'
  },
  {
    id: 7, title: '语气2.0', src: 'assets/audio/clip-07.wav',
    category: '基础', group: '自然度', role: '对照',
    text: '妈，我跟你说个事儿——我下周要出差，可能得半个月才回来。嗯，知道啦，我会照顾好自己的。',
    instruction: '',
    note: '「知道啦」· 亲昵口语',
    status: 'ok'
  },
  {
    id: 8, title: '语气2.1', src: 'assets/audio/clip-08.wav',
    category: '基础', group: '自然度', role: '变体',
    text: '妈，我跟你说个事儿——我下周要出差，可能得半个月才回来。嗯，知道了，我会照顾好自己的。',
    instruction: '用不耐烦、敷衍的语气说。语速偏快，尾音下坠，带点应付了事的感觉',
    note: '「知道了」+ 敷衍指令',
    status: 'ok'
  },
  {
    id: 9, title: '语气2.2', src: 'assets/audio/clip-09.wav',
    category: '基础', group: '自然度', role: '变体',
    text: '妈，我跟你说个事儿——我下周要出差，可能得半个月才回来。知道了，我会照顾好自己的。',
    instruction: '用温馨、关切的语气说。语速放缓，前半句带一点依赖和撒娇感',
    note: '去掉「嗯，」+ 温馨指令',
    status: 'ok'
  },
  {
    id: 10, title: '语气3', src: 'assets/audio/clip-10.wav',
    category: '基础', group: '自然度', role: '变体',
    text: '哇，这蛋糕是你自己做的？看起来也太好看了吧！我都不忍心切开了......等等，让我先拍张照。',
    instruction: '',
    note: '惊喜语气 · 仅定性听评',
    status: 'ok'
  },

  // ---------- 基础 · 语气位置（11-13） ----------
  {
    id: 11, title: '语气位置', src: 'assets/audio/clip-11.wav',
    category: '基础', group: '语气位置', role: '显式指令',
    text: '这件事我忍了3个月了!',
    instruction: '愤怒',
    note: '情绪由外部指令给出',
    status: 'ok'
  },
  {
    id: 12, title: '语气位置2', src: 'assets/audio/clip-12.wav',
    category: '基础', group: '语气位置', role: '提示后置',
    text: '“这件事我忍了3个月了!”他愤怒地说。',
    instruction: '',
    note: '情绪提示内嵌在文本后半',
    status: 'ok'
  },
  {
    id: 13, title: '语气位置3', src: 'assets/audio/clip-13.wav',
    category: '基础', group: '语气位置', role: '提示前置',
    text: '他愤怒地说:“这件事我忍了3个月了!”',
    instruction: '',
    note: '情绪提示内嵌在文本前半',
    status: 'ok'
  },

  // ---------- 基础 · 长文本（14） ----------
  {
    id: 14, title: '长文本', src: 'assets/audio/clip-14.wav',
    category: '基础', group: '长文本', role: '长文本',
    text: '雨停的时候，天色已经暗下来了。他推开门，空气里有一股潮湿的泥土味，路面的积水映着路灯，像一条条被拉长的光带。他没有带伞，也不急着回去，就沿着街边慢慢走。路过一家还亮着灯的小店，老板娘正在收拾门前的盆栽。看见他，便笑着点了点头，他也点点的头，算是回应。拐过街角，风从巷子里吹过来，带着一点凉意。他把外套的拉链往上提了提。远处传来公交车进站的声音，他看了一眼站牌，发现自己已经走了两站地。手机在口袋里震了一下，是家里发来的消息，问她什么时候回来。他站在原地想了想，回了两个字：快了。其实他也不知道自己要在外面待多久，只是觉得这样的夜晚适合多走一会儿，不必急着给出答案。',
    instruction: '',
    note: '最长样本 · 检验长篇连贯性与稳定性',
    status: 'ok'
  },

  // ---------- 有声剧 · 多样的场景 · 感冒（15-17） ----------
  {
    id: 15, title: '感冒0', src: 'assets/audio/clip-15.wav',
    category: '有声剧场景', group: '感冒', role: '正常基线',
    text: '你放心，明天上午的会议材料我都整理好了，放在你桌上了。另外，那份名单我也打印出来了，有什么问题随时给我打电话。',
    instruction: '',
    note: '无鼻音的正常朗读',
    status: 'ok'
  },
  {
    id: 16, title: '感冒1', src: 'assets/audio/clip-16.wav',
    category: '有声剧场景', group: '感冒', role: '文本描述',
    text: '他感冒了，鼻音很重地说：“你放心，明天上午的会议材料我都整理好了，放在你桌上了。另外那份名单我也打印出来了，有什么问题随时给我打电话。”',
    instruction: '',
    note: '靠文本叙述暗示鼻音',
    status: 'warn'
  },
  {
    id: 17, title: '感冒2', src: 'assets/audio/clip-17.wav',
    category: '有声剧场景', group: '感冒', role: '显式指令',
    text: '啊，你放心，明天上午的会议材料我都整理好了，放在你桌上了。另外那份名单我也打印出来了，有什么问题随时给我打电话。',
    instruction: '用感冒鼻塞的语气说。鼻音明显加重，声音发闷、略带沙哑',
    note: '显式指令要求鼻音与沙哑',
    status: 'warn'
  },

  // ---------- 有声剧 · 多样的场景 · 环境衬托（18-19） ----------
  {
    id: 18, title: '环境', src: 'assets/audio/clip-18.wav',
    category: '有声剧场景', group: '环境衬托', role: '描写 + 台词',
    text: '天色暗下来的时候，风卷着巷口的落叶，一片一片贴在湿冷的路面上。路灯亮了，照着空荡荡的街道。好久不见一个人影。他站了很久才开口：“原来有些路，真的只能一个人走。”',
    instruction: '',
    note: '环境描写与台词同段',
    status: 'warn'
  },
  {
    id: 19, title: '环境0', src: 'assets/audio/clip-19.wav',
    category: '有声剧场景', group: '环境衬托', role: '仅台词',
    text: '他站了很久才开口：“原来有些路，真的只能一个人走。”',
    instruction: '',
    note: '去掉环境描写的纯台词',
    status: 'warn'
  },

  // ---------- 有声剧 · 多样的场景 · 耳语（20-21） ----------
  {
    id: 20, title: '有耳语', src: 'assets/audio/clip-20.wav',
    category: '有声剧场景', group: '耳语', role: '有提示',
    text: '夜已经很深了，孩子已经睡了。他侧过身凑到我耳边说“嘘，小点声，别吵醒他。”',
    instruction: '',
    note: '文本含「凑到我耳边说」',
    status: 'warn'
  },
  {
    id: 21, title: '无耳语', src: 'assets/audio/clip-21.wav',
    category: '有声剧场景', group: '耳语', role: '无提示',
    text: '夜已经很深了，孩子已经睡了。他说：“嘘，小点声，别吵醒他。”',
    instruction: '',
    note: '仅「他说」，无气声提示',
    status: 'warn'
  },

  // ---------- 有声剧 · 多样的场景 · 诗歌（22-23） ----------
  {
    id: 22, title: '诗歌', src: 'assets/audio/clip-22.wav',
    category: '有声剧场景', group: '诗歌', role: '短诗',
    text: '秋夜寄远  \n霜落空庭月色清，  \n孤灯明灭照窗棂。  \n遥知故人千里外，  \n同看秋河一样明',
    instruction: '',
    note: '韵律基本到位，情绪稍弱',
    status: 'warn'
  },
  {
    id: 23, title: '长诗', src: 'assets/audio/clip-23.wav',
    category: '有声剧场景', group: '诗歌', role: '长诗',
    text: '君不见，黄河之水天上来，奔流到海不复回。  \n君不见，高堂明镜悲白发，朝如青丝暮成雪。  \n人生得意须尽欢，莫使金樽空对月。  \n天生我材必有用，千金散尽还复来。  \n烹羊宰牛且为乐，会须一饮三百杯。  \n岑夫子，丹丘生，将进酒，杯莫停。  \n与君歌一曲，请君为我倾耳听。  \n钟鼓馔玉不足贵，但愿长醉不复醒。  \n古来圣贤皆寂寞，惟有饮者留其名。  \n陈王昔时宴平乐，斗酒十千恣欢谑。  \n主人何为言少钱，径须沽取对君酌。  \n五花马，千金裘，呼儿将出换美酒，与尔同销万古愁。',
    instruction: '',
    note: '《将进酒》· 节奏韵律可，情绪细节不足',
    status: 'warn'
  },

  // ---------- 有声剧 · 情绪广度（24-34） ----------
  {
    id: 24, title: '冷', src: 'assets/audio/clip-24.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 冷',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '冷淡，不带任何感情的语气说',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 25, title: '厌', src: 'assets/audio/clip-25.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 厌',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '用嫌弃、不耐烦的语气说',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 26, title: '厌1', src: 'assets/audio/clip-26.wav',
    category: '有声剧场景', group: '情绪广度', role: '补充样本',
    text: '拿着你的东西快走吧。',
    instruction: '嫌弃，不耐烦',
    note: '换文本强化「厌」的辨识度',
    status: 'ok'
  },
  {
    id: 27, title: '哀伤', src: 'assets/audio/clip-27.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 哀伤',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '哀伤，悲伤',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 28, title: '喜', src: 'assets/audio/clip-28.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 喜',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '开心，喜悦',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 29, title: '怒', src: 'assets/audio/clip-29.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 怒',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '愤怒，生气',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 30, title: '情绪0', src: 'assets/audio/clip-30.wav',
    category: '有声剧场景', group: '情绪广度', role: '中性基线',
    text: '东西我放在门口了。你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '',
    note: '中性基线，无情绪指令',
    status: 'ok'
  },
  {
    id: 31, title: '惧', src: 'assets/audio/clip-31.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 惧',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '害怕，紧张',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 32, title: '温柔', src: 'assets/audio/clip-32.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 温柔',
    text: '东西我放在门口了。你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '用温柔、亲切的语气说',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 33, title: '紧张', src: 'assets/audio/clip-33.wav',
    category: '有声剧场景', group: '情绪广度', role: '情绪 · 紧张',
    text: '东西我放在门口了，你回来的时候记得拿一下，里面是你要的那本书。',
    instruction: '紧张',
    note: '同文不同指令',
    status: 'ok'
  },
  {
    id: 34, title: '紧张1', src: 'assets/audio/clip-34.wav',
    category: '有声剧场景', group: '情绪广度', role: '补充样本',
    text: '不好了，房子着火了，快跑。',
    instruction: '紧张急促',
    note: '换文本强化「紧张」的辨识度',
    status: 'ok'
  }
];

/* 五组对照实验：基线 → 变体 → 对照点 */
const COMPARISONS = [
  {
    no: '01', title: '读音稳不稳？', subtitle: '准确度 · 难度梯度对照',
    dimension: '客观 · CER', clips: [1, 2, 3, 4, 5],
    logic: ['常规陈述句', '中英混 / 符号 / 多音字', '看难读项是否翻车'],
    point: '中英混读、破折号引号、多音字（银行行长、重庆分行）',
    finding: '难读项全部 0 错误；出错的反而是常规2——「翻完」被识别成「发完」。',
    verdict: '读音稳健，误差集中在个别同音字与口语冗余'
  },
  {
    no: '02', title: '像不像真人说话？', subtitle: '自然度 · 微差异对照',
    dimension: '主观 · 听评', clips: [6, 7, 8, 9, 10],
    logic: ['口语基线', '一词之差 / 指令之差', '听感是否自然'],
    point: '「知道啦」vs「知道了」vs 去掉「嗯，」；同一句话配不同情绪指令',
    finding: '语气细节能听出差别，整体自然度很高，与真人略有差距但仍可接受。',
    verdict: '自然度高 · 单人定性听评，非多人 MOS'
  },
  {
    no: '03', title: '情绪提示放哪儿？', subtitle: '语气位置 · 提示载体对照',
    dimension: '主观 · 听评', clips: [11, 12, 13],
    logic: ['外部指令', '文本后置提示', '文本前置提示'],
    point: '「指令：愤怒」/「……」他愤怒地说 / 他愤怒地说：「……」',
    finding: '三种提示载体都能带出情绪，效果基本一致；文本内嵌提示不依赖外部指令。',
    verdict: '提示位置影响小，文本内嵌即可承载情绪'
  },
  {
    no: '04', title: '同一句话能有多少种情绪？', subtitle: '情绪广度 · 同文不同指令',
    dimension: '主观 · 听评', clips: [30, 24, 25, 27, 28, 29, 31, 32, 33, 26, 34],
    logic: ['中性基线', '8 种情绪指令', '2 个补充样本'],
    point: '冷 / 厌 / 哀伤 / 喜 / 怒 / 惧 / 温柔 / 紧张，同一文本不同指令',
    finding: '情绪区分明显，足以应付小说人物多样的情绪对话。原文本不适合「厌 / 紧张」，故换文本补充。',
    verdict: '情绪广度好，可支撑角色对白'
  },
  {
    no: '05', title: '场景化能做到几分？', subtitle: '多样场景 · 触发方式对照',
    dimension: '主观 · 听评', clips: [15, 16, 17, 20, 21, 18, 19, 22, 23],
    logic: ['正常 / 无提示基线', '文本描述 or 显式指令', '看声音特质与层次'],
    point: '感冒 3 组、耳语 2 组、环境衬托 2 组、诗歌 2 组',
    finding: '声音状态类（鼻音、气声）无法表现；表达层次类（环境、诗歌）节奏韵律到位，但情绪细节不足。',
    verdict: '形式层面稳健，质感与情感层面不足，影响沉浸感'
  }
];

const METRICS = {
  clips: 34,
  chars: 1348,
 edits: 2,
  cer: '0.15%',
  cerMacro: '0.27%',
  exact: '32/34',
  groups: [
    { name: '基础 / 准确度', cer: 0.90, detail: '1 / 111 字' },
    { name: '基础 / 自然度', cer: 0.60, detail: '1 / 167 字' },
    { name: '基础 / 语气位置', cer: 0, detail: '0 错误' },
    { name: '基础 / 长文本', cer: 0, detail: '0 错误' },
    { name: '有声剧 / 情绪广度', cer: 0, detail: '0 错误' },
    { name: '有声剧 / 多样场景', cer: 0, detail: '0 错误' }
  ]
};

const GROUP_LABELS = {
  '准确度': '准确度', '自然度': '自然度', '语气位置': '语气位置',
  '长文本': '长文本', '情绪广度': '情绪广度', '感冒': '感冒',
  '耳语': '耳语', '环境衬托': '环境衬托', '诗歌': '诗歌'
};

const CONCLUSION = {
  headline: '形式稳健，情感与质感仍是边界',
  quote: 'TTS 在形式层面（读音、节奏、韵律）表现稳健，但情感与声音质感层面的表现仍不足以支撑高沉浸感的有声小说。',
  points: [
    { n: '01', title: '读音准确', body: '微平均 CER 0.15%，32/34 完全一致；中英混、符号、多音字等难读项全部 0 错误，出错反而是常规句的个别同音字和口语冗余。' },
    { n: '02', title: '自然度高', body: '单人听评认为非常高，与真人略有差距但在可接受范围内。此为定性判断，未做多人 MOS。' },
    { n: '03', title: '情绪广度好', body: '同文不同指令区分明显，足以应付小说人物多样情绪对话。' },
    { n: '04', title: '特定场景弱', body: '感冒鼻音、耳语气声等声音特质无法表现；环境描写与诗歌中节奏韵律到位，但情绪与细节不足，共同导致沉浸感缺失。' }
  ],
  limits: [
    '样本量小（34 条），类型不够多样，不足以做统计推断',
    '自然度为单人主观听评，非多人 MOS，也未完成真人 vs AI 对照打分',
    '及时性未测：离线场景下非核心指标，且工具不提供相关数据',
    'CER 受 ASR 转写误差与标点口径影响；保留标点的 3.77% 不作为主指标',
    '测评边界之外：音色设计、BGM、音效未纳入本次测评',
    '出错样本仅 2 处，不足以做统计推断'
  ]
};

if (typeof window !== 'undefined') {
  window.TTS_DATA = { CLIPS, COMPARISONS, METRICS, GROUP_LABELS, CONCLUSION };
}
