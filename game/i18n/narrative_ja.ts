import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const JA_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: {
    HALE: 'オーバーロード 01 // ヘイル',
    OVERLORD_HALE: 'オーバーロード 01 // ヘイル',
    ELENA: 'ロストワ博士',
    ELENA_ROSTOVA: 'ロストワ博士',
    VANCE: 'マーカス ヴァンス',
    MARCUS_VANCE: 'マーカス ヴァンス',
    FACILITY_AI: 'クレイドル AI',
    SYSTEM_TERMINAL: 'クレイドル AI',
    ARIS_THORNE: 'ソーン博士',
    CHIEF_KOWALSKI: 'コワルスキー技師',
    GUARD_MERCER: '警備部隊',
    SUIT_BLACK_BOX: 'スーツ記録装置',
    VAULT_TERMINAL: '金庫端末',
    SHIBA_DOG: '柴犬ディレクター',
    ARCHITECT: '設計者',
    SYSTEM: 'クレイドル',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: '南ゲート突破と六時間パージ',
      zone: '1F 01 南防爆ゲート',
      script: sanitizeDialogueAndHudText(
        'こちら九四点八メガヘルツのオーバーロード ワンだ、ヴァンス。高潮でお前の背後の自動防潮ゲートが閉鎖された。深夜の熱安全装置が島全体をガラス化するまであと六時間だ。内部へ進み続けろ、吹きさらしのキャットウォークには出るな。',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: '第四セクター発信機のノイズ',
      zone: '1F 05 西植物温室',
      script: sanitizeDialogueAndHudText(
        '外礁にスコールが叩きつけてる、ヴァンス。スーツの搬送波が途切れかけだ。温室ウイングの方角から途絶えた第四セクターの発信機反応が来てる。上層階を捜索しつつ自動機銃座には近づくな。',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: 'ロストワ認証コードの照合',
      zone: '1F 07 医療トリアージ室',
      script: sanitizeDialogueAndHudText(
        '待て、ヴァンス。沖合の船の名簿でその認証印を照合した。ロストワ博士はこの秘密施設の主任低温生化学者だ。正午の封鎖から何時間も後に彼女のキーが使われてる。中でまだ息をしているか、スターリングが資格を流用したかだ。',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: '保安監視室の生体反応急増',
      zone: '1F 10 保安監視室',
      script: sanitizeDialogueAndHudText(
        '防爆シャッターが落ちた瞬間に電波が跳ねたな、ヴァンス。サーマルスコープが保安監視室の向こう側でもう一つの心拍を捉えた。ガラス越しがロストワなら正体が割れるまで警戒を解くな、メインアトリウムの縦坑へ向かえ。',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: '中央リフトで地下 B1 層へ降下',
      zone: '1F 04 中央アトリウムリフト',
      script: sanitizeDialogueAndHudText(
        '中央ホイストが浸水した封鎖デッキへ降りていくな、ヴァンス。鉄筋コンクリートと海水で船上の九四点八がズタズタだ。一階より下のカメラは全滅してる、暗闇の角に気をつけろ。',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: '高熱反応と神経ショック首輪',
      zone: 'B1 封鎖回廊',
      script: sanitizeDialogueAndHudText(
        'ヴァンス、お前の通路で凄まじい熱源反応が出た！下で徘徊してる奴は数秒おきに放電する神経首輪を着けて、並の鉛玉を跳ね返してる。狭い通路で撃ち合うな、視線を切って動き続けろ。',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: 'クライオエアロックの救難信号',
      zone: 'B1 クライオエアロック手前',
      script: sanitizeDialogueAndHudText(
        '前方の除染エアロック隔壁の奥から微弱な発信信号が来てる、ヴァンス。ロストワのラボ周波数だ、それに圧力シールが急速に抜け始めてる。請負人、お前が決めろ。ロックを解除して引き出すか、隔壁を捨てて下層デッキへ進むかだ。',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: '沖合中継船の逆探知',
      zone: 'B1 08 / B1 10 連絡通路',
      script: sanitizeDialogueAndHudText(
        'よく聞け、ヴァンス。スコールがわずかに晴れた隙にイージスの沿岸レーダーが俺の中継船を三角測量した。九四点八を開けておけるのは深夜零時まで、一秒も延ばせば妨害波で闇に落ちる。B1 で足止めを食らうな。',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '地下 B2 低温研究区への進入',
      zone: 'B2 01 地下 B2 入口',
      script: sanitizeDialogueAndHudText(
        '厚い岩盤のせいで船のアンテナが雑音まみれだ、ヴァンス。地下 B2 は全面が氷点下の冷却配管で、スターリングの役員記録サーバーもこの下でまだ回ってるはずだ。霜に気をつけて銃を濡らすな。',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '酸水路と別館付近の動き',
      zone: 'B2 07 / B2 08 区画',
      script: sanitizeDialogueAndHudText(
        '外はうねりが船体を叩きつけ、零時までの時間はもう残り少ないぞ、ヴァンス。酸水路と凍った保安別館の近くで重い生体反応を複数捕捉した。寒さの中でも呼吸を乱さず、すべての戸口に警戒しろ。',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '台帳の通信確立と炉心パージ',
      zone: 'B2 12 / B2 13 リアクター区画',
      script: sanitizeDialogueAndHudText(
        '船の受信皿がスターリング台帳の暗号ハンドシェイクを掴んだぞ、ヴァンス！九四点八で送信待機に入った、冷却パージが炉心を封じるまでリアクターデッキを守り抜け。中和剤が失敗すれば島焼き払いでも海への流出は止められん。',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '暗号化バースト送信完了',
      zone: 'B2 15 貨物エレベーター上昇中',
      script: sanitizeDialogueAndHudText(
        '貨物ケージが上がったな、ヴァンス！指向性ジャミングがマストを引き裂きそうだが、暗号バーストは今この瞬間水平線を越えて飛んでる。シャフトを生き延びて零時前に桟橋へ出ろ。オーバーロード、通信終了。',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: '西温室の救難搬送波を捕捉',
      zone: '1F 05 西植物温室',
      script: sanitizeDialogueAndHudText(
        '待て、西温室から九四点八メガヘルツの生きた救難搬送波をコピーしている。名乗れ。ロストワ博士か？よく聞け、俺は沖合中継のオーバーロード ワンだ。防潮壁は十五分前にロックされ、零時には熱安全装置が島全体をガラス化する。破裂した冷却管から離れて奥へ進め。',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: '複製された低温承認ログ',
      zone: '1F 07 医療トリアージ室',
      script: sanitizeDialogueAndHudText(
        '沖合の中継機でも同じ承認印を引いたぞ、ロストワ博士。正午の漏洩から数時間後にスターリング所長があなたの低温資格を複製したんだ。人体実験に署名していない確かな証拠が必要なら、生のサーバー記録は地下 B2 にある。',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: '保安監視室の独立請負人',
      zone: '1F 10 保安監視室',
      script: sanitizeDialogueAndHudText(
        'シャッターが落ちた時、嵐の雑音を突き抜けて電波が跳ねたぞ、博士。サーマルスコープがガラスの向こうに外部の請負人を捉えた。スターリングの掃除屋部隊じゃない、撃たずにメインアトリウムへ向かえ。',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // 第一幕',
      actLabel: '第一幕 // 1F 上層エリア',
      title: 'メインアトリウムリフト召還装置',
      zone: '1F 04 メインアトリウム',
      script: sanitizeDialogueAndHudText(
        'ホイスト計器では中央縦坑のケージがすでに地下 B1 へ降りている、ロストワ博士。アトリウム操作盤の三紋章連動装置がブレーキをロックしている。上層ウイングから欠けた紋章を回収してケージを引き上げろ。',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: 'リフト召還と地下 B1 への降下',
      zone: '1F 04 中央アトリウムリフト',
      script: sanitizeDialogueAndHudText(
        'ホイストの呼び戻しが利いて地下 B1 へ降りているな、博士。浸水したコンクリートと海水の干渉で船の九四点八がずたずただ。溜まった水の中では足音を殺せ、下は音がよく響くぞ。',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: 'ジュリアン ソーン生体首輪警報',
      zone: 'B1 封鎖回廊',
      script: sanitizeDialogueAndHudText(
        'ロストワ博士、巨大な熱源が今お前の通路に入ったぞ！待て、神経首輪の認証タグはジュリアン ソーンのものだ。自分に何を打ったにせよ、あなたの知る人間はもう残っていない。視線を切れ、接触しようとするな。',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: 'クライオエアロック内の孤立信号',
      zone: 'B1 クライオエアロック手前',
      script: sanitizeDialogueAndHudText(
        '前方の除染エアロック内に閉じ込められた信号があるぞ、ロストワ。上の階にいた請負人のヴァンスだ、しかも内側のシールが崩れかけてる。博士、お前が選べ。ロックを解除して引き出すか、隔壁を残して下層ラボへ急ぐかだ。',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // 第二幕',
      actLabel: '第二幕 // 地下 B1 層',
      title: '沖合中継船の逆探知',
      zone: 'B1 08 / B1 10 連絡通路',
      script: sanitizeDialogueAndHudText(
        'まずい通信状況だ、ロストワ。スコールが切れた隙にイージスの沿岸レーダーが俺の中継船を特定した。指向性ジャミングで断たれる深夜零時までしか九四点八を開けておけん。下層の貨物シャフトへ突き進め。',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '地下 B2 保管庫とサーバーコア',
      zone: 'B2 01 地下 B2 入口',
      script: sanitizeDialogueAndHudText(
        '厚い岩盤が船の搬送波をささやき声まで押し潰してるぞ、博士。地下 B2 の氷点下配管圧はまだ保っている。あなたの古いクライオ保管庫もスターリングの役員サーバーもこのフロアだ。霜の中で慎重に動け。',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '酸水路と保安別館の熱走査',
      zone: 'B2 07 / B2 08 区画',
      script: sanitizeDialogueAndHudText(
        '零時の期限が削られ、沖合の海も激しく荒れてるぞ、ロストワ。熱走査では酸水路と凍った保安別館付近で重い動きが続く。手順を崩さず冷霧とすべての隔壁を警戒しろ。',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '内部告発ドライブと炉心パージ',
      zone: 'B2 04 / B2 13 リアクター区画',
      script: sanitizeDialogueAndHudText(
        '船の受信皿がお前の暗号化内部告発ドライブをロックしたぞ、博士！低温中和剤がバイオリアクター炉心を満たすまでデッキを守り抜け。封鎖弁が閉じたら直ちに貨物前室へ向かえ。',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // 第三幕',
      actLabel: '第三幕 // 地下 B2 層',
      title: '貨物エレベーター上昇と交信終了',
      zone: 'B2 15 貨物エレベーター上昇中',
      script: sanitizeDialogueAndHudText(
        '貨物ケージが上昇中だ、エレナ！イージスの妨害波が船体を叩いてるが、お前の告発ドライブとスターリングの台帳は今まさに水平線を越えて外へ抜けた。リフトシャフトを生き延びて零時前に桟橋を抜けろ。オーバーロード、通信終了。',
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
    const elenaWindowText = `${elenaHoursLeft}時間45分`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `94.8 MHz に正体不明の搬送波を検知、名乗れ！[short] リーコン 01 が南壁を突破した {cyan:${vanceStartClock}} に外周防潮ゲートが閉鎖された。[beat] 現在時刻 {cyan:${elenaStartClock}}、{crimson:00:00:00 ゼロアワー} まで残り {amber:${elenaWindowText}}。[short] 位置測定では {cyan:1F 05 西植物温室} の警備無線のようだ：誰が送信している？`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `了解だ、ロストワ博士。沖合のオーバーロード ワンだ。[short] 尖兵が一人十五分先に潜入している、寒さの中で警戒を保つんだ。[beat] 深夜零時前に {crimson:メインアトリウム} を目指し、下層へ降りる縦坑を探せ。`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `自動防潮壁は完全に閉鎖された、ロストワ博士。開いている出口は {cyan:クレイドル} 最深部の {crimson:貨物シャフト} だけだ。[short] 外部の請負人が十五分前に南ゲートから入っている、角に気をつけろ。{crimson:00:00:00 ゼロアワー} 前に {crimson:メインアトリウム} へ向かえ！`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `リーコン 01 ヴァンス、こちら沖合中継船の {cyan:オーバーロード ワン ヘイル司令官}、94.8 MHz だ。[short] 高潮で {cyan:${vanceStartClock}} に自動防潮ゲートが閉鎖され、{crimson:00:00:00 ゼロアワー} まで実時間 {amber:${windowHrs} 時間} だ。[beat] {crimson:1F 01 南ゲート} でビーコンを確認した、状況を報告しろ！`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `了解だ、ヴァンス。[short] 内部へ進み続け、受付棟を掃討して吹きさらしのキャットウォークは避けろ。[beat] 1F より下は施設カメラが全滅している、暗闇では角と物音に気をつけろ。`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `自動防潮ゲートは完全に閉じられた、ヴァンス。この島を出る道は {crimson:00:00:00 ゼロアワー} 前に最深部の {crimson:貨物シャフト} を上がるだけだ。[short] 1F の奥へ進み、地下 B1 へ降りる経路を見つけろ！`,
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
    const cs = isElena ? 'ロストワ博士' : 'ヴァンス';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 温室' : 'TX 01 // 1F 01 南ゲート',
        title: `TX 01 防潮壁封鎖コンタクト [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // オーバーロード ワン 沖合中継船',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `西温室から九四点八メガヘルツの救難搬送波を受信中、${cs}。[short] 時計は防潮壁閉鎖から十五分後の {cyan:${activeStartClock}}、{crimson:00:00:00 深夜零時} に熱安全装置が {crimson:クレイドル} をガラス化するまで残り {amber:${activeWindowTxt}} だ。[beat] 破裂した冷却管から離れて奥へ進み、{crimson:B2 15 貨物エレベーター} を目指せ。`
            : `こちら九四点八メガヘルツのオーバーロード ワンだ、ヴァンス。[short] 高潮でお前の背後の自動防潮ゲートが {cyan:${activeStartClock}} に閉鎖された。[beat] 熱安全装置が島全体をガラス化する {crimson:00:00:00 深夜零時} まで残り {amber:${activeWindowTxt}} だ。内部へ進み続けろ、キャットウォークには出るな。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `ヘイル司令官 (TX 01)：{cyan:${activeStartClock}} 以降防潮壁封鎖！{cyan:1F 05} 冷却管を離れ {crimson:00:00:00} 前に {crimson:B2 15} へ。`
            : `ヘイル司令官 (TX 01)：防潮ゲート閉鎖！{crimson:00:00:00} の熱安全装置作動前に {crimson:B2 15 貨物シャフト} へ到達せよ。`,
        ),
        bullets: [
          {
            label: '深夜零時の熱安全装置',
            richLine: sanitizeDialogueAndHudText(
              '熱安全装置が {crimson:00:00:00 深夜零時} に発動する。島がガラス化する前に {crimson:B2 15 貨物リフト} へ到達せよ。',
            ),
          },
          {
            label: '暴風雨による外周封鎖',
            richLine: sanitizeDialogueAndHudText(
              '自動防潮ゲートは閉鎖済みだ。内部へ進み、吹きさらしの {amber:キャットウォーク} を避けろ。',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 アトリウム',
        title: `TX 02 アトリウム三紋章リフト [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // オーバーロード ワン 沖合中継船',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `ビーコンが {cyan:1F 04 メインアトリウム} に入った、${cs}。[short] ホイスト計器では北側の {crimson:B1 勤務リフト} ケージがすでに B1 へ降りており、{cyan:三紋章台座} で固定されている。[beat] {crimson:1F 03 道具小屋、1F 07 低温薬品庫、1F 09 書斎} から {crimson:太陽・月・星の紋章} を回収し、連動ロックを解除して引き上げろ。`
            : `ビーコンが {cyan:1F 04 メインアトリウム} に入った、${cs}。[short] 施設図面では北側の {crimson:B1 勤務リフト} が {cyan:三紋章台座} にクランプされている。[beat] {crimson:1F 03 道具小屋、1F 07 低温薬品庫、1F 09 書斎} から {crimson:太陽・月・星の紋章} を回収し、クランプを解除しろ。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? 'ヘイル司令官 (TX 02)：{crimson:日・月・星の紋章} を {cyan:1F 04 台座} に嵌め {crimson:B1 リフト} を 1F へ呼び戻せ。'
            : 'ヘイル司令官 (TX 02)：{cyan:1F 03、1F 07、1F 09} の {crimson:日・月・星の紋章} を {cyan:1F 04 台座} に嵌めろ。',
        ),
        bullets: [
          {
            label: 'アトリウム連動台座',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? '三つの {crimson:創設者紋章} を {cyan:1F 04 台座} に嵌めて B1 から {crimson:リフト} を呼び戻せ。'
                : '{crimson:創設者紋章} を {cyan:1F 04 台座} に嵌めて北縦坑のクランプを解除しろ。',
            ),
          },
          {
            label: '上層ウイング区画',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:1F 03 道具小屋、1F 07 薬品庫、1F 09 書斎} を捜索して {crimson:B1 リフト} を開放せよ。',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F 北隔離回廊',
        title: `TX 03 医療暗号と武器保管庫 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // オーバーロード ワン 沖合中継船',
        voiceScript: sanitizeDialogueAndHudText(
          `{cyan:1F 隔離ウイング} で搬送波を受信中、${cs}。[short] 北東の {cyan:1F 06 医療ロッカー} に予備装備と {crimson:1F 11 武器庫} の暗号がある。[beat] {cyan:1F 10 保安監視室} の映像を確認しつつ、{amber:重装ライオットハスク} の正面装甲板に弾を無駄打ちするな。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 03)：{cyan:1F 06} の暗号で {crimson:1F 11 武器庫} を開け、{amber:ライオットハスクの正面装甲} を避けろ。',
        ),
        bullets: [
          {
            label: '武器保管庫アクセス',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:1F 06 ロッカー} を解読して {crimson:1F 11 武器庫} と帰還用通路を開通させろ。',
            ),
          },
          {
            label: '防弾盾の敵対個体',
            richLine: sanitizeDialogueAndHudText(
              '{amber:重装ライオットハスク} は正面弾を鋼鉄盾で弾く。背後や側面に回り込め。',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 盲目中継',
        title: `TX 04 地下 B1 エアロック緊急警報 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 減衰海事信号',
        voiceScript: sanitizeDialogueAndHudText(
          `{cyan:地下 B1 層} へ降りたな、${cs}。ここは {amber:施設カメラが全滅} している。[short] 地震計が {crimson:B1 01 除染エアロック} 内の生存者を捉えたが、室内の酸素が急速に減っている！[beat] {crimson:B1 07 発電室の 400A ヒューズ} か隣室 {cyan:B1 02 ダクトのリチウム電池} から電力を回せ。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 04)：{crimson:B1 07 ヒューズ} か {cyan:B1 02 電池} で {crimson:B1 01 エアロック} を開放せよ。',
        ),
        bullets: [
          {
            label: '除染エアロック突破',
            richLine: sanitizeDialogueAndHudText(
              `{crimson:B1 07 400A ヒューズ} または {cyan:B1 02 電池} (${airlockWaveSec}秒耐久) で {crimson:B1 01} を開け。`,
            ),
          },
          {
            label: '写真暗室の遮蔽',
            richLine: sanitizeDialogueAndHudText(
              'B1 01 北側の {crimson:B1 03 写真暗室} は敵対個体から遮断されたままだ。',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 貨物ロック',
        title: `TX 05 発電機電力と冷凍カード [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 減衰海事信号',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `図面では {crimson:B1 04 の B2 行き貨物リフト} に二重ロックがある、${cs}。[short] {cyan:B1 07 発電室} で {cyan:480V 電力} を復旧し、{crimson:B1 06 霊安室のフィルム} を {cyan:B1 03 暗室} で現像して {crimson:B1 10 金庫のクライオカード} へ到達しろ。[beat] ゴリアテに追い詰められたら {amber:B1 07 の赤い蒸気バルブ} を見逃すな。`
            : `図面では {crimson:B1 04 の B2 行き貨物リフト} に二重ロックがある、${cs}。[short] {cyan:B1 07 発電室} で {cyan:480V 電力} を復旧し、{crimson:B1 05 検死ラボ} の {crimson:クライオカード} を回収しろ。[beat] ゴリアテには {amber:B1 07 の赤い蒸気バルブ} を使い、{cyan:B1 03} フィルムで {crimson:.44 マグナム} 金庫暗号を調べろ。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? 'ヘイル司令官 (TX 05)：{crimson:B2 リフト} には {cyan:B1 07 電力} と {cyan:B1 03 現像} 経由の {crimson:B1 10 カード} が必要。'
            : 'ヘイル司令官 (TX 05)：{crimson:B2 リフト} には {cyan:B1 07 電力} と {crimson:B1 05 カード} が必要。ゴリアテには {amber:蒸気バルブ}。',
        ),
        bullets: [
          {
            label: 'B2 リフト二重ロック',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? '{cyan:B1 07 480V 電力} と {crimson:B1 10 金庫のクライオカード} で {crimson:B1 04 リフト} を解錠。'
                : '{cyan:B1 07 480V 電力} と {crimson:B1 05 検死室のクライオカード} で {crimson:B1 04 リフト} を解錠。',
            ),
          },
          {
            label: 'タービン室の蒸気バルブ',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B1 07} 内の {amber:赤い蒸気バルブ} を解放して実験体 04 ゴリアテを怯ませろ。',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // 振動追跡警報',
        title: 'TX 06 バイオウォーデン神経首輪警報',
        frequencyLabel: '94.8 MHz // 緊急振動バースト',
        voiceScript: sanitizeDialogueAndHudText(
          `九四点八への優先振動スパイクだ、${cs}：{amber:重いブーツの足音} が地下 B1 を掃討している！[short] {amber:胴体撃ちの撃ち合いはやめろ}、あの {amber:バイオウォーデン} は通常銃創を即座に塞ぐ。[beat] {cyan:神経ショック首輪} を過負荷に追い込めば {cyan:${collarStunTxt} 秒} 硬直する。あるいは遮蔽物の陰でライトを落とし視線を切れ。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `ヘイル司令官 (TX 06)：{amber:ウォーデンは胴撃ちを回復する}！{cyan:首輪 (${collarStunTxt}秒)} を過負荷にするか {crimson:B1 03 暗室} へ退避せよ。`,
        ),
        bullets: [
          {
            label: '首輪過負荷ウィンドウ',
            richLine: sanitizeDialogueAndHudText(
              `電撃や精密弾で {amber:ウォーデンの首輪} を {cyan:${collarStunTxt} 秒} 停止させろ。`,
            ),
          },
          {
            label: '光源遮断と遮蔽',
            richLine: sanitizeDialogueAndHudText(
              '遮蔽の陰で光を落として視線を切るか、{crimson:B1 03 暗室} へ後退せよ。',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 東手術ウイング',
        title: `TX 07 浸水回廊と手術室 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 地下音響警報',
        voiceScript: sanitizeDialogueAndHudText(
          `東側の手術ウイングは足元に気をつけろ、${cs}。[short] {amber:B1 11 回廊} の水溜まりは {cyan:B1 08 ポンプ室の排水バルブホイール} を回さない限り雷のように響く。[beat] {crimson:B1 12 手術室} へ突入する前に {cyan:B1 13 準備室} の {cyan:スタン装備} を確保しておけば、{amber:バイオウォーデン} から相棒を引き剥がせる。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 07)：{cyan:B1 08} で {amber:B1 11 を排水} し、{crimson:B1 12} 前に {cyan:B1 13} のスタン装備を確認せよ。',
        ),
        bullets: [
          {
            label: '排水バルブ解放',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B1 08 排水ホイール} を回して {amber:B1 11 回廊} の水音を消せ。',
            ),
          },
          {
            label: '手術室の緊急介入',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:B1 12} 内で 10 秒以内に {cyan:B1 13 閃光弾かスタンセル} を使い無傷で救出せよ。',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 深層岩盤',
        title: `TX 08 地下 B2 到着報告 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 深層岩盤ノイズ',
        voiceScript: sanitizeDialogueAndHudText(
          `{cyan:B2 01 発着場} の厚い岩盤越しで搬送波がギリギリだ、${cs}。[short] 東側ドックで電池を補充し、B1 04 へ戻る {cyan:B2 02 ハシゴ縦坑} の掛け金を外して {crimson:B2 03 保守宿直室} で一息入れろ。[beat] 酸水路を渡る前に {cyan:B2 03 と B2 04} で {amber:青ハーブと解毒ジェル} を揃えておけ。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 08)：{cyan:B2 02 ハシゴ} を外し {crimson:B2 03} を確認、{cyan:B2 04} の {amber:青ハーブ} を携行せよ。',
        ),
        bullets: [
          {
            label: 'ハシゴ縦坑とドック',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 01} で電池補充、{cyan:B2 02 ハシゴ} で B1 04 へ連結し {crimson:B2 03} を拠点化。',
            ),
          },
          {
            label: '酸水路への備え',
            richLine: sanitizeDialogueAndHudText(
              'B2 07 を回す前に {cyan:B2 03 と B2 04} で {amber:青ハーブと解毒ジェル} を確保せよ。',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 低温ラボと酸水路',
        title: `TX 09 低温中和剤と跳ね橋 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 深層岩盤ノイズ',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `{cyan:B2 05 低温ラボ} で熱スコープが急上昇した、${cs}！[short] {amber:四つの冷却ベント} を開いてヒドラを凍結させ、遠心分離機で {crimson:B2 08 基材} と {crimson:B2 09 抽出液} を調合しろ。[beat] 酸の排水路上で {cyan:B2 07 跳ね橋} を回す時は {amber:青ハーブ} を手元に置け。`
            : `{cyan:B2 05 低温ラボ} で熱スコープが急上昇した、${cs}！[short] {amber:四つの冷却ベント} を開いてヒドラを凍結させ、{crimson:B2 04 基材} と {crimson:植物抽出液} から {crimson:低温中和剤} を精製しろ。[beat] 東へ {cyan:B2 07 酸跳ね橋} を下ろす時は {amber:青ハーブ} を忘れるな。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 09)：{amber:冷却ベント} でヒドラを凍らせ {cyan:B2 05} で {crimson:中和剤} を精製、{cyan:B2 07} を下ろせ。',
        ),
        bullets: [
          {
            label: '低温中和剤の精製',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? '{cyan:B2 05 遠心分離機} で {crimson:B2 08 基材と B2 09 抽出液} を合成し {crimson:B2 07 の蔓} を溶かせ。'
                : '{cyan:B2 05 遠心分離機} で {crimson:B2 04 基材と B2 05 抽出液} を合成し {crimson:B2 07 の蔓} を溶かせ。',
            ),
          },
          {
            label: '跳ね橋の酸飛散',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 07 クランク} での強酸飛沫に備え {amber:青ハーブか解毒ジェル} を携行せよ。',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 リアクター炉心',
        title: `TX 10 バイオリアクター炉心防衛戦 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 緊急炉心熱テレメトリ',
        voiceScript: sanitizeDialogueAndHudText(
          `炉心温度がレッドラインだ、${cs}：{cyan:B2 10 制御ブリッジ} で隔壁を解錠し {crimson:B2 13 バイオリアクター炉心} へ進め！[short] {cyan:炉心注入口} へ {crimson:低温中和剤} を注入して {cyan:${siegeSecTxt} 秒} デッキを死守しろ。[beat] {amber:赤く光る嚢胞ノード} を狙えば触手を絶って拘束も断ち切れる。`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `ヘイル司令官 (TX 10)：{cyan:B2 13} に {crimson:中和剤} 注入 ({cyan:${siegeSecTxt}秒}：{amber:赤い嚢胞ノード} を断て)。`,
        ),
        bullets: [
          {
            label: 'マザー株の凍結',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 13} で {crimson:低温中和剤} を注入すれば {crimson:B2 15} のエイペックスの甲殻が砕ける。',
            ),
          },
          {
            label: '触手嚢胞の弱点',
            richLine: sanitizeDialogueAndHudText(
              '{amber:赤く光る嚢胞ノード} を叩けば炉心触手を一撃で断ち切れる。',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 残り三十分',
        title: `TX 11 最終三十分警報 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 沖合優先緊急電',
        voiceScript: sanitizeDialogueAndHudText(
          `九四点八への優先緊急電だ、${cs}！[short] 島の時計が {crimson:23:30:00} を打った、{crimson:00:00:00 ゼロアワー} まで残り {crimson:三十分} だ！[beat] {amber:地下 B2} 下部のプラズマ配管は二千度を突破してる。[short] {cyan:B2 13 炉心} を浄化し、{crimson:B2 12 総台帳} を確保して、今すぐ {crimson:B2 15 貨物エレベーター} へ向かえ！`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 11)：現在 {crimson:23:30:00} ({crimson:残30分})！{cyan:B2 13} をパージし {crimson:B2 12 台帳} を持って {crimson:B2 15} へ！',
        ),
        bullets: [
          {
            label: '深夜零時まで三十分',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:00:00:00} と同時にゼロアワーの自動プラズマが {crimson:クレイドル} 全階層をガラス化する。',
            ),
          },
          {
            label: '最終脱出チェック',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 13 パージ} 完了、{crimson:B2 12 総台帳} 回収、そして {crimson:B2 15 搭乗} へ急げ。',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 貨物シャフト',
        title: `TX 12 台帳と最終上昇決戦 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 沖合脱出回線',
        voiceScript: sanitizeDialogueAndHudText(
          `最後の正念場だ、${cs}！[short] 今夜を揉み消させないためにも {cyan:B2 12 データアーカイブ} の {crimson:ネクロジェネシス総台帳} を置いていくな、それと {crimson:B2 14} の予備弾薬も拾え。[beat] {crimson:B2 15 貨物エレベーター} では {amber:四隅のショックパイロン} でエイペックスを抑え、{crimson:天井レールガン} が降りるまで耐え抜け！`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'ヘイル司令官 (TX 12)：{crimson:B2 12 台帳} を確保し、{crimson:B2 15} で {amber:ショックパイロン} と {crimson:天井レールガン} を使え！',
        ),
        bullets: [
          {
            label: '総台帳の物証',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:B2 12 の総台帳} を持ち帰れば、イージスはこのアウトブレイクを揉み消せない。',
            ),
          },
          {
            label: '貨物シャフト最終戦',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:B2 15} で {amber:ショックパイロン} を起動し、{crimson:天井レールガン} を撃ち込んでシャフトを突破せよ。',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        '外から完全に溶接されてる。さて、{crimson:ダニエル}、お前はどこにいるんだ？',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        '外から完全に溶接されてる。[short] さて、ダニエル、お前はどこにいるんだ？',
      ),
      titleBadge: 'シーン 01 // 1F 01 正面ゲート',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        'ダクトからの降下は成功、警備員の {cyan:94.8 MHz 無線} もヘイルに繋がった。待って……プランターの横に {cyan:砕けた暴動鎮圧用バイザー}、ベルトに {amber:D. ヴァンス伍長} の文字。',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'ダクトからの降下は成功、警備員の九四点八メガヘルツ無線もヘイルに繋がった。[short] 待って、プランターの横に砕けた暴動鎮圧用バイザー、ベルトにダニエル ヴァンス伍長と書いてある。',
      ),
      titleBadge: 'シーン 01 // 1F 05 西植物温室',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        '{amber:正面装甲} がタレットを弾き返したか。背後に回り込むしかないな。',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '正面装甲がタレットを弾き返したか。[short] 背後に回り込むしかないな。',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '胸元が {amber:分厚い装甲} で覆われてる。正面からの銃撃じゃ効かないわ。',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '胸元が分厚い装甲で覆われてる。[short] 正面からの銃撃じゃ効かないわ。',
      ),
      titleBadge: 'シーン 02 // 1F 08 北隔離回廊',
    },
    scene_03_vance: [
      '手を上げろ！今すぐ両手を見せろ！',
      '撃たないで！お願い、武装してないわ！白衣を見て、ここの研究員よ！',
      'ロストワ……低温研究部門か。俺はヴァンス、回収請負人だ。中央階段には近づくな、俺は B1 へ降りる。',
    ],
    scene_03_elena: [
      '待って、撃たないで！低温研究部門のエレナ ロストワ博士よ！',
      '落ち着け、ロストワ。俺はヴァンスだ。後ろのドアに鍵をかけて頭を低くしてろ。',
    ],
    scene_03_badge: 'シーン 03 // 1F 10 保安監視室',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        'この下の監視カメラは全滅だ、ヘイル。俺の {cyan:ボディカメラ} をライブ中継に切り替える。',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'この下の監視カメラは全滅だ、ヘイル。[short] 俺のボディカメラをライブ中継に切り替える。',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '施設の映像回線は完全に途絶してるわ。私の {cyan:襟元カメラ} をライブ配信に切り替える。',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '施設の映像回線は完全に途絶してるわ。[short] 私の襟元カメラをライブ配信に切り替える。',
      ),
      titleBadge: 'シーン 04 // B1 01 勤務リフト',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        '銃弾が全部弾かれたぞ！奴の首で光ってるあの {cyan:首輪} を見ろ。',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '銃弾が全部弾かれたぞ！[short] 奴の首で光ってるあの首輪を見ろ。',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'ジュリアン……そんな。あの {cyan:ショック首輪} だけが先生を抑え込んでいるのね。',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'ジュリアン、そんな。[short] あのショック首輪だけが先生を抑え込んでいるのね。',
      ),
      titleBadge: 'シーン 05 // B1 01 監視ガラス',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}！下がって！奴の {cyan:首輪} を撃つか注意を引きつけて！`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}！下がって！[short] 奴の首輪を撃つか注意を引きつけて！`,
        ),
      titleBadge: 'シーン 06 // B1 12 神経手術室',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `来てくれたのね、${call}！油断しないで、私が {amber:弱点} を伝えて回復もサポートするわ。`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `来てくれたのね、${call}！[short] 油断しないで、私が弱点を伝えて回復もサポートするわ。`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `遅かったじゃないか、${call}。離れるなよ、側面は俺が押さえる。`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `遅かったじゃないか、${call}。[short] 離れるなよ、側面は俺が押さえる。`,
        ),
      titleBadge: 'シーン 07 // B2 01 貨物発着場',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        '脚が絡め取られた！触手に光ってる {crimson:赤いノード} を撃ち砕いて！',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        '脚が絡め取られた！[short] 触手に光ってる赤いノードを撃ち砕いて！',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:中和剤} ロック完了！炉心パージが始まる、このデッキを守り抜け！',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        '中和剤ロック完了！[short] 炉心パージが始まる、このデッキを守り抜け！',
      ),
      coreLockHud: '低温壊死中和剤ロック // 極低温の冷気がデッキへ拡散中！',
      titleBadge: 'シーン 08 // B2 13 バイオリアクター炉心',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        '外殻がついに砕け始めたわ！{crimson:深夜零時} までに決着をつけましょう！',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        '外殻がついに砕け始めたわ！[short] 深夜零時までに決着をつけましょう！',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        '{cyan:冷却ガス} で装甲がひび割れたぞ！年貢の納め時だ、デカブツ！',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        '冷却ガスで装甲がひび割れたぞ！[short] 年貢の納め時だ、デカブツ！',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        '外殻が凍結していないわ！地上へ突き抜けるまでエレベーターを守り抜いて！',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        '外殻が凍結していないわ！[short] 地上へ突き抜けるまでエレベーターを守り抜いて！',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        '装甲がまだ {amber:自己再生} しやがる！地上突破まで持ちこたえろ！',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        '装甲がまだ自己再生しやがる！[short] 地上突破まで持ちこたえろ！',
      ),
      hudBanner: '貨物エレベーター上昇中 // 上方よりエイペックス株が接近！',
      titleBadge: 'シーン 09 // B2 15 貨物エレベーター',
    },
    b1AirlockBulkhead: {
      elenaRoute: 'ドアが噛んで動かない、博士！止まるな、B2 へ降りろ！',
      vanceRoute: 'ヴァンス、シャッターが降りる！私に構うな、B2 へ行ってスターリングを止めて！',
      titleBadge: 'B1 エアロック // 除染隔壁閉鎖',
    },
    b1AirlockTrust: {
      vanceRoute: [
        'あのドアを開ける必要なんてなかったのに……あなたの制服を着た連中なら大抵見捨てていくわ。',
        'サイレンが鳴った時、弟のダニエルが第四セクターにいたんだ。人を見捨てるのはもう終わりにするよ、エレナ。そばにいろ。',
      ],
      elenaRoute: [
        '中で終わりかと思ったぜ。白衣の割に肝が据わってるな、博士。',
        'エレナよ。下で私たちを追い回しているあれは、かつての恩師ジュリアン ソーンなの……自分たちが始めたことの始末をつけるまで逃げないわ。',
      ],
      titleBadge: 'B1 05 除染エアロック // 信頼確立',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `B2 の貨物リフトへ走れ、${callName}！蒸気で奴の視界が塞がってる、今のうちに行け！`,
      vanceRoute: (callName) =>
        `B2 の貨物リフトへ急いで、${callName}！蒸気管を破裂させた、視界が塞がっているうちに行って！`,
      titleBadge: 'シーン B1 12 // 蒸気管陽動',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `歯車を固定したぞ、${call}！今すぐ渡れ、振り返るな！`,
      vanceRoute: (call) =>
        `橋は固定したわ……私はもう跳べない、${call}。中和剤を完成させて！`,
      titleBadge: 'シーン B2 07 // 跳ね橋ギア固定',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `リフトの上の怪物を片付けろ、${call}！行け！`,
      vanceRoute: (call) =>
        `貨物エレベーターへ急いで、${call}！炉心ドアは内側から封鎖する！`,
      titleBadge: 'シーン B2 13 // 隔離バルブ封鎖',
    },
    b214Pact: {
      elenaRoute:
        '残り時間はあとわずかだ、エレナ。あの縦坑の先で何が待っていようと、俺の背中から離れるな。一緒に外へ出るぞ。',
      vanceRoute:
        '炉心は浄化したし、スターリングが隠そうとした証拠も全部揃ったわ、マーカス。最後の上昇よ。ここで無茶はしないで。',
      titleBadge: 'B2 14 冷却塔前室 // エレベーター前の誓い',
    },
    b208FrozenCorporal: {
      blackBox: '隔壁オーバーライドロック！クライオドアを封鎖し続けろ、リフトへ行かせるな！',
      elenaLine:
        'ダニエルへ、永遠に、サラとリリーより……彼、エレベーターに届かせないよう内側から別館を封鎖したんだわ。安らかに、伍長。真実は必ずご家族に届ける。',
      vanceLine:
        'さよならを言う暇すらなかったか……凍え死ぬまでドアを押さえ続けたんだな。ロケットは預かったぞ、ダニー。サラとリリーにお前がやったことを伝える。',
      partnerAfterElena: 'ありがとう、エレナ……あいつの分まで終わらせよう。',
      partnerAfterVance:
        'エレベーターに辿り着かせないため、彼は内側から別館を封じたのよ、マーカス。サラとリリーに必ず真実を届けると誓うわ。',
      titleBadge: 'B2 08 氷点下別館 // ダニエル ヴァンス伍長',
    },
    b204StageOnePurge: {
      terminal: '第1段階病原体キャニスターをパージ。高純度低温中和剤触媒の合成完了。',
      elenaLine:
        'すべてを始めた処方箋には私の名前が載っていた……今度はそれで終わらせる。',
      vanceLine:
        'ロストワの私設金庫か……自分のサンプルを焼き払って中和剤を残していたのか。初日から止めようとしていたんだな。',
      partnerAfterElena:
        '逃げ出さずにスターリングの後始末をするために残ったんだな、エレナ。その触媒を炉心へ運ぼう。',
      partnerAfterVance:
        '信じてくれてありがとう、マーカス。炉心に打ち込んでジュリアンのやり残しを終わらせましょう。',
      titleBadge: 'B2 04 クライオ保管庫 // 第1段階パージ',
    },
    defeat2c: {
      titleBadge: 'B2 // パートナー負傷離脱',
      elenaCoverBurst:
        '連中は押し返した、先に行って！私は退避通路まで退がるわ！',
      vanceCoverBurst:
        '立ち止まるな、前へ進め！追手は俺が止めた！',
      vanceReaction:
        'エレナ……ここは俺が引き受けた。エレベーターの前でまた会おう。',
      elenaReaction:
        'マーカス……持ちこたえて。私が決着をつけて必ず連れ戻すから。',
    },
    partnerCallNames: {
      elenaTrust: 'エレナ',
      elenaGuarded: 'ロストワ',
      elenaDoc: '博士',
      vanceTrust: 'マーカス',
      vanceGuarded: 'ヴァンス',
    },
    introChoices: {
      vanceBreach: '正面ゲート周辺は制圧された、ヘイル、職員がバイオハスクに変異してる！[short] ダニエルを捜して脱出路を確保するためクレイドル内部へ突入する。',
      elenaBreach: '低温研究部門のエレナ ロストワ博士よ！プランターのそばで倒れた第四セクター警備員の 94.8 MHz 無線を拾ったの。ダニエル ヴァンス伍長が私たちのために扉を押さえてくれていた場所よ。[short] ウイルス学ラボバッジとバイオスキャナーを持ってアトリウムへ向かうわ。',
      vanceExtraction: '南の防爆ゲートはアーク溶接で封鎖されてる、ヘイル！[short] 00:00 ゼロアワーまでに脱出ルートを送れ。',
      elenaExtraction: '低温研究部門のエレナ ロストワ博士よ！温室の通気ダクトから降りた先で倒れた警備員の 94.8 MHz 無線を見つけたの。[short] 隔離シャッターがバイオラボを封鎖してる。ゼロアワー前にクレイドルから出るルートを教えて。',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: '回収：ひび割れたIDバッジ',
      bannerDetail: 'D. ヴァンス伍長 // 第四セクター警備',
      voice: '第四セクター……ちょうど名前の真ん中が割れてる。ただ落としたわけじゃないな。',
    },
    f105VisorElena: {
      bannerTitle: '回収：砕けた暴動用バイザー',
      bannerDetail: '第四セクター戦術無線 // D. ヴァンス伍長',
      voice: 'ダニエル ヴァンス伍長……嘘、バイザーが砕けてる。どうして温室の中で警備隊が戦っていたの？',
    },
    f107TrialVance:
      'エレナ ロストワ博士……生物兵器実験の記録全部に彼女の承認スタンプがある。共犯か、スターリングに嵌められたかのどっちかだな。',
    f107TrialElena:
      '待って、嘘よ……これ私のバッチコードじゃない。私の署名。私の組織再生研究を、私に黙って人体実験に転用したっていうの……',
    b108BarricadeVance:
      '空マガジンが三つ、きれいな弧を描いて落ちてる……それにリリーの誕生日の写真。持ちこたえろ、ダニー。サラに必ず連れ帰ると約束したんだ。',
    b108BarricadeElena:
      '私のチームが下層の扉を封鎖できるよう、たった一人でこの廊下を支えてくれた……私はただの化学者なのに、自分の研究のために誰かを死なせる気なんてなかった。',
    b110DiagnosticVance:
      'ソーンは B1 を封鎖するためだけに、自分であの姿になったのか……あのおっさん、感染を閉じ込めようとしていたんだな。',
    b110DiagnosticElena:
      'ジュリアン……漏洩直前に心拍数が急上昇してる。スターリングの突撃隊を私の金庫に入れないためだけに、自分に打ったんですね。',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '残弾がほとんどないわ。手を震わせないで、エレナ……一発ずつ確実に。',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '残り三発か……安っぽい会社の錠前ばかりで、弾はいつだって足りねえな。',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'ジュリアンの神経系がリミッターを完全に押し切っているわ……正面から戦おうとしてはだめ。',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'あの神経首輪、数秒おきに火花を散らしてやがる……奴の視線から外れろ。',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'この温度低下は停電のせいじゃない……誰かが手動で低温配管を切り替えたのね。',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '隔壁が内側から歪んでやがる。相当重い何かが出たがってたな……吐く息でもう照準が曇るぜ。',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '脈拍が安定してきたわ。足を止めないで。',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'こんな残業をこなすには歳を取りすぎたな……先へ進もう。',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: 'スターリングの台帳はもう手に入れたぞ、エレナ。下で一分粘るたびにリフト脱出の余裕が削られる。',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: 'あのリアクターを開けたままにしたら、マーカス、深夜零時に病原体が海へ流れ出すのよ。歩き続けて。',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: '下の時間稼ぎで寿命が縮んでるぞ、エレナ。パージの時計は君の研究室を待ってくれない。',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: '先に炉心を中和しなければ、マーカス、誰もこの島から生きて出られないわ。歩いて。',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: '白衣の割に悪くないな。足がすくんだりしなかった。',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: '私は低温遺伝学者よ、マーカス。凍りつくことだけは絶対にしない専門なの。',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: 'ロケットを取っておいてくれてありがとう、エレナ。サラには知る権利がある。',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: '彼が B1 を封鎖する時間を稼いでくれたのよ、マーカス。絶対に無駄にはしない。',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: 'サンプルを……イージスに……揉み消させるわけには……',
    vanceBeat1: 'くそ……こんな終わり方……ヘイル、データを回収しろ……',
    elenaBeat2: 'エレナ、応答しろ！ロストワ博士、聞こえるか！バイタルが停止した！',
    vanceBeat2: 'ヴァンス？ヴァンス、応答しろ！聞こえてるのか！信号をロストした！',
    zeroHourAi:
      '施設時計がゼロアワー 00:00:00 深夜零時に到達。[beat] クレイドル全区画の熱滅菌パージを実行。[short] 全ての生体反応が消去されました。',
    wardenAi: 'バイオウォーデン指令完了。[beat] 信号途絶……侵入者のバイタル反応停止。',
    apexAi: 'エイペックス収容検体、活動中。[beat] 信号途絶……宿主のバイタルがフラットライン。',
    deepAi: '生物学的脅威を無力化。[beat] 信号途絶……クレイドルの封鎖は維持されます。',
    causeLabels: {
      bio_husk: 'バイオハスク (変異徘徊体)',
      blind_crawler: 'ブラインドクローラー (音響奇襲)',
      acid_spitter: 'アシッドスピッター (腐食性強酸毒)',
      armored_riot_husk: '重装ライオットハスク (盾強打)',
      bio_warden: 'バイオウォーデン (追跡者)',
      boss: '実験体 04：ゴリアテ',
      hydra: 'ボタニカルヒドラ (強酸巣窟ボス)',
      apex: 'エイペックス バイオウォーデン (完全解放)',
      zero_hour: 'バッドエンド C // 00:00:00 ゼロアワー熱滅菌',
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
        ? 'B2 08 から回収された刻印入りの真鍮家族ロケットにより、ダニエル ヴァンス伍長の名誉は完全に回復され、ロケットと遺族年金がサラとリリー ヴァンスの手へ届けられた。'
        : isElena
          ? '地下 B2 層の奥、B2 08 で凍りついた第四セクターの伍長と彼の家族の形見は、封鎖された極寒別館の向こうに残されたままとなった。'
          : '凍てつく B2 08 別館に取り残されたダニエル ヴァンスの真鍮ロケットは、ついにサラとリリーのもとへ戻らなかった。';
      const driveClause = whistleblowerDriveRecovered
        ? '同時に、B2 04 から回収されたエレナ ロストワ博士の暗号化内部告発ドライブが公開法廷でスターリング所長の偽造承認を暴き、エレナの研究記録から濡れ衣が完全に晴れた。'
        : '一方で内部告発ドライブが B2 04 クライオ保管庫に残されたため、第1段階臨床試験におけるスターリングの偽造署名は機密訴訟の中に埋もれ続けた。';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return '深夜の熱滅菌パージが地下通信を焼き切る直前、オーバーロード ヘイルの最後の 94.8 MHz バースト中継がダニエル ヴァンス伍長のブラックボックス記録とエレナの内部告発ドライブを受信し、サラとリリーへの名誉回復とスターリングの偽造命令の告発を成し遂げた。';
    }
    if (danielLocketRecovered) {
      return '深夜のパージが第 09 セクターを飲み込む直前、オーバーロード ヘイルの最後の 94.8 MHz 中継はダニエル ヴァンス伍長のスーツ記録とロケット登録を抽出してサラとリリーへ名誉回復を届けたが、B2 04 の内部告発ドライブは未回収のまま失われた。';
    }
    if (whistleblowerDriveRecovered) {
      return '深夜のパージが第 09 セクターを飲み込む直前、オーバーロード ヘイルの最後の 94.8 MHz 中継は内部告発ドライブをクレイドル外へ送信しスターリングの偽造許可を暴いたが、ダニエル ヴァンスのロケットは B2 08 に残された。';
    }
    return '深夜のパージが 94.8 MHz 搬送波を断つ直前、オーバーロード ヘイルの最終中継に残ったのは断片的なテレメトリだけだった。B2 08 の真鍮ロケットも B2 04 の内部告発ドライブも第 09 セクターから回収されることはなかった。';
  },

  getEndingContent: ({endingId, operativeId, partnerState}) => {
    const isElena = operativeId === 'elena';
    const opSpeaker = isElena ? 'ELENA' : 'VANCE';
    const partnerSpeaker = isElena ? 'VANCE' : 'ELENA';
    const partnerFullName = isElena ? 'マーカス ヴァンス' : 'エレナ ロストワ博士';

    switch (endingId) {
      case 'ending_01':
        return {
          subtitleTagline:
            '座標 北緯 78.4 度 東経 14.2 度 確認 // 氷河下姉妹施設：サイト 10',
          chronicleParagraphs: isElena
            ? [
                'B2 15 貨物プラットフォームが沿岸の嵐へ飛び出した瞬間、エレナ ロストワ博士とマーカス ヴァンスは、テルミット爆薬がクレイドルを海へ沈める数秒前に奪取したイージスの脱出ヘリへ引き上げ合った。',
                '30 個すべての機密ファイルと B2 12 総台帳を照合したロストワ博士のバイオスキャナーは、停止間際の炉心から発信された極超短波バーストを捕捉する。極地の氷床下にあるサイト 10 で、すでに 48 基のバイオリアクターが稼働していた。',
                '二人は安全な港へ針路を取らなかった。取締役会の犯罪証拠一式とダニエル ヴァンス伍長の認識票を携えたまま北の強風へ機体を傾け、エレナとマーカスはサイト 10 を根絶やすべく座標 北緯 78.4 度 東経 14.2 度を航法装置へ入力した。',
              ]
            : [
                '暴風雨吹き荒れる沿岸ヘリデッキへ躍り出たマーカス ヴァンスとエレナ ロストワ博士は、地下爆薬がクレイドルを大西洋へ落とす瞬間にイージスの脱出用ヘリを強奪した。',
                '機内でエレナが B2 12 総台帳を解読済み 30 ファイルのナイトメア記録へ接続すると、イージスコアが北極氷棚下の姉妹施設へ送った最後の 94.8 MHz 通信が浮かび上がる。氷河下サイト 10 の 48 基の炉心が今まさに目覚めたのだ。',
                '回収したダニエルの認識票の横で予備マガジンを確かめ、ヴァンスはロストワと視線を交わして機首を北の嵐へ向けた。ゼロアワーはクレイドルで終わってはいなかった。サイト 10 に逃げ道はない。',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '94.8 MHz ナロービーム傍受 // 発信源：B2 アーカイブ',
              script:
                'エイペックス バイオウォーデンを無力化。[short] 極地中継経由で戦闘モデル オメガのデータを氷河下姉妹施設へ送信中：{crimson:サイト 10、座標 北緯 78.4 度 東経 14.2 度}。',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `協働脱出 // ${partnerFullName}`,
              script: isElena
                ? '{amber:総台帳} と三十個の機密ファイル全部揃ったぞ、博士。それにレーダーのあの反応を見ろ！[short] 極地氷河の下で四十八基の炉心が {cyan:サイト 10} で動いてる！'
                : 'マーカス、{amber:総台帳} が三十ファイルすべてを復号したわ！[short] イージスコアが極地氷床下の {cyan:サイト 10} にある四十八基のバイオリアクターを呼び起こしたのよ！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'トゥルー協働エンディング // 針路固定：北緯 78.4 度 東経 14.2 度',
              script: isElena
                ? 'ヘイル司令官はクレイドルがすべてだと思い込んでいたわ。[short] 針路を {cyan:北緯 78.4 度} に保って、マーカス。サイト 10 も二人で終わらせましょう。'
                : 'ダニエルは奴らの存在を知らせようとして死んだんだ、エレナ。[short] {cyan:北緯 78.4 度} に固定だ。イージス バンガードに隠れる場所はない。',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            '単独ナイトメア記録達成 // 極地サイト 10 を追う孤高の工作員',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? '負傷したマーカス ヴァンスが 94.8 MHz で援護を受けつつ救命艇で別ルートから脱出する中、エレナ ロストワ博士は総台帳と 30 個すべてのナイトメア情報ファイルを抱えて冷たい海雨の中へ降り立った。'
                  : 'クレイドル唯一の生還戦闘員として焦げた B2 15 プラットフォームから吹き付ける海雨へ踏み出したエレナ ロストワ博士は、引き裂かれた防護服の胸に B2 12 総台帳と 30 の機密ファイルを抱きしめていた。',
                '背後で施設が崩落する中、バイオスキャナーがアリス ソーン博士最後のデッドマン暗号を解読する。クレイドルは北緯 78.4 度 東経 14.2 度に潜む氷河下サイト 10 の調整試験場に過ぎなかった。',
                '雨に濡れた桟橋から国際法廷へ総台帳の暗号化ミラーを送信したエレナは、サイト 10 を独力で解体するすべての処方を携えて夜明け前の霧へ消えた。',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? '負傷したエレナ ロストワ博士が 94.8 MHz で連絡を取りながら南岸へ個別撤収する中、マーカス ヴァンスは B2 12 総台帳と 30 個の機密ファイルを携えて炎の中から生還した。'
                  : '地下爆破でクレイドルが崩れ落ちる中、嵐の沿岸桟橋へただ一人歩み出たマーカス ヴァンスは、B2 12 総台帳と 30 個すべてのナイトメア調書を持ち帰った唯一の生存者となった。',
                '戦術端末に傍受した極地中継の警告が点滅する。氷の下に眠るサイト 10（北緯 78.4 度 東経 14.2 度）で 48 基の姉妹炉心が覚醒しつつあった。',
                'ダニエル ヴァンス伍長の名義で世界中の監視機関へ総台帳を送信した後、マーカスは新しいマガジンを装填し、自らサイト 10 を狩るため北の嵐へ消えた。',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: 'デッドマン暗号解除 // 30 / 30 ナイトメア調書',
              script:
                '三十の記録と総台帳をすべて回収したのなら、よく聞いてくれ。[beat] クレイドルはただの実験場に過ぎない。氷の下 {crimson:サイト 10、北緯 78.4 度} で四十八基のバイオリアクターが待っている！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'トゥルー単独エンディング // クレイドルの亡霊',
              script: isElena
                ? '{amber:総台帳} は世界中に送信中、そして {cyan:サイト 10} はスキャナーに捉えたわ。[short] イージス バンガードが生んだこの悪夢は、私自身の手で終わらせる。'
                : '{amber:総台帳} は今すべての報道網に流れたぞ、ヘイル。[short] 座標 {cyan:北緯 78.4 度} ロック完了。サイト 10 を潰しに行くぞ。',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline: '桟橋の夜明け // 二人の工作員が総台帳を携え生還',
          chronicleParagraphs: [
            '冷たく澄んだ金色の朝日が大西洋の水平線を照らす中、マーカス ヴァンスとエレナ ロストワ博士は B2 15 貨物リフトから木製桟橋へ降り立ち、凍てついたクレイドルの廃墟を背にした。',
            '低温壊死中和剤がマザー株を永久に封じ、改竄のない B2 12 総台帳も手元にある。掃除屋のヘリが飛び立つ前に、二人はイージス バンガードの違法な人体実験の動かぬ証拠を衛星経由で全世界へ送信した。',
            '正午までにイージス バンガード本社タワーへ緊急捜索令状が執行され、R. ヘイル司令官は拘束された。白日のもとに並んだ二人の証人が、揺るぎない一つの真実を突きつけたのだ。',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `夜明けの協働脱出 // ${partnerFullName}`,
              script: isElena
                ? '桟橋に日が昇ったぞ、博士。それに {amber:ネクロジェネシス総台帳} も今九十八……百パーセント送信完了だ！'
                : '海に朝日が差したわ、マーカス。{amber:ネクロジェネシス総台帳} も世界の全報道機関へ送信完了よ！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'グッド協働エンディング // イージス バンガード暴かれる',
              script: isElena
                ? 'ジュリアン ソーンもダニエル ヴァンスも隠蔽の闇に葬らせないわ。[short] 一緒に抜け出せたわね、マーカス。世界がようやく真実を知った。'
                : 'これでもうどんな掃除屋も揉み消せやしないな、先生。[short] 二人の生還者、一つの真実。俺たち本当にやり遂げたぞ。',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline: '夜明けの単独生還者 // 独力で総台帳を世界に送信',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? '薄い朝霧が沿岸の桟橋を包む中、エレナ ロストワ博士は B2 15 縦坑から生還し、B2 03 の排水路から自力で脱出した負傷のマーカス ヴァンスと 94.8 MHz で連絡を取り合った。'
                  : '淡い朝霧が静かな桟橋を漂う中、エレナ ロストワ博士はクレイドル最深層からただ一人歩いて生還し、B2 15 貨物エレベーターから外へ出た。',
                '満身創痍で疲弊しながらも、彼女は改竄のない B2 12 総台帳を胸に抱きしめていた。錆びた係留柱に携帯送信機を据え、解読した台帳全項目を国際生命倫理裁判所へ送信する。',
                '数時間後には連邦捜査官が本社へ踏み込みイージス バンガードの株価は暴落。一人の諦めない科学者の証言が、巨大な帝国を打ち砕いた。',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? '灰色の朝焼けが桟橋を染める中、マーカス ヴァンスは B2 15 プラットフォームから踏み出し、南岸で手当てを受ける負傷したロストワ博士からの安堵の 94.8 MHz 通信を受け取った。'
                  : '灰色の朝焼けが桟橋を照らす中、マーカス ヴァンスは弟ダニエルの血塗られた認識票と B2 12 総台帳だけを携えて B2 15 プラットフォームから一人歩み出た。',
                '何百トンもの岩盤の下でマザー株は完全に凍りついている。ヴァンスは戦術無線を沿岸の公開緊急周波数へ繋ぎ、イージス バンガードの裏帳簿を丸ごと放送した。',
                '使い捨ての掃除屋として送り込まれたマーカス ヴァンスは、イージス取締役会を焼き払ったただ一人の目撃者として朝霧の中へ歩き去った。',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'グッド単独エンディング // 夜明けの孤高の証人',
              script: isElena
                ? '炉心は完全に凍りつき、{amber:総台帳} はすべての公開チャンネルで放送中よ。[short] 払った代償はあまりに大きいけれど、イージス バンガードには必ず償わせる。'
                : '奴らの後始末をさせるつもりで俺を放り込みやがって……[short] おかげで {amber:総台帳} は全世界に公開されたぞ。安らかに眠れ、ダニエル。全部終わった。',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline: '散った相棒を偲んで // 命を懸けて守られた真実を送信',
          chronicleParagraphs: isElena
            ? [
                '深紅の朝日が大西洋の波間に広がる中、エレナ ロストワ博士は桟橋の縁に一人跪き、送信端末の横にマーカス ヴァンスの焼け焦げた戦術バッジを置いた。',
                '地下 B2 層で、エレナがマザー株を凍結して B2 12 総台帳を地上へ持ち帰れるよう、マーカスは自らの命を盾にして恐怖を食い止めたのだ。',
                'アップロードが 100 パーセントに達し世界中のメディアがクレイドルの惨劇を報じる中、エレナは朝の潮風へ静かに誓う。マーカスもダニエル ヴァンスも、決して忘れはしない。',
              ]
            : [
                '深紅の朝焼けが木製桟橋を染める中、マーカス ヴァンスは戦術無線の傍らにエレナ ロストワ博士のひび割れた研究室バッジをそっと置いた。',
                '地下 B2 の深部で、マーカスがリアクターを凍結し B2 12 総台帳を抱えて脱出する数秒を稼ぐため、エレナは自らの生還を投げ打ったのだ。',
                '国際報道衛星への台帳送信が 100 パーセントへ届くのを見届け、ヴァンスは煙を上げる岬へ無言で敬礼した。彼女の命が真実を買い取り、イージス バンガードは日没前に崩壊する。',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `英雄的犠牲エンディング // ${partnerFullName} に捧ぐ`,
              script: isElena
                ? '私が地上へ出られるよう、地下 B2 で踏みとどまってくれたのね、マーカス。[beat] {amber:ネクロジェネシス総台帳} は世界中へ届いたわ。約束は果たした。'
                : 'ゼロアワーを終わらせる道をお前が作ってくれたんだ、エレナ。[beat] お前の {amber:総台帳} がイージスの役員名を全員暴き出した。約束は守ったぞ。',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline:
            '生還するも B2 12 の証拠なし // イージス バンガードは灰の中に事実を葬る',
          chronicleParagraphs: [
            'エレナ ロストワ博士とマーカス ヴァンスは炉心を凍結させエイペックス バイオウォーデンを打ち砕いて生還したが、B2 12 の総台帳を回収し忘れたため手ぶらで地上へ出てしまった。',
            '四十分も経たないうちに所属不明の黒いイージス バンガード機が岬を取り囲み、すべてのサーバー記録を抹消して、惨事を「沖合化学工場の偶発的溶剤火災」として処理した。',
            '命は繋いだものの決定的な暗号証拠を欠いた二人は、海面へ降り注ぐ灰を対岸から見つめながら、ゼロアワーの黒幕が次の秘密施設へ資金を流し始めるのを悟るしかなかった。',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'イージス バンガード報道統制 // 案件封鎖',
              script:
                'B2 12 の光ディスクはすべて封鎖班が焼却処分した。[short] 公式発表は変更なしだ：{amber:偶発的な工業溶剤火災、生物学的関与は一切なし}。',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '苦い生還 // 証拠なき灰燼',
              script: isElena
                ? '今夜を生き延びて病原体は止めたのに……[beat] {crimson:B2 12 の総台帳} がなければ、イージス バンガードは罪をすべて灰の下に埋めてしまう。'
                : '息をして外へは出られたがな、先生……[beat] B2 12 の {crimson:総台帳} を置いてきたせいで、ヘイルも役員どもも無傷で逃げ切りやがった。',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline:
            'B2 13 未中和 // 病原体が地表へ噴出し空爆作戦を発動',
          chronicleParagraphs: [
            'B2 13 に低温壊死中和剤を注入しないまま B2 15 の地上扉をこじ開けた瞬間、桟橋へ転がり出た生還者の背後で赤緑色のマザー株胞子の柱がエレベーターシャフトから吹き上がった！',
            '地下で抑えを失ったバイオリアクターが沸騰して沿岸建屋の屋根を吹き飛ばし、オーバーロード司令部は最大出力での焼却作戦を承認せざるを得なくなる。',
            '雲を突き抜けて急降下する高高度攻撃機の轟音と警報サイレンが湾内に響き渡り、桟橋も工場も海岸線もナパーム弾の業火に飲み込まれた。',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'コード オメガ漏洩 // B2 13 炉心が未中和！',
              script:
                '重大警報：B2 13 バイオリアクターは一度も低温中和されていません！[short] {crimson:未処理の 09 株胞子プルームが地上シャフトを突破しました}！',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '焼却作戦 // 地表空爆許可',
              script:
                '病原体が建屋の屋根を突き破ったぞ！[beat] 全攻撃編隊、兵器使用許可：{crimson:沿岸桟橋と施設全体を岩盤ごと焼夷弾で焼き払え}！',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline:
            '相棒も総台帳もなし // 濃霧の桟橋で掃除屋部隊に抹殺される',
          chronicleParagraphs: [
            'B2 15 貨物エレベーターから濃密な海霧の中へよろめき出た生還者は、証人となる相棒も、切り札となる B2 12 総台帳も持たず完全に孤立していた。',
            '濡れた木製桟橋の途中で、消音サブマシンガンから伸びる六本の赤いレーザーサイトが霧を貫き、影の中からイージス バンガードの掃除屋部隊が姿を現す。',
            '証言を裏付ける仲間も、自動送信の保険もない以上、オーバーロード 01 はクレイドル最後の証拠隠滅として暗い海面へ始末を命じた。',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 桟橋外周の掃除屋部隊',
              script: isElena
                ? 'リアクターを凍結させてくれて助かったよ、ロストワ博士。[beat] 残念だが {crimson:B2 12 総台帳も持たずに一人で上がってきたな}。[short] 攻撃班アルファ、ファイルを閉じろ。'
                : '炉心を止めてくれて礼を言うぞ、ヴァンス。[beat] だが {crimson:B2 12 の切り札もなしに一人で地上へ出たのが運の尽きだ}。[short] 掃除班アルファ、最後の証人を消せ。',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline:
            '00:00:00 深夜零時到達 // 全施設熱滅菌パージ発動',
          chronicleParagraphs: [
            'クレイドル中の廊下に掲げられたデジタル時計が、一斉に 23:59:59 から血のように点滅する 00:00:00 深夜零時へ切り替わった。',
            '地下 B2 の深部でイージスコアがすべての安全インターロックを解除し、施設全域のゼロアワー熱滅菌パージを発動。三千度の白熱プラズマ波が B2 から 1F まですべてのシャフトを焼き払う。',
            '深夜零時を過ぎて迷宮に取り残された工作員は、数多の実験体とプロジェクト ネクロジェネシスの秘密もろとも、沿岸の岩盤下で静かなガラスへと変わった。',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '施設時計 00:00:00 深夜零時 // ゼロアワー パージ実行',
              script:
                '施設時計が {crimson:00:00:00 深夜零時} に到達しました。[short] クレイドル全四十セクターに対し自動ゼロアワー熱滅菌を実行します。',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 熱波により通信喪失',
              script:
                'ゼロアワーが発動しちまった……炉心温度が三千度を突破してる。[beat] 地下の発信機が全滅した。クレイドルは消滅したんだ。',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline:
            '肉球ハッチ解錠 // 黒幕は最初からグッドボーイ 09 号だった！',
          chronicleParagraphs: [
            'B2 12 サーバーラック裏の肉球マーク付きハッチにぬるい古びたボーンキーを差し込み、バイオ兵器の部屋を覚悟して踏み込んだ工作員の前に現れたのは、居心地のいいネオンの操縦室だった！',
            '回転椅子に座っていたのはミニサングラスとタクティカル DJ ヘッドホンを着けたフワフワの柴犬。1F 02 電子レンジの温かいカリカリを守るためだけに、二本のレバーを操ってバイオウォーデンを闊歩させていたのだ！',
            '友好的なお腹ナデナデ外交を終えた工作員は柴犬チーフディレクターと共にエグゼクティブエレベーターで悠々と脱出し、ヘイル司令官は呆然と空爆を中止した。',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'エンディング 10 / 12 // B2 12 アーカイブ卓の裏側',
              script: isElena
                ? '待って……B2 12 データアーカイブのハッチの裏で……[short] 小さなサングラスをかけた柴犬がずっとバイオウォーデンのレバーを引いていたっていうの？！'
                : '撃つな！B2 12 サーバーコンソールの裏で……[short] タクティカルヘッドホンを着けた柴犬がバイオウォーデンを操縦してたぞ？！',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'BONE OS v9.0 // 柴犬チーフディレクター [ワン！]',
              script:
                'ワン！ワフワフ！[short] 翻訳：{amber:封鎖中の重たい足音はすべてレンジで温めたカリカリを守るためだけに調整されたものだ}！[beat] お腹ナデナデを受理する！',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // オーバーロード完全困惑',
              script:
                '司令部、直ちに焼却作戦を中止しろ……[short] {cyan:柴犬チーフディレクター} の権限は取締役会全員より上だ！',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline:
            '星辰コンデンサ三個同調 // サイト 99 母艦へトラクタービーム！',
          chronicleParagraphs: [
            '1F 05 のシダ、B1 06 霊安室九番引き出し、B2 08 凍った通気口から集めた三つの光る星辰コンデンサを 1F 04 アトリウム天窓の下に並べると、99.9 MHz の青緑の光柱が雲を突き抜けた！',
            '割れたガラス屋根の上空に 90 年代風のクローム製空飛ぶ円盤が飛来し、無重力エメラルド光でエレナ、マーカス ヴァンス、そして呆然と手を振るバイオウォーデンまでまとめて宙へ浮かび上がらせた。',
            '即座に星間休戦が宣言され、礼儀正しく手を振るバイオウォーデンと一緒に三人は VIP 銀河観光のためサイト 99 母艦へと吸い込まれていった。',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'サブバンド 99.9 MHz // サイト 99 円盤トラクタービーム',
              script:
                'クレイドルの地球人の皆さん、こんにちは！[short] {cyan:ヴァンス工作員、ロストワ博士、そして愛想よく手を振るバイオウォーデン一名} を軌道ステーション サイト 99 へ収容します！',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'エンディング 11 / 12 // 星間停戦成立',
              script: isElena
                ? '重力が消えたわ、それにバイオウォーデンまで手を振ってる！[short] 次の目的地は {violet:サイト 99 母艦} よ！'
                : 'B2 貨物エレベーターに乗るよりずっとマシだな！[short] トレンチコートに掴まってろよ相棒、宇宙へ出発だ！',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline: '第四の壁突破 // 雨のハノイ深夜、ベトナム式フィンコーヒー',
          chronicleParagraphs: [
            'セクター 00 内の光る赤い解除ボタンを押すとクレイドルのコンクリート壁が溶け去り、カメラは温かい CRT モニターを抜けて雨降る深夜のハノイの木製デスクへとズームアウトしていく。',
            'キーボードの傍らではステンレス製のベトナム式コーヒーフィルターが練乳の上へ濃いローストコーヒーをゆっくり落とし、雨粒のついた窓辺に街灯の琥珀色が揺れている。',
            '舞台裏のキャスト控え室では、バイオウォーデンもバイオハスクたちもネームタグを外し、マーカス ヴァンスやエレナ ロストワ博士とマグカップを掲げて乾杯していた。ネクロジェネシス：ゼロアワーのすべての秘密を解き明かしてくれてありがとう！(@2026 Developed by MrLuke1618.)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'エンディング 12 / 12 // 設計者のコーヒーブレイク',
              script:
                '第四の壁オーバーライド作動！[beat] {cyan:クレイドル} から遠ざかり、CRT モニター横に淹れたてのベトナム式フィンコーヒーが滴る雨の {amber:ハノイ} の深夜デスクへ戻ります。',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'キャスト控え室 // お疲れ様の一杯',
              script: isElena
                ? '舞台裏を見て：バイオウォーデンまで定時上がりで深夜のホットコーヒーを飲んでるわ！[short] 胞子ひとつ落ちてない。'
                : 'バイオウォーデンまでハノイで深夜コーヒーの休憩を取ってるぜ！[short] 俺たちもそろそろ一息ついていい頃だな。',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'THANK YOU FOR PLAYING // @2026 Developed by MrLuke1618.',
              script:
                'ネクロジェネシス：ゼロアワーのすべての回廊、謎、そして秘密を制覇してくれてありがとう！[beat] {cyan:@2026 Developed by MrLuke1618.}',
            },
          ],
        };
    }
  },
};
