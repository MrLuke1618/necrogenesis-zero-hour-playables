import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const ZH_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: {
    HALE: '霸王 01 // 黑尔',
    OVERLORD_HALE: '霸王 01 // 黑尔',
    ELENA: '罗斯托娃博士',
    ELENA_ROSTOVA: '罗斯托娃博士',
    VANCE: '马库斯 范斯',
    MARCUS_VANCE: '马库斯 范斯',
    FACILITY_AI: '摇篮主脑 AI',
    SYSTEM_TERMINAL: '摇篮主脑 AI',
    ARIS_THORNE: '索恩博士',
    CHIEF_KOWALSKI: '工程师 科瓦尔斯基',
    GUARD_MERCER: '生物安保部队',
    SUIT_BLACK_BOX: '战衣黑匣子',
    VAULT_TERMINAL: '金库终端',
    SHIBA_DOG: '柴犬主管',
    ARCHITECT: '建筑师',
    SYSTEM: '摇篮基地',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '南门潜入与六小时倒计时',
      zone: '1F 01 南防爆门',
      script: sanitizeDialogueAndHudText(
        '霸王一号呼叫，九四点八兆赫，范斯。风暴潮刚刚触发了你身后的自动海堤闸门。在热能保险装置将整座岛玻璃化之前，你只剩到午夜的时间。继续向内推进，别走暴露在外的悬空走道。',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '第四扇区应答器静电干扰',
      zone: '1F 05 西侧植物温室',
      script: sanitizeDialogueAndHudText(
        '暴风骤雨正猛拍外礁，范斯，你战衣的载波几乎被淹没了。温室翼区那边传来第四扇区已经熄灭的应答脉冲。继续搜索上层甲板，避开那些自动炮台。',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '罗斯托娃权限交叉比对',
      zone: '1F 07 医疗分诊冷库',
      script: sanitizeDialogueAndHudText(
        '等一下，范斯。我在海上船台的清单里查到了那枚权限戳。罗斯托娃博士是这座黑站的首席低温生化学家，她的密钥在正午封锁数小时后依然在刷卡。她要么还活着，要么是斯特林盗用了她的凭证。',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '安保室生物信号骤增',
      zone: '1F 10 安保监控中心',
      script: sanitizeDialogueAndHudText(
        '防爆闸门砸下时信号猛跳了一下，范斯。我的热成像扫到安保室另一侧还有第二个心跳。如果玻璃对面是罗斯托娃，在弄清她底细前保持戒备，往主中庭竖井移动。',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '中央电梯下降至地下 B1 层',
      zone: '1F 04 主中庭电梯',
      script: sanitizeDialogueAndHudText(
        '中央升降梯正把你送往被淹没的收容甲板，范斯。钢筋混凝土和海水把船台上的九四点八信号撕得稀碎。主层以下所有监控都已失效，黑暗里盯紧拐角。',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '强热信号与神经电击项圈',
      zone: 'B1 收容区走廊',
      script: sanitizeDialogueAndHudText(
        '范斯，你那条走廊刚亮起巨大的热能峰值！不管潜伏在下面的是什么东西，它戴着每隔几秒就拉弧的神经项圈，而且普通铅弹根本打不穿它。别在窄通道硬拼火力，切断视线继续走。',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '低温气闸室求救信号',
      zone: 'B1 低温气闸入口',
      script: sanitizeDialogueAndHudText(
        '前方消毒气闸舱里传来微弱的应答脉冲，范斯。是罗斯托娃的实验室频段，压力密封圈撑不了多久了。你来决定，承包商，把她从气闸拉出来，还是舍弃舱壁直奔下层。',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '海上中继船位置暴露',
      zone: 'B1 08 / B1 10 出口走廊',
      script: sanitizeDialogueAndHudText(
        '听好，范斯。刚才暴风雨刚散开一道缝，神盾的岸基雷达就三角定位了我的中继船。我还能撑住九四点八直到午夜，再多一秒都会被干扰彻底切断。别在 B1 耗死。',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '进入地下 B2 低温研究区',
      zone: 'B2 01 地下 B2 入口',
      script: sanitizeDialogueAndHudText(
        '深层岩床快把我的船用天线信号切碎成雪花噪点了，范斯。整个地下 B2 层都是零下冷却管线，斯特林的执行档案服务器应该还在下面运转。防备寒霜，保持武器干燥。',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '强酸水渠与附室异动',
      zone: 'B2 07 / B2 08 区域',
      script: sanitizeDialogueAndHudText(
        '海浪正猛砸船壳，午夜窗口期飞快流逝，范斯。酸水渠和冰封安保附室附近有沉重的生物活动信号。在严寒里稳住呼吸，盯紧每一扇门。',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '总账握手确认与核心净化',
      zone: 'B2 12 / B2 13 反应堆区',
      script: sanitizeDialogueAndHudText(
        '船上的接收碟盘抓到斯特林总账的加密握手信号了，范斯！文件已经在九四点八频道排队上传，守住反应堆甲板等低温清洗锁死核心。要是中和剂失败，焚岛清洗也拦不住毒株流进大海。',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '加密数据包发送与通话结束',
      zone: 'B2 15 货运电梯井上升',
      script: sanitizeDialogueAndHudText(
        '货运铁笼动起来了，范斯！定向干扰快把我的桅杆扯断了，但加密爆发数据包正在冲出地平线。撑过那条竖井，在零点敲响前冲上码头。霸王通话完毕。',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '西温室求救载波截获',
      zone: '1F 05 西侧植物温室',
      script: sanitizeDialogueAndHudText(
        '等等，我在九四点八兆赫上收到来自西温室的实时求救载波。报上身份。罗斯托娃博士？听仔细了，我是海上中继霸王一号。海堤闸门十五分钟前已经锁死，午夜热能保险将在零点把整座岛化为玻璃。避开破裂的低温管线，继续向内推进。',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '遭克隆的低温授权日志',
      zone: '1F 07 医疗分诊湾',
      script: sanitizeDialogueAndHudText(
        '我在海上中继站也调出了同一批授权印戳，罗斯托娃博士。正午事故爆发几小时后，斯特林主管克隆了你的低温密钥。若想拿到自己从未签署人体试验的铁证，原始服务器日志就在地下 B2。',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '安保中心遇险承包商',
      zone: '1F 10 安保监控中心',
      script: sanitizeDialogueAndHudText(
        '闸门落下时载波穿透风暴杂音猛跳了一下，博士。我的热成像仪看到玻璃对面有一名外部承包商。他不是斯特林清道夫的人，按住火力，朝主中庭推进。',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // 第一幕',
      actLabel: '第一幕 // 1F 上层区',
      title: '主中庭电梯召回联锁',
      zone: '1F 04 主接待大厅',
      script: sanitizeDialogueAndHudText(
        '卷扬机遥测显示中央竖井轿厢已经停在地下 B1 层了，罗斯托娃博士。中庭控制台上的三徽章联锁刹住了制动器。去上层翼区找回缺失的徽章，把轿厢拉上来。',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '电梯召回并下潜至 B1 层',
      zone: '1F 04 主中庭电梯',
      script: sanitizeDialogueAndHudText(
        '召回指令生效了，你正降入地下 B1 层，博士。淹水的混凝土和海水干扰快把船上的九四点八频道撕裂了。踏过积水时放轻脚步，下面声音传得飞快。',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '朱利安 索恩生物项圈警报',
      zone: 'B1 收容区走廊',
      script: sanitizeDialogueAndHudText(
        '罗斯托娃博士，一个巨型热源刚闯进你的走廊！等等，神经项圈上的生物标签属于朱利安 索恩。无论他给自己注射了什么，你认识的那个人已经没了。立刻切断视线，别试图唤醒他。',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '低温气闸内受困应答器',
      zone: 'B1 低温气闸入口',
      script: sanitizeDialogueAndHudText(
        '前方消毒气闸内部有个被困的应答脉冲，罗斯托娃。是楼上那个叫范斯的承包商，里面的密封闸门撑不住了。你来定夺，博士：越权解锁拉他出来，或者别管舱壁直冲下层实验室。',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // 第二幕',
      actLabel: '第二幕 // 地下 B1 层',
      title: '海上中继船位置暴露',
      zone: 'B1 08 / B1 10 出口走廊',
      script: sanitizeDialogueAndHudText(
        '情况不妙，罗斯托娃。风暴刚裂开一道缝，神盾的岸基雷达就三角定位了我的中继船。九四点八频道我只能撑到午夜，之后定向干扰就会切断广播。咬紧牙关往下层货梯井推进。',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '地下 B2 档案库与服务器核心',
      zone: 'B2 01 地下 B2 入口',
      script: sanitizeDialogueAndHudText(
        '深层岩体把我的海上载波压成游丝了，博士。地下 B2 的零下管网压力还撑得住。你过去的低温档案室和斯特林的执行服务器都在这一层，在冰雾里小心移动。',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '酸水渠与安保附室热能扫描',
      zone: 'B2 07 / B2 08 区域',
      script: sanitizeDialogueAndHudText(
        '午夜时限飞快流逝，海上浪涛颠得厉害，罗斯托娃。我的热扫描显示强酸水渠和冰封安保附室附近动静极大。保持冷静与条理，防备冻雾，留意每道舱门。',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '举报硬盘与反应堆净化',
      zone: 'B2 04 / B2 13 反应堆区',
      script: sanitizeDialogueAndHudText(
        '船台天线锁定你加密的举报硬盘了，博士！在低温中和剂灌满生物反应堆核心期间守住反应堆甲板。隔离阀一旦落锁，立刻直奔货运前厅。',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // 第三幕',
      actLabel: '第三幕 // 地下 B2 层',
      title: '货运梯上升与霸王告别',
      zone: 'B2 15 货运电梯井上升',
      script: sanitizeDialogueAndHudText(
        '货运铁笼正在上升，艾琳娜！神盾干扰正猛轰船体，但你的举报硬盘和斯特林的总账此刻已经冲出地平线了。熬过这段竖井，赶在零点敲响前撤上码头。霸王通话完毕。',
      ),
    },
  },

  getIntroCutsceneScripts: ({
    operativeId,
    vanceStartClock,
    elenaStartClock,
    windowHrs,
  }) => {
    const elenaHoursLeft = Math.max(1, windowHrs - 1);
    const elenaWindowText = `${elenaHoursLeft}小时45分钟`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `九四点八兆赫频道发现未知载波，报上身份！[short] 海堤外闸已在 {cyan:${vanceStartClock}} 侦察一号突入南墙时触发锁闭。[beat] 当前时间 {cyan:${elenaStartClock}}，距离 {crimson:00:00:00 零时清洗} 只剩 {amber:${elenaWindowText}}。[short] 遥测显示那副守卫耳麦就在 {cyan:1F 05 西侧植物温室}：谁在发信号？`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `收到，罗斯托娃博士，我是海上霸王一号。[short] 一名尖兵比你早十五分钟突入，在严寒里保持警觉。[beat] 赶在午夜前推进到 {crimson:主中庭}，找出通往下层的竖井。`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `自动海堤闸门已经焊死，罗斯托娃博士，你唯一能走的出口是 {cyan:摇篮基地} 最底层的 {crimson:深层货梯井}。[short] 一名外部承包商比你早十五分钟破开南门，多留意死角。在 {crimson:00:00:00 零时} 前向 {crimson:主中庭} 推进！`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `侦察一号范斯，这里是海上中继船的 {cyan:霸王一号黑尔指挥官}，九四点八兆赫。[short] 风暴潮在 {cyan:${vanceStartClock}} 触发了自动海堤锁闭，距离 {crimson:00:00:00 零时} 还剩 {amber:${windowHrs} 真实小时}。[beat] 我在 {crimson:1F 01 南大门} 抓到你的信标：回报状况！`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `收到，范斯。[short] 继续向内推进，扫清接待翼区，别走暴露的悬空走道。[beat] 1F 以下所有设施监控都已断线，黑暗里盯紧拐角并压低声响。`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `自动海堤门已锁死，范斯，你离开这座岛唯一的出路就是在 {crimson:00:00:00 零时} 前赶到底部的 {crimson:深层货梯井}。[short] 在 1F 向内推进并找出下潜地下 B1 层的路线！`,
      ),
    };
  },

  getOverlordRadioIntelMap: ({
    operativeId,
    isNightmare,
    diffLabel,
    collarStunTxt,
    siegeSecTxt,
    activeStartClock,
    activeWindowTxt,
    airlockWaveSec,
  }) => {
    const isElena = operativeId === 'elena';
    const cs = isElena ? '罗斯托娃博士' : '范斯';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 温室' : 'TX 01 // 1F 01 南大门',
        title: `TX 01 海堤封锁接触 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 霸王一号海上中继船',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `截获来自西温室九四点八兆赫的实时求救载波，${cs}。[short] 时钟指向海堤锁死十五分钟后的 {cyan:${activeStartClock}}，留给你的窗口只有 {amber:${activeWindowTxt}}，届时热能保险会在 {crimson:00:00:00 午夜} 将 {crimson:摇篮基地} 化为玻璃。[beat] 避开破裂的低温管线，向内推进至底层的 {crimson:B2 15 货运电梯}。`
            : `霸王一号呼叫，九四点八兆赫，范斯。[short] 风暴潮刚在 {cyan:${activeStartClock}} 触发了你身后的自动海堤闸门。[beat] 在热能保险将整座岛玻璃化之前，你还有 {amber:${activeWindowTxt}} 直到 {crimson:00:00:00 午夜}。继续向内推进，别走悬空走道。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `黑尔指挥官 (TX 01)：海堤于 {cyan:${activeStartClock}} 前封死！避开 {cyan:1F 05} 冻管并在 {crimson:00:00:00} 前抵达 {crimson:B2 15}。`
            : `黑尔指挥官 (TX 01)：海堤闸门锁闭！在 {crimson:00:00:00} 热能保险触发前赶往 {crimson:B2 15 货梯井}。`,
        ),
        bullets: [
          {
            label: '午夜热能保险',
            richLine: sanitizeDialogueAndHudText(
              '热能保险将于 {crimson:00:00:00 午夜} 引爆，务必在全岛玻璃化前抵达 {crimson:B2 15 货运电梯}。',
            ),
          },
          {
            label: '风暴外围封锁',
            richLine: sanitizeDialogueAndHudText(
              '自动海堤闸门已锁死；继续向内推进并避开暴露在外的 {amber:悬空走道}。',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 中庭枢纽',
        title: `TX 02 中庭三徽章电梯 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 霸王一号海上中继船',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `信标显示你已进入 {cyan:1F 04 主中庭}，${cs}。[short] 卷扬遥测显示北侧 {crimson:B1 勤务电梯} 轿厢已经落在地下 B1 层，被 {cyan:三徽章基座} 锁死。[beat] 从 {crimson:1F 03 工具棚、1F 07 冷藏药房与 1F 09 书房} 找回 {crimson:太阳、月亮与星辰徽章}，解除联锁把梯笼拉上来。`
            : `信标显示你已进入 {cyan:1F 04 主中庭}，${cs}。[short] 设施图纸显示北侧 {crimson:B1 勤务电梯} 被 {cyan:三徽章基座} 夹紧锁定。[beat] 从 {crimson:1F 03 工具棚、1F 07 冷藏药房与 1F 09 书房} 找回 {crimson:太阳、月亮与星辰徽章} 来松开卷扬机卡钳。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? '黑尔指挥官 (TX 02)：将 {crimson:日、月、星徽章} 嵌入 {cyan:1F 04 基座} 召回 {crimson:B1 电梯}。'
            : '黑尔指挥官 (TX 02)：将 {cyan:1F 03、1F 07、1F 09} 的 {crimson:日、月、星徽章} 嵌入 {cyan:1F 04 基座}。',
        ),
        bullets: [
          {
            label: '中庭联锁基座',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? '将三枚 {crimson:创始人徽章} 嵌入 {cyan:1F 04 基座}，从地下 B1 召回 {crimson:电梯}。'
                : '将 {crimson:创始人徽章} 嵌入 {cyan:1F 04 基座} 以释放北侧竖井卡钳。',
            ),
          },
          {
            label: '上层翼区房间',
            richLine: sanitizeDialogueAndHudText(
              '搜索 {crimson:1F 03 工具棚、1F 07 药房与 1F 09 书房} 即可解封 {crimson:B1 电梯}。',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F 隔离主廊',
        title: `TX 03 分诊密码与军械库 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 霸王一号海上中继船',
        voiceScript: sanitizeDialogueAndHudText(
          `我在 {cyan:1F 隔离翼区} 抓到了你的载波，${cs}。[short] 东北角的 {cyan:1F 06 分诊储物柜} 存有备用装具与 {crimson:1F 11 军械库} 密码。[beat] 留意 {cyan:1F 10 安保室} 的监控画面，别把子弹浪费在 {amber:重甲防暴躯壳} 的正面钢板上。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 03)：获取 {cyan:1F 06} 密码开启 {crimson:1F 11 军械库}，别打 {amber:防暴躯壳正面护板}。',
        ),
        bullets: [
          {
            label: '军械库通道',
            richLine: sanitizeDialogueAndHudText(
              '破解 {cyan:1F 06 分诊储物柜} 即可解封 {crimson:1F 11 军械库} 及回程走廊。',
            ),
          },
          {
            label: '钢盾敌对目标',
            richLine: sanitizeDialogueAndHudText(
              '{amber:重甲防暴躯壳} 会用钢盾弹飞正面枪弹，请从侧后方包抄。',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 盲区中继',
        title: `TX 04 地下 B1 气闸求救警报 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 衰弱海事信号',
        voiceScript: sanitizeDialogueAndHudText(
          `你下到 {cyan:地下 B1 层} 了，${cs}，这里 {amber:所有设施摄像头都已断线}。[short] 地震传感器刚标出 {crimson:B1 01 消毒气闸} 内困着一名幸存者，舱室氧气正在下跌！[beat] 从 {crimson:B1 07 发电室的 400A 保险丝} 或隔壁 {cyan:B1 02 管道的锂电池} 引电过去。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 04)：用 {crimson:B1 07 400A 保险丝} 或 {cyan:B1 02 锂电池} 解封 {crimson:B1 01 气闸}。',
        ),
        bullets: [
          {
            label: '强行开启消毒气闸',
            richLine: sanitizeDialogueAndHudText(
              `用 {crimson:B1 07 400A 保险丝} 或 {cyan:B1 02 锂电池} (坚守 ${airlockWaveSec} 秒) 打开 {crimson:B1 01 气闸}。`,
            ),
          },
          {
            label: '暗房庇护区',
            richLine: sanitizeDialogueAndHudText(
              'B1 01 北侧的 {crimson:B1 03 摄影暗房} 依然对外隔绝威胁。',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 货梯双锁',
        title: `TX 05 发电机供电与低温门禁卡 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 衰弱海事信号',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `图纸显示 {crimson:B1 04 通往 B2 的货梯} 需要解除两道封锁，${cs}。[short] 在 {cyan:B1 07 发电大厅} 恢复 {cyan:480V 供电}，并将 {crimson:B1 06 停尸房胶卷} 放进 {cyan:B1 03 暗房} 冲洗以取得 {crimson:B1 10 金库的低温卡}。[beat] 若歌利亚把你逼进死角，留意 {amber:B1 07 的红色蒸汽阀}。`
            : `图纸显示 {crimson:B1 04 通往 B2 的货梯} 需要解除两道封锁，${cs}。[short] 在 {cyan:B1 07 发电大厅} 恢复 {cyan:480V 供电}，再从 {crimson:B1 05 解剖实验室} 取回 {crimson:低温门禁卡}。[beat] 放空 {amber:B1 07 红色蒸汽阀} 来震慑歌利亚，并查明 {cyan:B1 03} 胶卷上的 {crimson:.44 马格南} 保险柜密码。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? '黑尔指挥官 (TX 05)：{crimson:B2 电梯} 需 {cyan:B1 07 电力} 加 {crimson:B1 10 低温卡} (经由 {cyan:B1 03 显影})。'
            : '黑尔指挥官 (TX 05)：{crimson:B2 电梯} 需 {cyan:B1 07 电力} 加 {crimson:B1 05 低温卡}。用 {amber:蒸汽阀} 压制歌利亚。',
        ),
        bullets: [
          {
            label: 'B2 货梯双联锁',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? '以 {cyan:B1 07 480V 电力} 和 {crimson:B1 10 保险柜低温卡} 解封 {crimson:B1 04 货梯}。'
                : '以 {cyan:B1 07 480V 电力} 和 {crimson:B1 05 解剖室低温卡} 解封 {crimson:B1 04 货梯}。',
            ),
          },
          {
            label: '涡轮厅蒸汽阀',
            richLine: sanitizeDialogueAndHudText(
              '在 {cyan:B1 07} 泄放 {amber:红色蒸汽阀} 可震晕实验体 04 歌利亚。',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // 震动追踪警报',
        title: 'TX 06 生物典狱长神经项圈警告',
        frequencyLabel: '94.8 MHz // 优先震动脉冲',
        voiceScript: sanitizeDialogueAndHudText(
          `九四点八频道收到优先震动峰值，${cs}：{amber:沉重的军靴声} 正在扫荡地下 B1 层！[short] {amber:别再往躯干倾泻子弹}，那头 {amber:生物典狱长} 中弹瞬间就会封合普通伤口。[beat] 过载他的 {cyan:神经电击项圈} 可令其僵直 {cyan:${collarStunTxt} 秒}，或者退到掩体后灭掉灯光切断视线。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `黑尔指挥官 (TX 06)：{amber:典狱长瞬间愈合躯干枪伤}！过载 {cyan:项圈 (${collarStunTxt}秒)} 或退入 {crimson:B1 03 暗房}。`,
        ),
        bullets: [
          {
            label: '项圈过载窗口',
            richLine: sanitizeDialogueAndHudText(
              `电弧或强袭冲击 {amber:生物典狱长项圈} 可麻痹 {cyan:${collarStunTxt} 秒}。`,
            ),
          },
          {
            label: '熄灯隐蔽与掩体',
            richLine: sanitizeDialogueAndHudText(
              '在掩体后切断光束摆脱追踪，或退回 {crimson:B1 03 暗房}。',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 东手术翼区',
        title: `TX 07 积水走廊与神经手术室 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 地下声学警报',
        voiceScript: sanitizeDialogueAndHudText(
          `东侧手术翼区小心落脚，${cs}。[short] {amber:B1 11 走廊} 的积水走起来声响如雷，除非先去 {cyan:B1 08 泵房} 拧动 {cyan:排水阀轮}。[beat] 闯入 {crimson:B1 12 手术室} 前先从 {cyan:B1 13 准备室} 拿走 {cyan:震晕装备}，才能把搭档从 {amber:生物典狱长} 手里拖出来。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 07)：在 {cyan:B1 08} 排干 {amber:B1 11 积水}，进 {crimson:B1 12} 前先查 {cyan:B1 13} 的震晕装具。',
        ),
        bullets: [
          {
            label: '泵房排水阀',
            richLine: sanitizeDialogueAndHudText(
              '拧转 {cyan:B1 08 排水阀轮} 消除 {amber:B1 11 走廊} 暴露行踪的涉水声。',
            ),
          },
          {
            label: '手术室紧急介入',
            richLine: sanitizeDialogueAndHudText(
              '十秒内动用 {cyan:B1 13 闪光弹或过载电池} 即可在 {crimson:B1 12} 保住搭档无伤。',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 深层岩床',
        title: `TX 08 抵达地下 B2 简报 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 深层岩床噪波',
        voiceScript: sanitizeDialogueAndHudText(
          `穿过 {cyan:B2 01 货运平台} 上方的深层岩床，你的载波几乎听不清了，${cs}。[short] 在东侧船坞给电池补满，拉开连回 B1 04 的 {cyan:B2 02 应急梯}，进 {crimson:B2 03 维修宿营室} 喘口气。[beat] 跨过酸液水渠前先在 {cyan:B2 03 与 B2 04} 备妥 {amber:蓝草药和解毒凝胶}。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 08)：拉开 {cyan:B2 02 爬梯}，查看 {crimson:B2 03 宿营室} 并带足 {cyan:B2 04} 的 {amber:蓝草药}。',
        ),
        bullets: [
          {
            label: '梯井与东侧充能站',
            richLine: sanitizeDialogueAndHudText(
              '在 {cyan:B2 01} 补满电量，开启 {cyan:B2 02 爬梯} 连回 B1 04 并在 {crimson:B2 03} 休整。',
            ),
          },
          {
            label: '强酸水渠备品',
            richLine: sanitizeDialogueAndHudText(
              '摇下 B2 07 之前备好 {cyan:B2 03 与 B2 04} 的 {amber:蓝草药和解毒凝胶}。',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 低温室与水渠',
        title: `TX 09 低温中和剂与水渠吊桥 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 深层岩床噪波',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `{cyan:B2 05 低温实验室} 热敏传感器刚刚暴涨，${cs}！[short] 放开 {amber:四个冷却喷口} 冻住九头蛇，再将 {crimson:B2 08 基底} 与 {crimson:B2 09 提取物} 送入离心机。[beat] 摇动 {cyan:B2 07 吊桥} 横跨强酸排流时随身备好 {amber:蓝草药}。`
            : `{cyan:B2 05 低温实验室} 热敏传感器刚刚暴涨，${cs}！[short] 放开 {amber:四个冷却喷口} 冻住九头蛇，再将 {crimson:B2 04 基底} 与 {crimson:植物提取物} 合成 {crimson:低温中和剂}。[beat] 向东放下 {cyan:B2 07 强酸吊桥} 时带好 {amber:蓝草药}。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 09)：借 {amber:冷却喷口} 冻住九头蛇，在 {cyan:B2 05} 合成 {crimson:中和剂} 并摇下 {cyan:B2 07}。',
        ),
        bullets: [
          {
            label: '合成低温中和剂',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? '在 {cyan:B2 05 离心机} 混合 {crimson:B2 08 基底与 B2 09 提取物} 溶解 {crimson:B2 07 藤蔓}。'
                : '在 {cyan:B2 05 离心机} 混合 {crimson:B2 04 基底与 B2 05 提取物} 溶解 {crimson:B2 07 藤蔓}。',
            ),
          },
          {
            label: '吊桥强酸溢流',
            richLine: sanitizeDialogueAndHudText(
              '在 {cyan:B2 07 绞盘} 旁随身保留 {amber:蓝草药或解毒凝胶} 以应付强酸溅射灼伤。',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 反应堆核心',
        title: `TX 10 生物反应堆核心围攻战 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 紧急核心热遥测',
        voiceScript: sanitizeDialogueAndHudText(
          `核心温度已破红线，${cs}：在 {cyan:B2 10 控制桥} 解封防爆门并突入 {crimson:B2 13 生物反应堆核心}！[short] 将 {crimson:低温中和剂} 注入 {cyan:核心注入口} 并守住甲板 {cyan:${siegeSecTxt} 秒}。[beat] 瞄准 {amber:发光的赤红囊肿节点} 斩断核心触手，解除任何缠绕。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `黑尔指挥官 (TX 10)：向 {cyan:B2 13} 注入 {crimson:中和剂} ({cyan:${siegeSecTxt}秒}：切断 {amber:赤红囊肿节点})。`,
        ),
        bullets: [
          {
            label: '冻结母株病原体',
            richLine: sanitizeDialogueAndHudText(
              '向 {cyan:B2 13} 注入 {crimson:低温中和剂} 将粉碎 {crimson:B2 15} 上终极典狱长的甲壳。',
            ),
          },
          {
            label: '触手囊肿弱点',
            richLine: sanitizeDialogueAndHudText(
              '打击 {amber:发光赤红囊肿节点} 即可干净切断核心触手。',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 最后三十分钟',
        title: `TX 11 最后三十分钟警报 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 船台优先急电',
        voiceScript: sanitizeDialogueAndHudText(
          `九四点八频道优先急电，${cs}！[short] 岛上时钟刚刚跳到 {crimson:23:30:00}，距离 {crimson:00:00:00 零时} 只剩 {crimson:三十分钟}！[beat] {amber:地下 B2} 下方的等离子管路正冲破两千度。[short] 清空 {cyan:B2 13 核心}，拿下 {crimson:B2 12 总账}，立刻赶往 {crimson:B2 15 货运电梯}！`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 11)：时钟 {crimson:23:30:00} ({crimson:剩30分})！净化 {cyan:B2 13}，夺取 {crimson:B2 12 总账}，直奔 {crimson:B2 15}！',
        ),
        bullets: [
          {
            label: '距午夜仅三十分钟',
            richLine: sanitizeDialogueAndHudText(
              '到达 {crimson:00:00:00} 时，自动零时等离子体将把 {crimson:摇篮基地} 每一层化为玻璃。',
            ),
          },
          {
            label: '最终撤离清单',
            richLine: sanitizeDialogueAndHudText(
              '完成 {cyan:B2 13 净化}，夺取 {crimson:B2 12 总账}，登上 {crimson:B2 15 电梯}。',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 货运梯井',
        title: `TX 12 总账与最终升井决战 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 海上撤离链路',
        voiceScript: sanitizeDialogueAndHudText(
          `最后关头了，${cs}！[short] 务必带上 {cyan:B2 12 数据档案馆} 里的 {crimson:死灵创世纪总账}，绝不能让人掩盖今晚的一切，并顺手在 {crimson:B2 14} 补满弹药。[beat] 在 {crimson:B2 15 货运电梯} 上触发 {amber:四角电击塔} 压制终极典狱长，等 {crimson:天花板磁轨炮} 降落！`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '黑尔指挥官 (TX 12)：带走 {crimson:B2 12 总账}，在 {crimson:B2 15} 引爆 {amber:电击塔} 与 {crimson:天花板磁轨炮}！',
        ),
        bullets: [
          {
            label: '总账铁证',
            richLine: sanitizeDialogueAndHudText(
              '随身带出 {crimson:B2 12 总账} 将确保神盾无法掩埋这场疫情。',
            ),
          },
          {
            label: '货梯井终局',
            richLine: sanitizeDialogueAndHudText(
              '触发 {crimson:B2 15} 的 {amber:电击塔} 并释放 {crimson:天花板磁轨炮} 清空竖井。',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        '门从外面彻底焊死了。好吧，{crimson:丹尼尔}，你到底在哪儿？',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        '门从外面彻底焊死了。[short] 好吧，丹尼尔，你到底在哪儿？',
      ),
      titleBadge: '过场 01 // 1F 01 南大门',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        '通风口降落总算撑住了，那名守卫的 {cyan:94.8 MHz 对讲机} 连上了黑尔。等等……花槽旁有个 {cyan:碎裂的防暴面罩}，带子上印着 {amber:D. 范斯下士}。',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        '通风口降落总算撑住了，那名守卫的九四点八兆赫对讲机连上了黑尔。[short] 等等，花槽旁有个碎裂的防暴面罩，带子上印着丹尼尔 范斯下士。',
      ),
      titleBadge: '过场 01 // 1F 05 西侧植物温室',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        '{amber:正面重甲} 连机枪塔都打不动。得绕到它侧面。',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '正面重甲连机枪塔都打不动。[short] 得绕到它侧面。',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '胸前全是 {amber:厚重防暴装甲}。正面开枪几乎没用。',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '胸前全是厚重防暴装甲。[short] 正面开枪几乎没用。',
      ),
      titleBadge: '过场 02 // 1F 08 北隔离走廊',
    },
    scene_03_vance: [
      '举起手来！把双手举到我看得见的地方！',
      '别开枪！求你，我没带武器！看白大褂，我只是这里的研究员！',
      '罗斯托娃，低温翼区的。我叫范斯，受雇来善后撤离。别走主楼梯，我要下 B1 了。',
    ],
    scene_03_elena: [
      '等等，别开枪！我是低温翼区的艾琳娜 罗斯托娃博士！',
      '稳住呼吸，罗斯托娃。我叫范斯。把身后的门反锁好，压低身子。',
    ],
    scene_03_badge: '过场 03 // 1F 10 安保监控中心',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        '这下面的大楼监控全挂了，黑尔。我把 {cyan:胸前执法记录仪} 切进直播了。',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '这下面的大楼监控全挂了，黑尔。[short] 我把胸前执法记录仪切进直播了。',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '设施监控线路已经彻底切断。我现在把 {cyan:领口记录仪} 切入实时回传。',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '设施监控线路已经彻底切断。[short] 我现在把领口记录仪切入实时回传。',
      ),
      titleBadge: '过场 04 // B1 01 勤务电梯',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        '子弹全被他弹开了！快看他脖子上那个发光的 {cyan:电击项圈}。',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '子弹全被他弹开了！[short] 快看他脖子上那个发光的项圈。',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '朱利安……天哪。那个 {cyan:神经电击项圈} 是唯一还在牵制他的东西。',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '朱利安，天哪。[short] 那个神经电击项圈是唯一还在牵制他的东西。',
      ),
      titleBadge: '过场 05 // B1 01 观察玻璃',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}！退后！打他的 {cyan:项圈} 或者引开他的注意力！`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}！退后！[short] 打他的项圈或者引开他的注意力！`,
        ),
      titleBadge: '过场 06 // B1 12 神经手术室',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `你终于下来了，${call}！保持警惕，我会帮你标出 {amber:弱点} 并随时照看你的伤势。`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `你终于下来了，${call}！[short] 保持警惕，我会帮你标出弱点并随时照看你的伤势。`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `你可真够慢的，${call}。跟紧我，我替你守住侧翼。`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `你可真够慢的，${call}。[short] 跟紧我，我替你守住侧翼。`,
        ),
      titleBadge: '过场 07 // B2 01 货运降落平台',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        '我的腿被死死缠住了！快打碎触手上那个发光的 {crimson:赤红节点}！',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        '我的腿被死死缠住了！[short] 快打碎触手上那个发光的赤红节点！',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:中和剂} 已锁定！核心净化启动，守住这座平台！',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        '中和剂已锁定！[short] 核心净化启动，守住这座平台！',
      ),
      coreLockHud: '低温坏死中和剂已锁定 // 极寒冻雾正在席卷甲板！',
      titleBadge: '过场 08 // B2 13 生物反应堆核心',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        '他的外壳终于开始碎裂了！赶在 {crimson:午夜} 前结束这一切吧！',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        '他的外壳终于开始碎裂了！[short] 赶在午夜前结束这一切吧！',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        '{cyan:低温冷气} 把他的装甲冻裂了！到此为止了，大家伙！',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        '低温冷气把他的装甲冻裂了！[short] 到此为止了，大家伙！',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        '他的外壳没有冻结！死守电梯甲板直到冲出地表！',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        '他的外壳没有冻结！[short] 死守电梯甲板直到冲出地表！',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        '他的甲壳还在 {amber:不断再生}！撑过升井直到破开地表！',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        '他的甲壳还在再生！[short] 撑过升井直到破开地表！',
      ),
      hudBanner: '货运电梯正在上升 // 终极菌株正从上方逼近！',
      titleBadge: '过场 09 // B2 15 货运电梯',
    },
    b1AirlockBulkhead: {
      elenaRoute: '门卡死了，博士！别停下，快下到 B2 层去！',
      vanceRoute: '范斯，闸门掉下来了！别管我，快下到 B2 阻止斯特林！',
      titleBadge: 'B1 气闸 // 消毒隔离门封死',
    },
    b1AirlockTrust: {
      vanceRoute: [
        '你其实没必要打开那扇门……穿你这身制服的人大多会直接丢下我不管。',
        '警报拉响时，我弟弟丹尼尔就在第四扇区。我受够了丢下别人不管的日子，艾琳娜。跟紧点。',
      ],
      elenaRoute: [
        '我还以为自己要交代在里面了。穿白大褂的，你比看起来有种多了，博士。',
        '叫我艾琳娜。下面追杀我们的那个东西，曾经是我的导师朱利安 索恩……不收拾好我们捅出的篓子，我哪儿也不去。',
      ],
      titleBadge: 'B1 05 消毒气闸 // 建立信任',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `快往 B2 货运电梯冲，${callName}！他在蒸汽里看不见东西，快走！`,
      vanceRoute: (callName) =>
        `快往 B2 货运电梯撤，${callName}！我炸开了蒸汽管，趁他瞎着快走！`,
      titleBadge: '过场 B1 12 // 蒸汽管路掩护撤离',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `齿轮卡死在开启位了，${call}！快过桥，别回头！`,
      vanceRoute: (call) =>
        `吊桥锁死了……我跳不过去了，${call}。去把中和剂做完！`,
      titleBadge: '过场 B2 07 // 吊桥齿轮卡锁',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `把电梯上的那只怪物解决掉，${call}！快走！`,
      vanceRoute: (call) =>
        `快去货运电梯，${call}！我从里面把核心防爆门焊死！`,
      titleBadge: '过场 B2 13 // 封闭核心隔离阀',
    },
    b214Pact: {
      elenaRoute:
        '倒计时快归零了，艾琳娜。不管那条井道里有什么在等着我们，紧跟在我身后。我们要一起走出去。',
      vanceRoute:
        '核心已经净化，斯特林想掩盖的罪证也都在我们手里了，马库斯。最后一趟电梯了，这会儿可千万别逞强。',
      titleBadge: 'B2 14 冷却塔前厅 // 电梯前契约',
    },
    b208FrozenCorporal: {
      blackBox: '防爆门超控锁定！死守低温舱门，绝不能让它们靠近电梯！',
      elenaLine:
        '致丹尼尔，永远爱你的萨拉与莉莉……他从里面反锁了附室，才没让它们摸到电梯。安息吧，下士。我一定会把真相交到她们手上。',
      vanceLine:
        '连句告别的话都没留下来……就这么守着门直到严寒把你带走。吊坠我拿到了，丹尼。萨拉和莉莉会知道你做的一切。',
      partnerAfterElena: '谢谢你，艾琳娜……为了他，我们把这件事做完吧。',
      partnerAfterVance:
        '他从里面锁死了附室才拦住了去电梯的路，马库斯。我发誓一定会把真相带给萨拉和莉莉。',
      titleBadge: 'B2 08 极寒附室 // 丹尼尔 范斯下士',
    },
    b204StageOnePurge: {
      terminal: '一期病原体储存罐已销毁。高纯度低温中和剂催化剂合成完毕。',
      elenaLine:
        '引发这一切的配方上写着我的名字……现在，由它来亲手终结这一切。',
      vanceLine:
        '罗斯托娃的私人金库……她亲手烧毁了自己的样本，还把中和剂留在了这里。她从第一天起就在设法阻止这一切。',
      partnerAfterElena:
        '你没有一走了之，而是留下来收拾斯特林的烂摊子，艾琳娜。把催化剂带去核心吧。',
      partnerAfterVance:
        '谢谢你相信我，马库斯。去给核心注入中和剂，了结朱利安没做完的事吧。',
      titleBadge: 'B2 04 低温档案库 // 一期样本销毁',
    },
    defeat2c: {
      titleBadge: 'B2 // 搭档重伤掩护撤离',
      elenaCoverBurst:
        '我把它们逼退了，快走！我会撑着撤向安全通道！',
      vanceCoverBurst:
        '别停下来，继续往前冲！我已经封住后面的缺口了！',
      vanceReaction:
        '艾琳娜……这条线我守住了。我们在电梯口汇合。',
      elenaReaction:
        '马库斯……坚持住。我会了结这一切，然后带你出去。',
    },
    partnerCallNames: {
      elenaTrust: '艾琳娜',
      elenaGuarded: '罗斯托娃',
      elenaDoc: '博士',
      vanceTrust: '马库斯',
      vanceGuarded: '范斯',
    },
    introChoices: {
      vanceBreach: '大门外围已经沦陷，黑尔，工作人员全变异成生物躯壳了！[short] 正在突入摇篮基地，找到丹尼尔并打通撤离路线。',
      elenaBreach: '艾琳娜 罗斯托娃博士，在低温翼区！从花槽旁拿到了阵亡第四扇区守卫的 94.8 MHz 对讲机，丹尼尔 范斯下士曾在这里为我们守门。[short] 带着病毒学实验室徽章与生物扫描仪往主中庭推进。',
      vanceExtraction: '南防爆门被从外面彻底焊死了，黑尔！[short] 在零点零零零时之前给我画出撤离路线图。',
      elenaExtraction: '艾琳娜 罗斯托娃博士，在低温翼区！从温室通风管降落后捡到了守卫的 94.8 MHz 对讲机。[short] 隔离闸门封死了生物实验室，在零时之前给我一条逃出摇篮基地的路。',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: '物证回收：裂开的身份牌',
      bannerDetail: 'D. 范斯下士 // 第四扇区安保',
      voice: '第四扇区……刚好裂在名字正中间。他不可能是随手掉在这里的。',
    },
    f105VisorElena: {
      bannerTitle: '物证回收：碎裂防暴面罩',
      bannerDetail: '第四扇区战术电台 // D. 范斯下士',
      voice: '丹尼尔 范斯下士……天哪，面罩都碎了。为什么安保小队会在温室里交火？',
    },
    f107TrialVance:
      '艾琳娜 罗斯托娃博士……每一份生化武器试验记录上都有她的权限戳。她要么自己就脏了，要么就是被斯特林当成了替罪羊。',
    f107TrialElena:
      '不，等等……那是我的批次编号，我的电子签名。他们偷用了我的组织再生研究去做人体试验，却一直瞒着我……',
    b108BarricadeVance:
      '三个打空的弹匣排成弧形……还有莉莉的生日照片。撑住，丹尼。我答应过萨拉会带你回家的。',
    b108BarricadeElena:
      '他一个人守住整条走廊，好让我的团队来得及封锁下层大门……我只是个化学家，我从没要求任何人替我的研究去死。',
    b110DiagnosticVance:
      '索恩是故意把自己变成那个怪物的，只为了封死 B1 层……那老头一直在想办法把疫情锁在里面。',
    b110DiagnosticElena:
      '朱利安……你的心率在破口前猛烈飙升。你给自己注射制剂，只是为了把斯特林的突击队挡在我的金库外面。',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '弹药快见底了。手稳住，艾琳娜……每一发都别浪费。',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '只剩三发了……公司尽买些廉价破锁，黄铜子弹却永远不够用。',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '朱利安的神经系统已经完全压倒限制器了……千万别跟他正面硬拼。',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '那个神经项圈每隔几秒就在放电……避开他的视线。',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '温度骤降并不是因为断电……有人手动切换了低温管线。',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '舱壁是从里面被撑变形的。有什么大家伙想逃出来……哈出的白气已经糊住准星了。',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '脉搏稳定下来了。别停步，继续走。',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '一把年纪还要加这种班……继续走吧。',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: '我们已经拿到斯特林的总账了，艾琳娜。下面多耽搁一分钟，电梯撤离的余地就少一分。',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: '要是我把反应堆敞着不封死，马库斯，午夜一到病原体就会灌进大海。别废话了，快走。',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: '我们在下面纯粹是在烧时间，艾琳娜。清洗倒计时可不会等你的实验室。',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: '不先把那个核心中和掉，马库斯，这岛上谁也别想活着离开。继续走。',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: '穿白大褂的身手还行啊。刚才一点没发愣。',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: '我是研究低温遗传学的，马库斯。我最不会干的事就是冻在原地发愣。',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: '谢谢你把吊坠收好了，艾琳娜。萨拉有权知道真相。',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: '他为我的人争到了封死 B1 层的时间，马库斯。我们不会白白糟蹋这份牺牲。',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: '样本……不能让神盾……就这么埋掉它……',
    vanceBeat1: '不……不能这样结束……黑尔，把数据拿走……',
    elenaBeat2: '艾琳娜，回答我！罗斯托娃博士，能听见吗？生命信号彻底断了！',
    vanceBeat2: '范斯？范斯，回答！快回话！他的信号彻底消失了！',
    zeroHourAi:
      '设施时钟抵达零时 00:00:00 午夜。[beat] 对摇篮基地全设施执行热能灭菌清洗。[short] 全部生物信号已清除。',
    wardenAi: '生物典狱长指令执行完毕。[beat] 信号丢失……入侵者生命体征终止。',
    apexAi: '终极收容样本已激活。[beat] 信号丢失……宿主生命体征已成直线。',
    deepAi: '生物威胁已消除。[beat] 信号丢失……摇篮基地封锁继续维持。',
    causeLabels: {
      bio_husk: '生物躯壳 (蹒跚感染者)',
      blind_crawler: '盲眼爬行者 (听声伏击)',
      acid_spitter: '酸液喷吐者 (强酸腐蚀毒素)',
      armored_riot_husk: '重甲防暴躯壳 (防暴盾猛击)',
      bio_warden: '生物典狱长 (追踪猎手)',
      boss: '实验体 04 号：歌利亚',
      hydra: '植物九头蛇 (强酸巢穴首领)',
      apex: '终极生物典狱长 (完全解放)',
      zero_hour: '坏结局 C // 00:00:00 零时热能清洗',
    },
  },

  buildRelicContinuityParagraph: ({
    endingId,
    isElena,
    danielLocketRecovered,
    whistleblowerDriveRecovered,
  }) => {
    const isSurvivor =
      endingId === 'ending_01' ||
      endingId === 'ending_02' ||
      endingId === 'ending_03' ||
      endingId === 'ending_04' ||
      endingId === 'ending_05' ||
      endingId === 'ending_06';
    if (isSurvivor) {
      const locketClause = danielLocketRecovered
        ? '凭借从 B2 08 找回的刻字黄铜家庭吊坠，丹尼尔 范斯下士重获军人荣誉清白，吊坠与抚恤金也直接送到了萨拉与莉莉 范斯母女手中。'
        : isElena
          ? '在地下 B2 层深处，B2 08 附室中那名冻僵的第四扇区下士与他的家族遗物，依然被封在隔绝的热能舱壁之后。'
          : '遗落在冰冷的 B2 08 附室里的黄铜家庭吊坠，再也没能回到萨拉和莉莉 范斯手中。';
      const driveClause = whistleblowerDriveRecovered
        ? '与此同时，艾琳娜 罗斯托娃博士从 B2 04 带出的加密神盾举报硬盘在公开法庭上揭露了斯特林伪造临床试验签名的铁证，彻底洗清了艾琳娜的科研清白。'
        : '由于神盾举报硬盘仍遗留在 B2 04 低温档案库内，斯特林主管在一期临床试验文件上伪造艾琳娜签名的证据继续被掩埋在机密诉讼之中。';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return '在午夜热能清洗切断地下通讯前，霸王黑尔最后的 94.8 MHz 脉冲中继截获了丹尼尔 范斯下士的战衣黑匣子记录与艾琳娜的举报硬盘，将清白证明送往萨拉与莉莉 范斯，并曝光了斯特林的伪造签名。';
    }
    if (danielLocketRecovered) {
      return '在午夜清洗吞噬第 09 扇区前，霸王黑尔最后的 94.8 MHz 脉冲提取了丹尼尔 范斯下士的战衣记录与吊坠档案，为萨拉和莉莉恢复了他的名誉，而艾琳娜位于 B2 04 的举报硬盘仍未回收。';
    }
    if (whistleblowerDriveRecovered) {
      return '在午夜清洗吞噬第 09 扇区前，霸王黑尔最后的 94.8 MHz 中继将举报硬盘传出摇篮基地，曝光了斯特林的伪造授权，唯独丹尼尔 范斯的黄铜吊坠仍遗留在 B2 08。';
    }
    return '在午夜清洗切断 94.8 MHz 载波前，霸王黑尔的中继仅来得及保存残缺遥测数据：B2 08 的黄铜家庭吊坠与 B2 04 的神盾举报硬盘均未能带出第 09 扇区。';
  },

  getEndingContent: ({endingId, operativeId, partnerState}) => {
    const isElena = operativeId === 'elena';
    const opSpeaker = isElena ? 'ELENA' : 'VANCE';
    const partnerSpeaker = isElena ? 'VANCE' : 'ELENA';
    const partnerFullName = isElena ? '马库斯 范斯' : '艾琳娜 罗斯托娃博士';

    switch (endingId) {
      case 'ending_01':
        return {
          subtitleTagline:
            '坐标 北纬 78.4 度 东经 14.2 度 已确认 // 冰盖下姊妹基地：SITE 10',
          chronicleParagraphs: isElena
            ? [
                '当 B2 15 货运平台冲出海岸暴风雨的瞬间，艾琳娜 罗斯托娃博士与马库斯 范斯在铝热炸药将摇篮基地拖入大海前几秒，先后攀上一架被他们夺下的神盾撤离直升机。',
                '把三十份机密档案与 B2 12 死灵创世纪总账交叉关联后，罗斯托娃博士的生物扫描仪截获了即将熄灭的反应堆发出的最后一道窄波束：极地冰盖之下的 10 号基地已有四十八座生物反应堆同步苏醒。',
                '两人都没有掉头飞向安全港口。带着董事会的完整罪证与丹尼尔 范斯下士的身份牌，艾琳娜与马库斯侧翼切入北风，将北纬 78.4 度 东经 14.2 度锁定在航电系统上，誓将 10 号基地连根焚毁。',
              ]
            : [
                '在狂风暴雨中冲上沿海直升机停机坪，马库斯 范斯和艾琳娜 罗斯托娃抢先夺下神盾的撤离直升机，身后地下铝热炸药轰然将摇篮基地炸沉入大西洋波涛。',
                '机舱内，艾琳娜将 B2 12 总账接入她解密的三十份噩梦档案，截获了摇篮主脑发往北方冰架下姊妹基地的最后一次 94.8 MHz 握手信号：冰下 10 号基地的四十八座核心刚刚唤醒。',
                '检查好备弹匣并收紧弟弟丹尼尔的身份牌，范斯迎上罗斯托娃坚定的目光，拉杆迎着北极风暴转向北方。零时行动并未结束，而 10 号基地还不知道死神正在降临。',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '94.8 MHz 窄波束截获 // 来源：B2 档案上行链路',
              script:
                '终极生物典狱长已被消灭。[short] 正在通过极地中继将战斗模型奥米伽数据上传至冰下姊妹基地：{crimson:10 号基地，坐标北纬 78.4 度 东经 14.2 度}。',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `协同撤离 // ${partnerFullName}`,
              script: isElena
                ? '我们拿到了 {amber:总账} 和全部三十份机密档案，博士，你看雷达上的峰值！[short] 极地冰川下面有四十八座核心在 {cyan:10 号基地} 启动了！'
                : '马库斯，{amber:总账} 把三十份档案全部解密了！[short] 主脑刚刚唤醒了极地冰层下 {cyan:10 号基地} 的四十八座生物反应堆！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '真实协同结局 // 航向锁定：北纬 78.4 度 东经 14.2 度',
              script: isElena
                ? '黑尔指挥官还以为摇篮基地就是全部项目。[short] 稳住航向 {cyan:北纬 78.4 度}，马库斯，我们一起去终结 10 号基地。'
                : '丹尼尔就是为了警告我们这群混蛋才死的，艾琳娜。[short] 锁定 {cyan:北纬 78.4 度}，神盾先锋再也无处可躲了。',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            '单人噩梦档案集齐 // 孤身猎手直扑极地 10 号基地',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? '当负伤的马库斯 范斯通过 94.8 MHz 联络并乘救生艇先行撤离时，艾琳娜 罗斯托娃博士独自跛着脚走下 B2 15 货运平台，怀里死死抱紧未删改的总账与全部三十份噩梦档案。'
                  : '作为唯一活着走出摇篮基地战斗区的幸存者，艾琳娜 罗斯托娃博士顶着刺骨海雨踏出焦黑的 B2 15 平台，将 B2 12 总账和三十份机密档案紧紧护在破损的防护服内。',
                '厂房在身后塌陷之际，生物扫描仪解开了索恩博士最后的死手密电：摇篮基地只是为北纬 78.4 度 东经 14.2 度的极地 10 号基地校准参数的试验场。',
                '在湿滑的木码头上将总账加密镜像发往国际法庭后，艾琳娜独自消失在黎明前的浓雾里，手握足以亲手拆毁 10 号基地的全部配方。',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? '负伤的艾琳娜 罗斯托娃博士在 94.8 MHz 频道掩护下顺海岸线先行撤离，马库斯 范斯则带着 B2 12 总账与全部三十份机密档案独自走出了火海。'
                  : '地下爆破将摇篮基地埋入海面时，马库斯 范斯独自走上暴雨倾盆的木码头，成为唯一带出 B2 12 总账与全部三十份噩梦档案的生还者。',
                '战术平板闪烁着截获的极地信号：冰下 10 号基地（北纬 78.4 度 东经 14.2 度）的四十八座反应堆正在苏醒。',
                '以丹尼尔 范斯下士的名义将总账广播至全球监督渠道后，马库斯推上新弹匣，孤身没入北方风雪，亲自去猎杀 10 号基地。',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: '死手密电解锁 // 30 / 30 噩梦机密档案',
              script:
                '如果你已经找齐三十份记录与总账，请仔细听好。[beat] 摇篮基地只是试炼场，冰层之下还有四十八座生物反应堆在 {crimson:10 号基地，北纬 78.4 度} 等着你！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '真实单人结局 // 摇篮基地的幽灵',
              script: isElena
                ? '{amber:总账} 正在传向全世界，而 {cyan:10 号基地} 已经出现在我的扫描仪上。[short] 神盾先锋造出了这场噩梦，就由我亲手终结它。'
                : '{amber:总账} 刚在所有新闻网同步上线了，黑尔。[short] 坐标 {cyan:北纬 78.4 度} 已锁定，我这就去找 10 号基地。',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline: '码头破晓 // 双特工生还并公开死灵创世纪总账',
          chronicleParagraphs: [
            '清冷的金色晨光刺破大西洋海平线，马库斯 范斯与艾琳娜 罗斯托娃博士肩并肩走出 B2 15 货运电梯，身后冻结的摇篮基地在晨雾中静默冒烟。',
            '低温坏死中和剂已永久封死母株病原体，未删改的 B2 12 总账牢牢握在手中。赶在清理直升机升空前，两人把铁证通过卫星群发至全球媒体。',
            '正午未至，紧急搜查令便已突袭神盾先锋总部大楼，黑尔指挥官随即落网。两名幸存者并肩站在日光下，守护着无可辩驳的真相。',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `破晓协同撤离 // ${partnerFullName}`,
              script: isElena
                ? '太阳升到码头上空了，博士，{amber:死灵创世纪总账} 也刚刚传到百分之九十八……百分之百上传完成！'
                : '天亮了，马库斯，{amber:死灵创世纪总账} 已经发到全球每一家新闻编辑室了！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '优质协同结局 // 神盾先锋彻底败露',
              script: isElena
                ? '朱利安 索恩和丹尼尔 范斯不会被掩埋在黑箱里了。[short] 我们一起逃出来了，马库斯，世界终于知道了真相。'
                : '这下再也没有清理小队能洗白这件事了，博士。[short] 两个人活下来，一个真相，我们真做到了。',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline: '拂晓独行证人 // 独自公开全部总账罪证',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? '海湾晨雾缭绕，艾琳娜 罗斯托娃博士走出 B2 15 井道，通过 94.8 MHz 与沿着 B2 03 排洪道艰难撤出的负伤队友马库斯 范斯重新汇合。'
                  : '微凉的晨雾漫过寂静的海湾码头，艾琳娜 罗斯托娃博士独自踏出 B2 15 货运电梯，成为唯一步行逃出摇篮最深层的幸存者。',
                '她伤痕累累却依然死死护住怀里的 B2 12 总账。把便携发报机架在生锈的系船柱上，她将未经删改的账目全部发往国际生物伦理法庭。',
                '数小时后联邦执法队突袭神盾总部，公司股价崩盘，一名科学家的证词扳倒了一座黑暗帝国。',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? '灰金色晨曦照亮海边码头，马库斯 范斯迈出 B2 15 电梯，耳机里传来 94.8 MHz 上正在海岸南侧休养的艾琳娜博士如释重负的声音。'
                  : '灰金色晨曦照亮木码头，马库斯 范斯独自走出 B2 15 电梯，手心握着弟弟丹尼尔染血的身份牌和 B2 12 总账。',
                '母株已在几百吨岩层下彻底冰封。范斯把战术电台接上海岸公共紧急频道，一字不漏地播报了神盾先锋的全部黑金账簿。',
                '被当作弃子清道夫送进地狱的马库斯 范斯走进晨雾，成为亲手烧毁神盾董事会的唯一证人。',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '优质单人结局 // 拂晓独行证人',
              script: isElena
                ? '反应堆核心已经彻底冻死了，{amber:总账} 正在所有公开频道循环广播。[short] 代价几乎倾尽所有，但神盾先锋必须为摇篮基地偿债。'
                : '派我进来替他们擦屁股……[short] 结果 {amber:总账} 刚在全世界曝光了。安心睡吧，丹尼尔，全都结束了。',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline: '铭记牺牲的战友 // 传递以生命换来的真相',
          chronicleParagraphs: isElena
            ? [
                '血红朝霞铺满大西洋浪涛，艾琳娜 罗斯托娃博士独自跪在码头边缘，将马库斯 范斯焦黑的战术徽章摆在发报终端旁。',
                '在地下 B2 的绝境中，马库斯用自己的血肉之躯挡住了恐怖，只为替艾琳娜争取到冻结母株并带出 B2 12 总账的机会。',
                '上传进度条跳至百分之百时，全球新闻网同时炸开摇篮基地的头条。艾琳娜迎着早潮低声许诺：无论马库斯还是丹尼尔 范斯，绝不会被世人遗忘。',
              ]
            : [
                '血红朝阳染透海岸码头，马库斯 范斯把艾琳娜 罗斯托娃博士裂开的实验室胸牌轻轻放在战术电台旁边。',
                '在地下 B2 深处，艾琳娜放弃了自己唯一的生还窗口，硬生生为马库斯抢出冻结反应堆与携带总账撤离的时间。',
                '看着卫星进度条走满百分之百，范斯对着远方冒烟的海岬默默敬礼。她用性命换回了真相，神盾先锋将在日落前土崩瓦解。',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `英勇牺牲结局 // 致敬 ${partnerFullName}`,
              script: isElena
                ? '你在地下 B2 守住了防线，我才能回到地面，马库斯。[beat] {amber:死灵创世纪总账} 已经传遍全世界，誓言已兑现。'
                : '是你替我撕开了终结零时的缺口，艾琳娜。[beat] 你的 {amber:总账} 刚把董事会每个名字都钉上了耻辱柱，誓言已兑现。',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline: '人虽逃生却遗落 B2 12 铁证 // 神盾在灰烬中掩盖罪行',
          chronicleParagraphs: [
            '艾琳娜 罗斯托娃与马库斯 范斯冻结了反应堆并击碎了终极生物典狱长，艰难活着逃出沿海厂房，却两手空空地把 B2 12 死灵创世纪总账忘在了地下。',
            '四十分钟内，无编号的神盾黑鹰直升机封锁了整个半岛，销毁所有服务器备份，并对外宣布那只是一场海上工业溶剂火灾。',
            '保住了性命却拿不出任何加密铁证，两人在海湾对岸望着灰烬落进海面，心里清楚零时的幕后黑手已经在资助下一座秘密基地。',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '神盾先锋舆论控制 // 卷宗已封存',
              script:
                'B2 12 的所有光盘已被收容小队彻底焚毁。[short] 官方新闻通稿维持原案：{amber:工业溶剂意外起火，绝对没有任何生物因素}。',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '苦涩生还 // 无证的灰烬',
              script: isElena
                ? '我们活过了今晚，也拦住了病原体……[beat] 可没有 {crimson:B2 12 总账}，神盾先锋转眼就把所有罪行埋进了灰堆里。'
                : '我们是喘着气走出来了，博士……[beat] 可没带出 B2 12 的 {crimson:总账}，黑尔和那群董事局混蛋又全身而退了。',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline: 'B2 13 未经中和 // 病原体喷涌地表并触发空袭清洗',
          chronicleParagraphs: [
            '没有在 B2 13 注入低温坏死中和剂就强行顶开 B2 15 电梯门，幸存者刚跌上码头，一股赤绿相间的母株孢子巨柱便顺着电梯井喷向高空！',
            '地下沸腾的生物反应堆彻底掀翻沿海厂房的屋顶，逼得霸王指挥部以最高当量批准焦土行动。',
            '高空攻击机群撕裂云层呼啸俯冲，在海湾凄厉的防空警报声中，把整个码头、工厂与海岸线化作燃烧弹火海。',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '奥米伽级泄密警报 // B2 13 核心未中和！',
              script:
                '最高级别警报：B2 13 生物反应堆从未进行低温中和！[short] {crimson:检测到 09 号菌株孢子云突破地表电梯井}！',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '焦土行动 // 批准地表空袭',
              script:
                '病原体已经冲破厂房穹顶了！[beat] 所有打击编队解除武器保险：{crimson:用燃烧弹将整座码头与设施炸成白地}！',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline: '孤立无援亦无总账 // 迷雾码头遭清理小队灭口',
          chronicleParagraphs: [
            '独自一人拖着伤腿走出 B2 15 货运电梯，迎面是浓得化不开的海雾。既没有活着的搭档作证，手里也没有用来保命的 B2 12 总账。',
            '走到湿滑的木码头半途，六道来自消音冲锋枪的赤红激光瞄准线刺破浓雾，神盾先锋的清理小队从阴影中步步逼近。',
            '没有目击者相互印证，也没有预设的死手广播装置，霸王 01 下令将摇篮基地最后的活口抹除在漆黑潮水中。',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 清理突击队已包围码头',
              script: isElena
                ? '帮我们冻住反应堆干得漂亮，罗斯托娃博士。[beat] 可惜你偏偏 {crimson:一个人上来，手里还没有 B2 12 总账}。[short] 阿尔法小队，结案吧。'
                : '多谢你替我们把核心中和掉了，范斯。[beat] 偏偏你独自回到地面，手里 {crimson:半点 B2 12 筹码都没有}。[short] 清理小队阿尔法，抹掉最后一个目击者。',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline: '00:00:00 午夜钟声敲响 // 全设施热能灭菌清洗启动',
          chronicleParagraphs: [
            '摇篮基地每一条走廊墙上的数字时钟同时从 23:59:59 跳变为刺眼血红的 00:00:00 午夜。',
            '地下 B2 深处，摇篮主脑解除了所有安全锁并触发零时热能灭菌清洗：一道三千度的白炽等离子火墙沿着从 B2 到 1F 的所有竖井呼啸横扫。',
            '午夜之后仍困在地下迷宫里的特工，连同所有变异体与死灵创世纪计划的秘密，在沿海岩层下化作寂静玻璃。',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '设施时钟 00:00:00 午夜 // 零时清洗执行中',
              script:
                '设施时钟已抵达 {crimson:00:00:00 午夜}。[short] 正在对摇篮基地全部四十个区域执行自动零时热能灭菌清洗。',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 信号在热浪中彻底中断',
              script:
                '零时清洗引爆了……核心温度飙过三千度。[beat] 地下所有应答器全部变平。摇篮基地没了。',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline: '狗爪印暗门开启 // 幕后黑手竟然是好狗狗 09 号！',
          chronicleParagraphs: [
            '把温热的旧骨头钥匙插进 B2 12 数据档案馆服务器背后的狗爪印暗门，特工原本做好了迎接生化兵器的准备，推开门却撞进一间温馨的霓虹控制室！',
            '旋转椅上坐着一只戴着迷你像素墨镜和战术 DJ 耳机的毛茸茸柴犬，正拼命扳动双摇杆，操纵生物典狱长在监控里满场踩点，只为了保护 1F 02 微波炉里那碗热腾腾的狗粮！',
            '在一番富有外交精神的摸肚皮之后，特工陪着柴犬首席主管大摇大摆搭电梯撤离，留下黑尔指挥官目瞪口呆地取消了空袭。',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '结局 10 / 12 // B2 12 服务器控制台背后',
              script: isElena
                ? '等一下……B2 12 数据室暗门后面……[short] 难道一直是一只戴着小墨镜的柴犬在拉动生物典狱长的操纵杆吗？！'
                : '停火！B2 12 服务器机柜后面……[short] 一只戴战术耳机的柴犬一直在开高达式地操控生物典狱长？！',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: '骨头系统 v9.0 // 柴犬首席主管 [汪！]',
              script:
                '汪！汪汪！[short] 翻译：{amber:全基地封锁的踩点节奏都是为了保护我微波炉里那碗热狗粮而校准的}！[beat] 接受摸肚皮外交！',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 霸王彻底懵了',
              script:
                '指挥部，立刻中止焦土行动……[short] {cyan:柴犬首席主管} 的密级比整个董事会还高！',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline: '三枚星辰电容同步 // 99 号基地飞碟降下牵引光束！',
          chronicleParagraphs: [
            '当三枚发光星辰电容（分别来自 1F 05 蕨类植物、B1 06 停尸柜九号抽屉与 B2 08 冰封通风口）在 1F 04 中庭天窗下对齐时，一道和谐的青色光柱在 99.9 MHz 频道直冲云霄！',
            '一架九十年代风格的镀铬飞碟悬停在破碎玻璃穹顶上方，用零重力翠绿光束把马库斯 范斯、艾琳娜 罗斯托娃博士连同正礼貌挥手的生物典狱长一起吸上了半空。',
            '星际停火协议当场生效，三人一怪飘进 99 号基地母舰，开启了头等舱银河观光之旅。',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '副频段 99.9 MHz // 99 号基地飞碟牵引光束',
              script:
                '你们好，摇篮基地的地球人！[short] 正在把 {cyan:特工范斯、罗斯托娃博士和一位正在挥手致意的生物典狱长} 接引上轨道 99 号基地！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '结局 11 / 12 // 星际停战宣言',
              script: isElena
                ? '重力突然消失了，而且生物典狱长还在挥手打招呼！[short] 下一站：{violet:99 号基地母舰}！'
                : '总比坐 B2 货运电梯强多了！[short] 抓紧你的风衣，大个子，咱们去宇宙兜风了！',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline: '突破第四面墙 // 河内雨夜里的滴漏冰咖啡时光',
          chronicleParagraphs: [
            '按下 00 区内那枚发光的红色超控按钮后，摇篮基地的混凝土墙壁逐渐消融，镜头顺着温暖的 CRT 显示器缓缓拉远，回到河内雨夜的一张木桌前。',
            '键盘旁边，一只越南不锈钢滴漏壶正往炼乳里慢悠悠滴着浓香黑咖啡，暖黄的路灯透过满是雨滴的玻璃窗温柔闪烁。',
            '幕后演员休息室里，生物典狱长和生物躯壳们摘下工牌挂上衣架，和马库斯 范斯、艾琳娜 罗斯托娃碰杯喝着夜宵咖啡。感谢你发掘了死灵创世纪：零时行动的全部秘密！(@2026 由 MrLuke1618 开发。)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: '结局 12 / 12 // 建筑师的咖啡休息时间',
              script:
                '第四面墙超控已启动！[beat] 镜头离开 {cyan:摇篮基地}，回到 {amber:河内} 的雨夜书桌，CRT 屏幕旁正滴着一杯现冲越南滴漏咖啡。',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '演员休息室 // 下班小憩',
              script: isElena
                ? '看后台那儿：连生物典狱长都下班去喝半夜热咖啡了！[short] 连一颗孢子都看不到了。'
                : '连生物典狱长都在河内歇脚喝夜宵咖啡了！[short] 看来我们也确实该喘口气了。',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: '感谢游玩 // @2026 由 MrLuke1618 开发。',
              script:
                '感谢你攻克死灵创世纪：零时行动的每一条走廊、每一道谜题与全部秘密！[beat] {cyan:@2026 由 MrLuke1618 开发。}',
            },
          ],
        };
    }
  },
};
