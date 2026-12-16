import {AmbientTriggerId} from '../ambientDialogueDirector';
import {
  DeathCauseType,
  DialogueSpeaker,
  ElenaRadioId,
  EndingId,
  OperativeId,
  OverlordRadioIntelId,
  PartnerState,
  VanceRadioId,
} from '../types';
import {VoiceChannel, VoiceProsody, VoiceSpeaker} from '../voiceDirector';

export interface LocalizedRadioScript {
  txCode: string;
  actLabel: string;
  title: string;
  zone: string;
  script: string;
}

export interface LocalizedEndingBuild {
  subtitleTagline: string;
  chronicleParagraphs: string[];
  voicedSteps: {
    speaker: DialogueSpeaker;
    voiceSpeaker:
      | 'VANCE'
      | 'ELENA'
      | 'HALE'
      | 'FACILITY_AI'
      | 'ARIS_THORNE'
      | 'ARCHITECT';
    banner: string;
    script: string;
  }[];
}

export interface LocalizedCutsceneTextSet {
  scene_01_vance: {
    subtitle: string;
    voiceScript: string;
    titleBadge: string;
  };
  scene_01_elena: {
    subtitle: string;
    voiceScript: string;
    titleBadge: string;
  };
  scene_02: {
    subtitleVance: string;
    voiceVance: string;
    subtitleElena: string;
    voiceElena: string;
    titleBadge: string;
  };
  scene_03_vance: [string, string, string];
  scene_03_elena: [string, string];
  scene_03_badge: string;
  scene_04: {
    subtitleVance: string;
    voiceVance: string;
    subtitleElena: string;
    voiceElena: string;
    titleBadge: string;
  };
  scene_05: {
    subtitleVance: string;
    voiceVance: string;
    subtitleElena: string;
    voiceElena: string;
    titleBadge: string;
  };
  scene_06: {
    subtitle: (name: string) => string;
    voice: (name: string) => string;
    titleBadge: string;
  };
  scene_07: {
    subtitleVance: (call: string) => string;
    voiceVance: (call: string) => string;
    subtitleElena: (call: string) => string;
    voiceElena: (call: string) => string;
    titleBadge: string;
  };
  scene_08: {
    subtitlePartner: string;
    voicePartner: string;
    subtitleSolo: string;
    voiceSolo: string;
    coreLockHud: string;
    titleBadge: string;
  };
  scene_09: {
    subtitleShatteredElena: string;
    voiceShatteredElena: string;
    subtitleShatteredVance: string;
    voiceShatteredVance: string;
    subtitleIntactElena: string;
    voiceIntactElena: string;
    subtitleIntactVance: string;
    voiceIntactVance: string;
    hudBanner: string;
    titleBadge: string;
  };
  b1AirlockBulkhead: {
    elenaRoute: string;
    vanceRoute: string;
    titleBadge: string;
  };
  b1AirlockTrust: {
    vanceRoute: [string, string];
    elenaRoute: [string, string];
    titleBadge: string;
  };
  b112Sterilizer: {
    elenaRoute: (callName: string) => string;
    vanceRoute: (callName: string) => string;
    titleBadge: string;
  };
  b207Sacrifice: {
    elenaRoute: (call: string) => string;
    vanceRoute: (call: string) => string;
    titleBadge: string;
  };
  b213ValveSacrifice: {
    elenaRoute: (call: string) => string;
    vanceRoute: (call: string) => string;
    titleBadge: string;
  };
  b214Pact: {
    elenaRoute: string;
    vanceRoute: string;
    titleBadge: string;
  };
  b208FrozenCorporal: {
    blackBox: string;
    elenaLine: string;
    vanceLine: string;
    partnerAfterElena: string;
    partnerAfterVance: string;
    titleBadge: string;
  };
  b204StageOnePurge: {
    terminal: string;
    elenaLine: string;
    vanceLine: string;
    partnerAfterElena: string;
    partnerAfterVance: string;
    titleBadge: string;
  };
  defeat2c: {
    titleBadge: string;
    elenaCoverBurst: string;
    vanceCoverBurst: string;
    vanceReaction: string;
    elenaReaction: string;
  };
  partnerCallNames: {
    elenaTrust: string;
    elenaGuarded: string;
    elenaDoc: string;
    vanceTrust: string;
    vanceGuarded: string;
  };
  introChoices: {
    vanceBreach: string;
    elenaBreach: string;
    vanceExtraction: string;
    elenaExtraction: string;
  };
}

export interface LocalizedBreadcrumbSet {
  f105BadgeVance: {
    bannerTitle: string;
    bannerDetail: string;
    voice: string;
  };
  f105VisorElena: {
    bannerTitle: string;
    bannerDetail: string;
    voice: string;
  };
  f107TrialVance: string;
  f107TrialElena: string;
  b108BarricadeVance: string;
  b108BarricadeElena: string;
  b110DiagnosticVance: string;
  b110DiagnosticElena: string;
}

export interface LocalizedDefeatSet {
  elenaBeat1: string;
  vanceBeat1: string;
  elenaBeat2: string;
  vanceBeat2: string;
  zeroHourAi: string;
  wardenAi: string;
  apexAi: string;
  deepAi: string;
  causeLabels: Record<DeathCauseType | 'hydra' | 'apex' | 'zero_hour', string>;
}

export interface LocaleNarrativePack {
  speakerBadges: Record<DialogueSpeaker, string>;
  vanceRadio: Record<VanceRadioId, LocalizedRadioScript>;
  elenaRadio: Record<ElenaRadioId, LocalizedRadioScript>;
  getIntroCutsceneScripts: (opts: {
    operativeId: OperativeId;
    vanceStartClock: string;
    elenaStartClock: string;
    windowHrs: number;
  }) => {
    introPrompt: string;
    breachFollowup: string;
    extractionFollowup: string;
  };
  getOverlordRadioIntelMap: (opts: {
    operativeId: OperativeId;
    isNightmare: boolean;
    diffLabel: string;
    callsign: string;
    collarStunTxt: string;
    siegeSecTxt: string;
    activeStartClock: string;
    activeWindowTxt: string;
    airlockWaveSec: number;
  }) => Record<
    OverlordRadioIntelId,
    {
      code: string;
      title: string;
      frequencyLabel: string;
      voiceScript: string;
      bannerSummary: string;
      bullets: {label: string; richLine: string}[];
    }
  >;
  cutscenes: LocalizedCutsceneTextSet;
  breadcrumbs: LocalizedBreadcrumbSet;
  getAmbientLines: (
    triggerId: AmbientTriggerId,
    operativeId: OperativeId,
    hasMasterLedger: boolean,
  ) => {
    speaker: VoiceSpeaker;
    text: string;
    prosody: VoiceProsody;
    channel: VoiceChannel;
  }[];
  defeat: LocalizedDefeatSet;
  buildRelicContinuityParagraph: (opts: {
    endingId: EndingId;
    isElena: boolean;
    danielLocketRecovered: boolean;
    whistleblowerDriveRecovered: boolean;
  }) => string;
  getEndingContent: (opts: {
    endingId: EndingId;
    operativeId: OperativeId;
    partnerState: PartnerState;
  }) => LocalizedEndingBuild;
}
