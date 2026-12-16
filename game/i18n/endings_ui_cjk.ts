import {UiDictionary} from './types';

type EpilogueAndEndingsPack = Pick<UiDictionary, 'epilogue' | 'endings'>;

export const ZH_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: '新结局徽章！',
    endingsLabel: '结局：',
    skipVoxBtn: '跳过语音',
    replayVoxBtn: '重播语音',
    voxLabel: '语音',
    missionEvalPrefix: '任务总评',
    partnerBonusBadge: '+15% 搭档加成',
    timeRemainingLabel: '剩余时间',
    savesHealsLabel: '存档 (≤3) • 治疗 (≤4)',
    loreArchiveLabel: '已回收档案',
    totalWord: '总计',
    runWord: '本局',
    partnerLabel: '搭档',
    masterLedgerLabel: 'B2-12 总账',
    cryoNeutralizerLabel: 'B2-13 低温中和剂',
    brassLocketLabel: 'B2-08 黄铜吊坠',
    whistleblowerDriveLabel: 'B2-04 举报硬盘',
    securedCheck: '已获取 ✓',
    notRecovered: '未回收',
    injectedCheck: '已注入 ✓',
    bypassed: '已跳过',
    unrecovered: '未回收',
    sarahLilyCheck: '萨拉与莉莉 ✓',
    relayCheck: '94.8 MHz 中继 ✓',
    forgeriesExposedCheck: '伪造签名已曝光 ✓',
    unlockedRewardsTitle: '已解锁二周目外观与保险箱军火',
    ending09RewardsHint:
      '结局 #09 已记录至 12 结局档案！在 00:00 午夜前撤离即可解锁二周目服装与安全屋军火。',
    otherRewardsHint:
      '所有已解锁的二周目服装与安全屋联动保险箱武器将在双剧本中永久保留。',
    persistentMatrixTitle: '永久 12 结局矩阵',
    inspectAll12: '查看全部 12 个 →',
    loadLastSaveBtn: '读取最新 CRT 存档',
    deployAgainBtn: '再次部署',
    returnToDossierBtn: '[返回干员档案]',
    archiveTitle: '零时行动 // 12 结局矩阵与徽章档案',
    endingsUnlockedSuffix: '结局已解锁',
    closeBtn: '关闭',
    classifiedOutcome: '机密结局',
    outcomeRecordLabel: '结局记录',
    sealedOutcomeHint:
      '在战役中触发此结局分支前，档案记录保持加密封存。请参照下方条件达成该徽章。',
    routeConditionLabel: '确定性路线条件',
    returnEscBtn: '返回 [ESC]',
    recordedBadge: '已记录',
    lockedPrefix: '锁定',
    replayEndingBtn: '重播结局过场',
    returnToArchivesBtn: '返回档案库',
    investigativeTrailLabel: '调查线索',
    requiredClearanceLabel: '所需通关权限',
    archivesReplayBadge: '档案库重播影院',
    rankLabels: {
      S: '零时精英特工',
      A: '嘉奖级撤离特工',
      B: '战术幸存者',
      C: '封锁区幸存者',
      ZERO_HOUR: '被零时吞噬',
    },
  },
  endings: {
    ending_01: {
      badgeText: '结局 01 / 12 — 零时行动：10 号基地',
      shortTitle: '零时行动：10 号基地',
      categoryLabel: '真实协同结局',
      unlockRequirementHint:
        '噩梦难度 • 40/40 档案 • 已注入 B2-13 中和剂 • 持有 B2-12 总账 • 搭档无伤',
      lockedBreadcrumbHint:
        '熬过最严酷的封锁协议，找齐全部隐藏档案并护送搭档无伤撤离。',
      archiveSummary:
        '马库斯·范斯与艾琳娜·罗斯托娃携带全部 40 份机密档案和总账联手逃出摇篮基地，截获北纬 78.4° 冰下 10 号基地的坐标。',
    },
    ending_02: {
      badgeText: '结局 02 / 12 — 摇篮基地的幽灵',
      shortTitle: '摇篮基地的幽灵',
      categoryLabel: '真实单人结局',
      unlockRequirementHint:
        '噩梦难度 • 40/40 档案 • 已注入 B2-13 中和剂 • 持有 B2-12 总账 • 单人撤离（搭档失踪 / 负伤）',
      lockedBreadcrumbHint:
        '搜集深埋地下的全部散落文件后，独自熬过最严酷的封锁协议。',
      archiveSummary:
        '独自顶着海岸风暴带出全套噩梦卷宗与总账后，幸存特工锁定了神盾先锋位于极地的 10 号基地要塞。',
    },
    ending_03: {
      badgeText: '结局 03 / 12 — 两名生还者，一个真相',
      shortTitle: '两名生还者，一个真相',
      categoryLabel: '优质协同结局',
      unlockRequirementHint:
        '标准/硬核（或噩梦少于 40 档案） • 已注入 B2-13 中和剂 • 持有 B2-12 总账 • 搭档无伤',
      lockedBreadcrumbHint:
        '稳定最深处的生物危机，带走高层铁证并与搭档一同重返地面。',
      archiveSummary:
        '两名特工在黎明时分并肩撤离，通过全球新闻渠道公开未经删改的死灵创世纪总账。',
    },
    ending_04: {
      badgeText: '结局 04 / 12 — 拂晓独行证人',
      shortTitle: '拂晓独行证人',
      categoryLabel: '优质单人结局',
      unlockRequirementHint:
        '标准/硬核（或噩梦少于 40 档案） • 已注入 B2-13 中和剂 • 持有 B2-12 总账 • 搭档失踪或负伤',
      lockedBreadcrumbHint:
        '在与搭档失散后，独自将最核心的财务铁证带离地下深处。',
      archiveSummary:
        '在拂晓时独自走上木码头，唯一的战斗生还者公开死灵创世纪总账，将神盾先锋董事会送上法庭。',
    },
    ending_05: {
      badgeText: '结局 05 / 12 — 誓言已兑现',
      shortTitle: '誓言已兑现',
      categoryLabel: '英勇牺牲结局',
      unlockRequirementHint:
        '已注入 B2-13 中和剂 • 持有 B2-12 总账 • 搭档牺牲（B2-07 吊桥或 B2-13 核心）',
      lockedBreadcrumbHint:
        '当卡死的机关或失灵闸门在深处需要有人断后时，于黎明传出真相以告慰牺牲。',
      archiveSummary:
        '铭记战友在地下 B2 层的最后坚守，你在日出时传出死灵创世纪总账，让他们的牺牲击垮神盾先锋。',
    },
    ending_06: {
      badgeText: '结局 06 / 12 — 无证的灰烬',
      shortTitle: '无证的灰烬',
      categoryLabel: '苦涩结局',
      unlockRequirementHint:
        '已注入 B2-13 中和剂 • 击败终极生物典狱长 • 未持有总账 • 搭档存活（无伤 / 负伤）',
      lockedBreadcrumbHint:
        '平息最深处的威胁并与搭档生还，却将高层档案留在了黑暗中。',
      archiveSummary:
        '两人虽活着熬过长夜，但因遗漏 B2-12 总账，神盾先锋用“化工厂意外火灾”掩盖了摇篮基地的一切。',
    },
    ending_07: {
      badgeText: '结局 07 / 12 — 污染破口',
      shortTitle: '污染破口',
      categoryLabel: '坏结局 A',
      unlockRequirementHint: '未在 B2-13 注入低温坏死中和剂便搭乘 B2-15 货运电梯升井',
      lockedBreadcrumbHint:
        '在中和最深处的生物母株之前便强行升井撤离地面。',
      archiveSummary:
        '因 B2-13 未能中和，母株孢子炸穿海岸厂房穹顶，迫使霸王指挥部下令发动焦土空袭。',
    },
    ending_08: {
      badgeText: '结局 08 / 12 — 遭灭口的清道夫',
      shortTitle: '遭灭口的清道夫',
      categoryLabel: '坏结局 B',
      unlockRequirementHint:
        '已注入 B2-13 中和剂 • 未持有总账 • 搭档阵亡（失踪或牺牲）',
      lockedBreadcrumbHint:
        '既无活口证人又无加密筹码，独自一人踏上雾气弥漫的码头。',
      archiveSummary:
        '独自走上迷雾码头却既无证人又无加密筹码，神盾先锋清理小队彻底抹除了最后的活口。',
    },
    ending_09: {
      badgeText: '结局 09 / 12 // 被零时吞噬',
      shortTitle: '被零时吞噬',
      categoryLabel: '坏结局 C',
      unlockRequirementHint: '设施倒计时在撤离至地面前归零抵达 00:00:00 午夜',
      lockedBreadcrumbHint:
        '在逃离基地前任由设施计时器归零抵达 00:00:00 午夜。',
      archiveSummary:
        '零点整，摇篮主脑触发自动零时热能灭菌清洗，将整座摇篮基地的每一层化为灰烬。',
    },
    ending_10: {
      badgeText: '结局 10 / 12 — 柴犬协议',
      shortTitle: '柴犬协议',
      categoryLabel: '隐藏结局 1 • 标准难度',
      unlockRequirementHint:
        '标准难度 • 二周目异象：用旧骨头钥匙（1F-02 微波炉）开启 B2-12 数据档案馆柴犬暗门',
      lockedBreadcrumbHint:
        '需要标准难度：沿着 1F-02 休息室的狗粮与爪印追查至 B2-12 柴犬暗门。',
      archiveSummary:
        '在 B2-12 控制台背后坐着戴墨镜的柴犬首席主管，原来全基地封锁只是为了保护一碗热狗粮。',
    },
    ending_11: {
      badgeText: '结局 11 / 12 — 99 号基地撤离',
      shortTitle: '99 号基地撤离',
      categoryLabel: '隐藏结局 2 • 硬核难度',
      unlockRequirementHint:
        '硬核难度 • 二周目异象：在 1F-04 主中庭天窗下激活全部 3 个天窗电容（1F-05、B1-06、B2-08）',
      lockedBreadcrumbHint:
        '需要硬核难度：集齐三层的三枚天窗电容，并在 1F-04 接待大厅玻璃天窗下校准。',
      archiveSummary:
        '99.9 MHz 副频段在中庭上方召唤出镀铬飞碟，将范斯、艾琳娜与一位满脸懵懂挥手的典狱长吸上母舰。',
    },
    ending_12: {
      badgeText: '结局 12 / 12 — 建筑师的咖啡时间',
      shortTitle: '建筑师的咖啡时间',
      categoryLabel: '隐藏结局 3 • 噩梦难度',
      unlockRequirementHint:
        '噩梦难度 • 00 区（100% 完成度）：按下主控制台上的 00 区红色超控按钮',
      lockedBreadcrumbHint:
        '需要噩梦难度：达成全设施精通以开启 00 区并按下 00 区红色按钮。',
      archiveSummary:
        '镜头从摇篮基地拉远至河内雨夜的木桌旁，越南滴漏壶在 CRT 显示器边缓缓滴咖啡，全体角色下班喝茶。',
    },
  },
};

export const JA_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: '新エンディング解除！',
    endingsLabel: 'エンディング：',
    skipVoxBtn: '音声スキップ',
    replayVoxBtn: '音声リプレイ',
    voxLabel: '音声',
    missionEvalPrefix: '任務評価',
    partnerBonusBadge: '+15% 相棒ボーナス',
    timeRemainingLabel: '残り時間',
    savesHealsLabel: 'セーブ (≤3) • 回復 (≤4)',
    loreArchiveLabel: '回収済み文書',
    totalWord: '累計',
    runWord: '今回',
    partnerLabel: 'パートナー',
    masterLedgerLabel: 'B2-12 総台帳',
    cryoNeutralizerLabel: 'B2-13 低温中和剤',
    brassLocketLabel: 'B2-08 真鍮ロケット',
    whistleblowerDriveLabel: 'B2-04 告発ドライブ',
    securedCheck: '確保済 ✓',
    notRecovered: '未回収',
    injectedCheck: '注入済 ✓',
    bypassed: '未注入',
    unrecovered: '未回収',
    sarahLilyCheck: 'サラ＆リリー ✓',
    relayCheck: '94.8 MHz 中継 ✓',
    forgeriesExposedCheck: '偽造署名を暴露 ✓',
    unlockedRewardsTitle: '解除済み NG+ 衣装＆保管庫武器',
    ending09RewardsHint:
      'エンディング #09 をアーカイブに記録！00:00 前に脱出すると NG+ 衣装や安全室武器が解除されます。',
    otherRewardsHint:
      '解除済みの NG+ 衣装と連動ボックス武器は両シナリオで引き続き利用できます。',
    persistentMatrixTitle: '12 エンディング実績表',
    inspectAll12: '全12種を見る →',
    loadLastSaveBtn: '最新 CRT セーブ読込',
    deployAgainBtn: '再出撃',
    returnToDossierBtn: '[隊員ドシエへ戻る]',
    archiveTitle: 'ゼロアワー // 12 エンディング一覧＆バッジ帳',
    endingsUnlockedSuffix: 'エンディング解除',
    closeBtn: '閉じる',
    classifiedOutcome: '機密結末',
    outcomeRecordLabel: '結末記録',
    sealedOutcomeHint:
      'プレイ中に該当ルートを達成するまで記録は封印されています。下の分岐条件を満たしてください。',
    routeConditionLabel: '確定ルート条件',
    returnEscBtn: '戻る [ESC]',
    recordedBadge: '記録済',
    lockedPrefix: '未解除',
    replayEndingBtn: 'エンディングを再生',
    returnToArchivesBtn: 'アーカイブへ戻る',
    investigativeTrailLabel: '調査の手がかり',
    requiredClearanceLabel: '必要クリアランス',
    archivesReplayBadge: 'アーカイブ再生シアター',
    rankLabels: {
      S: 'ゼロアワー精鋭隊員',
      A: '優秀脱出工作員',
      B: '戦術生還者',
      C: '封鎖区生還者',
      ZERO_HOUR: 'ゼロアワーに飲まれる',
    },
  },
  endings: {
    ending_01: {
      badgeText: 'エンディング 01 / 12 — ゼロアワー：サイト 10',
      shortTitle: 'ゼロアワー：サイト 10',
      categoryLabel: 'トゥルー協働エンディング',
      unlockRequirementHint:
        'ナイトメア • 文書 40/40 • B2-13 中和剤注入 • B2-12 総台帳所持 • パートナー無傷',
      lockedBreadcrumbHint:
        '最も過酷な封鎖プロトコルを耐え抜き、三層すべての記録を回収して相棒を無傷で連れ帰る。',
      archiveSummary:
        'マーカス・ヴァンスとエレナ・ロストワ博士が 40 の機密ファイルと総台帳を持って脱出し、北緯 78.4° 氷河下サイト 10 の座標を捕捉する。',
    },
    ending_02: {
      badgeText: 'エンディング 02 / 12 — クレイドルの亡霊',
      shortTitle: 'クレイドルの亡霊',
      categoryLabel: 'トゥルー単独エンディング',
      unlockRequirementHint:
        'ナイトメア • 文書 40/40 • B2-13 中和剤注入 • B2-12 総台帳所持 • 単独脱出（相棒行方不明/負傷）',
      lockedBreadcrumbHint:
        '地下のあらゆる記録を集めたうえで、最も過酷な封鎖プロトコルを一人で生き延びる。',
      archiveSummary:
        '全ナイトメア記録と総台帳を携えて一人嵐の中へ生還した工作員は、極地に潜むイージスのサイト 10 要塞へ照準を合わせる。',
    },
    ending_03: {
      badgeText: 'エンディング 03 / 12 — 二人の生還者、一つの真実',
      shortTitle: '二人の生還者、一つの真実',
      categoryLabel: 'グッド協働エンディング',
      unlockRequirementHint:
        'スタンダード/ハードコア（またはナイトメア文書40未満） • B2-13 中和剤注入 • B2-12 総台帳 • パートナー無傷',
      lockedBreadcrumbHint:
        '最深部のバイオハザードを鎮静化し、中枢の証拠を確保して相棒と共に地上へ戻る。',
      archiveSummary:
        '夜明けの桟橋で肩を並べて生還した二人は、無修正のネクロジェネシス総台帳を全世界の報道網へ一斉送信する。',
    },
    ending_04: {
      badgeText: 'エンディング 04 / 12 — 夜明けの孤高の証人',
      shortTitle: '夜明けの孤高の証人',
      categoryLabel: 'グッド単独エンディング',
      unlockRequirementHint:
        'スタンダード/ハードコア（またはナイトメア文書40未満） • B2-13 中和剤注入 • B2-12 総台帳 • 相棒不在/負傷',
      lockedBreadcrumbHint:
        '相棒と分断された後、決定的な財務記録だけを抱えて地下深くから地上へ生還する。',
      archiveSummary:
        '夜明けの桟橋へ一人歩み出た唯一の生還者がネクロジェネシス総台帳をリークし、イージス・バンガード役員会を告発する。',
    },
    ending_05: {
      badgeText: 'エンディング 05 / 12 — 守られた約束',
      shortTitle: '守られた約束',
      categoryLabel: '英雄的犠牲エンディング',
      unlockRequirementHint:
        'B2-13 中和剤注入 • B2-12 総台帳確保 • パートナー犠牲（B2-07 跳ね橋または B2-13 炉心）',
      lockedBreadcrumbHint:
        '下層の歯車や隔壁が誰かの犠牲を求めたとき、夜明けに真実を届けてその想いに報いる。',
      archiveSummary:
        '地下 B2 で散った仲間の最後の踏ん張りに報いるため、日の出とともに総台帳を送信しイージス帝国を崩壊させる。',
    },
    ending_06: {
      badgeText: 'エンディング 06 / 12 — 証拠なき灰燼',
      shortTitle: '証拠なき灰燼',
      categoryLabel: '苦い結末',
      unlockRequirementHint:
        'B2-13 中和剤注入 • エイペックス撃破 • 総台帳なし • パートナー生存（無傷/負傷）',
      lockedBreadcrumbHint:
        '最深部の脅威を止めて相棒と生還するものの、上層部の記録は闇に残したままとなる。',
      archiveSummary:
        '二人は生き延びたが B2-12 の総台帳を欠いたため、イージスは「化学工場の火災事故」という嘘でクレイドルを葬り去る。',
    },
    ending_07: {
      badgeText: 'エンディング 07 / 12 — 汚染ブレイク',
      shortTitle: '汚染ブレイク',
      categoryLabel: 'バッドエンド A',
      unlockRequirementHint:
        'B2-13 で低温壊死中和剤を注入せずに B2-15 貨物エレベーターで地上へ昇る',
      lockedBreadcrumbHint:
        '最深部の原株を中和する前に地上へのエレベーターを強行上昇させる。',
      archiveSummary:
        '未中和のまま残されたマザー株の胞子が建屋を突き破り、オーバーロード司令部は無慈悲な焼却空爆を発動する。',
    },
    ending_08: {
      badgeText: 'エンディング 08 / 12 — 口封じされた掃除屋',
      shortTitle: '口封じされた掃除屋',
      categoryLabel: 'バッドエンド B',
      unlockRequirementHint:
        'B2-13 中和剤注入 • 総台帳なし • パートナー死亡（消息不明または犠牲）',
      lockedBreadcrumbHint:
        '証人も暗号化された切り札も持たず、霧の桟橋へたった一人で辿り着く。',
      archiveSummary:
        '証人も切り札の暗号データも持たず霧の桟橋へ一人で出た結果、イージスの掃除屋部隊に始末される。',
    },
    ending_09: {
      badgeText: 'エンディング 09 / 12 // ゼロアワー消滅',
      shortTitle: 'ゼロアワー消滅',
      categoryLabel: 'バッドエンド C',
      unlockRequirementHint:
        '地上へ脱出する前に施設時計が 00:00:00 深夜零時に到達する',
      lockedBreadcrumbHint:
        '施設から脱出する前にクロノメーターが 00:00:00 深夜零時を迎える。',
      archiveSummary:
        '00:00:00 深夜零時、イージスコアの自動熱滅菌パージが発動し、クレイドルの全区画が一瞬で焼き尽くされる。',
    },
    ending_10: {
      badgeText: 'エンディング 10 / 12 — シバ・プロトコル',
      shortTitle: 'シバ・プロトコル',
      categoryLabel: 'シークレット 1 • スタンダード',
      unlockRequirementHint:
        'スタンダード難易度 • NG+ 異変：1F-02 電子レンジのボーンキーを B2-12 のシバハッチに使う',
      lockedBreadcrumbHint:
        'スタンダード難易度必須：1F-02 休憩室から B2-12 のシバハッチへ続く痕跡を追う。',
      archiveSummary:
        'B2-12 サーバーの裏で小さなサングラスを掛けた柴犬がレバーを操作し、温かいカリカリを守るため全封鎖を指揮していた！',
    },
    ending_11: {
      badgeText: 'エンディング 11 / 12 — サイト 99 宇宙回収',
      shortTitle: 'サイト 99 宇宙回収',
      categoryLabel: 'シークレット 2 • ハードコア',
      unlockRequirementHint:
        'ハードコア難易度 • NG+ 異変：1F-04 アトリウム天窓下で 3 つの天窓コンデンサ（1F-05, B1-06, B2-08）を起動',
      lockedBreadcrumbHint:
        'ハードコア難易度必須：三層に散らばる三つの天窓コンデンサを集め、1F-04 天窓下で起動する。',
      archiveSummary:
        '99.9 MHz のサブバンドがアトリウム上空にクローム円盤を呼び寄せ、ヴァンス、エレナ、そして手を振るバイオウォーデンを吸い上げる。',
    },
    ending_12: {
      badgeText: 'エンディング 12 / 12 — 設計者のコーヒーブレイク',
      shortTitle: '設計者のコーヒーブレイク',
      categoryLabel: 'シークレット 3 • ナイトメア',
      unlockRequirementHint:
        'ナイトメア難易度 • セクター 00（達成率 100%）：マスターコンソールのセクター 00 赤ボタンを押す',
      lockedBreadcrumbHint:
        'ナイトメア難易度必須：完全達成でセクター 00 を開放し、セクター 00 の赤いボタンを押す。',
      archiveSummary:
        'カメラがクレイドルを抜け出して雨のハノイの深夜デスクへ戻り、ベトナム式コーヒーが滴る横で登場人物たちが労をねぎらう。',
    },
  },
};

export const KO_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: '신규 엔딩 배지!',
    endingsLabel: '엔딩:',
    skipVoxBtn: '음성 건너뛰기',
    replayVoxBtn: '음성 다시 듣기',
    voxLabel: '음성',
    missionEvalPrefix: '임무 평가',
    partnerBonusBadge: '+15% 파트너 보너스',
    timeRemainingLabel: '남은 시간',
    savesHealsLabel: '저장 (≤3) • 회복 (≤4)',
    loreArchiveLabel: '회수한 문서',
    totalWord: '총',
    runWord: '이번 판',
    partnerLabel: '파트너',
    masterLedgerLabel: 'B2-12 총괄 원장',
    cryoNeutralizerLabel: 'B2-13 극저온 중화제',
    brassLocketLabel: 'B2-08 황동 로켓',
    whistleblowerDriveLabel: 'B2-04 고발 드라이브',
    securedCheck: '확보됨 ✓',
    notRecovered: '미회수',
    injectedCheck: '주입됨 ✓',
    bypassed: '건너뜀',
    unrecovered: '미회수',
    sarahLilyCheck: '사라 & 릴리 ✓',
    relayCheck: '94.8 MHz 중계 ✓',
    forgeriesExposedCheck: '위조 서명 폭로 ✓',
    unlockedRewardsTitle: '해금된 NG+ 복장 및 금고 무기',
    ending09RewardsHint:
      '엔딩 #09 이 12 엔딩 보관함에 기록되었습니다! 자정 00:00 전에 탈출하면 NG+ 복장과 안전실 무기가 해금됩니다.',
    otherRewardsHint:
      '이미 해금한 모든 NG+ 복장과 안전실 연동 보관함 무기는 두 시나리오 모두에서 유지됩니다.',
    persistentMatrixTitle: '영구 12 엔딩 매트릭스',
    inspectAll12: '전체 12개 보기 →',
    loadLastSaveBtn: '최근 CRT 저장 불러오기',
    deployAgainBtn: '다시 출격',
    returnToDossierBtn: '[요원 기록으로 돌아가기]',
    archiveTitle: '제로 아워 // 12 엔딩 매트릭스 & 배지 보관함',
    endingsUnlockedSuffix: '개 엔딩 해금',
    closeBtn: '닫기',
    classifiedOutcome: '기밀 결말',
    outcomeRecordLabel: '결말 기록',
    sealedOutcomeHint:
      '플레이 중 해당 엔딩 분기를 달성할 때까지 결말 기록은 봉인됩니다. 아래 확정 조건을 달성하세요.',
    routeConditionLabel: '확정 루트 조건',
    returnEscBtn: '돌아가기 [ESC]',
    recordedBadge: '기록됨',
    lockedPrefix: '잠김',
    replayEndingBtn: '엔딩 시네마틱 다시 보기',
    returnToArchivesBtn: '보관함으로 돌아가기',
    investigativeTrailLabel: '조사 단서',
    requiredClearanceLabel: '필요 보안 등급',
    archivesReplayBadge: '보관함 시네마틱 재생',
    rankLabels: {
      S: '제로 아워 정예 요원',
      A: '우수 탈출 요원',
      B: '전술 생존자',
      C: '격리 구역 생존자',
      ZERO_HOUR: '제로 아워에 소멸',
    },
  },
  endings: {
    ending_01: {
      badgeText: '엔딩 01 / 12 — 제로 아워: 사이트 10',
      shortTitle: '제로 아워: 사이트 10',
      categoryLabel: '트루 협동 엔딩',
      unlockRequirementHint:
        '나이트메어 • 문서 40/40 • B2-13 중화제 주입 • B2-12 원장 소지 • 파트너 무상',
      lockedBreadcrumbHint:
        '가장 가혹한 격리 프로토콜을 견뎌 내고 세 층의 모든 숨겨진 기록을 회수하여 파트너와 무사히 탈출하세요.',
      archiveSummary:
        '마커스 밴스와 엘레나 로스토바가 40개 기밀 문서와 총괄 원장을 모두 챙겨 함께 탈출하고, 북위 78.4° 빙하 아래 사이트 10 좌표를 포착한다.',
    },
    ending_02: {
      badgeText: '엔딩 02 / 12 — 크래들의 유령',
      shortTitle: '크래들의 유령',
      categoryLabel: '트루 단독 엔딩',
      unlockRequirementHint:
        '나이트메어 • 문서 40/40 • B2-13 중화제 주입 • B2-12 원장 소지 • 단독 탈출 (파트너 실종/부상)',
      lockedBreadcrumbHint:
        '시설 아래 흩어진 모든 문서를 모은 뒤 가장 가혹한 프로토콜에서 홀로 살아남으세요.',
      archiveSummary:
        '모든 나이트메어 기밀 문서와 원장을 안고 홀로 폭풍 속으로 살아 나온 요원이 극지의 이지스 뱅가드 요새 사이트 10 을 조준한다.',
    },
    ending_03: {
      badgeText: '엔딩 03 / 12 — 두 명의 생존자, 하나의 진실',
      shortTitle: '두 명의 생존자, 하나의 진실',
      categoryLabel: '굿 협동 엔딩',
      unlockRequirementHint:
        '스탠다드/하드코어 (또는 나이트메어 문서 40 미만) • B2-13 중화제 주입 • B2-12 원장 • 파트너 무상',
      lockedBreadcrumbHint:
        '가장 깊은 생물학적 위협을 안정시키고 사태의 핵심 증거를 확보한 뒤 함께 지상으로 복귀하세요.',
      archiveSummary:
        '동틀 녘 부두로 나란히 탈출한 두 요원이 편집 없는 네크로제네시스 총괄 원장을 전 세계 언론망에 송출한다.',
    },
    ending_04: {
      badgeText: '엔딩 04 / 12 — 새벽의 고독한 증인',
      shortTitle: '새벽의 고독한 증인',
      categoryLabel: '굿 단독 엔딩',
      unlockRequirementHint:
        '스탠다드/하드코어 (또는 나이트메어 문서 40 미만) • B2-13 중화제 주입 • B2-12 원장 • 파트너 실종/부상',
      lockedBreadcrumbHint:
        '시설에서 동료와 떨어진 뒤 결정적인 재무 증거를 품고 지하 깊은 곳에서 탈출하세요.',
      archiveSummary:
        '새벽 부두로 홀로 걸어 나온 유일한 전투 생존자가 네크로제네시스 총괄 원장을 폭로해 이지스 뱅가드 이사회를 기소한다.',
    },
    ending_05: {
      badgeText: '엔딩 05 / 12 — 지켜 낸 약속',
      shortTitle: '지켜 낸 약속',
      categoryLabel: '영웅적 희생 엔딩',
      unlockRequirementHint:
        'B2-13 중화제 주입 • B2-12 원장 확보 • 파트너 희생 (B2-07 도개교 또는 B2-13 노심)',
      lockedBreadcrumbHint:
        '고장 난 장치나 격벽이 아래에서 최후의 헌신을 요구할 때, 새벽에 진실을 알려 그 희생에 보답하세요.',
      archiveSummary:
        '지하 B2 에서 쓰러진 파트너의 마지막 결단을 기리며 해돋이와 함께 총괄 원장을 송출해 이지스 뱅가드를 무너뜨린다.',
    },
    ending_06: {
      badgeText: '엔딩 06 / 12 — 증거 없는 잿더미',
      shortTitle: '증거 없는 잿더미',
      categoryLabel: '씁쓸한 결말',
      unlockRequirementHint:
        'B2-13 중화제 주입 • 에이펙스 처치 • 원장 미소지 • 파트너 생존 (무상/부상)',
      lockedBreadcrumbHint:
        '가장 깊은 위협을 막고 동료와 생존하지만, 핵심 기밀 문서는 어둠 속에 남기고 나오세요.',
      archiveSummary:
        '두 요원 모두 살아남았으나 B2-12 원장이 없는 탓에 이지스 뱅가드는 참사를 화학 공장 화재 사고로 덮어 버린다.',
    },
    ending_07: {
      badgeText: '엔딩 07 / 12 — 오염 유출 사태',
      shortTitle: '오염 유출 사태',
      categoryLabel: '배드 엔딩 A',
      unlockRequirementHint:
        'B2-13 에 극저온 중화제를 주입하지 않고 B2-15 화물 엘리베이터를 타고 지상으로 탈출',
      lockedBreadcrumbHint:
        '지하 최심부의 변이 균주를 중화하지 않은 채 지상으로 성급히 상승하세요.',
      archiveSummary:
        '중화되지 않은 마더 균주 포자가 해안 공장 지붕을 뚫고 분출하자, 오버로드 사령부가 전면 소각 공습을 명령한다.',
    },
    ending_08: {
      badgeText: '엔딩 08 / 12 — 침묵한 청소부',
      shortTitle: '침묵한 청소부',
      categoryLabel: '배드 엔딩 B',
      unlockRequirementHint:
        'B2-13 중화제 주입 • 원장 미소지 • 파트너 사망 (실종 또는 희생)',
      lockedBreadcrumbHint:
        '생존한 증인도 암호화된 협상 카드도 없이 홀로 지상에 도달하세요.',
      archiveSummary:
        '증인도 암호화된 협상 카드도 없이 안개 낀 부두로 홀로 나온 끝에, 이지스 청소부 분대의 총구에 제거당한다.',
    },
    ending_09: {
      badgeText: '엔딩 09 / 12 // 제로 아워에 소멸',
      shortTitle: '제로 아워에 소멸',
      categoryLabel: '배드 엔딩 C',
      unlockRequirementHint:
        '지상 탈출 전에 시설 시계가 00:00:00 자정에 도달',
      lockedBreadcrumbHint:
        '시설에서 탈출하기 전에 크로노미터가 00:00:00 자정에 도달하도록 두세요.',
      archiveSummary:
        '00:00:00 자정 정각, 이지스 코어가 자동 제로 아워 열 멸균 정화를 발동해 크래들의 모든 구역을 잿더미로 만든다.',
    },
    ending_10: {
      badgeText: '엔딩 10 / 12 — 시바 프로토콜',
      shortTitle: '시바 프로토콜',
      categoryLabel: '시크릿 엔딩 1 • 스탠다드',
      unlockRequirementHint:
        '스탠다드 난이도 • NG+ 이상 현상: 1F-02 전자레인지의 뼈 열쇠를 B2-12 시바 해치에 사용',
      lockedBreadcrumbHint:
        '스탠다드 난이도 필요: 1F-02 휴게실에서 B2-12 시바 해치까지 이어진 흔적을 추적하세요.',
      archiveSummary:
        'B2-12 서버 뒤편에 선글라스를 낀 시바 총괄 이사가 앉아 있으며, 모든 봉쇄는 따뜻한 사료 그릇을 지키기 위한 것이었음이 드러난다!',
    },
    ending_11: {
      badgeText: '엔딩 11 / 12 — 사이트 99 우주 탈출',
      shortTitle: '사이트 99 우주 탈출',
      categoryLabel: '시크릿 엔딩 2 • 하드코어',
      unlockRequirementHint:
        '하드코어 난이도 • NG+ 이상 현상: 1F-04 아트리움 천창 아래에서 천창 축전기 3개(1F-05, B1-06, B2-08) 모두 활성화',
      lockedBreadcrumbHint:
        '하드코어 난이도 필요: 세 층의 천창 축전기 세 개를 모아 1F-04 천창 아래에서 활성화하세요.',
      archiveSummary:
        '99.9 MHz 대역이 아트리움 위로 크롬 비행접시를 소환해 밴스, 엘레나, 그리고 어리둥절하게 손을 흔드는 바이오 워든을 우주선으로 태워 간다.',
    },
    ending_12: {
      badgeText: '엔딩 12 / 12 — 설계자의 커피 타임',
      shortTitle: '설계자의 커피 타임',
      categoryLabel: '시크릿 엔딩 3 • 나이트메어',
      unlockRequirementHint:
        '나이트메어 난이도 • 00구역 (달성도 100%): 마스터 콘솔의 00구역 붉은 버튼 클릭',
      lockedBreadcrumbHint:
        '나이트메어 난이도 필요: 00구역을 해금하고 00구역 붉은 버튼을 누르세요.',
      archiveSummary:
        '카메라가 크래들을 벗어나 비 내리는 하노이의 한밤중 책상으로 빠져나오며, CRT 모니터 옆 베트남 핀 커피와 함께 출연진이 퇴근을 축하한다.',
    },
  },
};
