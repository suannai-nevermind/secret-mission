// 秘密任务 · 任务库 / Task library / Aufgabenkatalog
// 普通模式 (normal) 100 条 + 中德交流模式 (exchange) 50 + 50 条
// confirm: 结算时由谁作证 (key of CONFIRM)；opposite: 需要异性玩家

export const CATS = {
  L: { icon: '💬', cls: 'cat-L', name: { zh: '语言', en: 'Talk', de: 'Sprache' } },
  A: { icon: '🤸', cls: 'cat-A', name: { zh: '动作', en: 'Action', de: 'Aktion' } },
  C: { icon: '🎯', cls: 'cat-C', name: { zh: '挑战', en: 'Challenge', de: 'Challenge' } },
  S: { icon: '🧲', cls: 'cat-S', name: { zh: '社交', en: 'Social', de: 'Sozial' } },
  W: { icon: '🌀', cls: 'cat-W', name: { zh: '离谱', en: 'Absurd', de: 'Absurd' } },
  X: { icon: '🎄', cls: 'cat-X', name: { zh: '圣诞', en: 'Xmas', de: 'Weihnachten' } },
  Z: { icon: '🀄', cls: 'cat-Z', name: { zh: '说中文', en: 'Say it in Chinese', de: 'Sag es auf Chinesisch' } },
  D: { icon: '🥨', cls: 'cat-D', name: { zh: '说德语', en: 'Say it in German', de: 'Sag es auf Deutsch' } },
};

export const CONFIRM = {
  target: { zh: '任务对象', en: 'the target', de: 'die Zielperson' },
  hidden: { zh: '被藏东西的玩家', en: 'the player you hid it on', de: 'die Person mit dem versteckten Ding' },
  any: { zh: '任一玩家', en: 'any player', de: 'irgendeine Person' },
  photo: { zh: '拍照的玩家', en: 'the photographer', de: 'wer fotografiert hat' },
  messenger: { zh: '传话的玩家', en: 'the messenger', de: 'der Bote / die Botin' },
  voter: { zh: '任一参与投票的人', en: 'any voter', de: 'eine abstimmende Person' },
  speaker: { zh: '说出这句话的人', en: 'whoever said it', de: 'wer es gesagt hat' },
};

// 开头说明：交流模式卡片上的任务句
export const EX_PROMPT = {
  Z: {
    zh: '让一名德语母语的玩家用中文说出：',
    en: 'Get a German native speaker to say this in Chinese:',
    de: 'Bring jemanden mit Deutsch als Muttersprache dazu, das auf Chinesisch zu sagen:',
  },
  D: {
    zh: '让一名中文母语的玩家用德语说出：',
    en: 'Get a Chinese native speaker to say this in German:',
    de: 'Bring jemanden mit Chinesisch als Muttersprache dazu, das auf Deutsch zu sagen:',
  },
};

export const PTS = { 1: 2, 2: 4, 3: 6 };
export const HAND_SIZE = 4;

const T = (id, stars, zh, en, de, confirm = 'target', opposite = false) =>
  ({ id, cat: id[0], mode: 'normal', stars, text: { zh, en, de }, confirm, opposite });

// 交流模式：phrase 为要说出的原文；pinyin 只用于中文；mean 为三语释义
const Z = (n, stars, phrase, pinyin, en, de) =>
  ({ id: 'Z' + n, cat: 'Z', mode: 'exchange', lang: 'zh', stars, phrase, pinyin, mean: { zh: '', en, de }, confirm: 'speaker' });
const D = (n, stars, phrase, zh, en) =>
  ({ id: 'D' + n, cat: 'D', mode: 'exchange', lang: 'de', stars, phrase, pinyin: '', mean: { zh, en, de: '' }, confirm: 'speaker' });

export const TASKS = [
  // ---------- 语言 / Talk / Sprache ----------
  T('L01', 1, '让一名异性玩家对你说「圣诞节快乐」', 'Get a player of the opposite sex to say "Merry Christmas" to you', 'Bring eine Person des anderen Geschlechts dazu, dir „Frohe Weihnachten“ zu sagen', 'target', true),
  T('L02', 2, '在一句话里同时说出「三文鱼」「宇宙」「我奶奶」，说给一名玩家听', 'Say "salmon", "the universe" and "my grandma" in one sentence to a player', 'Sag jemandem in einem einzigen Satz „Lachs“, „Universum“ und „meine Oma“'),
  T('L03', 2, '让一名玩家对你说出原话「我信你」', 'Get a player to say exactly "I trust you"', 'Bring jemanden dazu, wörtlich „Ich vertrau dir“ zu sagen'),
  T('L04', 1, '让一名玩家对你说「真的假的？」', 'Get a player to say "No way, really?" to you', 'Bring jemanden dazu, „Echt jetzt?“ zu dir zu sagen'),
  T('L05', 2, '让一名玩家主动问你「你还好吗？」', 'Get a player to ask you "Are you okay?" on their own', 'Bring jemanden dazu, dich von sich aus zu fragen: „Alles okay bei dir?“'),
  T('L06', 1, '称呼一名玩家为「老师」，并让他应一声', 'Call a player "Professor" and get them to answer to it', 'Nenn jemanden „Herr/Frau Professor“ und bring die Person dazu, darauf zu antworten'),
  T('L07', 1, '故意叫错一名玩家的名字，并让他纠正你', 'Call a player by the wrong name on purpose and get them to correct you', 'Nenn jemanden absichtlich beim falschen Namen und lass dich korrigieren'),
  T('L08', 3, '编一条假冷知识，让一名玩家信以为真（揭秘时澄清）', 'Make up a fake fun fact and get a player to believe it (clear it up at the reveal)', 'Erfinde einen falschen Fun Fact und bring jemanden dazu, ihn zu glauben (bei der Auflösung aufklären)'),
  T('L09', 3, '让一名玩家主动给你起一个外号', 'Get a player to give you a nickname on their own', 'Bring jemanden dazu, dir von sich aus einen Spitznamen zu geben'),
  T('L10', 3, '让一名玩家对你说「你今天怎么怪怪的」', 'Get a player to say "You\'re acting weird today"', 'Bring jemanden dazu, zu sagen: „Du bist heute irgendwie komisch“'),

  // ---------- 动作 / Action / Aktion ----------
  T('A01', 1, '和一名玩家击掌 3 次，每次理由都不一样', 'High-five a player 3 times, each time for a different reason', 'Klatsch mit jemandem 3-mal ab, jedes Mal aus einem anderen Grund'),
  T('A02', 2, '和一名玩家摆同一个奇怪手势合影', 'Take a photo with a player, both making the same weird hand gesture', 'Mach ein Foto mit jemandem, auf dem ihr beide dieselbe komische Geste macht'),
  T('A03', 3, '把你的一件小东西偷偷放进一名玩家的口袋或包里，揭秘时还在', 'Secretly slip a small item of yours into a player\'s pocket or bag; it must still be there at the reveal', 'Steck heimlich einen kleinen Gegenstand von dir in die Tasche von jemandem; bei der Auflösung muss er noch da sein', 'hidden'),
  T('A04', 3, '让所有玩家同时举起手（理由随你编）', 'Get all players to raise their hands at the same time (any excuse)', 'Bring alle Mitspielenden dazu, gleichzeitig die Hand zu heben (Ausrede egal)', 'any'),
  T('A05', 2, '出现在一名玩家拍的 2 张照片背景里', 'Appear in the background of 2 photos taken by the same player', 'Tauch im Hintergrund von 2 Fotos auf, die dieselbe Person macht', 'photo'),
  T('A06', 1, '让一名玩家和你换座位', 'Get a player to swap seats with you', 'Bring jemanden dazu, mit dir den Platz zu tauschen'),
  T('A07', 3, '递给一名玩家一张餐巾纸，并让他保管到揭秘', 'Hand a player a napkin and get them to keep it until the reveal', 'Gib jemandem eine Serviette und bring die Person dazu, sie bis zur Auflösung zu behalten'),
  T('A08', 2, '让一名玩家帮你整理衣领或头发', 'Get a player to fix your collar or hair', 'Bring jemanden dazu, dir den Kragen oder die Haare zu richten'),

  // ---------- 挑战 / Challenge ----------
  T('C01', 2, '让一名玩家把手机交给你保管至少 1 分钟', 'Get a player to hand you their phone for at least 1 minute', 'Bring jemanden dazu, dir das Handy mindestens 1 Minute zu überlassen'),
  T('C02', 2, '让一名玩家用「你猜」回答你的一个问题', 'Get a player to answer one of your questions with "Guess!"', 'Bring jemanden dazu, eine deiner Fragen mit „Rate mal!“ zu beantworten'),
  T('C03', 2, '让一名玩家给你讲一个笑话', 'Get a player to tell you a joke', 'Bring jemanden dazu, dir einen Witz zu erzählen'),
  T('C04', 3, '让一名玩家在纸上或手机上写下你的名字', 'Get a player to write your name on paper or on their phone', 'Bring jemanden dazu, deinen Namen auf Papier oder ins Handy zu schreiben'),
  T('C05', 1, '让一名玩家帮你二选一做决定，并照他说的做', 'Let a player make an either-or decision for you, then do what they said', 'Lass jemanden eine Entweder-oder-Entscheidung für dich treffen und halte dich daran'),
  T('C06', 1, '让一名玩家按你指定的奇怪姿势给你拍照', 'Get a player to photograph you in a weird pose of your choice', 'Bring jemanden dazu, dich in einer komischen Pose deiner Wahl zu fotografieren'),

  // ---------- 社交 / Social / Sozial ----------
  T('S01', 2, '让一名玩家主动夸你一句', 'Get a player to compliment you on their own', 'Bring jemanden dazu, dir von sich aus ein Kompliment zu machen'),
  T('S02', 2, '让一名玩家主动给你看他手机里的一张照片', 'Get a player to show you a photo on their phone on their own', 'Bring jemanden dazu, dir von sich aus ein Foto auf dem Handy zu zeigen'),
  T('S03', 2, '和一名玩家交换一件随身小物件，保持到揭秘', 'Swap a small personal item with a player and keep it until the reveal', 'Tausch mit jemandem einen kleinen Gegenstand und behaltet ihn bis zur Auflösung'),
  T('S04', 3, '让一名玩家替你给另一名玩家传一句话', 'Get a player to pass a message from you to another player', 'Bring jemanden dazu, einer anderen Person eine Nachricht von dir auszurichten', 'messenger'),
  T('S05', 2, '让一名玩家主动给你拿吃的或喝的', 'Get a player to bring you something to eat or drink on their own', 'Bring jemanden dazu, dir von sich aus etwas zu essen oder zu trinken zu holen'),
  T('S06', 2, '发起一次至少 3 名玩家参与的无意义投票（比如「番茄算不算水果」）', 'Start a pointless vote with at least 3 players (e.g. "Is a tomato a fruit?")', 'Starte eine sinnlose Abstimmung mit mindestens 3 Personen (z. B. „Ist eine Tomate Obst?“)', 'voter'),

  // ---------- 离谱 / Absurd ----------
  T('W01', 2, '介绍你养的一只并不存在的宠物，让一名玩家问出它的名字', 'Tell a player about your pet that doesn\'t exist and get them to ask its name', 'Erzähl jemandem von deinem Haustier, das es nicht gibt, und bring die Person dazu, nach seinem Namen zu fragen'),
  T('W02', 2, '让一名玩家和一盆植物或任意物品单独合影', 'Get a player to pose alone for a photo with a plant or any object', 'Bring jemanden dazu, sich allein mit einer Pflanze oder einem Gegenstand fotografieren zu lassen'),
  T('W03', 1, '对一个物品（杯子、门、灯）说「谢谢」，被一名玩家听见', 'Say "thank you" to an object (a cup, a door, a lamp) where a player hears it', 'Sag „Danke“ zu einem Gegenstand (Tasse, Tür, Lampe), sodass es jemand hört'),
  T('W04', 1, '在一名玩家面前假装接严肃电话，全程只说「嗯」「好」「明白了」', 'Fake a serious phone call in front of a player, saying only "mm", "okay" and "understood"', 'Täusch vor jemandem ein ernstes Telefonat vor und sag nur „Mhm“, „Okay“ und „Verstanden“'),
  T('W05', 3, '让一名玩家相信你有一项你根本没有的技能（如会读唇语），并让他当场测试你', 'Convince a player you have a skill you don\'t (e.g. lip reading) and let them test you on the spot', 'Überzeug jemanden von einer Fähigkeit, die du nicht hast (z. B. Lippenlesen), und lass dich direkt testen'),
  T('W06', 3, '让一名玩家对你说「这个任务一定是你的」', 'Get a player to say to you "That task must be yours"', 'Bring jemanden dazu, zu dir zu sagen: „Die Aufgabe ist garantiert deine“'),
  T('W07', 2, '让一名玩家和你一起哼完一段旋律', 'Get a player to hum a whole tune with you', 'Bring jemanden dazu, mit dir eine Melodie zu Ende zu summen'),

  // ---------- 圣诞 / Xmas / Weihnachten ----------
  T('X01', 2, '让一名玩家戴上圣诞帽或任意头饰至少 1 分钟', 'Get a player to wear a Santa hat or any headwear for at least 1 minute', 'Bring jemanden dazu, mindestens 1 Minute eine Weihnachtsmütze oder irgendeine Kopfbedeckung zu tragen'),
  T('X02', 1, '让一名玩家说出他今年的一个圣诞愿望', 'Get a player to tell you one Christmas wish for this year', 'Bring jemanden dazu, dir einen Weihnachtswunsch für dieses Jahr zu verraten'),
  T('X03', 2, '和一名玩家在任意挂饰底下合影', 'Take a photo with a player under any decoration', 'Mach ein Foto mit jemandem unter irgendeiner Dekoration'),

  // ================= v3 新增 60 张 =================
  // ---------- 语言 / Talk / Sprache ----------
  T('L11', 1, '让一名玩家对你说「你说得对」', 'Get a player to say "You\'re right" to you', 'Bring jemanden dazu, zu dir „Da hast du recht“ zu sagen'),
  T('L12', 2, '让一名玩家问你「你是认真的吗？」', 'Get a player to ask you "Are you serious?"', 'Bring jemanden dazu, dich zu fragen: „Ist das dein Ernst?“'),
  T('L13', 2, '让一名玩家在对话里说出「土豆」', 'Get a player to say the word "potato" in a conversation', 'Bring jemanden dazu, im Gespräch das Wort „Kartoffel“ zu sagen'),
  T('L14', 3, '让一名玩家用「从前有座山」开头说一句话', 'Get a player to start a sentence with "Once upon a time"', 'Bring jemanden dazu, einen Satz mit „Es war einmal“ anzufangen'),
  T('L15', 2, '让一名玩家叫你「大佬」', 'Get a player to call you "boss"', 'Bring jemanden dazu, dich „Chef“ oder „Chefin“ zu nennen'),
  T('L16', 1, '让一名玩家对你说「我也是」', 'Get a player to say "Me too" to you', 'Bring jemanden dazu, zu dir „Ich auch“ zu sagen'),
  T('L17', 3, '让一名玩家用唱的方式回答你的一个问题', 'Get a player to answer one of your questions by singing', 'Bring jemanden dazu, eine deiner Fragen singend zu beantworten'),
  T('L18', 2, '让一名玩家主动跟你聊起天气', 'Get a player to bring up the weather on their own', 'Bring jemanden dazu, von sich aus übers Wetter zu reden'),
  T('L19', 3, '让一名玩家对你说「你赢了」', 'Get a player to say "You win" to you', 'Bring jemanden dazu, zu dir „Du hast gewonnen“ zu sagen'),
  T('L20', 2, '让一名玩家对你说「不可能！」', 'Get a player to say "Impossible!" to you', 'Bring jemanden dazu, zu dir „Unmöglich!“ zu sagen'),
  T('L21', 2, '让一名玩家用三个词形容你', 'Get a player to describe you in three words', 'Bring jemanden dazu, dich mit drei Wörtern zu beschreiben'),
  T('L22', 2, '让一名玩家告诉你他小时候的外号', 'Get a player to tell you their childhood nickname', 'Bring jemanden dazu, dir den Spitznamen aus der Kindheit zu verraten'),
  T('L23', 3, '让一名玩家模仿另一名玩家说一句话', 'Get a player to imitate another player saying something', 'Bring jemanden dazu, eine andere Person beim Sprechen nachzumachen'),
  T('L24', 2, '在没人要走的时候，让一名玩家对你说「晚安」', 'Get a player to say "Good night" to you when nobody is leaving', 'Bring jemanden dazu, „Gute Nacht“ zu dir zu sagen, obwohl niemand geht'),
  T('L25', 3, '让一名玩家对你说「我错了」', 'Get a player to say "I was wrong" to you', 'Bring jemanden dazu, zu dir „Ich lag falsch“ zu sagen'),

  // ---------- 动作 / Action / Aktion ----------
  T('A09', 1, '和一名玩家碰杯', 'Clink glasses with a player', 'Stoß mit jemandem an'),
  T('A10', 1, '和一名玩家玩一局石头剪刀布', 'Play one round of rock-paper-scissors with a player', 'Spiel mit jemandem eine Runde Schere, Stein, Papier'),
  T('A11', 2, '让一名玩家帮你拿着一样东西，然后你走开至少 1 分钟', 'Get a player to hold something for you, then walk away for at least 1 minute', 'Lass jemanden etwas für dich halten und geh mindestens 1 Minute weg'),
  T('A12', 3, '让一名玩家和你一起跳一小段舞', 'Get a player to dance with you for a moment', 'Bring jemanden dazu, kurz mit dir zu tanzen'),
  T('A13', 1, '和一名玩家碰一下拳头', 'Fist-bump a player', 'Mach mit jemandem einen Faust-Check'),
  T('A14', 2, '让一名玩家用他的手机给你拍一段 5 秒的视频', 'Get a player to film a 5-second video of you on their phone', 'Bring jemanden dazu, mit dem eigenen Handy ein 5-Sekunden-Video von dir zu drehen'),
  T('A15', 2, '让一名玩家帮你剥个橘子、开瓶饮料或切块蛋糕', 'Get a player to peel, open or cut something for you', 'Bring jemanden dazu, dir etwas zu schälen, zu öffnen oder zu schneiden'),
  T('A16', 3, '让一名玩家把外套或围巾借给你穿一会儿', 'Get a player to lend you their jacket or scarf for a while', 'Bring jemanden dazu, dir kurz Jacke oder Schal zu leihen'),
  T('A17', 2, '给一名玩家看手相，或者让他给你看', 'Read a player\'s palm, or get them to read yours', 'Lies jemandem aus der Hand oder lass dir aus der Hand lesen'),
  T('A18', 3, '让一名玩家在你手背上画一个笑脸', 'Get a player to draw a smiley on the back of your hand', 'Bring jemanden dazu, dir einen Smiley auf den Handrücken zu malen'),

  // ---------- 挑战 / Challenge ----------
  T('C07', 1, '让一名玩家借你一支笔或一张纸', 'Get a player to lend you a pen or a piece of paper', 'Bring jemanden dazu, dir einen Stift oder einen Zettel zu leihen'),
  T('C08', 2, '让一名玩家给你看他的手机锁屏或壁纸', 'Get a player to show you their lock screen or wallpaper', 'Bring jemanden dazu, dir den Sperrbildschirm oder das Hintergrundbild zu zeigen'),
  T('C09', 2, '让一名玩家猜你的星座', 'Get a player to guess your zodiac sign', 'Bring jemanden dazu, dein Sternzeichen zu raten'),
  T('C10', 3, '让一名玩家教你一件你明明会的事（比如用筷子），你要装作第一次学', 'Get a player to teach you something you obviously know (e.g. using chopsticks) while you pretend it\'s new', 'Lass dir etwas beibringen, das du längst kannst (z. B. Stäbchen benutzen), und tu so, als wäre es neu'),
  T('C11', 1, '让一名玩家给你推荐一部电影或一首歌', 'Get a player to recommend you a film or a song', 'Bring jemanden dazu, dir einen Film oder ein Lied zu empfehlen'),
  T('C12', 2, '让一名玩家用你的手机给你们俩自拍', 'Get a player to take a selfie of you both with your phone', 'Bring jemanden dazu, mit deinem Handy ein Selfie von euch beiden zu machen'),
  T('C13', 2, '让一名玩家用他的手机帮你查一个问题', 'Get a player to look something up for you on their phone', 'Bring jemanden dazu, auf dem eigenen Handy etwas für dich nachzuschauen'),
  T('C14', 3, '让一名玩家连说三遍你的名字', 'Get a player to say your name three times in a row', 'Bring jemanden dazu, deinen Namen dreimal hintereinander zu sagen'),
  T('C15', 2, '让一名玩家帮你把一句话翻译成另一种语言', 'Get a player to translate a sentence into another language for you', 'Bring jemanden dazu, dir einen Satz in eine andere Sprache zu übersetzen'),
  T('C16', 2, '和一名玩家打一个赌（赌什么都行）', 'Make a bet with a player (about anything)', 'Schließ mit jemandem eine Wette ab (worüber auch immer)'),

  // ---------- 社交 / Social / Sozial ----------
  T('S07', 3, '让一名玩家把你介绍给另一名玩家（哪怕他们早就认识你）', 'Get a player to introduce you to another player (even if they already know you)', 'Bring jemanden dazu, dich einer anderen Person vorzustellen (auch wenn sie dich schon kennt)'),
  T('S08', 2, '让一名玩家和你约下次见面（说个大概时间就行）', 'Get a player to make plans to meet you again (a rough time is enough)', 'Bring jemanden dazu, ein nächstes Treffen mit dir auszumachen (grobe Zeit reicht)'),
  T('S09', 2, '让一名玩家告诉你他今天最开心的一件事', 'Get a player to tell you the best thing about their day', 'Bring jemanden dazu, dir das Schönste an seinem Tag zu erzählen'),
  T('S10', 3, '让一名玩家帮你给另一名玩家想一个外号', 'Get a player to help you come up with a nickname for another player', 'Bring jemanden dazu, mit dir einen Spitznamen für eine andere Person auszudenken'),
  T('S11', 2, '让一名玩家主动问你要不要吃点什么', 'Get a player to ask you on their own whether you want something to eat', 'Bring jemanden dazu, dich von sich aus zu fragen, ob du etwas essen willst'),
  T('S12', 3, '让两名玩家为一件小事争起来（比如豆腐脑该甜还是咸）', 'Get two players arguing about something trivial (e.g. pineapple on pizza)', 'Bring zwei Leute dazu, über eine Kleinigkeit zu streiten (z. B. Ananas auf Pizza)', 'any'),
  T('S13', 2, '让一名玩家让你尝一口他的饮料', 'Get a player to let you taste their drink', 'Bring jemanden dazu, dich von seinem Getränk probieren zu lassen'),
  T('S14', 3, '让一名玩家主动告诉你一个他的小秘密', 'Get a player to tell you one of their little secrets', 'Bring jemanden dazu, dir ein kleines Geheimnis zu verraten'),
  T('S15', 1, '让一名玩家对你说「谢谢」', 'Get a player to say "Thank you" to you', 'Bring jemanden dazu, „Danke“ zu dir zu sagen'),

  // ---------- 离谱 / Absurd ----------
  T('W08', 3, '给一件物品起个名字，并让一名玩家用这个名字称呼它', 'Name an object and get a player to call it by that name', 'Gib einem Gegenstand einen Namen und bring jemanden dazu, ihn so zu nennen'),
  T('W09', 1, '用第三人称说自己一次，被一名玩家听见', 'Talk about yourself in the third person once, where a player hears it', 'Sprich einmal in der dritten Person über dich, sodass es jemand hört'),
  T('W10', 2, '让一名玩家相信今天是你的某个纪念日（揭秘时澄清）', 'Convince a player that today is a special anniversary of yours (clear it up at the reveal)', 'Überzeug jemanden, dass heute ein besonderer Jahrestag von dir ist (bei der Auflösung aufklären)'),
  T('W11', 3, '和一名玩家只用问句聊天，直到他发现为止', 'Talk to a player using only questions until they notice', 'Rede mit jemandem nur in Fragen, bis es der Person auffällt'),
  T('W12', 1, '突然说一句「我感觉这里有一股神秘的能量」，被一名玩家听见', 'Suddenly say "I can feel a mysterious energy here" where a player hears it', 'Sag plötzlich „Ich spüre hier eine geheimnisvolle Energie“, sodass es jemand hört'),
  T('W13', 2, '让一名玩家和你一起为一位不存在的客人干杯', 'Get a player to toast with you to a guest who doesn\'t exist', 'Bring jemanden dazu, mit dir auf einen Gast anzustoßen, den es nicht gibt'),
  T('W14', 3, '让一名玩家相信你能预测未来，并让他问你一个问题', 'Convince a player you can predict the future and get them to ask you a question', 'Überzeug jemanden, dass du die Zukunft vorhersagen kannst, und lass dir eine Frage stellen'),
  T('W15', 1, '用非常正式的语气问一名玩家一件小事（比如「请问您需要纸巾吗」）', 'Ask a player something trivial in an extremely formal tone (e.g. "Might I offer you a napkin?")', 'Frag jemanden etwas Banales in extrem förmlichem Ton (z. B. „Darf ich Ihnen eine Serviette reichen?“)'),
  T('W16', 2, '让一名玩家和你玩一会儿「不许说『是』」', 'Get a player to play a quick round of "you can\'t say yes" with you', 'Bring jemanden dazu, kurz mit dir „Ja ist verboten“ zu spielen'),
  T('W17', 3, '让一名玩家摸摸你的头说「乖」', 'Get a player to pat your head and say "good job"', 'Bring jemanden dazu, dir den Kopf zu tätscheln und „brav“ zu sagen'),

  // ---------- 圣诞 / Xmas / Weihnachten ----------
  T('X04', 1, '让一名玩家说出他最喜欢的圣诞美食', 'Get a player to name their favourite Christmas food', 'Bring jemanden dazu, sein liebstes Weihnachtsessen zu nennen'),
  T('X05', 1, '让一名玩家告诉你他小时候信不信圣诞老人', 'Get a player to tell you whether they believed in Santa as a child', 'Bring jemanden dazu, dir zu erzählen, ob er als Kind an den Weihnachtsmann geglaubt hat'),
  T('X06', 2, '让一名玩家帮你想一个送给别人的圣诞礼物', 'Get a player to help you think of a Christmas present for someone', 'Bring jemanden dazu, dir bei einer Geschenkidee für jemanden zu helfen'),
  T('X07', 3, '让一名玩家用圣诞老人的语气说「呵呵呵」', 'Get a player to say "Ho ho ho" like Santa', 'Bring jemanden dazu, wie der Weihnachtsmann „Ho ho ho“ zu sagen'),
  T('X08', 2, '和一名玩家一起比出驯鹿角的手势合影', 'Take a photo with a player, both making reindeer antlers with your hands', 'Mach ein Foto mit jemandem, auf dem ihr beide mit den Händen Rentiergeweihe macht'),
  T('X09', 2, '让一名玩家说出他今年最想感谢的人', 'Get a player to tell you who they most want to thank this year', 'Bring jemanden dazu, dir zu sagen, wem er dieses Jahr am meisten danken möchte'),

  // ---------- 交流模式：中文母语玩家的任务（让德语母语的人说中文） ----------
  Z('01', 1, '你好', 'nǐ hǎo', 'Hello', 'Hallo'),
  Z('02', 1, '谢谢', 'xièxie', 'Thank you', 'Danke'),
  Z('03', 1, '干杯', 'gān bēi', 'Cheers!', 'Prost!'),
  Z('04', 1, '好吃', 'hǎo chī', 'Tasty!', 'Lecker!'),
  Z('05', 1, '没问题', 'méi wèntí', 'No problem', 'Kein Problem'),
  Z('06', 1, '加油', 'jiā yóu', 'You got this! (lit. "add oil")', 'Du schaffst das! (wörtl. „Öl nachfüllen“)'),
  Z('07', 2, '圣诞快乐', 'shèngdàn kuàilè', 'Merry Christmas', 'Frohe Weihnachten'),
  Z('08', 2, '我饿了', 'wǒ è le', 'I\'m hungry', 'Ich habe Hunger'),
  Z('09', 2, '太离谱了', 'tài lípǔ le', 'That\'s ridiculous!', 'Das ist total absurd!'),
  Z('10', 2, '我爱吃饺子', 'wǒ ài chī jiǎozi', 'I love dumplings', 'Ich liebe Teigtaschen'),
  Z('11', 2, '牛啊', 'niú a', 'Awesome! (lit. "cow!")', 'Krass! (wörtl. „Kuh!“)'),
  Z('12', 2, '马马虎虎', 'mǎmǎhūhū', 'So-so (lit. "horse horse tiger tiger")', 'So lala (wörtl. „Pferd Pferd Tiger Tiger“)'),
  Z('13', 2, '我是一只熊猫', 'wǒ shì yì zhī xióngmāo', 'I am a panda', 'Ich bin ein Panda'),
  Z('14', 3, '吃葡萄不吐葡萄皮', 'chī pútao bù tǔ pútao pí', 'Tongue twister: eat grapes without spitting out the skins', 'Zungenbrecher: Trauben essen, ohne die Schale auszuspucken'),
  Z('15', 3, '四是四，十是十', 'sì shì sì, shí shì shí', 'Tongue twister: four is four, ten is ten', 'Zungenbrecher: Vier ist vier, zehn ist zehn'),
  Z('16', 3, '妈妈骂马', 'māma mà mǎ', 'Mom scolds the horse (a tone drill)', 'Mama schimpft mit dem Pferd (Töne-Übung)'),
  Z('17', 3, '红鲤鱼与绿鲤鱼与驴', 'hóng lǐyú yǔ lǜ lǐyú yǔ lǘ', 'Tongue twister: red carp, green carp and a donkey', 'Zungenbrecher: roter Karpfen, grüner Karpfen und ein Esel'),
  Z('18', 3, '绝绝子', 'juéjuézi', 'Absolutely amazing (internet slang)', 'Einfach genial (Internet-Slang)'),
  Z('19', 1, '再见', 'zàijiàn', 'Goodbye', 'Auf Wiedersehen'),
  Z('20', 1, '对不起', 'duìbuqǐ', 'Sorry', 'Entschuldigung'),
  Z('21', 2, '我爱你', 'wǒ ài nǐ', 'I love you', 'Ich liebe dich'),
  Z('22', 1, '早上好', 'zǎoshang hǎo', 'Good morning', 'Guten Morgen'),
  Z('23', 2, '好久不见', 'hǎojiǔ bú jiàn', 'Long time no see', 'Lange nicht gesehen'),
  Z('24', 1, '你真棒', 'nǐ zhēn bàng', 'You\'re great', 'Du bist toll'),
  Z('25', 1, '不客气', 'bú kèqi', 'You\'re welcome', 'Gern geschehen'),
  Z('26', 1, '我不知道', 'wǒ bù zhīdào', 'I don\'t know', 'Ich weiß nicht'),
  Z('27', 1, '太好了', 'tài hǎo le', 'Great!', 'Super!'),
  Z('28', 1, '等一下', 'děng yíxià', 'Wait a moment', 'Warte mal'),
  Z('29', 1, '啤酒', 'píjiǔ', 'Beer', 'Bier'),
  Z('30', 2, '我是德国人', 'wǒ shì Déguó rén', 'I\'m German', 'Ich bin Deutsche(r)'),
  Z('31', 2, '你吃了吗', 'nǐ chī le ma', 'Have you eaten? (a common greeting)', 'Hast du schon gegessen? (übliche Begrüßung)'),
  Z('32', 2, '一二三，茄子', 'yī èr sān, qiézi', '1-2-3, eggplant! (the Chinese "say cheese")', '1-2-3, Aubergine! (wie „Cheese“ beim Foto)'),
  Z('33', 2, '我想吃火锅', 'wǒ xiǎng chī huǒguō', 'I want to eat hot pot', 'Ich will Feuertopf essen'),
  Z('34', 1, '小心', 'xiǎoxīn', 'Be careful', 'Vorsicht'),
  Z('35', 2, '我喝多了', 'wǒ hē duō le', 'I\'ve had too much to drink', 'Ich hab zu viel getrunken'),
  Z('36', 2, '笑死我了', 'xiào sǐ wǒ le', 'I\'m dying of laughter', 'Ich lach mich tot'),
  Z('37', 1, '真的吗', 'zhēn de ma', 'Really?', 'Echt?'),
  Z('38', 2, '我很帅', 'wǒ hěn shuài', 'I\'m very handsome', 'Ich sehe sehr gut aus'),
  Z('39', 2, '中国菜很好吃', 'Zhōngguó cài hěn hǎochī', 'Chinese food is delicious', 'Chinesisches Essen ist lecker'),
  Z('40', 2, '祝你好运', 'zhù nǐ hǎo yùn', 'Good luck', 'Viel Glück'),
  Z('41', 2, '新年快乐', 'xīnnián kuàilè', 'Happy New Year', 'Frohes neues Jahr'),
  Z('42', 2, '我是你的粉丝', 'wǒ shì nǐ de fěnsī', 'I\'m your fan', 'Ich bin dein Fan'),
  Z('43', 2, '拜托了', 'bàituō le', 'Please, I\'m begging you', 'Bitte, bitte'),
  Z('44', 3, '一心一意', 'yì xīn yí yì', 'With all one\'s heart (idiom)', 'Mit ganzem Herzen (Redewendung)'),
  Z('45', 3, '我想当熊猫饲养员', 'wǒ xiǎng dāng xióngmāo sìyǎngyuán', 'I want to be a panda keeper', 'Ich will Pandapfleger werden'),
  Z('46', 3, '十四是十四，四十是四十', 'shísì shì shísì, sìshí shì sìshí', 'Tongue twister: fourteen is fourteen, forty is forty', 'Zungenbrecher: Vierzehn ist vierzehn, vierzig ist vierzig'),
  Z('47', 3, '画蛇添足', 'huà shé tiān zú', 'Drawing legs on a snake (= overdoing it)', 'Der Schlange Füße malen (= übertreiben)'),
  Z('48', 2, '我的汉语很好', 'wǒ de Hànyǔ hěn hǎo', 'My Chinese is very good', 'Mein Chinesisch ist sehr gut'),
  Z('49', 3, '黑化肥发灰，灰化肥发黑', 'hēi huàféi fā huī, huī huàféi fā hēi', 'Tongue twister: black fertiliser turns grey, grey fertiliser turns black', 'Zungenbrecher: Schwarzer Dünger wird grau, grauer Dünger wird schwarz'),
  Z('50', 3, '人山人海', 'rén shān rén hǎi', 'A sea of people (lit. "people mountain, people sea")', 'Menschenmassen (wörtl. „Menschenberg, Menschenmeer“)'),

  // ---------- 交流模式：德语母语玩家的任务（让中文母语的人说德语） ----------
  D('01', 1, 'Hallo!', '你好', 'Hello'),
  D('02', 1, 'Prost!', '干杯', 'Cheers!'),
  D('03', 1, 'Lecker!', '好吃', 'Tasty!'),
  D('04', 1, 'Tschüss!', '拜拜', 'Bye!'),
  D('05', 1, 'Genau!', '没错', 'Exactly!'),
  D('06', 1, 'Glühwein', '热红酒', 'Mulled wine'),
  D('07', 2, 'Frohe Weihnachten!', '圣诞快乐', 'Merry Christmas'),
  D('08', 2, 'Das ist mir Wurst.', '我无所谓（字面：这对我来说是香肠）', 'I don\'t care (lit. "that\'s sausage to me")'),
  D('09', 2, 'Ich verstehe nur Bahnhof.', '我完全听不懂（字面：我只听懂“火车站”）', 'It\'s all Greek to me (lit. "I only understand train station")'),
  D('10', 2, 'Kuddelmuddel', '一团乱麻', 'A big mess'),
  D('11', 2, 'Ach du lieber Himmel!', '天哪！', 'Good heavens!'),
  D('12', 2, 'Weihnachtsmarkt', '圣诞市集', 'Christmas market'),
  D('13', 2, 'Ich bin ein Glückspilz!', '我是幸运儿（字面：幸运蘑菇）', 'I\'m so lucky (lit. "lucky mushroom")'),
  D('14', 3, 'Eichhörnchen', '松鼠', 'Squirrel'),
  D('15', 3, 'Streichholzschächtelchen', '小火柴盒', 'Little matchbox'),
  D('16', 3, 'Fischers Fritz fischt frische Fische.', '绕口令：渔夫弗里茨捕鲜鱼', 'Tongue twister: Fisherman Fritz fishes fresh fish'),
  D('17', 3, 'Quietscheentchen', '洗澡小黄鸭', 'Rubber duck'),
  D('18', 3, 'Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid.', '绕口令：紫甘蓝还是紫甘蓝，婚纱还是婚纱', 'Tongue twister: red cabbage stays red cabbage, a wedding dress stays a wedding dress'),
  D('19', 1, 'Guten Morgen!', '早上好', 'Good morning'),
  D('20', 1, 'Entschuldigung!', '对不起 / 打扰一下', 'Sorry / Excuse me'),
  D('21', 1, 'Gesundheit!', '保重（别人打喷嚏时说）', 'Bless you! (after a sneeze)'),
  D('22', 1, 'Bitte schön!', '不客气', 'You\'re welcome'),
  D('23', 1, 'Moin!', '你好（北德问候）', 'Hi! (northern German greeting)'),
  D('24', 1, 'Brezel', '椒盐卷饼', 'Pretzel'),
  D('25', 1, 'Super!', '太棒了', 'Great!'),
  D('26', 1, 'Na klar!', '当然啦', 'Of course!'),
  D('27', 1, 'Ich bin müde.', '我累了', 'I\'m tired'),
  D('28', 1, 'Bier', '啤酒', 'Beer'),
  D('29', 1, 'Kartoffel', '土豆', 'Potato'),
  D('30', 2, 'Feierabend!', '下班啦！', 'Done with work for the day!'),
  D('31', 2, 'Ich habe Hunger.', '我饿了', 'I\'m hungry'),
  D('32', 2, 'Alles klar?', '一切都好吗？', 'All good?'),
  D('33', 2, 'Wie geht\'s dir?', '你好吗？', 'How are you?'),
  D('34', 2, 'Schmetterling', '蝴蝶', 'Butterfly'),
  D('35', 2, 'Ich liebe Bratwurst.', '我爱烤香肠', 'I love bratwurst'),
  D('36', 2, 'Das ist Wahnsinn!', '太疯狂了！', 'That\'s insane!'),
  D('37', 2, 'Ich bin ein Berliner.', '我是柏林人', 'I am a Berliner'),
  D('38', 2, 'Fernweh', '对远方的渴望', 'Longing for faraway places'),
  D('39', 2, 'Kindergarten', '幼儿园', 'Kindergarten'),
  D('40', 3, 'Tomaten auf den Augen haben', '视而不见（字面：眼睛上有番茄）', 'To be blind to something (lit. "to have tomatoes on your eyes")'),
  D('41', 2, 'Schweinehund', '惰性（字面：猪狗）', 'Your inner lazybones (lit. "pig dog")'),
  D('42', 2, 'Kummerspeck', '伤心肥（因为难过吃胖的肉）', 'Weight gained from emotional eating (lit. "grief bacon")'),
  D('43', 2, 'Ohrwurm', '洗脑神曲（字面：耳朵虫）', 'Earworm'),
  D('44', 3, 'Donaudampfschifffahrt', '多瑙河蒸汽船航运', 'Danube steamship travel'),
  D('45', 3, 'Zwischen zwei Zwetschgenzweigen sitzen zwei zwitschernde Schwalben.', '绕口令：两根李子树枝之间坐着两只叽喳叫的燕子', 'Tongue twister: two chirping swallows sit between two plum twigs'),
  D('46', 3, 'Rindfleischetikettierung', '牛肉标签', 'Beef labelling'),
  D('47', 3, 'Ich glaub, mein Schwein pfeift!', '我简直不敢相信（字面：我觉得我的猪在吹口哨）', 'I can\'t believe it (lit. "I think my pig is whistling")'),
  D('48', 2, 'Das ist nicht mein Bier.', '不关我的事（字面：这不是我的啤酒）', 'Not my problem (lit. "that\'s not my beer")'),
  D('49', 3, 'Da steppt der Bär!', '这里可热闹了（字面：熊在跳踢踏舞）', 'This is a wild party (lit. "the bear is tap-dancing")'),
  D('50', 3, 'Grießbrei', '粗麦粉粥', 'Semolina pudding'),
];

export const TASK_MAP = Object.fromEntries(TASKS.map(t => [t.id, t]));
