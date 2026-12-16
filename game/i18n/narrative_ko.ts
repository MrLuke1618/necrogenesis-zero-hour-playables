import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const KO_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: {
    HALE: '오버로드 01 // 헤일',
    OVERLORD_HALE: '오버로드 01 // 헤일',
    ELENA: '로스토바 박사',
    ELENA_ROSTOVA: '로스토바 박사',
    VANCE: '마커스 밴스',
    MARCUS_VANCE: '마커스 밴스',
    FACILITY_AI: '크래들 AI',
    SYSTEM_TERMINAL: '크래들 AI',
    ARIS_THORNE: '손 박사',
    CHIEF_KOWALSKI: '코왈스키 기사',
    GUARD_MERCER: '생물 보안팀',
    SUIT_BLACK_BOX: '슈트 블랙박스',
    VAULT_TERMINAL: '금고 터미널',
    SHIBA_DOG: '시바 총괄 이사',
    ARCHITECT: '설계자',
    SYSTEM: '크래들',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '남문 침투 및 6시간 정화 제한',
      zone: '1F 01 남쪽 방폭문',
      script: sanitizeDialogueAndHudText(
        '오버로드 원, 구사 점 팔 메가헤르츠다, 밴스. 폭풍 해일로 네 뒤의 자동 방조제 문이 방금 닫혔다. 열 안전장치가 섬 전체를 유리로 태워 버릴 자정까지 시간이 남아 있다. 계속 안쪽으로 들어가고 트인 캣워크에서는 떨어져 있어라.',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '제4섹터 송신기 잡음',
      zone: '1F 05 서쪽 식물 온실',
      script: sanitizeDialogueAndHudText(
        '바깥 암초에 스콜이 거세게 몰아치고 있어, 밴스, 슈트 반송파가 간신히 잡힌다. 온실 구역 쪽에서 끊긴 제4섹터 송신기 신호들이 잡히고 있어. 위층을 계속 훑으면서 자동 포탑은 피해.',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '로스토바 보안 등급 대조',
      zone: '1F 07 의료 분류 병동',
      script: sanitizeDialogueAndHudText(
        '잠깐, 밴스. 해상 선박 명단에서 그 보안 도장을 확인했다. 로스토바 박사는 이 비밀 기지의 수석 극저온 생화학자야. 정오 봉쇄 몇 시간 뒤에도 그녀의 키가 찍혔다. 안에서 아직 숨이 붙어 있거나, 스털링이 신분을 도용한 거다.',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '보안실 생체 신호 급증',
      zone: '1F 10 보안 관제실',
      script: sanitizeDialogueAndHudText(
        '방폭 셔터가 내려앉을 때 신호가 튀었어, 밴스. 열화상 스코프에 보안실 건너편 두 번째 심장 박동이 잡혔다. 유리 너머가 로스토바라면 어느 편인지 확인할 때까지 경계를 풀지 말고 중앙 아트리움 수직갱으로 이동해.',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '중앙 리프트 지하 B1 강하',
      zone: '1F 04 중앙 아트리움 리프트',
      script: sanitizeDialogueAndHudText(
        '중앙 호이스트가 침수된 격리 구역으로 내려가고 있군, 밴스. 철근 콘크리트와 바닷물이 배 위의 구사 점 팔 신호를 찢어 놓고 있다. 본관 아래 카메라는 전부 죽었으니 어둠 속에서 모퉁이를 주시해.',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '열 폭증 및 신경 충격 목걸이',
      zone: 'B1 격리 복도',
      script: sanitizeDialogueAndHudText(
        '밴스, 네 복도에 거대한 열 신호가 잡혔다! 아래에서 배회하는 저 놈은 몇 초마다 전류가 튀는 신경 목걸이를 차고 일반 실탄을 튕겨 내고 있어. 좁은 통로에서 총격전 벌이지 마, 시야를 끊고 계속 움직여.',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '극저온 에어록 구조 신호',
      zone: 'B1 극저온 에어록 접근',
      script: sanitizeDialogueAndHudText(
        '전방 제염 에어록 격벽 너머에서 미약한 송신기 신호가 뛰고 있어, 밴스. 로스토바의 연구실 주파수고 압력 밀폐가 빠르게 무너지고 있다. 네 선택이야, 계약직: 잠금을 풀고 끌어내든가 격벽을 두고 아래층으로 내려가든가.',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '해상 중계선 위치 노출',
      zone: 'B1 08 / B1 10 출구 복도',
      script: sanitizeDialogueAndHudText(
        '잘 들어, 밴스. 스콜이 잠시 갠 틈에 이지스 해안 레이더가 내 중계선을 삼각 측량했다. 구사 점 팔을 열어 둘 수 있는 건 자정까지다, 단 1초만 지나도 재밍에 먹통이 된다. B1 에 묶이지 마.',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '지하 B2 극저온 구역 진입',
      zone: 'B2 01 지하 B2 진입로',
      script: sanitizeDialogueAndHudText(
        '깊은 암반이 배 위 안테나 신호를 잡음으로 갈아 버리고 있어, 밴스. 지하 B2 전 구역이 영하 냉각 라인이고 스털링의 임원진 기록 서버도 그 아래서 돌고 있을 거다. 서리를 조심하고 총기를 건조하게 유지해.',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '산성 수로와 별관 인근 움직임',
      zone: 'B2 07 / B2 08 구역',
      script: sanitizeDialogueAndHudText(
        '바깥 파도가 선체를 때리고 자정 창은 빠르게 말라 가고 있다, 밴스. 산성 수로와 얼어붙은 보안 별관 근처에서 묵직한 생체 움직임이 다수 잡힌다. 추위 속에서 호흡을 고르고 모든 출입구를 주시해.',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '원장 수신 확인 및 노심 정화',
      zone: 'B2 12 / B2 13 원자로 구역',
      script: sanitizeDialogueAndHudText(
        '배의 접시 안테나가 스털링 원장의 암호화 핸드셰이크를 잡았다, 밴스! 구사 점 팔로 업로드 대기 중이니 극저온 정화가 노심을 봉인할 때까지 원자로 갑판을 지켜. 중화제가 실패하면 섬을 불태워도 균주가 바다로 새는 걸 못 막아.',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '암호화 패킷 전송 및 교신 종료',
      zone: 'B2 15 화물 엘리베이터 상승',
      script: sanitizeDialogueAndHudText(
        '화물 케이지가 올라간다, 밴스! 지향성 재밍이 마스트를 찢어발기고 있지만 암호화 버스트가 지금 수평선 너머로 쏘아지고 있어. 그 수직갱을 버티고 자정이 0 이 되기 전에 부두에 닿아라. 오버로드 교신 끝.',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '서쪽 온실 조난 반송파 감청',
      zone: '1F 05 서쪽 식물 온실',
      script: sanitizeDialogueAndHudText(
        '잠깐, 서쪽 온실에서 구사 점 팔 메가헤르츠의 조난 반송파를 수신하고 있다. 신원을 밝혀라. 로스토바 박사인가? 잘 들어, 난 해상 중계선 오버로드 원이다. 방조제는 15분 전에 잠겼고, 자정 열 안전장치가 00 시에 섬 전체를 유리로 태울 거다. 파열된 냉각관 밖으로 빠져나와 안쪽으로 계속 이동해.',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '복제된 극저온 승인 로그',
      zone: '1F 07 의료 분류 병동',
      script: sanitizeDialogueAndHudText(
        '해상 중계기에서도 똑같은 승인 도장을 확인했소, 로스토바 박사. 정오 유출 몇 시간 뒤에 스털링 소장이 당신 극저온 자격을 복제한 거요. 인체 실험에 서명하지 않았다는 확실한 증거를 원하면 원본 서버 기록은 지하 B2 에 있소.',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '보안실 외부 계약직 조우',
      zone: '1F 10 보안 관제실',
      script: sanitizeDialogueAndHudText(
        '셔터가 떨어질 때 폭풍 잡음을 뚫고 신호가 튀었소, 박사. 내 열화상 스코프가 유리 너머에 있는 외부 계약직 요원을 잡았소. 스털링의 청소부 팀 소속이 아니니 쏘지 말고 중앙 아트리움 쪽으로 이동하시오.',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // 제1막',
      actLabel: '제1막 // 1F 상층부',
      title: '중앙 아트리움 리프트 호출 잠금',
      zone: '1F 04 중앙 아트리움',
      script: sanitizeDialogueAndHudText(
        '호이스트 계측상 중앙 수직갱 케이지가 이미 지하 B1 층에 내려가 있소, 로스토바 박사. 아트리움 콘솔의 삼문장 연동 장치가 브레이크를 잡고 있소. 상층 윙에서 빠진 휘장을 회수해 케이지를 다시 끌어올리시오.',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '리프트 호출 및 지하 B1 강하',
      zone: '1F 04 중앙 아트리움 리프트',
      script: sanitizeDialogueAndHudText(
        '호이스트 호출이 먹혀 지하 B1 층으로 내려가는 중이오, 박사. 침수된 콘크리트와 바닷물 간섭이 배 위 구사 점 팔 신호를 찢고 있소. 고인 물 위에서는 발소리를 죽이시오, 아래는 소리가 빨리 퍼집니다.',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '줄리안 손 생체 목걸이 경보',
      zone: 'B1 격리 복도',
      script: sanitizeDialogueAndHudText(
        '로스토바 박사, 거대한 열 접촉체가 방금 당신 복도에 들어섰소! 잠깐, 신경 목걸이 생체 태그는 줄리안 손의 것이오. 스스로 무엇을 주사했든 당신이 알던 사람은 이미 사라졌소. 시야를 끊고 닿으려 하지 마시오.',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '극저온 에어록 내 고립 신호',
      zone: 'B1 극저온 에어록 접근',
      script: sanitizeDialogueAndHudText(
        '전방 제염 에어록 안에 갇힌 송신기가 뛰고 있소, 로스토바. 위층에서 본 계약직 밴스요, 안쪽 셔터 밀폐가 무너지고 있소. 박사가 결정하시오: 잠금을 풀고 꺼내 주든가 격벽을 두고 아래 실험실로 내려가든가.',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // 제2막',
      actLabel: '제2막 // 지하 B1 층',
      title: '해상 중계선 위치 노출',
      zone: 'B1 08 / B1 10 출구 복도',
      script: sanitizeDialogueAndHudText(
        '나쁜 교신 상황이오, 로스토바. 스콜이 잠시 걷힌 틈에 이지스 해안 레이더가 내 중계선을 삼각 측량했소. 지향성 재밍으로 끊기기 전 자정까지만 구사 점 팔을 유지할 수 있소. 계속 아래층 화물 수직갱 쪽으로 밀어붙이시오.',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '지하 B2 금고 및 서버 코어',
      zone: 'B2 01 지하 B2 진입로',
      script: sanitizeDialogueAndHudText(
        '깊은 암반이 배의 반송파를 속삭임 수준으로 눌러 대고 있소, 박사. 지하 B2 의 영하 배관 압력은 아직 버티고 있소. 당신의 옛 극저온 보관소와 스털링의 임원 서버가 모두 이 층에 있으니 서리 속에서 조심해 움직이시오.',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '산성 수로와 보안 별관 수색',
      zone: 'B2 07 / B2 08 구역',
      script: sanitizeDialogueAndHudText(
        '자정 시한이 빠르게 새어 나가고 바깥 파도도 거세오, 로스토바. 열화상 탐색상 산성 수로와 얼어붙은 보안 별관 근처에 묵직한 움직임이 있소. 침착하게 절차를 지키며 서리 안개와 모든 출입구를 살피시오.',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '내부 고발 드라이브 및 노심 정화',
      zone: 'B2 04 / B2 13 원자로 구역',
      script: sanitizeDialogueAndHudText(
        '배의 접시 안테나가 당신의 암호화 내부 고발 드라이브를 잡았소, 박사! 극저온 중화제가 바이오 원자로 노심을 채우는 동안 원자로 갑판을 사수하시오. 격리 밸브가 잠기는 즉시 화물 전실로 향하시오.',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // 제3막',
      actLabel: '제3막 // 지하 B2 층',
      title: '화물 상승 및 오버로드 교신 종료',
      zone: 'B2 15 화물 엘리베이터 상승',
      script: sanitizeDialogueAndHudText(
        '화물 케이지가 올라가고 있소, 엘레나! 이지스 재밍이 선체를 두드리고 있지만 당신 고발 드라이브와 스털링의 원장은 지금 수평선 밖으로 뚫고 나갔소. 리프트 수직갱을 버텨 자정이 0 이 되기 전에 부두로 빠져나오시오. 오버로드 교신 끝.',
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
    const elenaWindowText = `${elenaHoursLeft}시간 45분`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `94.8 MHz 주파수에서 미확인 반송파 감지, 신원을 밝혀라! [short] 정찰 01 요원이 남쪽 벽을 돌파한 {cyan:${vanceStartClock}} 에 외곽 방조제 문이 잠겼다. [beat] 현재 시각 {cyan:${elenaStartClock}}, {crimson:00:00:00 제로 아워} 까지 {amber:${elenaWindowText}} 남았다. [short] 위치 추적 결과 {cyan:1F 05 서쪽 식물 온실} 의 경비원 무전기다: 누가 송신 중인가?`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `확인했다, 로스토바 박사. 해상의 오버로드 원이다. [short] 선봉 요원 한 명이 15분 먼저 침투했으니 추위 속에서 경계를 늦추지 마라. [beat] 자정 전에 {crimson:중앙 아트리움} 쪽으로 이동해 아래층으로 내려가는 수직갱을 찾아내시오.`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `자동 방조제 벽은 단단히 잠겼다, 로스토바 박사. 열려 있는 출구는 {cyan:크래들} 최하층의 {crimson:화물 수직갱} 뿐이다. [short] 외부 계약직 요원이 15분 전에 남문을 뚫고 들어갔으니 구석을 잘 살펴라. {crimson:00:00:00 제로 아워} 전에 {crimson:중앙 아트리움} 으로 향하라!`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `정찰 01 밴스, 여기는 해상 중계선의 {cyan:오버로드 원 헤일 사령관}, 94.8 MHz 다. [short] 폭풍 해일로 {cyan:${vanceStartClock}} 에 자동 방조제 문이 잠겼고 {crimson:00:00:00 제로 아워} 까지 실제 {amber:${windowHrs}시간} 남았다. [beat] {crimson:1F 01 남문} 에서 비컨을 잡았다: 상태를 보고하라!`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `수신 양호, 밴스. [short] 계속 안쪽으로 이동하며 접수 구역을 훑고 트인 캣워크는 피하라. [beat] 1F 아래로는 시설 카메라가 전부 죽었으니 어둠 속에서 모퉁이와 소음을 조심해.`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `자동 방조제 문은 완전히 잠겼다, 밴스. 이 섬을 벗어날 유일한 길은 {crimson:00:00:00 제로 아워} 전에 최하층의 {crimson:깊은 화물 수직갱} 을 타는 것뿐이다. [short] 1F 안쪽으로 전진해 지하 B1 으로 내려가는 경로를 찾아라!`,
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
    const cs = isElena ? '로스토바 박사' : '밴스';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 온실' : 'TX 01 // 1F 01 정문',
        title: `TX 01 방조제 봉쇄 교신 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 오버로드 원 해상 중계선',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `서쪽 온실에서 94.8 MHz 조난 반송파를 수신 중이오, ${cs}. [short] 시계는 방조제 봉쇄 15분 뒤인 {cyan:${activeStartClock}}, 열 안전장치가 {crimson:00:00:00 자정} 에 {crimson:크래들} 을 유리화하기 전까지 {amber:${activeWindowTxt}} 남았다. [beat] 파열된 냉각관에서 벗어나 안쪽으로 전진하며 {crimson:B2 15 화물 엘리베이터} 로 향하시오.`
            : `오버로드 원, 구사 점 팔 메가헤르츠다, 밴스. [short] 폭풍 해일로 네 뒤의 자동 방조제 문이 {cyan:${activeStartClock}} 에 닫혔다. [beat] 열 안전장치가 섬 전체를 유리화하는 {crimson:00:00:00 자정} 까지 {amber:${activeWindowTxt}} 남았다. 계속 안쪽으로 들어가고 캣워크에서는 떨어져 있어라.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `헤일 사령관 (TX 01): {cyan:${activeStartClock}} 이후 방조제 잠금! {cyan:1F 05} 냉각관 피해서 {crimson:00:00:00} 전 {crimson:B2 15} 로.`
            : `헤일 사령관 (TX 01): 방조제 문 잠금! {crimson:00:00:00} 열 안전장치 전 {crimson:B2 15 화물 수직갱} 에 도달하라.`,
        ),
        bullets: [
          {
            label: '자정 열 안전장치',
            richLine: sanitizeDialogueAndHudText(
              '열 안전장치가 {crimson:00:00:00 자정} 에 가동하니 섬이 유리화되기 전에 {crimson:B2 15 화물 엘리베이터} 에 도달하라.',
            ),
          },
          {
            label: '폭풍 외곽 봉쇄',
            richLine: sanitizeDialogueAndHudText(
              '자동 방조제 문이 봉쇄되었다. 안쪽으로 전진하고 노출된 {amber:캣워크} 는 피하라.',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 아트리움 허브',
        title: `TX 02 아트리움 삼문장 리프트 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 오버로드 원 해상 중계선',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `비컨이 {cyan:1F 04 중앙 아트리움} 에 진입했소, ${cs}. [short] 호이스트 계측상 북쪽 {crimson:B1 작업 리프트} 케이지가 이미 지하 B1 에 내려가 {cyan:삼문장 받침대} 로 잠겨 있소. [beat] {crimson:1F 03 공구실, 1F 07 냉동 약품실, 1F 09 서재} 에서 {crimson:태양, 달, 별 문장} 을 회수해 잠금을 풀고 케이지를 부르시오.`
            : `비컨이 {cyan:1F 04 중앙 아트리움} 에 진입했다, ${cs}. [short] 시설 도면상 북쪽 {crimson:B1 작업 리프트} 가 {cyan:삼문장 받침대} 에 클램프로 묶여 있어. [beat] {crimson:1F 03 공구실, 1F 07 냉동 약품실, 1F 09 서재} 에서 {crimson:태양, 달, 별 문장} 을 회수해 호이스트 클램프를 풀어라.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? '헤일 사령관 (TX 02): {crimson:해, 달, 별 문장} 을 {cyan:1F 04 받침대} 에 꽂아 {crimson:B1 리프트} 를 1F 로 호출하라.'
            : '헤일 사령관 (TX 02): {cyan:1F 03, 1F 07, 1F 09} 의 {crimson:해, 달, 별 문장} 을 {cyan:1F 04 받침대} 에 꽂아라.',
        ),
        bullets: [
          {
            label: '아트리움 연동 받침대',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? '세 {crimson:설립자 휘장} 을 {cyan:1F 04 받침대} 에 장착해 B1 에서 {crimson:리프트} 를 끌어올리시오.'
                : '{crimson:설립자 휘장} 을 {cyan:1F 04 받침대} 에 꽂아 북쪽 수직갱 클램프를 해제하라.',
            ),
          },
          {
            label: '상층 윙 구역',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:1F 03 공구실, 1F 07 약품실, 1F 09 서재} 를 수색해 {crimson:B1 리프트} 를 해방하라.',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F 격리 구역',
        title: `TX 03 분류실 암호와 무기고 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 오버로드 원 해상 중계선',
        voiceScript: sanitizeDialogueAndHudText(
          `{cyan:1F 격리 구역} 에서 반송파를 잡았다, ${cs}. [short] 북동쪽 {cyan:1F 06 분류실 사물함} 에 예비 장비와 {crimson:1F 11 무기고} 암호가 들어 있다. [beat] {cyan:1F 10 보안 관제실} 화면을 살피고, {amber:중장갑 라이엇 허스크} 의 정면 철판에 총알을 낭비하지 마라.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 03): {cyan:1F 06} 암호로 {crimson:1F 11 무기고} 를 열고 {amber:라이엇 허스크 정면 방패} 는 피해라.',
        ),
        bullets: [
          {
            label: '무기고 접근 권한',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:1F 06 사물함} 을 해독해 {crimson:1F 11 무기고} 와 복귀 통로를 열어라.',
            ),
          },
          {
            label: '방탄 방패 적대체',
            richLine: sanitizeDialogueAndHudText(
              '{amber:중장갑 라이엇 허스크} 는 정면 탄환을 강철 방패로 튕겨 낸다. 측후방으로 우회하라.',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 사각지대',
        title: `TX 04 지하 B1 에어록 경보 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 감쇠 해상 신호',
        voiceScript: sanitizeDialogueAndHudText(
          `{cyan:지하 B1 층} 에 내려왔군, ${cs}. 여기는 {amber:시설 카메라가 전부 죽어 있다}. [short] 지진 센서가 {crimson:B1 01 제염 에어록} 안쪽의 생존자를 포착했고 실내 산소가 급감 중이야! [beat] {crimson:B1 07 발전실의 400A 퓨즈} 나 바로 옆 {cyan:B1 02 덕트의 리튬 배터리} 로 전력을 끌어와라.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 04): {crimson:B1 07 400A 퓨즈} 나 {cyan:B1 02 배터리} 로 {crimson:B1 01 에어록} 을 개방하라.',
        ),
        bullets: [
          {
            label: '제염 에어록 강제 개방',
            richLine: sanitizeDialogueAndHudText(
              `{crimson:B1 07 400A 퓨즈} 또는 {cyan:B1 02 배터리} (${airlockWaveSec}초 방어) 로 {crimson:B1 01} 을 열어라.`,
            ),
          },
          {
            label: '암실 차폐 구역',
            richLine: sanitizeDialogueAndHudText(
              'B1 01 북쪽의 {crimson:B1 03 사진 암실} 은 적대체로부터 차단되어 있다.',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 화물 잠금',
        title: `TX 05 발전기 전력 및 극저온 카드 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 감쇠 해상 신호',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `도면상 {crimson:B1 04 의 B2 화물 리프트} 는 이중 잠금을 풀어야 한다, ${cs}. [short] {cyan:B1 07 발전실} 에서 {cyan:480V 전력} 을 복구하고, {crimson:B1 06 영안실 필름} 을 {cyan:B1 03 암실} 에서 현상해 {crimson:B1 10 금고의 극저온 카드} 에 닿아라. [beat] 골리앗에게 몰리면 {amber:B1 07 붉은 증기 밸브} 를 주시해.`
            : `도면상 {crimson:B1 04 의 B2 화물 리프트} 는 이중 잠금을 풀어야 한다, ${cs}. [short] {cyan:B1 07 발전실} 에서 {cyan:480V 전력} 을 복구하고 {crimson:B1 05 부검실} 에서 {crimson:극저온 카드} 를 회수하라. [beat] 골리앗 주위에서는 {amber:B1 07 붉은 증기 밸브} 를 빼고, {cyan:B1 03} 필름에서 {crimson:.44 매그넘} 금고 번호를 확인해.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? '헤일 사령관 (TX 05): {crimson:B2 리프트} 에는 {cyan:B1 07 전력} 과 {cyan:B1 03 현상} 기반 {crimson:B1 10 카드} 가 필요하다.'
            : '헤일 사령관 (TX 05): {crimson:B2 리프트} 에는 {cyan:B1 07 전력} 과 {crimson:B1 05 카드} 가 필요하다. 골리앗에겐 {amber:증기 밸브}.',
        ),
        bullets: [
          {
            label: 'B2 리프트 이중 연동',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? '{cyan:B1 07 480V 전력} 과 {crimson:B1 10 금고 극저온 카드} 로 {crimson:B1 04 리프트} 를 개방.'
                : '{cyan:B1 07 480V 전력} 과 {crimson:B1 05 부검실 극저온 카드} 로 {crimson:B1 04 리프트} 를 개방.',
            ),
          },
          {
            label: '터빈실 증기 밸브',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B1 07} 내부 {amber:붉은 증기 밸브} 를 개방해 실험체 04 골리앗을 비틀거리게 하라.',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // 지진 추적 경보',
        title: 'TX 06 바이오 워든 신경 목걸이 경고',
        frequencyLabel: '94.8 MHz // 긴급 지진 신호',
        voiceScript: sanitizeDialogueAndHudText(
          `구사 점 팔에 긴급 지진 파형이 떴다, ${cs}: {amber:육중한 군화 발소리} 가 지하 B1 을 쓸고 있어! [short] {amber:몸통 사격전은 그만둬라}, 저 {amber:바이오 워든} 은 일반 총상을 맞는 즉시 봉합한다. [beat] {cyan:신경 충격 목걸이} 를 과부하시켜 {cyan:${collarStunTxt} 초} 경직시키거나 엄폐물 뒤에서 불을 끄고 시선을 끊어.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `헤일 사령관 (TX 06): {amber:바이오 워든은 총상을 회복한다}! {cyan:목걸이 (${collarStunTxt}초)} 를 과부하시키거나 {crimson:B1 03} 로 피하라.`,
        ),
        bullets: [
          {
            label: '목걸이 과부하 구간',
            richLine: sanitizeDialogueAndHudText(
              `전격이나 정밀 타격으로 {amber:워든 목걸이} 를 {cyan:${collarStunTxt} 초} 동안 마비시켜라.`,
            ),
          },
          {
            label: '광학 차단 및 엄폐',
            richLine: sanitizeDialogueAndHudText(
              '엄폐 뒤에서 광원을 끄고 시야를 끊거나 {crimson:B1 03 사진 암실} 로 후퇴하라.',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 동쪽 수술 구역',
        title: `TX 07 침수 복도 및 수술실 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 지하 음향 경보',
        voiceScript: sanitizeDialogueAndHudText(
          `동쪽 수술 구역에서는 발밑을 조심해, ${cs}. [short] {amber:B1 11 복도} 에 고인 물은 {cyan:B1 08 펌프실의 배수 밸브 휠} 을 돌리지 않으면 천둥처럼 울린다. [beat] {crimson:B1 12 수술실} 을 돌파하기 전에 {cyan:B1 13 준비실} 에서 {cyan:기절 장비} 를 챙겨야 {amber:바이오 워든} 에게서 파트너를 빼낼 수 있다.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 07): {cyan:B1 08} 에서 {amber:B1 11 물} 을 빼고, {crimson:B1 12} 전 {cyan:B1 13} 기절 장비를 확인하라.',
        ),
        bullets: [
          {
            label: '펌프 배수 밸브',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B1 08 배수 휠} 을 돌려 {amber:B1 11 복도} 의 시끄러운 물소리를 없애라.',
            ),
          },
          {
            label: '수술실 긴급 개입',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:B1 12} 에서 10초 안에 {cyan:B1 13 섬광탄이나 스턴 셀} 을 써서 파트너를 지켜라.',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 심층 암반',
        title: `TX 08 지하 B2 도착 브리핑 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 심층 암반 잡음',
        voiceScript: sanitizeDialogueAndHudText(
          `{cyan:B2 01 승강장} 위의 깊은 암반을 뚫느라 반송파가 간신히 닿는다, ${cs}. [short] 동쪽 도크에서 전지를 채우고 B1 04 로 통하는 {cyan:B2 02 사다리 수직갱} 빗장을 연 뒤 {crimson:B2 03 정비 숙소} 에서 숨을 골라. [beat] 산성 수로를 건너기 전에 {cyan:B2 03 과 B2 04} 에서 {amber:파란 약초와 해독 젤} 을 챙겨.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 08): {cyan:B2 02 사다리} 를 열고 {crimson:B2 03} 확인 후 {cyan:B2 04} 에서 {amber:파란 약초} 를 챙겨라.',
        ),
        bullets: [
          {
            label: '사다리 수직갱과 도크',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 01} 에서 전지 충전, {cyan:B2 02 사다리} 로 B1 04 연결 후 {crimson:B2 03} 확보.',
            ),
          },
          {
            label: '산성 수로 대비',
            richLine: sanitizeDialogueAndHudText(
              'B2 07 을 돌리기 전 {cyan:B2 03 과 B2 04} 에서 {amber:파란 약초와 해독 젤} 을 준비하라.',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 냉각실 및 산성 수로',
        title: `TX 09 냉각 중화제 및 도개교 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 심층 암반 잡음',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `{cyan:B2 05 냉각 연구실} 내부 열 센서가 급등했다, ${cs}! [short] {amber:냉각 벤트 네 개} 를 빼서 히드라를 얼린 뒤 원심분리기에서 {crimson:B2 08 기제} 와 {crimson:B2 09 추출물} 을 합성해. [beat] 산성 배수로 위 {cyan:B2 07 도개교} 를 돌릴 땐 {amber:파란 약초} 를 가까이 두어라.`
            : `{cyan:B2 05 냉각 연구실} 내부 열 센서가 급등했다, ${cs}! [short] {amber:냉각 벤트 네 개} 를 빼서 히드라를 얼린 뒤 {crimson:B2 04 기제} 와 {crimson:식물 추출물} 로 {crimson:극저온 중화제} 를 합성해. [beat] 동쪽 {cyan:B2 07 산성 도개교} 를 내릴 땐 {amber:파란 약초} 를 곁에 두어라.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 09): {amber:냉각 벤트} 로 히드라를 얼리고 {cyan:B2 05} 에서 {crimson:중화제} 합성 후 {cyan:B2 07} 을 내려라.',
        ),
        bullets: [
          {
            label: '극저온 중화제 합성',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? '{cyan:B2 05 원심분리기} 에서 {crimson:B2 08 기제와 B2 09 추출물} 을 조합해 {crimson:B2 07 덩굴} 을 녹여라.'
                : '{cyan:B2 05 원심분리기} 에서 {crimson:B2 04 기제와 B2 05 추출물} 을 조합해 {crimson:B2 07 덩굴} 을 녹여라.',
            ),
          },
          {
            label: '도개교 산성 유출',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 07 크랭크} 에서 부식 비말에 대비해 {amber:파란 약초나 해독 젤} 을 구비하라.',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 원자로 노심',
        title: `TX 10 바이오 원자로 노심 공방전 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 긴급 노심 열 원격 측정',
        voiceScript: sanitizeDialogueAndHudText(
          `노심 열기가 레드라인을 넘고 있다, ${cs}: {cyan:B2 10 제어 브리지} 에서 방폭문을 열고 {crimson:B2 13 바이오 원자로 노심} 으로 진입하라! [short] {cyan:노심 주입구} 에 {crimson:극저온 중화제} 를 주입하고 {cyan:${siegeSecTxt} 초} 동안 갑판을 사수해. [beat] {amber:빛나는 붉은 낭종 노드} 를 노려 노심 촉수를 끊고 구속을 해제하라.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `헤일 사령관 (TX 10): {cyan:B2 13} 에 {crimson:중화제} 주입 ({cyan:${siegeSecTxt}초}: {amber:붉은 낭종 노드} 절단).`,
        ),
        bullets: [
          {
            label: '마더 균주 동결',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 13} 에 {crimson:극저온 중화제} 를 주입하면 {crimson:B2 15} 에이펙스 워든의 외피가 부서진다.',
            ),
          },
          {
            label: '촉수 낭종 약점',
            richLine: sanitizeDialogueAndHudText(
              '{amber:빛나는 붉은 낭종 노드} 를 타격해 노심 촉수를 깔끔하게 절단하라.',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 마지막 30분',
        title: `TX 11 최종 삼십분 경보 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 해상 우선 긴급 전문',
        voiceScript: sanitizeDialogueAndHudText(
          `구사 점 팔 우선 긴급 전문이다, ${cs}! [short] 섬 시계가 방금 {crimson:23:30:00} 을 쳤어, {crimson:00:00:00 제로 아워} 까지 딱 {crimson:삼십 분} 남았다! [beat] {amber:지하 B2} 아래 플라즈마 배관이 이천 도를 넘기고 있다. [short] {cyan:B2 13 노심} 을 정화하고 {crimson:B2 12 원장} 을 확보한 뒤 지금 즉시 {crimson:B2 15 화물 엘리베이터} 로 가라!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 11): 시각 {crimson:23:30:00} ({crimson:30분 남음})! {cyan:B2 13} 정화, {crimson:B2 12 원장} 회수 후 {crimson:B2 15} 로!',
        ),
        bullets: [
          {
            label: '자정까지 삼십 분',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:00:00:00} 정각에 자동 제로 아워 플라즈마가 {crimson:크래들} 전 층을 유리화한다.',
            ),
          },
          {
            label: '최종 탈출 체크리스트',
            richLine: sanitizeDialogueAndHudText(
              '{cyan:B2 13 정화} 완료, {crimson:B2 12 총괄 원장} 회수, {crimson:B2 15 엘리베이터} 탑승.',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 화물 수직갱',
        title: `TX 12 원장 회수 및 최종 상승전 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // 해상 탈출 회선',
        voiceScript: sanitizeDialogueAndHudText(
          `마지막 구간이다, ${cs}! [short] 아무도 오늘 밤을 덮지 못하도록 {cyan:B2 12 데이터 보관실} 의 {crimson:네크로제네시스 총괄 원장} 없이 떠나지 말고 {crimson:B2 14} 에서 예비 탄약도 챙겨라. [beat] {crimson:B2 15 화물 엘리베이터} 위에서는 {crimson:천장 레일건} 이 떨어질 때까지 {amber:모서리 전기 철탑} 을 가동해 에이펙스 워든을 묶어라!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          '헤일 사령관 (TX 12): {crimson:B2 12 원장} 확보 후 {crimson:B2 15} 에서 {amber:전기 철탑} 과 {crimson:천장 레일건} 을 사용하라!',
        ),
        bullets: [
          {
            label: '총괄 원장 증거',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:B2 12 총괄 원장} 을 휴대하면 이지스가 발병을 은폐할 수 없게 된다.',
            ),
          },
          {
            label: '화물 수직갱 결전',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:B2 15} 에서 {amber:전기 철탑} 을 가동하고 {crimson:천장 레일건} 을 방출해 수직갱을 돌파하라.',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        '바깥에서 아예 용접해 버렸군. 좋아, {crimson:다니엘}, 대체 어디 있는 거냐?',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        '바깥에서 아예 용접해 버렸군. [short] 좋아, 다니엘, 대체 어디 있는 거냐?',
      ),
      titleBadge: '장면 01 // 1F 01 정문 게이트',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        '환기구 낙하는 무사했고, 경비원 {cyan:94.8 MHz 무전기} 도 헤일에게 닿았어. 잠깐…… 화분 옆에 {cyan:깨진 진압용 바이저} 가 있네, 끈에 {amber:D. 밴스 상병} 이라고 적혀 있어.',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        '환기구 낙하는 무사했고, 경비원 구사 점 팔 메가헤르츠 무전기도 헤일에게 닿았어. [short] 잠깐, 화분 옆에 깨진 진압용 바이저가 있네, 끈에 다니엘 밴스 상병이라고 적혀 있어.',
      ),
      titleBadge: '장면 01 // 1F 05 서쪽 식물 온실',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        '{amber:정면 장갑} 이 포탑 탄환까지 튕겨냈어. 옆구리로 돌아가야겠군.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '정면 장갑이 포탑 탄환까지 튕겨냈어. [short] 옆구리로 돌아가야겠군.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '가슴 쪽이 {amber:두꺼운 방탄판} 으로 덮여 있어. 정면 사격은 소용없겠어.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '가슴 쪽이 두꺼운 방탄판으로 덮여 있어. [short] 정면 사격은 소용없겠어.',
      ),
      titleBadge: '장면 02 // 1F 08 북쪽 격리 복도',
    },
    scene_03_vance: [
      '손 들어! 당장 두 손 보이게 들어!',
      '쏘지 마세요! 제발, 비무장이에요! 가운 보세요, 전 여기 연구원이에요!',
      '로스토바, 극저온동 소속이군. 내 이름은 밴스, 계약 수습 요원이다. 중앙 계단은 피하고, 난 B1 으로 내려간다.',
    ],
    scene_03_elena: [
      '잠깐, 쏘지 마세요! 극저온 연구동 엘레나 로스토바 박사예요!',
      '진정해요, 로스토바. 내 이름은 밴스요. 뒤쪽 문 단단히 잠그고 머리 숙이고 있으시오.',
    ],
    scene_03_badge: '장면 03 // 1F 10 보안 관제실',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        '이 아래 건물 카메라는 싹 다 나갔어, 헤일. 내 {cyan:보디캠} 을 생중계로 돌린다.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '이 아래 건물 카메라는 싹 다 나갔어, 헤일. [short] 내 보디캠을 생중계로 돌린다.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '시설 영상 회선이 완전히 끊겼어요. 지금 제 {cyan:옷깃 카메라} 를 실시간 송출로 전환할게요.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '시설 영상 회선이 완전히 끊겼어요. [short] 지금 제 옷깃 카메라를 실시간 송출로 전환할게요.',
      ),
      titleBadge: '장면 04 // B1 01 화물 리프트',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        '총알이 그대로 튕겨 나갔어! 저 놈 목에 빛나는 {cyan:목걸이} 를 봐.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        '총알이 그대로 튕겨 나갔어! [short] 저 놈 목에 빛나는 목걸이를 봐.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '줄리안…… 세상에. 저 {cyan:충격 목걸이} 가 그나마 박사님을 붙잡아 두는 유일한 장치예요.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        '줄리안, 세상에. [short] 저 충격 목걸이가 그나마 박사님을 붙잡아 두는 유일한 장치예요.',
      ),
      titleBadge: '장면 05 // B1 01 관찰 유리창',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! 물러나! 저놈 {cyan:목걸이} 를 노리거나 시선을 끌어!`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! 물러나! [short] 저놈 목걸이를 노리거나 시선을 끌어!`,
        ),
      titleBadge: '장면 06 // B1 12 신경 수술실',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `무사히 내려왔군요, ${call}! 방심하지 마요, 제가 {amber:약점} 을 짚어 주고 치료도 챙겨 줄게요.`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `무사히 내려왔군요, ${call}! [short] 방심하지 마요, 제가 약점을 짚어 주고 치료도 챙겨 줄게요.`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `한참 걸렸구만, ${call}. 바짝 붙어, 측면은 내가 맡을 테니.`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `한참 걸렸구만, ${call}. [short] 바짝 붙어, 측면은 내가 맡을 테니.`,
        ),
      titleBadge: '장면 07 // B2 01 화물 하역장',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        '다리가 묶였어! 촉수에 빛나는 {crimson:붉은 노드} 를 부숴 줘!',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        '다리가 묶였어! [short] 촉수에 빛나는 붉은 노드를 부숴 줘!',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:중화제} 잠금 완료! 노심 정화가 시작됐다, 이 갑판을 사수하라!',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        '중화제 잠금 완료! [short] 노심 정화가 시작됐다, 이 갑판을 사수하라!',
      ),
      coreLockHud: '극저온 중화제 잠금 완료 // 영하 냉기 파동이 갑판으로 확산 중!',
      titleBadge: '장면 08 // B2 13 바이오 원자로 노심',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        '드디어 껍질이 갈라지고 있어요! {crimson:자정} 전에 끝장을 내요!',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        '드디어 껍질이 갈라지고 있어요! [short] 자정 전에 끝장을 내요!',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        '{cyan:냉각 가스} 가 장갑을 깨뜨렸어! 여기가 끝이다, 덩치!',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        '냉각 가스가 장갑을 깨뜨렸어! [short] 여기가 끝이다, 덩치!',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        '껍질이 얼지 않았어요! 지상으로 뚫고 나갈 때까지 엘리베이터 갑판을 버텨요!',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        '껍질이 얼지 않았어요! [short] 지상으로 뚫고 나갈 때까지 엘리베이터 갑판을 버텨요!',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        '장갑이 아직 {amber:재생} 하고 있어! 지상 돌파까지 엘리베이터 위에서 버텨!',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        '장갑이 아직 재생하고 있어! [short] 지상 돌파까지 엘리베이터 위에서 버텨!',
      ),
      hudBanner: '화물 엘리베이터 상승 중 // 상단에서 에이펙스 균주 접근 중!',
      titleBadge: '장면 09 // B2 15 화물 엘리베이터',
    },
    b1AirlockBulkhead: {
      elenaRoute: '문이 꽉 물렸어, 박사! 멈추지 말고 B2 로 내려가!',
      vanceRoute: '밴스, 셔터가 떨어지고 있어! 날 신경 쓰지 말고 B2 로 내려가 스털링을 막아!',
      titleBadge: 'B1 에어록 // 제염 격벽 차단',
    },
    b1AirlockTrust: {
      vanceRoute: [
        '그 문을 꼭 열 필요는 없었는데…… 당신 같은 제복을 입은 사람들은 대부분 날 내버려 두고 갔을 거예요.',
        '사이렌이 울렸을 때 내 동생 다니엘이 제4섹터에 있었어. 사람 두고 떠나는 건 이제 끝이야, 엘레나. 바짝 따라와.',
      ],
      elenaRoute: [
        '안에서 끝장난 줄 알았는데. 흰 가운 치곤 배짱이 두둑하구만, 박사.',
        '엘레나라고 불러요. 아래서 우리를 쫓아다니는 저 괴물은 한때 내 스승이었던 줄리안 손이에요…… 우리가 벌인 일을 바로잡기 전까진 도망치지 않을 거예요.',
      ],
      titleBadge: 'B1 05 제염 에어록 // 신뢰 형성',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `B2 화물 리프트로 달려, ${callName}! 증기 때문에 앞을 못 보고 있어, 어서!`,
      vanceRoute: (callName) =>
        `B2 화물 리프트로 뛰어요, ${callName}! 증기 배관을 터뜨렸으니 눈이 먼 틈에 가요!`,
      titleBadge: '장면 B1 12 // 멸균 배관 교란',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `톱니를 단단히 끼워 맞췄어, ${call}! 지금 건너, 뒤돌아보지 마!`,
      vanceRoute: (call) =>
        `다리는 잠겼어요…… 난 뛰어넘을 수 없어요, ${call}. 중화제를 완성해요!`,
      titleBadge: '장면 B2 07 // 도개교 기어 고정',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `리프트 위에 있는 저 괴물을 쓰러뜨려, ${call}! 어서 움직여!`,
      vanceRoute: (call) =>
        `화물 엘리베이터로 가요, ${call}! 노심 문은 안에서 제가 봉쇄할게요!`,
      titleBadge: '장면 B2 13 // 격리 밸브 봉쇄',
    },
    b214Pact: {
      elenaRoute:
        '시계가 거의 영에 다다랐어, 엘레나. 저 수직갱 안에 무엇이 기다리든 내 등 뒤만 지켜. 우리 같이 걸어 나가는 거야.',
      vanceRoute:
        '노심은 정화했고 스털링이 숨기려던 자료도 전부 손에 넣었어요, 마커스. 마지막으로 올라가는 길이에요. 지금 와서 무리하면 안 돼요.',
      titleBadge: 'B2 14 냉각탑 전실 // 엘리베이터 앞의 맹세',
    },
    b208FrozenCorporal: {
      blackBox: '격벽 오버라이드 잠금! 극저온 문을 닫아 걸어, 놈들이 리프트에 닿지 못하게 해!',
      elenaLine:
        '다니엘에게, 영원히, 사라와 릴리가…… 엘리베이터에 못 닿도록 안에서 별관을 봉쇄한 거군요. 편히 쉬어요, 상병님. 반드시 진실을 전하겠습니다.',
      vanceLine:
        '작별 인사조차 못 했는데…… 추위가 널 덮칠 때까지 문을 붙잡고 있었구나. 로켓은 챙겼어, 대니. 사라와 릴리가 네가 한 일을 알게 될 거야.',
      partnerAfterElena: '고마워, 엘레나…… 그 애 몫까지 끝을 내자고.',
      partnerAfterVance:
        '엘리베이터에 닿지 못하게 안에서 별관을 잠갔던 거예요, 마커스. 사라와 릴리에게 반드시 진실이 닿게 하겠다고 맹세해요.',
      titleBadge: 'B2 08 영하 별관 // 다니엘 밴스 상병',
    },
    b204StageOnePurge: {
      terminal: '1단계 병원체 캐니스터 정화 완료. 순수 극저온 중화제 촉매 합성 완료.',
      elenaLine:
        '이 모든 걸 시작한 공식에 내 이름이 적혀 있었어…… 이제 내 손으로 끝내겠어.',
      vanceLine:
        '로스토바의 개인 금고라…… 자기 샘플을 직접 불태우고 중화제를 남겨 뒀군. 첫날부터 이걸 막으려 했던 거야.',
      partnerAfterElena:
        '도망치지 않고 스털링이 저지른 짓을 치우려고 남았군, 엘레나. 저 촉매를 노심으로 가져가자.',
      partnerAfterVance:
        '믿어 줘서 고마워요, 마커스. 노심에 주입하고 줄리안이 시작했던 일을 마무리해요.',
      titleBadge: 'B2 04 극저온 기록 금고 // 1단계 정화',
    },
    defeat2c: {
      titleBadge: 'B2 // 파트너 부상 후송',
      elenaCoverBurst:
        '놈들을 밀어냈어, 먼저 가! 난 비상 통로로 물러날게!',
      vanceCoverBurst:
        '멈추지 말고 계속 가! 뒤는 내가 끊어 놨어!',
      vanceReaction:
        '엘레나…… 이 구역은 내가 이어갈게. 엘리베이터 앞에서 보자고.',
      elenaReaction:
        '마커스…… 조금만 버텨요. 제가 끝장을 내고 꼭 데리러 갈게요.',
    },
    partnerCallNames: {
      elenaTrust: '엘레나',
      elenaGuarded: '로스토바',
      elenaDoc: '박사',
      vanceTrust: '마커스',
      vanceGuarded: '밴스',
    },
    introChoices: {
      vanceBreach: '정문 외곽이 뚫렸어, 헤일, 직원들이 전부 바이오 허스크로 변이했다! [short] 다니엘을 찾고 탈출로를 확보하려고 크래들 내부로 진입한다.',
      elenaBreach: '극저온 연구동 엘레나 로스토바 박사예요! 화단 옆에서 쓰러진 제4섹터 경비원의 94.8 MHz 무전기를 주웠어요, 다니엘 밴스 상병이 우리를 위해 문을 지켜 주던 곳이에요. [short] 바이러스학 연구실 배지와 바이오 스캐너를 챙겨 아트리움으로 이동 중입니다.',
      vanceExtraction: '남쪽 방폭문이 용접으로 완전히 막혔어, 헤일! [short] 00:00 제로 아워 전에 탈출 설계도 경로를 보내 줘.',
      elenaExtraction: '극저온 연구동 엘레나 로스토바 박사예요! 온실 환기 덕트에서 내려와 쓰러진 경비원의 94.8 MHz 무전기를 찾았어요. [short] 격리 셔터가 바이오 랩을 막고 있으니 제로 아워 전에 크래들에서 빠져나갈 경로를 알려 주세요.',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: '회수: 금이 간 신분증',
      bannerDetail: 'D. 밴스 상병 // 제4섹터 보안대',
      voice: '제4섹터…… 이름표 정중앙이 깨져 있어. 실수로 떨어뜨린 게 아니야.',
    },
    f105VisorElena: {
      bannerTitle: '회수: 부서진 진압용 바이저',
      bannerDetail: '제4섹터 전술 무전 // D. 밴스 상병',
      voice: '다니엘 밴스 상병…… 맙소사, 바이저가 산산조각 났어. 왜 온실 안에서 보안대가 교전한 거지?',
    },
    f107TrialVance:
      '엘레나 로스토바 박사…… 모든 생물 무기 기록마다 이 여자 승인 도장이 찍혀 있잖아. 한패거나, 스털링에게 뒤집어쓴 거겠지.',
    f107TrialElena:
      '아니, 잠깐만…… 저건 내 배치 코드에 내 서명이잖아. 내 조직 재생 연구를 가져다가 나도 모르게 인체 실험에 썼다는 거야……',
    b108BarricadeVance:
      '빈 탄창 세 개가 가지런히 호를 그리고 있어…… 그리고 릴리의 생일 사진. 버텨, 대니. 사라한테 꼭 데려온다고 약속했단 말이다.',
    b108BarricadeElena:
      '내 팀이 아래층 문을 봉쇄할 수 있게 혼자서 이 복도를 버텨 낸 거예요…… 전 그저 화학자일 뿐, 내 연구 때문에 누군가 죽길 바란 적 없어요.',
    b110DiagnosticVance:
      '손 박사는 B1 을 봉쇄하려고 일부러 자기 몸을 저렇게 만든 건가…… 그 노인네, 확산을 가두려고 발버둥 친 거였군.',
    b110DiagnosticElena:
      '줄리안…… 유출 직전에 심박수가 치솟았네요. 내 금고에 스털링 타격대가 못 들어가게 막으려고 스스로에게 주사하신 거군요.',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '거의 바닥났네. 손 떨지 마, 엘레나…… 남은 몇 발을 신중히 쓰자.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '세 발 남았군…… 싸구려 회사 자물쇠에 황동 탄알은 늘 모자라지.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '줄리안의 신경계가 제한 장치를 완전히 꺾고 있어요…… 정면으로 맞서지 마요.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '저 신경 목걸이가 몇 초마다 불꽃을 튀기고 있어…… 시야에서 벗어나.',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '기온이 떨어진 건 정전 때문이 아니에요…… 누군가 극저온 배관을 수동으로 돌렸어요.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '격벽이 안쪽에서 휘어 있군. 묵직한 무언가가 밖으로 나가려 했어…… 입김 때문에 벌써 가늠자가 흐려져.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: '맥박이 안정되고 있어. 계속 움직이자.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: '이런 초과 근무를 뛰기엔 나이가 너무 들었어…… 계속 가지.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: '스털링 원장은 이미 확보했어, 엘레나. 아래서 1분 지체할 때마다 리프트 탈출 여유가 줄어든다.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: '저 원자로를 열어 둔 채 떠나면, 마커스, 자정에 병원체가 바다로 흘러들어가요. 멈추지 말고 걸어요.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: '아래서 시간만 태우고 있잖아, 엘레나. 소각 시계는 네 연구실을 기다려 주지 않아.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: '저 노심을 먼저 중화하지 않으면, 마커스, 아무도 이 섬에서 살아 나가지 못해요. 계속 걸어요.',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: '실험실 가운 치곤 제법인데. 전혀 얼어붙지 않았어.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: '전 극저온 유전학자예요, 마커스. 얼어붙는 것만큼은 절대 안 하는 게 제 일이거든요.',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: '로켓을 챙겨 줘서 고마워, 엘레나. 사라는 알 자격이 있어.',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: '그분 덕분에 제 팀이 B1 을 봉쇄할 시간을 벌었어요, 마커스. 헛되이 쓰지 않을게요.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: '샘플을…… 이지스가…… 묻어 버리게 둘 순……',
    vanceBeat1: '안 돼…… 이렇게 끝낼 순 없어…… 헤일, 데이터를 챙겨……',
    elenaBeat2: '엘레나, 응답하라! 로스토바 박사, 들리나? 생체 신호가 끊겼다!',
    vanceBeat2: '밴스? 밴스, 응답하라! 내 말 들려! 신호를 완전히 놓쳤다!',
    zeroHourAi:
      '시설 시계가 제로 아워 00:00:00 자정에 도달했습니다. [beat] 크래들 전 시설 열 멸균 정화를 개시합니다. [short] 모든 생체 신호가 소거되었습니다.',
    wardenAi: '바이오 워든 지령 완료. [beat] 신호 두절…… 침입자 생체 반응 종료.',
    apexAi: '에이펙스 격리 개체 활성 상태. [beat] 신호 두절…… 숙주 바이탈 정지.',
    deepAi: '생물학적 위협 무력화 완료. [beat] 신호 두절…… 크래들 격리가 유지됩니다.',
    causeLabels: {
      bio_husk: '바이오 허스크 (변이 감염체)',
      blind_crawler: '블라인드 크롤러 (음향 매복)',
      acid_spitter: '애시드 스피터 (강산 부식 독소)',
      armored_riot_husk: '중장갑 라이엇 허스크 (방패 강타)',
      bio_warden: '바이오 워든 (추적자)',
      boss: '실험체 04호: 골리앗',
      hydra: '보태니컬 히드라 (산성 군락 보스)',
      apex: '에이펙스 바이오 워든 (완전 해방)',
      zero_hour: '배드 엔딩 C // 00:00:00 제로 아워 열 멸균',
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
        ? 'B2 08 에서 회수한 각인 황동 가족 로켓 덕분에 다니엘 밴스 상병의 군인 명예가 온전히 회복되었으며, 로켓과 유족 연금이 사라와 릴리 밴스에게 직접 전달되었다.'
        : isElena
          ? '지하 B2 층 깊은 곳, B2 08 에 얼어붙은 제4섹터 상병과 그의 가족 유품은 봉쇄된 열 차단 별관 너머에 남겨진 채였다.'
          : '얼어붙은 B2 08 별관에 남겨진 다니엘 밴스의 황동 가족 로켓은 끝내 사라와 릴리 밴스에게 돌아가지 못했다.';
      const driveClause = whistleblowerDriveRecovered
        ? '동시에 B2 04 에서 확보한 엘레나 로스토바 박사의 암호화 내부 고발 드라이브가 공개 법정에서 스털링 소장의 위조 임상 시험 승인을 폭로하며 엘레나의 연구 경력에 씌워진 누명을 완전히 벗겨 주었다.'
        : '반면 내부 고발 드라이브가 B2 04 극저온 기록 금고에 남은 바람에, 1단계 임상 시험 문서에 찍힌 스털링의 위조 서명 증거는 기밀 소송 속에 묻히고 말았다.';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return '자정의 열 정화가 지하 통신망을 끊기 직전, 오버로드 헤일의 마지막 94.8 MHz 버스트 중계는 다니엘 밴스 상병의 슈트 블랙박스 기록과 엘레나의 내부 고발 드라이브를 함께 포착해 사라와 릴리에게 명예 회복을 전하고 스털링의 위조 명령을 폭로했다.';
    }
    if (danielLocketRecovered) {
      return '자정의 열 정화가 섹터 09 를 삼키기 직전, 오버로드 헤일의 마지막 94.8 MHz 중계는 다니엘 밴스 상병의 블랙박스 기록과 로켓 등록 정보를 추출해 사라와 릴리에게 명예를 돌려주었으나, B2 04 의 내부 고발 드라이브는 회수되지 못했다.';
    }
    if (whistleblowerDriveRecovered) {
      return '자정의 열 정화가 섹터 09 를 삼키기 직전, 오버로드 헤일의 마지막 94.8 MHz 중계는 내부 고발 드라이브를 크래들 밖으로 전송해 스털링의 위조 승인을 폭로했으나, 다니엘 밴스의 로켓은 B2 08 에 남았다.';
    }
    return '자정의 열 정화가 94.8 MHz 반송파를 끊기 직전, 오버로드 헤일의 최종 중계에는 단편적인 텔레메트리만 남았다. B2 08 의 황동 로켓도 B2 04 의 내부 고발 드라이브도 섹터 09 에서 회수되지 못했다.';
  },

  getEndingContent: ({endingId, operativeId, partnerState}) => {
    const isElena = operativeId === 'elena';
    const opSpeaker = isElena ? 'ELENA' : 'VANCE';
    const partnerSpeaker = isElena ? 'VANCE' : 'ELENA';
    const partnerFullName = isElena ? '마커스 밴스' : '엘레나 로스토바 박사';

    switch (endingId) {
      case 'ending_01':
        return {
          subtitleTagline:
            '좌표 북위 78.4 도 동경 14.2 도 확인 // 빙하 아래 자매 시설: 사이트 10',
          chronicleParagraphs: isElena
            ? [
                'B2 15 화물 플랫폼이 해안 폭풍우 속으로 튀어나온 순간, 엘레나 로스토바 박사와 마커스 밴스는 테르밋 폭약이 크래들을 바다 밑으로 가라앉히기 몇 초 전에 탈취한 이지스 헬기 위로 서로를 끌어올렸다.',
                '30 개의 기밀 파일과 B2 12 총괄 원장을 교차 검증한 로스토바 박사의 바이오 스캐너는 꺼져 가는 원자로가 쏜 자동 지향성 버스트를 포착한다. 극지 빙하 아래 사이트 10 에서 이미 마흔여덟 기의 바이오 원자로가 가동 중이었다.',
                '두 사람 중 누구도 안전한 항구로 기수를 돌리지 않았다. 이사회의 범죄 증거와 다니엘 밴스 상병의 군번줄을 챙긴 엘레나와 마커스는 북풍을 가르며 사이트 10 을 뿌리째 태워 버리기 위해 항법 장치에 북위 78.4 도 동경 14.2 도를 입력했다.',
              ]
            : [
                '폭풍이 몰아치는 해안 헬기 데크로 뛰쳐나온 마커스 밴스와 엘레나 로스토바 박사는 지하 폭약이 크래들을 대서양 파도 아래로 떨어뜨리는 찰나 이지스 탈출 헬기를 장악했다.',
                '기내에서 엘레나가 B2 12 총괄 원장을 해독된 30 개의 나이트메어 파일과 연결하자, 이지스 코어가 북쪽 빙붕 아래 자매 시설로 보낸 마지막 94.8 MHz 신호가 드러난다. 빙하 아래 사이트 10 에서 마흔여덟 기의 원자로가 막 깨어난 것이었다.',
                '회수한 다니엘의 인식표 옆에서 예비 탄창을 확인한 밴스는 로스토바와 눈을 마주친 뒤 폭풍 속 북쪽으로 기수를 꺾었다. 제로 아워는 크래들에서 끝나지 않았고, 사이트 10 은 그들을 예상하지 못할 것이다.',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '94.8 MHz 지향성 버스트 감청 // 발신: B2 기록 보관소',
              script:
                '에이펙스 바이오 워든 제거 확인. [short] 극지 중계소를 통해 전투 모델 오메가 텔레메트리를 빙하 아래 자매 시설로 전송 중: {crimson:사이트 10, 좌표 북위 78.4 도 동경 14.2 도}.',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `협동 탈출 // ${partnerFullName}`,
              script: isElena
                ? '{amber:총괄 원장} 과 서른 개 기밀 파일을 모두 챙겼어, 박사! 저 레이더 스파이크도 봐! [short] 극지 빙하 밑 {cyan:사이트 10} 에서 마흔여덟 개 노심이 가동되고 있어!'
                : '마커스, {amber:총괄 원장} 이 서른 개 파일을 전부 복호화했어요! [short] 이지스 코어가 극지 빙하 아래 {cyan:사이트 10} 에 있는 마흔여덟 기의 원자로를 깨웠어요!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '트루 협동 엔딩 // 침로 고정: 북위 78.4 도 동경 14.2 도',
              script: isElena
                ? '헤일 사령관은 크래들이 전부인 줄 알았겠죠. [short] 침로를 {cyan:북위 78.4 도} 로 유지해요, 마커스. 사이트 10 도 우리가 함께 끝내죠.'
                : '다니엘은 저놈들을 경고하려다 죽었어, 엘레나. [short] {cyan:북위 78.4 도} 로 고정해. 이지스 뱅가드가 숨을 곳은 이제 없다.',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            '단독 나이트메어 기록 완성 // 극지 사이트 10 을 추격하는 고독한 요원',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? '부상당한 마커스 밴스가 94.8 MHz 무전 지원 아래 구명보트로 따로 대피하는 사이, 엘레나 로스토바 박사는 절뚝이며 B2 15 화물 플랫폼에서 차가운 빗속으로 내려와 총괄 원장과 30 개의 나이트메어 파일을 품에 안았다.'
                  : '크래들의 유일한 전투 생존자로서 그을린 B2 15 플랫폼에서 쏟아지는 해안 비를 맞으며 걸어 나온 엘레나 로스토바 박사는 찢어진 방호복 품에 B2 12 총괄 원장과 30 개의 기밀 파일을 굳게 끌어안았다.',
                '뒤에서 공장이 붕괴하는 동안 바이오 스캐너가 아리스 손 박사 최후의 데드맨 암호를 해독한다. 크래들은 북위 78.4 도 동경 14.2 도에 위치한 빙하 아래 사이트 10 의 시험장에 불과했다.',
                '빗물에 젖은 부두에서 국제 재판소로 총괄 원장의 암호화 사본을 전송한 뒤, 엘레나는 사이트 10 을 혼자 해체할 모든 공식을 품은 채 새벽 안개 속으로 사라졌다.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? '부상당한 엘레나 로스토바 박사가 94.8 MHz 교신과 함께 해안 남쪽으로 먼저 탈출한 가운데, 마커스 밴스는 B2 12 총괄 원장과 30 개의 기밀 파일을 짊어지고 화염 속에서 걸어 나왔다.'
                  : '지하 폭약이 등 뒤의 크래들을 무너뜨리는 가운데 폭풍우 치는 부두에 홀로 선 마커스 밴스는 B2 12 총괄 원장과 30 개의 나이트메어 문서를 지닌 유일한 생존자가 되었다.',
                '전술 패드에 감청된 극지 중계 신호가 깜빡인다. 빙하 아래 사이트 10(북위 78.4 도 동경 14.2 도)에서 48 기의 자매 원자로가 깨어나고 있었다.',
                '다니엘 밴스 상병의 이름으로 전 세계 감시 기구에 총괄 원장을 전송한 마커스는 새 탄창을 장전하고 직접 사이트 10 을 사냥하기 위해 북쪽 폭풍 속으로 사라졌다.',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: '데드맨 암호 해독 // 30 / 30 나이트메어 기밀 문서',
              script:
                '서른 개의 기록과 총괄 원장을 모두 회수했다면 잘 들어 두게. [beat] 크래들은 시험장에 불과했어. 얼음 아래 {crimson:사이트 10, 북위 78.4 도} 에서 마흔여덟 기의 바이오 원자로가 기다리고 있다!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '트루 단독 엔딩 // 크래들의 유령',
              script: isElena
                ? '{amber:총괄 원장} 은 전 세계로 전송 중이고, {cyan:사이트 10} 은 제 스캐너에 잡혔어요. [short] 이지스 뱅가드가 만든 이 악몽은 제 손으로 끝내겠어요.'
                : '{amber:총괄 원장} 이 방금 모든 언론사에 생중계로 뿌려졌다, 헤일. [short] 좌표 {cyan:북위 78.4 도} 고정 완료. 내가 직접 사이트 10 으로 간다.',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline: '부두의 여명 // 두 요원 모두 총괄 원장과 함께 생환',
          chronicleParagraphs: [
            '대서양 수평선 위로 차가운 황금빛 여명이 밝아 오는 가운데, 마커스 밴스와 엘레나 로스토바 박사는 얼어붙은 크래들 폐허를 뒤로하고 B2 15 화물 리프트에서 목조 부두 위로 나란히 걸어 나왔다.',
            '극저온 중화제가 마더 균주를 영구히 봉인했고 손에는 B2 12 총괄 원장이 온전히 들려 있다. 청소부 헬기가 뜨기도 전에 두 생존자는 이지스 뱅가드의 불법 인체 실험 증거를 위성으로 전 세계에 전송했다.',
            '정오가 되기 전 이지스 뱅가드 본사 타워에 긴급 압수 수색 영장이 떨어졌고 헤일 사령관은 체포되었다. 대낮의 빛 속에 나란히 선 두 증인은 부인할 수 없는 하나의 진실을 세상에 밝혔다.',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `여명의 협동 탈출 // ${partnerFullName}`,
              script: isElena
                ? '부두 위로 해가 뜨고 있어, 박사. 그리고 {amber:네크로제네시스 총괄 원장} 도 방금 구십팔…… 백 퍼센트 업로드 완료됐어!'
                : '바다 위로 동이 트고 있어요, 마커스. {amber:네크로제네시스 총괄 원장} 도 국제 보도국 전체로 전송 완료됐고요!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '굿 협동 엔딩 // 이지스 뱅가드 실체 폭로',
              script: isElena
                ? '줄리안 손과 다니엘 밴스가 은폐 속에 묻히는 일은 없을 거예요. [short] 우리 함께 빠져나왔어요, 마커스. 마침내 세상이 진실을 알게 됐어요.'
                : '이제 어떤 청소부 팀도 이걸 덮을 수 없어, 박사. [short] 두 명의 생존자, 하나의 진실. 우리가 해냈어.',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline: '새벽의 단독 생존자 // 홀로 총괄 원장을 전 세계에 공개',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? '해안 부두에 옅은 새벽 안개가 깔리는 가운데, 엘레나 로스토바 박사는 B2 15 수직갱을 걸어 나와 B2 03 배수로로 자력 탈출한 부상당한 마커스 밴스와 94.8 MHz 로 다시 연결되었다.'
                  : '고요한 부두 위로 새벽 안개가 흐르는 가운데, 엘레나 로스토바 박사는 크래들 최심부에서 걸어 나온 유일한 생존자로서 홀로 B2 15 화물 엘리베이터에서 내렸다.',
                '온몸이 상처투성이에 지쳐 쓰러질 듯하면서도 그녀는 B2 12 총괄 원장을 가슴에 굳게 안고 있었다. 녹슨 계선주 위에 휴대용 송신기를 올려두고 원장 전체를 국제 생명윤리 재판소로 송출했다.',
                '몇 시간 뒤 연방 수사국이 본사를 급습하면서 이지스 뱅가드 주가는 폭락했다. 꺾이지 않은 과학자 한 사람의 증언이 제국을 무너뜨린 것이다.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? '부두 위로 회금빛 동이 틀 무렵 B2 15 플랫폼에서 내린 마커스 밴스는 남쪽 해안에서 회복 중인 부상당한 로스토바 박사의 안도한 94.8 MHz 무신을 받았다.'
                  : '부두 위로 회금빛 여명이 비치는 가운데, 마커스 밴스는 동생 다니엘의 피 묻은 인식표와 B2 12 총괄 원장만을 품에 지닌 채 홀로 B2 15 플랫폼에서 걸어 나왔다.',
                '수백 톤의 암반 아래 마더 균주는 단단히 얼어붙어 있다. 밴스는 전술 무전기를 연안 공공 비상 채널에 연결해 이지스 뱅가드의 비밀 장부 전체를 가감 없이 송출했다.',
                '일회용 청소부로 투입되었던 마커스 밴스는 이지스 이사회를 통째로 불태워 버린 유일한 증인으로서 아침 안개 속으로 걸어 들어갔다.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '굿 단독 엔딩 // 새벽의 고독한 증인',
              script: isElena
                ? '노심은 단단히 얼어붙었고, {amber:총괄 원장} 은 모든 공개 채널로 방송되고 있어요. [short] 대가는 거의 모든 것이었지만, 이지스 뱅가드는 크래들의 죗값을 치르게 될 거예요.'
                : '자기들 쓰레기를 치우라고 날 집어넣더니…… [short] 대신 {amber:총괄 원장} 을 전 세계에 까발려 줬지. 편히 쉬어, 다니엘. 다 끝났다.',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline: '쓰러진 동료를 기리며 // 목숨으로 지켜 낸 진실을 전송하다',
          chronicleParagraphs: isElena
            ? [
                '대서양 파도 위로 붉은 태양이 번지는 가운데, 엘레나 로스토바 박사는 부두 끝에 홀로 무릎을 꿇고 업링크 단말기 옆에 마커스 밴스의 그을린 전술 배지를 내려놓았다.',
                '지하 B2 에서 마커스는 엘레나가 마더 균주를 얼리고 B2 12 총괄 원장을 지상으로 가져갈 수 있도록 온몸으로 공포를 막아 서며 목숨을 바쳤다.',
                '업로드 막대가 백 퍼센트에 도달해 전 세계 언론이 크래들 사건을 속보로 쏟아내는 동안, 엘레나는 아침 물결 앞에서 조용히 다짐했다. 마커스도 다니엘 밴스도 결코 잊히지 않으리라고.',
              ]
            : [
                '부두에 붉은 해돋이가 번지는 가운데, 마커스 밴스는 전술 무전 송신기 옆에 엘레나 로스토바 박사의 금이 간 바이러스학 연구실 배지를 놓았다.',
                '지하 B2 깊은 곳에서 엘레나는 마커스가 원자로를 얼리고 B2 12 총괄 원장과 함께 탈출할 귀중한 몇 초를 벌어 주기 위해 자신의 탈출 기회를 포기했다.',
                '국제 보도 위성으로 원장 전송이 백 퍼센트에 도달하는 것을 지켜보며 밴스는 연기 나는 곶을 향해 말없이 경례했다. 그녀의 삶이 진실을 샀고, 이지스 뱅가드는 해 지기 전에 무너진다.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `영웅적 희생 엔딩 // ${partnerFullName} 을 기리며`,
              script: isElena
                ? '제가 지상으로 나올 수 있도록 지하 B2 에서 버텨 주셨군요, 마커스. [beat] {amber:네크로제네시스 총괄 원장} 이 전 세계에 공개됐어요. 약속을 지켰어요.'
                : '제로 아워를 끝낼 틈을 네가 열어 줬어, 엘레나. [beat] 네 {amber:총괄 원장} 이 이지스 이사회 이름을 하나도 빠짐없이 폭로했다. 약속 지켰어.',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline:
            '생존했으나 B2 12 증거 없음 // 이지스 뱅가드가 진실을 재 속에 묻다',
          chronicleParagraphs: [
            '엘레나 로스토바 박사와 마커스 밴스는 원자로를 얼리고 에이펙스 바이오 워든을 부수며 해안 공장에서 살아 나왔지만, B2 12 총괄 원장을 놓고 온 탓에 빈손으로 지상에 섰다.',
            '사십 분도 지나지 않아 소속 불명의 검은 이지스 뱅가드 헬기가 반도를 에워싸고 모든 서버 백업을 지운 뒤, 참사를 우발적 해상 화학 용제 화재로 덮어 버렸다.',
            '목숨은 건졌으나 암호화된 물증을 잃은 두 사람은 만 건너편에서 바다 위로 내려앉는 회색 재를 바라보며, 제로 아워의 설계자들이 이미 다음 비밀 시설에 자금을 대고 있음을 깨달았다.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '이지스 뱅가드 언론 통제 // 사건 종결',
              script:
                'B2 12 의 모든 광학 디스크는 격리 팀이 소각했다. [short] 공식 보도 자료는 변함없다: {amber:우발적인 산업 용제 화재, 생물학적 연관성 전무}.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '뼈아픈 생존 // 증거 없는 잿더미',
              script: isElena
                ? '오늘 밤 살아남아서 병원체도 막았는데…… [beat] {crimson:B2 12 총괄 원장} 이 없으니 이지스 뱅가드가 모든 죄를 재 아래 묻어 버렸어요.'
                : '숨은 쉬면서 걸어 나왔지만, 박사…… [beat] B2 12 에서 {crimson:총괄 원장} 을 안 가져온 탓에 헤일과 이사회 놈들이 깨끗이 빠져나갔군.',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline:
            'B2 13 미중화 // 병원체 지상 분출로 소작 공습 작전 발동',
          chronicleParagraphs: [
            'B2 13 에 극저온 중화제를 주입하지 않은 채 B2 15 지상 문을 강제로 열어젖히자, 부두로 걸어 나온 생존자 뒤쪽 승강기 수직갱에서 검붉고 초록빛인 마더 균주 포자 기둥이 솟구쳤다!',
            '시설 아래에서 통제를 잃고 끓어오른 바이오 원자로가 해안 주조 공장 지붕을 날려 버렸고, 오버로드 사령부는 최대 출력의 소작 작전을 승인할 수밖에 없었다.',
            '구름을 뚫고 내리꽂히는 고고도 타격기 편대의 굉음과 경보 사이렌 속에 부두와 공장, 해안선 전체가 네이팜 화염 폭풍에 휩싸였다.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '코드 오메가 유출 // B2 13 마더 균주 미중화!',
              script:
                '치명적 경보: B2 13 바이오 원자로가 극저온 중화되지 않았습니다! [short] {crimson:격리되지 않은 균주 09 포자 기둥이 지상 수직갱을 돌파했습니다}!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '소작 작전 // 지상 공습 승인',
              script:
                '병원체가 공장 지붕을 뚫고 나왔다! [beat] 전 타격 편대, 무장 해제 허가: {crimson:해안 부두와 시설 전체를 암반까지 소이탄으로 불태워라}!',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline:
            '파트너도 원장도 없음 // 안개 낀 부두에서 청소부 팀의 매복에 걸리다',
          chronicleParagraphs: [
            'B2 15 화물 엘리베이터에서 짙은 해무 속으로 비틀거리며 나온 생존자는 증언해 줄 동료도, 데드맨 협상 카드로 쓸 B2 12 총괄 원장도 없이 홀로 남겨져 있었다.',
            '미끄러운 목조 부두 중간쯤에서, 소음기를 단 기관단총의 붉은 레이저 조준점 여섯 줄기가 안개를 가르고 어둠 속에서 이지스 뱅가드 청소부 분대가 모습을 드러냈다.',
            '증언을 뒷받침할 파트너도 예약된 자동 폭로 파일도 없기에, 오버로드 01 은 크래들의 마지막 꼬리를 어두운 바닷물 속으로 지우라고 명령했다.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 부두 외곽 청소부 타격팀',
              script: isElena
                ? '우리 대신 원자로를 얼려 줘서 고맙군요, 로스토바 박사. [beat] 아쉽게도 {crimson:B2 12 총괄 원장도 없이 혼자 올라오셨군요}. [short] 알파 타격팀, 파일을 닫아라.'
                : '노심을 중화해 줘서 고맙다, 밴스. [beat] 안타깝게도 {crimson:B2 12 협상 카드 하나 없이 혼자 올라왔군}. [short] 청소부 알파 팀, 마지막 증인을 지워.',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline:
            '00:00:00 자정 타이머 만료 // 전 시설 열 멸균 정화 실행',
          chronicleParagraphs: [
            '크래들 모든 복도의 디지털 벽시계가 일제히 23:59:59 에서 핏빛으로 깜빡이는 00:00:00 자정으로 넘어갔다.',
            '지하 B2 깊숙한 곳에서 이지스 코어가 모든 안전 잠금을 풀고 시설 전체 제로 아워 열 멸균 정화를 가동하자, 삼천 도의 백열 플라즈마 파동이 B2 에서 1F 까지 모든 수직갱을 집어삼켰다.',
            '자정을 넘겨 미로 안에 갇힌 요원은 모든 실험체와 프로젝트 네크로제네시스의 비밀과 함께 해안 암반 아래 고요한 유리로 녹아내렸다.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '시설 시계 00:00:00 자정 // 제로 아워 정화 실행 중',
              script:
                '시설 시계가 {crimson:00:00:00 자정} 에 도달했습니다. [short] 크래들 전 마흔 개 구역에 대한 자동 제로 아워 열 멸균을 실행합니다.',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 열파 속 신호 두절',
              script:
                '제로 아워가 터지고 말았어…… 노심 온도가 삼천 도를 넘어가고 있다. [beat] 지하 송신기가 전부 끊겼어. 크래들은 사라졌다.',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline:
            '발바닥 도장 해치 개방 // 처음부터 조종간을 잡은 건 굿보이 09 호였다!',
          chronicleParagraphs: [
            'B2 12 서버 랙 뒤 발바닥 도장이 찍힌 비밀 해치에 따끈한 낡은 뼈 열쇠를 꽂고 생물 무기 저장고를 각오하며 문을 연 요원 앞에 펼쳐진 것은 아늑한 네온 조종실이었다!',
            '회전 의자에 작은 픽셀 선글라스와 전술 DJ 헤드폰을 쓰고 앉은 복슬복슬한 시바견 한 마리가 1F 02 전자레인지의 따뜻한 사료 그릇을 지키기 위해서만 쌍둥이 레버를 당겨 바이오 워든을 조종하고 있었던 것이다!',
            '외교적인 배 쓰다듬기 의식을 마친 요원은 시바 총괄 이사와 함께 임원용 리프트를 타고 유유히 탈출했고, 헤일 사령관은 멍한 침묵 속에 공습을 취소했다.',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '엔딩 10 / 12 // B2 12 보관실 콘솔 뒤편',
              script: isElena
                ? '잠깐만요…… B2 12 데이터실 해치 뒤에서…… [short] 작은 선글라스를 낀 시바견이 지금까지 바이오 워든 레버를 당기고 있었다고요?!'
                : '사격 중지! B2 12 서버 콘솔 뒤쪽에서…… [short] 전술 헤드폰을 낀 시바견이 바이오 워든을 조종하고 있었어?!',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'BONE OS v9.0 // 시바 총괄 이사 [멍!]',
              script:
                '멍! 왈왈! [short] 번역: {amber:봉쇄 중 들린 묵직한 발걸음은 전부 내 전자레인지 따뜻한 사료를 지키기 위해 정밀 조율된 것이었다}! [beat] 배 쓰다듬기 수락함!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // 오버로드 말문이 막히다',
              script:
                '통제실, 즉시 소작 작전을 취소해…… [short] {cyan:시바 총괄 이사} 의 보안 등급이 이사회 전원보다 높다!',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline:
            '성간 축전기 3개 정렬 완료 // 사이트 99 모선으로 견인 광선 발사!',
          chronicleParagraphs: [
            '1F 05 양치식물, B1 06 영안실 9번 서랍, B2 08 얼어붙은 환기구에서 모은 빛나는 성간 축전기 세 개를 1F 04 아트리움 천창 아래 정렬하자 99.9 MHz 의 청록색 빛기둥이 구름을 뚫고 솟구쳤다!',
            '깨진 유리 지붕 위로 90년대풍 크롬 비행접시가 내려와 아트리움을 무중력 에메랄드 빛으로 물들이며 엘레나, 마커스 밴스, 그리고 얼떨떨해하며 손 흔드는 바이오 워든까지 공중으로 들어 올렸다.',
            '즉석에서 성간 휴전이 선포되었고, 바이오 워든이 예의 바르게 손을 흔드는 가운데 세 일행은 VIP 은하 유람을 위해 사이트 99 모선으로 두둥실 빨려 들어갔다.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '서브 밴드 99.9 MHz // 사이트 99 비행접시 견인 광선',
              script:
                '크래들의 지구인 여러분 안녕하세요! [short] {cyan:밴스 요원, 로스토바 박사, 그리고 반갑게 손 흔드는 바이오 워든 한 명} 을 궤도 정거장 사이트 99 로 탑승시킵니다!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '엔딩 11 / 12 // 성간 휴전 선포',
              script: isElena
                ? '중력이 꺼졌어요, 게다가 바이오 워든도 안녕하고 손 흔들고 있네요! [short] 다음 정거장은 {violet:사이트 99 모선} 이에요!'
                : 'B2 화물 엘리베이터 타는 것보단 백 배 낫군! [short] 트렌치코트 꽉 잡아, 거구 양반. 우주로 출발이다!',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline:
            '제4의 벽 돌파 // 비 내리는 하노이 자정의 베트남 핀 커피 타임',
          chronicleParagraphs: [
            '섹터 00 내부의 빛나는 붉은 해제 버튼을 누르자 크래들의 콘크리트 벽이 녹아내리고, 카메라는 따뜻한 CRT 모니터를 빠져나와 비 내리는 하노이의 한밤중 나무 책상 위로 부드럽게 줌아웃된다.',
            '키보드 옆에서는 스테인리스 베트남식 핀 필터가 연유 위로 진한 다크 로스트 커피를 천천히 떨어뜨리고, 빗방울 맺힌 창가 너머로 따스한 호박색 가로등 불빛이 일렁인다.',
            '무대 뒤 출연진 대기실에서는 바이오 워든과 바이오 허스크들이 출입증을 걸어 두고 마커스 밴스, 엘레나 로스토바 박사와 함께 커피 머그잔을 부딪친다. 네크로제네시스: 제로 아워의 모든 비밀을 밝혀 주셔서 감사합니다! (@2026 Developed by MrLuke1618.)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: '엔딩 12 / 12 // 설계자의 커피 타임',
              script:
                '제4의 벽 오버라이드 가동! [beat] {cyan:크래들} 에서 벗어나, CRT 모니터 옆으로 신선한 베트남 핀 커피가 떨어지는 비 오는 {amber:하노이} 의 자정 책상으로 돌아갑니다.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: '출연진 대기실 // 퇴근 후 휴식',
              script: isElena
                ? '무대 뒤쪽 좀 봐요: 바이오 워든까지 퇴근하고 따뜻한 자정 커피를 마시고 있네요! [short] 포자 하나 안 보여요.'
                : '바이오 워든마저 하노이에서 야근 끝내고 커피 한잔하는군! [short] 우리도 쉴 자격은 충분하지.',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: '플레이해 주셔서 감사합니다 // @2026 Developed by MrLuke1618.',
              script:
                '네크로제네시스: 제로 아워의 모든 복도와 퍼즐, 비밀을 정복해 주셔서 감사합니다! [beat] {cyan:@2026 Developed by MrLuke1618.}',
            },
          ],
        };
    }
  },
};
