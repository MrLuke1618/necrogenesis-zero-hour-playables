import {AchievementCategoryId, AchievementId} from '../achievementDirector';
import {
  DifficultyId,
  EndingId,
  FieldCraftRecipeId,
  ItemId,
  OperativeId,
  PartnerState,
  RoomId,
} from '../types';

export type LocaleCode =
  | 'EN'
  | 'VI'
  | 'ZH'
  | 'JA'
  | 'KO'
  | 'ES'
  | 'PT'
  | 'FR'
  | 'DE'
  | 'RU';

export interface LocaleDescriptor {
  code: LocaleCode;
  nativeTitle: string;
  englishDesc: string;
  bcp47: string;
  isPrimary: boolean;
}

export const LOCALE_LIST: LocaleDescriptor[] = [
  {
    code: 'EN',
    nativeTitle: 'English',
    englishDesc: 'English (Primary)',
    bcp47: 'en-US',
    isPrimary: true,
  },
  {
    code: 'VI',
    nativeTitle: 'Tiếng Việt',
    englishDesc: 'Vietnamese (Primary)',
    bcp47: 'vi-VN',
    isPrimary: true,
  },
  {
    code: 'ZH',
    nativeTitle: '简体中文',
    englishDesc: 'Simplified Chinese',
    bcp47: 'zh-CN',
    isPrimary: false,
  },
  {
    code: 'JA',
    nativeTitle: '日本語',
    englishDesc: 'Japanese',
    bcp47: 'ja-JP',
    isPrimary: false,
  },
  {
    code: 'KO',
    nativeTitle: '한국어',
    englishDesc: 'Korean',
    bcp47: 'ko-KR',
    isPrimary: false,
  },
  {
    code: 'ES',
    nativeTitle: 'Español',
    englishDesc: 'Spanish',
    bcp47: 'es-ES',
    isPrimary: false,
  },
  {
    code: 'PT',
    nativeTitle: 'Português',
    englishDesc: 'Portuguese',
    bcp47: 'pt-BR',
    isPrimary: false,
  },
  {
    code: 'FR',
    nativeTitle: 'Français',
    englishDesc: 'French',
    bcp47: 'fr-FR',
    isPrimary: false,
  },
  {
    code: 'DE',
    nativeTitle: 'Deutsch',
    englishDesc: 'German',
    bcp47: 'de-DE',
    isPrimary: false,
  },
  {
    code: 'RU',
    nativeTitle: 'Русский',
    englishDesc: 'Russian',
    bcp47: 'ru-RU',
    isPrimary: false,
  },
];

export const VALID_LOCALE_CODES: ReadonlySet<string> = new Set(
  LOCALE_LIST.map((l) => l.code),
);

export interface UiDictionary {
  langModal: {
    telemetryHeader: string;
    title: string;
    subtitle: string;
    primaryBadge: string;
    activeLabel: string;
    previewHint: string;
    confirmBtn: string;
    closeBtn: string;
    pillPrefix: string;
  };
  menu: {
    gameTitle: string;
    zeroHourBanner: string;
    subtitleDossier: string;
    achievementsBtn: string;
    leaderboardBtn: string;
    endingsBtn: string;
    masteryBtn: string;
    sector00Unlocked: string;
    sector00Locked: string;
    continueBtn: string;
    selectDifficultyTitle: string;
    activeProtocolPrefix: string;
    unlimitedSavesLabel: string;
    loreFilesUnit: string;
    selectAttireTitle: string;
    ngPlusEscalation: string;
    selectedBadge: string;
    selectBadge: string;
    maxHpSpecialty: string;
    backpackHolsters: string;
    slotsLabel: string;
    quickSlotsLabel: string;
    strengthsPerkTitle: string;
    tradeOffsTitle: string;
    deployBtn: string;
    launchSector00Btn: string;
    deploymentFooter: string;
    creditFooter: string;
    statFirepower: string;
    statVitalityVance: string;
    statVitalityElena: string;
    statMobility: string;
    statCapacity: string;
    statScience: string;
    pauseHeader: string;
    resumeMission: string;
    rigTabShort: string;
    mapTabShort: string;
    loreTabShort: string;
    bgmLabel: string;
    sfxLabel: string;
    voxLabel: string;
    onLabel: string;
    offLabel: string;
    speedrunTimerLabel: string;
    visibleOn: string;
    hiddenOff: string;
    ngPlusSubBand: string;
    activeViolet: string;
    offFirstRun: string;
    controlsGuideBtn: string;
    loadLastSaveBtn: string;
    restartArenaBtn: string;
    tryLevelAgainBtn: string;
    operativeSelectBtn: string;
    terminalLanguageBtn: string;
    controlsModalTitle: string;
    controlsModalSub: string;
    movementCombatTitle: string;
    arsenalTrapsTitle: string;
    closeManualBtn: string;
    pausedTitle: string;
    pausedDesc: string;
    pausedAction: string;
    // 2-Stage Title & Operative Briefing Dossier keys
    titleBadge: string;
    titleTelemetryLine: string;
    titleSubtitle: string;
    storyCampaignBtn: string;
    archivesRecordsBtn: string;
    settingsControlsBtn: string;
    audioBtnLabel: string;
    audioMutedLabel: string;
    continueSavedRunBtn: string;
    continueSaveShortBtn: string;
    backToTitleBtn: string;
    operativeBriefingHeader: string;
    attireLabel: string;
    attireUnlockedLabel: string;
    entryVanceLine: string;
    entryElenaLine: string;
    keyMaxHp: string;
    keyBackpackSlots: string;
    keySpecialtyPerk: string;
    statFirepowerHandling: string;
    statSurvivability: string;
    statMobilityCraft: string;
    startingLoadoutTitle: string;
    tacticalNotesToggle: string;
    diffPillStandard: string;
    diffPillHardcore: string;
    diffPillNightmare: string;
    diffRuleStandard: string;
    diffRuleHardcore: string;
    diffRuleNightmare: string;
    deployOperativeCta: string;
    archivesModalTitle: string;
    tabAchievements: string;
    tabLeaderboard: string;
    tabEndings: string;
    tabMastery: string;
    settingsModalTitle: string;
    settingsAudioSection: string;
    settingsInterfaceSection: string;
    settingsControlsSection: string;
    masterAudioLabel: string;
    unlockRequirementPrefix: string;
    sonarHeader: string;
    sonarLevels: string;
    sonarPinBreach: string;
    sonarPinSealed: string;
    sonarWaveLabel: string;
    sonarWaveStatus: string;
    inputModeLabel: string;
    inputModeAuto: string;
    inputModeDesktop: string;
    inputModeTouch: string;
    inputModeDesc: string;
  };
  hud: {
    decoyLabel: string;
    detoxShield: string;
    reductionLabel: string;
    flashlightOff: string;
    flashlightAux: string;
    crackBadge: string;
    loadoutBtn: string;
    mapBtn: string;
    journalBtn: string;
    meleeReady: string;
    waveLabel: string;
    ptsLabel: string;
    streakLabel: string;
    hostilesLabel: string;
    zeroHourLabel: string;
    warningZeroHour: string;
    criticalZeroHour: string;
    remainingSuffix: string;
    menuBtn: string;
    mutedBtn: string;
    sfxBtn: string;
    radioBannerLabel: string;
    skipCutsceneBtn: string;
    blackoutWarning: string;
    allyActive: string;
    woundedComms: string;
    selfDestructLabel: string;
    supplyBreatherLabel: string;
    dropReadyLabel: string;
    nextWaveNowBtn: string;
    extractNowBtn: string;
    tapePlaying: string;
    tapePaused: string;
    reportBreachBtn: string;
    demandExtractionBtn: string;
    transmitPromptTitle: string;
    reward12Ammo9mm: string;
    reward12Ammo38: string;
    rewardGreenHerb: string;
    initSystemMsg: string;
    critTraumaMsg: string;
    unlockedSuffix: string;
    rotateLandscapeTitle: string;
    rotateLandscapeSubtitle: string;
    switchToDesktopBtn: string;
  };
  partnerStates: Record<PartnerState, string>;
  difficulties: Record<
    DifficultyId,
    {
      title: string;
      dossierWindowLabel: string;
      shortBadge: string;
      saveMediaLabel: string;
      summary0: string;
    }
  >;
  operatives: Record<
    OperativeId,
    {
      name: string;
      shortName: string;
      roleTitle: string;
      specializationBadge: string;
      strengths: string[];
      weaknesses: string[];
    }
  >;
  tactical: {
    tabLoadout: string;
    tabMap: string;
    tabEvidence: string;
    journalTabRadioIntel: string;
    journalTabNewspapers: string;
    journalTabCrtEmails: string;
    journalTabNotes: string;
    journalTabAudioLogs: string;
    journalTabAnomalies: string;
    newBadge: string;
    liveBadge: string;
    backpackTab: string;
    craftingTab: string;
    commsLogTab: string;
    onBodyGearTitle: string;
    bodyGearTag: string;
    tacLightTag: string;
    compatibleTag: string;
    holsterTag: string;
    openSlotTag: string;
    drawnTag: string;
    meleeTag: string;
    lockedTag: string;
    reserveTag: string;
    attireSectionTitle: string;
    liveStatsTitle: string;
    maxHpLabel: string;
    firearmLabel: string;
    herbHealLabel: string;
    holstersLabel: string;
    batteryLabel: string;
    crackedLabel: string;
    useEquipBtn: string;
    drawBtn: string;
    equipBtn: string;
    throwBtn: string;
    rechargeBtn: string;
    combineBtn: string;
    cancelCombineBtn: string;
    unequipBtn: string;
    discardBtn: string;
    resumeEscBtn: string;
    closeMapBtn: string;
    closeArchiveBtn: string;
    safeRoomWorkbenchBanner: string;
    liveCorridorAssemblyBanner: string;
    readyBadge: string;
    missingBadge: string;
    craftBtn: string;
    radioLogHeader: string;
    receivedSuffix: string;
    replayAudioBtn: string;
    noRadioYet: string;
    storageTitle: string;
    storageSub: string;
    backpackVaultTitle: string;
    linkedVaultTitle: string;
    closeChestBtn: string;
    crtOsTitle: string;
    sectorsExplored: string;
    plotEvidenceLabel: string;
    writeSaveUnlimited: string;
    writeSaveTape: string;
    writeSaveDisk: string;
    stepAwayBtn: string;
    mapFloor1F: string;
    mapFloorB1: string;
    mapFloorB2: string;
    mapFloorS00: string;
    mapClearedTeal: string;
    mapRemainingRed: string;
    mapUnexplored: string;
    mapLegendRed: string;
    mapLegendTeal: string;
    mapZoomLabel: string;
    mapResetView: string;
    signalUnknown: string;
    zoomInspectBtn: string;
    fineStatus: string;
    cautionStatus: string;
    dangerStatus: string;
    mapUnrecoveredLogs: string;
    mapFieldSupplies: string;
    mapSealedContainers: string;
    mapCurrentPosition: string;
    mapPanHint: string;
    mapHeaderLiveFloor: string;
    mapHeaderSwept: string;
    mapSectorTelemetry: string;
    mapSectorSwept: string;
    mapSectorUnsearched: string;
    mapNotEntered: string;
    mapEnterToLog: string;
    mapSafeBadge: string;
    mapLogsBadge: string;
    mapSwitchFloor: string;
    mapLockOverridesHeader: string;
    mapLockLiftLabel: string;
    mapLockCryoLabel: string;
    mapLockPowerLabel: string;
    mapLockFloodLabel: string;
    mapLockVinesLabel: string;
    mapLockLedgerLabel: string;
    mapLockCoreLabel: string;
    mapStateOnline: string;
    mapStateOffline: string;
    mapStateSeated: string;
    mapStateAcquired: string;
    mapStateInB110: string;
    mapStateInB105: string;
    mapStateDrained: string;
    mapStateFloodedB108: string;
    mapStateFlooded: string;
    mapStateDissolved: string;
    mapStateSealed: string;
    mapStateSecured: string;
    mapStateInB212: string;
    mapStateInjected: string;
    mapStateNotInjected: string;
  };
  achievements: {
    modalTitle: string;
    unlockedCountLabel: string;
    closeBtn: string;
    allTab: string;
    unlockedBadge: string;
    completedLabel: string;
    progressLabel: string;
    toastPrefix: string;
    categories: Record<
      AchievementCategoryId,
      {label: string; shortLabel: string}
    >;
    items: Record<
      AchievementId,
      {title: string; toastTitle: string; description: string}
    >;
  };
  leaderboard: {
    modalTitle: string;
    closeBtn: string;
    tabCampaign: string;
    allScenarios: string;
    scenarioAVance: string;
    scenarioBElena: string;
    emptyCampaign: string;
    leftLabel: string;
    savesLabel: string;
    healsLabel: string;
    relicsLabel: string;
    partnerBonusTag: string;
    ptsSuffix: string;
    rankWord: string;
  };
  death: {
    signalLostStamp: string;
    zeroHourStamp: string;
    vitalsFlatlined: string;
    finalHazardPrefix: string;
    roomLocationFloor: string;
    timeSurvived: string;
    floorPrefix: string;
    loadLastSaveBtn: string;
    operativeSelectBtn: string;
  };
  epilogue: {
    newArchiveBadge: string;
    endingsLabel: string;
    skipVoxBtn: string;
    replayVoxBtn: string;
    voxLabel: string;
    missionEvalPrefix: string;
    partnerBonusBadge: string;
    timeRemainingLabel: string;
    savesHealsLabel: string;
    loreArchiveLabel: string;
    totalWord: string;
    runWord: string;
    partnerLabel: string;
    masterLedgerLabel: string;
    cryoNeutralizerLabel: string;
    brassLocketLabel: string;
    whistleblowerDriveLabel: string;
    securedCheck: string;
    notRecovered: string;
    injectedCheck: string;
    bypassed: string;
    unrecovered: string;
    sarahLilyCheck: string;
    relayCheck: string;
    forgeriesExposedCheck: string;
    unlockedRewardsTitle: string;
    ending09RewardsHint: string;
    otherRewardsHint: string;
    persistentMatrixTitle: string;
    inspectAll12: string;
    loadLastSaveBtn: string;
    deployAgainBtn: string;
    returnToDossierBtn: string;
    archiveTitle: string;
    endingsUnlockedSuffix: string;
    closeBtn: string;
    classifiedOutcome: string;
    outcomeRecordLabel: string;
    sealedOutcomeHint: string;
    routeConditionLabel: string;
    returnEscBtn: string;
    recordedBadge?: string;
    lockedPrefix?: string;
    replayEndingBtn?: string;
    returnToArchivesBtn?: string;
    investigativeTrailLabel?: string;
    requiredClearanceLabel?: string;
    archivesReplayBadge?: string;
    rankLabels: {
      S: string;
      A: string;
      B: string;
      C: string;
      ZERO_HOUR: string;
    };
  };
  rooms: Partial<Record<RoomId, string>>;
  items: Partial<
    Record<
      ItemId,
      {
        name: string;
        shortName: string;
        description?: string;
      }
    >
  >;
  recipes: Partial<
    Record<
      FieldCraftRecipeId,
      {
        name: string;
        shortName: string;
        effectSummary: string;
      }
    >
  >;
  endings: Record<
    EndingId,
    {
      badgeText: string;
      shortTitle: string;
      categoryLabel: string;
      unlockRequirementHint: string;
      lockedBreadcrumbHint?: string;
      archiveSummary: string;
    }
  >;
}

export interface LocalePackOverrides {
  langModal: UiDictionary['langModal'];
  menu: Partial<UiDictionary['menu']>;
  hud: Partial<UiDictionary['hud']>;
  partnerStates: UiDictionary['partnerStates'];
  difficulties: UiDictionary['difficulties'];
  operatives?: {
    vance?: Partial<UiDictionary['operatives']['vance']>;
    elena?: Partial<UiDictionary['operatives']['elena']>;
  };
  tactical: Partial<UiDictionary['tactical']>;
  achievements?: Partial<
    Omit<UiDictionary['achievements'], 'categories' | 'items'>
  > & {
    categories?: Partial<UiDictionary['achievements']['categories']>;
    items?: Partial<UiDictionary['achievements']['items']>;
  };
  leaderboard?: Partial<UiDictionary['leaderboard']>;
  death: UiDictionary['death'];
  rooms: UiDictionary['rooms'];
  items: UiDictionary['items'];
  recipes: UiDictionary['recipes'];
}

export function mergeLocalePack(
  base: UiDictionary,
  epilogue: Pick<UiDictionary, 'epilogue' | 'endings'>,
  ov: LocalePackOverrides,
): UiDictionary {
  return {
    ...base,
    ...epilogue,
    langModal: ov.langModal,
    menu: {...base.menu, ...ov.menu},
    hud: {...base.hud, ...ov.hud},
    partnerStates: ov.partnerStates,
    difficulties: ov.difficulties,
    operatives: ov.operatives
      ? {
          vance: {...base.operatives.vance, ...ov.operatives.vance},
          elena: {...base.operatives.elena, ...ov.operatives.elena},
        }
      : base.operatives,
    tactical: {...base.tactical, ...ov.tactical},
    achievements: ov.achievements
      ? {
          ...base.achievements,
          ...ov.achievements,
          categories: {
            ...base.achievements.categories,
            ...ov.achievements.categories,
          },
          items: {
            ...base.achievements.items,
            ...ov.achievements.items,
          },
        }
      : base.achievements,
    leaderboard: ov.leaderboard
      ? {...base.leaderboard, ...ov.leaderboard}
      : base.leaderboard,
    death: ov.death,
    rooms: {...base.rooms, ...ov.rooms},
    items: {...base.items, ...ov.items},
    recipes: {...base.recipes, ...ov.recipes},
  };
}
