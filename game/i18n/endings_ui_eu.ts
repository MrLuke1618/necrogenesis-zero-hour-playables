import {UiDictionary} from './types';

type EpilogueAndEndingsPack = Pick<UiDictionary, 'epilogue' | 'endings'>;

export const ES_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: '¡NUEVA INSIGNIA!',
    endingsLabel: 'FINALES:',
    skipVoxBtn: 'SALTAR VOZ',
    replayVoxBtn: 'REPETIR VOZ',
    voxLabel: 'VOZ',
    missionEvalPrefix: 'EVALUACIÓN DE MISIÓN',
    partnerBonusBadge: '+15% BONO COMPAÑERO',
    timeRemainingLabel: 'TIEMPO RESTANTE',
    savesHealsLabel: 'GUARDADOS (≤3) • CURAS (≤4)',
    loreArchiveLabel: 'ARCHIVOS RECUPERADOS',
    totalWord: 'TOTAL',
    runWord: 'PARTIDA',
    partnerLabel: 'COMPAÑERO',
    masterLedgerLabel: 'LIBRO MAYOR B2-12',
    cryoNeutralizerLabel: 'NEUTRALIZADOR B2-13',
    brassLocketLabel: 'RELICARIO B2-08',
    whistleblowerDriveLabel: 'UNIDAD DENUNCIA B2-04',
    securedCheck: 'ASEGURADO ✓',
    notRecovered: 'NO RECUPERADO',
    injectedCheck: 'INYECTADO ✓',
    bypassed: 'OMITIDO',
    unrecovered: 'SIN RECUPERAR',
    sarahLilyCheck: 'SARAH Y LILY ✓',
    relayCheck: 'REPETIDOR 94.8 MHz ✓',
    forgeriesExposedCheck: 'FALSIFICACIONES EXPUESTAS ✓',
    unlockedRewardsTitle: 'ATUENDOS NG+ Y RECOMPENSAS DESBLOQUEADAS',
    ending09RewardsHint:
      '¡Final #09 registrado! Extrae antes de las 00:00 para desbloquear atuendos NG+ y armamento en el cofre.',
    otherRewardsHint:
      'Todos los atuendos NG+ y armas de bóveda obtenidos siguen disponibles en ambos escenarios.',
    persistentMatrixTitle: 'MATRIZ PERSISTENTE DE 12 FINALES',
    inspectAll12: 'VER LOS 12 →',
    loadLastSaveBtn: 'CARGAR ÚLTIMO CRT',
    deployAgainBtn: 'DESPLEGAR DE NUEVO',
    returnToDossierBtn: '[VOLVER AL DOSSIER]',
    archiveTitle: 'HORA CERO // MATRIZ DE 12 FINALES',
    endingsUnlockedSuffix: 'FINALES DESBLOQUEADOS',
    closeBtn: 'CERRAR',
    classifiedOutcome: 'RESULTADO CLASIFICADO',
    outcomeRecordLabel: 'REGISTRO DE DESENLACE',
    sealedOutcomeHint:
      'Este registro permanece sellado hasta activar esta rama durante una partida. Sigue los criterios de abajo para desbloquearlo.',
    routeConditionLabel: 'CONDICIÓN DE RUTA DETERMINISTA',
    returnEscBtn: 'VOLVER [ESC]',
    recordedBadge: 'REGISTRADO',
    lockedPrefix: 'SELLADO',
    replayEndingBtn: 'REPRODUCIR CINEMÁTICA FINAL',
    returnToArchivesBtn: 'VOLVER A ARCHIVOS',
    investigativeTrailLabel: 'RASTRO DE INVESTIGACIÓN',
    requiredClearanceLabel: 'AUTORIZACIÓN REQUERIDA',
    archivesReplayBadge: 'TEATRO DE ARCHIVO',
    rankLabels: {
      S: 'AGENTE ÉLITE HORA CERO',
      A: 'EXTRACCIÓN DE CAMPO DESTACADA',
      B: 'SUPERVIVIENTE TÁCTICO',
      C: 'SUPERVIVIENTE DE CONTENCIÓN',
      ZERO_HOUR: 'CONSUMIDO POR HORA CERO',
    },
  },
  endings: {
    ending_01: {
      badgeText: 'FINAL 01 / 12 — HORA CERO: SITIO 10',
      shortTitle: 'HORA CERO: SITIO 10',
      categoryLabel: 'FINAL VERDADERO COOPERATIVO',
      unlockRequirementHint:
        'Pesadilla • 40/40 Archivos • Neutralizador B2-13 • Libro Mayor B2-12 • Compañero ILESO',
      lockedBreadcrumbHint:
        'Resiste el protocolo más duro, reúne todos los registros ocultos en los tres niveles y escapa con tu aliado ileso.',
      archiveSummary:
        'Marcus Vance y la Dra. Elena Rostova escapan juntos con los 40 archivos clasificados y el Libro Mayor, interceptando las coordenadas 78.4°N del Sitio 10.',
    },
    ending_02: {
      badgeText: 'FINAL 02 / 12 — FANTASMA DE THE CRADLE',
      shortTitle: 'FANTASMA DE THE CRADLE',
      categoryLabel: 'FINAL VERDADERO EN SOLITARIO',
      unlockRequirementHint:
        'Pesadilla • 40/40 Archivos • Neutralizador B2-13 • Libro Mayor B2-12 • Extracción solo (Compañero Perdido/Herido)',
      lockedBreadcrumbHint:
        'Sobrevive en solitario al protocolo más duro tras recopilar todos los archivos dispersos bajo tierra.',
      archiveSummary:
        'Saliendo a solas en la tormenta con todo el dossier Pesadilla y el Libro Mayor, el agente apunta a la fortaleza polar Sitio 10 de Aegis-Vanguard.',
    },
    ending_03: {
      badgeText: 'FINAL 03 / 12 — DOS SUPERVIVIENTES, UNA VERDAD',
      shortTitle: 'DOS SUPERVIVIENTES, UNA VERDAD',
      categoryLabel: 'FINAL BUENO COOPERATIVO',
      unlockRequirementHint:
        'Estándar/Difícil (o Pesadilla <40) • Neutralizador B2-13 • Libro Mayor B2-12 • Compañero ILESO',
      lockedBreadcrumbHint:
        'Contén la amenaza biológica más profunda, recupera pruebas ejecutivas del brote y alcanza la superficie juntos.',
      archiveSummary:
        'Ambos agentes extraen juntos al amanecer y difunden sin censura el Libro Mayor Necrogenesis en los medios globales.',
    },
    ending_04: {
      badgeText: 'FINAL 04 / 12 — TESTIGO SOLITARIO',
      shortTitle: 'TESTIGO SOLITARIO',
      categoryLabel: 'FINAL BUENO EN SOLITARIO',
      unlockRequirementHint:
        'Estándar/Difícil (o Pesadilla <40) • Neutralizador B2-13 • Libro Mayor B2-12 • Compañero Perdido o Herido',
      archiveSummary:
        'Saliendo solo al muelle al alba, el único superviviente filtra el Libro Mayor para procesar a la junta de Aegis-Vanguard.',
    },
    ending_05: {
      badgeText: 'FINAL 05 / 12 — PROMESA CUMPLIDA',
      shortTitle: 'PROMESA CUMPLIDA',
      categoryLabel: 'FINAL DE SACRIFICIO HEROICO',
      unlockRequirementHint:
        'Neutralizador B2-13 • Libro Mayor B2-12 • Compañero SACRIFICADO (Puente B2-07 o Núcleo B2-13)',
      archiveSummary:
        'Honrando la última resistencia de tu compañero en B2, transmites el Libro Mayor al amanecer para derrumbar Aegis-Vanguard.',
    },
    ending_06: {
      badgeText: 'FINAL 06 / 12 — CENIZAS SIN PRUEBAS',
      shortTitle: 'CENIZAS SIN PRUEBAS',
      categoryLabel: 'FINAL AMARGO',
      unlockRequirementHint:
        'Neutralizador B2-13 • Apex derrotado • SIN Libro Mayor • Compañero vivo (ILESO/HERIDO)',
      archiveSummary:
        'Ambos sobreviven a la noche, pero sin el Libro Mayor de B2-12, Aegis-Vanguard encubre The Cradle bajo un falso incendio químico.',
    },
    ending_07: {
      badgeText: 'FINAL 07 / 12 — BRECHA DE CONTAMINACIÓN',
      shortTitle: 'BRECHA DE CONTAMINACIÓN',
      categoryLabel: 'FINAL MALO A',
      unlockRequirementHint:
        'Completar el Montacargas B2-15 SIN inyectar el Neutralizador Criogénico en B2-13',
      archiveSummary:
        'Sin neutralizar B2-13, esporas de la Cepa Madre rompen el techo costero y fuerzan el bombardeo aéreo Operación Cauterizar.',
    },
    ending_08: {
      badgeText: 'FINAL 08 / 12 — LIMPIADOR SILENCIADO',
      shortTitle: 'LIMPIADOR SILENCIADO',
      categoryLabel: 'FINAL MALO B',
      unlockRequirementHint:
        'Neutralizador B2-13 • SIN Libro Mayor • Compañero muerto (PERDIDO o SACRIFICADO)',
      archiveSummary:
        'Saliendo solo al muelle brumoso sin testigos ni respaldo cifrado, un escuadrón limpiador de Aegis elimina el último cabo suelto.',
    },
    ending_09: {
      badgeText: 'FINAL 09 / 12 // CONSUMIDO POR HORA CERO',
      shortTitle: 'CONSUMIDO POR HORA CERO',
      categoryLabel: 'FINAL MALO C',
      unlockRequirementHint:
        'El cronómetro alcanza las 00:00:00 Medianoche antes de extraer a la superficie',
      archiveSummary:
        'A las 00:00:00 Medianoche, AEGIS CORE desata la Purga de Esterilización Térmica Hora Cero, incinerando toda The Cradle.',
    },
    ending_10: {
      badgeText: 'FINAL 10 / 12 — EL PROTOCOLO SHIBA',
      shortTitle: 'EL PROTOCOLO SHIBA',
      categoryLabel: 'FINAL SECRETO 1 • ESTÁNDAR',
      unlockRequirementHint:
        'Dificultad Estándar • Anomalía NG+: Usa la Llave de Hueso (Microondas 1F-02) en la trampilla Shiba en B2-12',
      lockedBreadcrumbHint:
        'Requiere dificultad Estándar: sigue el rastro desde 1F-02 hasta la trampilla Shiba en B2-12.',
      archiveSummary:
        'Tras la consola B2-12 se sienta el Director Jefe Shiba con gafas diminutas: todo el cierre protegía su cuenco de croquetas tibias.',
    },
    ending_11: {
      badgeText: 'FINAL 11 / 12 — EXTRACCIÓN SITIO 99',
      shortTitle: 'EXTRACCIÓN SITIO 99',
      categoryLabel: 'FINAL SECRETO 2 • DIFÍCIL',
      unlockRequirementHint:
        'Dificultad Difícil • Anomalía NG+: Activa los 3 Condensadores del Tragaluz (1F-05, B1-06, B2-08) en 1F-04',
      lockedBreadcrumbHint:
        'Requiere dificultad Difícil: reúne los tres condensadores del tragaluz entre plantas y alinéalos en 1F-04.',
      archiveSummary:
        'La subbanda 99.9 MHz invoca un platillo cromado sobre el Atrio Principal y abduce a Vance, Elena y un Bio-Warden que saluda.',
    },
    ending_12: {
      badgeText: 'FINAL 12 / 12 — PAUSA DEL CAFÉ DEL ARQUITECTO',
      shortTitle: 'PAUSA DEL CAFÉ DEL ARQUITECTO',
      categoryLabel: 'FINAL SECRETO 3 • PESADILLA',
      unlockRequirementHint:
        'Dificultad Pesadilla • Sector 00 (100% Maestría): Pulsa el Botón Rojo de Sector 00 en la Consola Maestra',
      lockedBreadcrumbHint:
        'Requiere dificultad Pesadilla: logra maestría total para abrir Sector 00 y pulsa el botón rojo de Sector 00.',
      archiveSummary:
        'La cámara sale de The Cradle hacia un escritorio lluvioso en Hanói con café phin vietnamita mientras todo el elenco descansa.',
    },
  },
};

export const PT_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: 'NOVO DISTINTIVO!',
    endingsLabel: 'FINAIS:',
    skipVoxBtn: 'PULAR VOZ',
    replayVoxBtn: 'REPETIR VOZ',
    voxLabel: 'VOZ',
    missionEvalPrefix: 'AVALIAÇÃO DA MISSÃO',
    partnerBonusBadge: '+15% BÔNUS PARCEIRO',
    timeRemainingLabel: 'TEMPO RESTANTE',
    savesHealsLabel: 'SAVES (≤3) • CURAS (≤4)',
    loreArchiveLabel: 'ARQUIVOS RECUPERADOS',
    totalWord: 'TOTAL',
    runWord: 'CORRIDA',
    partnerLabel: 'PARCEIRO',
    masterLedgerLabel: 'LIVRO RAZÃO B2-12',
    cryoNeutralizerLabel: 'NEUTRALIZADOR B2-13',
    brassLocketLabel: 'MEDALHÃO B2-08',
    whistleblowerDriveLabel: 'DRIVE DENÚNCIA B2-04',
    securedCheck: 'ASSEGURADO ✓',
    notRecovered: 'NÃO RECUPERADO',
    injectedCheck: 'INJETADO ✓',
    bypassed: 'IGNORADO',
    unrecovered: 'NÃO RECUPERADO',
    sarahLilyCheck: 'SARAH & LILY ✓',
    relayCheck: 'RETRANSMISSOR 94.8 MHz ✓',
    forgeriesExposedCheck: 'FRAUDES EXPOSTAS ✓',
    unlockedRewardsTitle: 'TRAJES NG+ E RECOMPENSAS DO COFRE',
    ending09RewardsHint:
      'Final #09 registrado! Extraia antes de 00:00 Meia Noite para liberar trajes NG+ e armas no cofre.',
    otherRewardsHint:
      'Todos os trajes NG+ e armas liberadas permanecem disponíveis em ambos os cenários.',
    persistentMatrixTitle: 'MATRIZ PERSISTENTE DE 12 FINAIS',
    inspectAll12: 'VER TODOS OS 12 →',
    loadLastSaveBtn: 'CARREGAR ÚLTIMO CRT',
    deployAgainBtn: 'JOGAR NOVAMENTE',
    returnToDossierBtn: '[VOLTAR AO DOSSIÊ]',
    archiveTitle: 'HORA ZERO // MATRIZ DE 12 FINAIS',
    endingsUnlockedSuffix: 'FINAIS DESBLOQUEADOS',
    closeBtn: 'FECHAR',
    classifiedOutcome: 'DESFECHO SIGILOSO',
    outcomeRecordLabel: 'REGISTRO DO DESFECHO',
    sealedOutcomeHint:
      'Este registro permanece selado até ser ativado em uma partida. Siga os critérios abaixo para desbloquear.',
    routeConditionLabel: 'CONDIÇÃO DETERMINÍSTICA DE ROTA',
    returnEscBtn: 'VOLTAR [ESC]',
    recordedBadge: 'REGISTRADO',
    lockedPrefix: 'BLOQUEADO',
    replayEndingBtn: 'REPLAY CINEMÁTICA FINAL',
    returnToArchivesBtn: 'VOLTAR AOS ARQUIVOS',
    investigativeTrailLabel: 'TRILHA DE INVESTIGAÇÃO',
    requiredClearanceLabel: 'AUTORIZAÇÃO NECESSÁRIA',
    archivesReplayBadge: 'TEATRO DE ARQUIVOS',
    rankLabels: {
      S: 'AGENTE ELITE HORA ZERO',
      A: 'EXTRAÇÃO DE CAMPO ELOGIADA',
      B: 'SOBREVIVENTE TÁTICO',
      C: 'SOBREVIVENTE DE CONTENÇÃO',
      ZERO_HOUR: 'CONSUMIDO PELA HORA ZERO',
    },
  },
  endings: {
    ending_01: {
      badgeText: 'FINAL 01 / 12 — HORA ZERO: SITE 10',
      shortTitle: 'HORA ZERO: SITE 10',
      categoryLabel: 'FINAL VERDADEIRO COOPERATIVO',
      unlockRequirementHint:
        'Pesadelo • 40/40 Arquivos • Neutralizador B2-13 • Livro Razão B2-12 • Parceiro ILESO',
      lockedBreadcrumbHint:
        'Resista ao protocolo mais severo, recupere todos os registros ocultos e escape com seu aliado ileso.',
      archiveSummary:
        'Marcus Vance e a Dra. Elena Rostova escapam juntos com os 40 arquivos sigilosos e o Livro Razão, interceptando as coordenadas 78.4°N do Site 10.',
    },
    ending_02: {
      badgeText: 'FINAL 02 / 12 — FANTASMA DE THE CRADLE',
      shortTitle: 'FANTASMA DE THE CRADLE',
      categoryLabel: 'FINAL VERDADEIRO SOLO',
      unlockRequirementHint:
        'Pesadelo • 40/40 Arquivos • Neutralizador B2-13 • Livro Razão B2-12 • Extração solo (Parceiro Perdido/Ferido)',
      archiveSummary:
        'Saindo sozinho na tempestade com todos os dossiês Pesadelo e o Livro Razão, o agente mira a fortaleza polar Site 10 da Aegis-Vanguard.',
    },
    ending_03: {
      badgeText: 'FINAL 03 / 12 — DOIS SOBREVIVENTES, UMA VERDADE',
      shortTitle: 'DOIS SOBREVIVENTES, UMA VERDADE',
      categoryLabel: 'FINAL BOM COOPERATIVO',
      unlockRequirementHint:
        'Padrão/Hardcore (ou Pesadelo <40) • Neutralizador B2-13 • Livro Razão B2-12 • Parceiro ILESO',
      archiveSummary:
        'Ambos os agentes extraem juntos ao amanhecer e transmitem sem cortes o Livro Razão Necrogenesis à imprensa mundial.',
    },
    ending_04: {
      badgeText: 'FINAL 04 / 12 — TESTEMUNHA SOLITÁRIA',
      shortTitle: 'TESTEMUNHA SOLITÁRIA',
      categoryLabel: 'FINAL BOM SOLO',
      unlockRequirementHint:
        'Padrão/Hardcore (ou Pesadelo <40) • Neutralizador B2-13 • Livro Razão B2-12 • Parceiro Perdido ou Ferido',
      archiveSummary:
        'Caminhando sozinho no píer ao amanhecer, o único sobrevivente vaza o Livro Razão para indiciar a diretoria da Aegis-Vanguard.',
    },
    ending_05: {
      badgeText: 'FINAL 05 / 12 — PROMESSA CUMPRIDA',
      shortTitle: 'PROMESSA CUMPRIDA',
      categoryLabel: 'FINAL DE SACRIFÍCIO HEROICO',
      unlockRequirementHint:
        'Neutralizador B2-13 • Livro Razão B2-12 • Parceiro SACRIFICADO (Ponte B2-07 ou Núcleo B2-13)',
      archiveSummary:
        'Honrando a última resistência do parceiro em B2, você transmite o Livro Razão ao nascer do sol para derrubar a Aegis-Vanguard.',
    },
    ending_06: {
      badgeText: 'FINAL 06 / 12 — CINZAS SEM PROVAS',
      shortTitle: 'CINZAS SEM PROVAS',
      categoryLabel: 'FINAL AMARGO',
      unlockRequirementHint:
        'Neutralizador B2-13 • Apex derrotado • SEM Livro Razão • Parceiro vivo (ILESO/FERIDO)',
      archiveSummary:
        'Ambos sobrevivem à noite, mas sem o Livro Razão de B2-12, a Aegis-Vanguard enterra The Cradle sob um falso incêndio químico.',
    },
    ending_07: {
      badgeText: 'FINAL 07 / 12 — BRECHA DE CONTAMINAÇÃO',
      shortTitle: 'BRECHA DE CONTAMINAÇÃO',
      categoryLabel: 'FINAL RUIM A',
      unlockRequirementHint:
        'Subir o Elevador de Carga B2-15 SEM injetar o Neutralizador Criogênico em B2-13',
      archiveSummary:
        'Sem neutralizar B2-13, esporos da Cepa Mãe rompem o teto costeiro e forçam o ataque aéreo Operação Cauterizar.',
    },
    ending_08: {
      badgeText: 'FINAL 08 / 12 — LIMPADOR SILENCIADO',
      shortTitle: 'LIMPADOR SILENCIADO',
      categoryLabel: 'FINAL RUIM B',
      unlockRequirementHint:
        'Neutralizador B2-13 • SEM Livro Razão • Parceiro morto (PERDIDO ou SACRIFICADO)',
      archiveSummary:
        'Saindo sozinho no píer enevoado sem testemunhas nem trunfo criptografado, um esquadrão limpador da Aegis apaga o último rastro.',
    },
    ending_09: {
      badgeText: 'FINAL 09 / 12 // CONSUMIDO PELA HORA ZERO',
      shortTitle: 'CONSUMIDO PELA HORA ZERO',
      categoryLabel: 'FINAL RUIM C',
      unlockRequirementHint:
        'O cronômetro atinge 00:00:00 Meia Noite antes da extração à superfície',
      archiveSummary:
        'À 00:00:00 Meia Noite, o AEGIS CORE dispara a Purga de Esterilização Térmica Hora Zero, incinerando cada andar de The Cradle.',
    },
    ending_10: {
      badgeText: 'FINAL 10 / 12 — O PROTOCOLO SHIBA',
      shortTitle: 'O PROTOCOLO SHIBA',
      categoryLabel: 'FINAL SECRETO 1 • PADRÃO',
      unlockRequirementHint:
        'Dificuldade Padrão • Anomalia NG+: Use a Chave de Osso (Microondas 1F-02) na escotilha Shiba em B2-12',
      lockedBreadcrumbHint:
        'Requer dificuldade Padrão: siga os rastros de 1F-02 até a escotilha Shiba em B2-12.',
      archiveSummary:
        'Atrás do console B2-12 senta-se o Diretor Chefe Shiba de óculos escuros: todo o bloqueio servia para proteger sua ração quentinha.',
    },
    ending_11: {
      badgeText: 'FINAL 11 / 12 — EXTRAÇÃO SITE 99',
      shortTitle: 'EXTRAÇÃO SITE 99',
      categoryLabel: 'FINAL SECRETO 2 • HARDCORE',
      unlockRequirementHint:
        'Dificuldade Hardcore • Anomalia NG+: Ative os 3 Capacitores da Claraboia (1F-05, B1-06, B2-08) em 1F-04',
      lockedBreadcrumbHint:
        'Requer dificuldade Hardcore: colete os três capacitores da claraboia e alinhe-os sob a claraboia de 1F-04.',
      archiveSummary:
        'A subbanda 99.9 MHz convoca um disco voador cromado sobre o Átrio e abduz Vance, Elena e um Bio-Warden que acena educadamente.',
    },
    ending_12: {
      badgeText: 'FINAL 12 / 12 — CAFÉ DO ARQUITETO',
      shortTitle: 'CAFÉ DO ARQUITETO',
      categoryLabel: 'FINAL SECRETO 3 • PESADELO',
      unlockRequirementHint:
        'Dificuldade Pesadelo • Setor 00 (100% Maestria): Aperte o Botão Vermelho do Setor 00 no Console Mestre',
      lockedBreadcrumbHint:
        'Requer dificuldade Pesadelo: alcance maestria total para abrir o Setor 00 e aperte o botão vermelho.',
      archiveSummary:
        'A câmera sai de The Cradle rumo a uma mesa chuvosa em Hanói com café phin vietnamita enquanto todo o elenco descansa.',
    },
  },
};

export const FR_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: 'NOUVEAU BADGE!',
    endingsLabel: 'FINS :',
    skipVoxBtn: 'PASSER VOIX',
    replayVoxBtn: 'REJOUER VOIX',
    voxLabel: 'VOIX',
    missionEvalPrefix: 'ÉVALUATION DE MISSION',
    partnerBonusBadge: '+15% BONUS PARTENAIRE',
    timeRemainingLabel: 'TEMPS RESTANT',
    savesHealsLabel: 'SAUVES (≤3) • SOINS (≤4)',
    loreArchiveLabel: 'ARCHIVES RÉCUPÉRÉES',
    totalWord: 'TOTAL',
    runWord: 'PARTIE',
    partnerLabel: 'PARTENAIRE',
    masterLedgerLabel: 'GRAND LIVRE B2-12',
    cryoNeutralizerLabel: 'NEUTRALISANT B2-13',
    brassLocketLabel: 'MÉDAILLON B2-08',
    whistleblowerDriveLabel: 'DISQUE ALERTE B2-04',
    securedCheck: 'SÉCURISÉ ✓',
    notRecovered: 'NON RÉCUPÉRÉ',
    injectedCheck: 'INJECTÉ ✓',
    bypassed: 'CONTOURNÉ',
    unrecovered: 'NON RÉCUPÉRÉ',
    sarahLilyCheck: 'SARAH & LILY ✓',
    relayCheck: 'RELAIS 94.8 MHz ✓',
    forgeriesExposedCheck: 'FAUX EXPOSÉS ✓',
    unlockedRewardsTitle: 'TENUES NG+ ET RÉCOMPENSES COFFRE',
    ending09RewardsHint:
      'Fin #09 enregistrée ! Extrayez avant 00:00 Minuit pour débloquer les tenues NG+ et l’arsenal du coffre.',
    otherRewardsHint:
      'Toutes les tenues NG+ et armes de coffre débloquées restent disponibles dans les deux scénarios.',
    persistentMatrixTitle: 'MATRICE PERSISTANTE DES 12 FINS',
    inspectAll12: 'VOIR LES 12 →',
    loadLastSaveBtn: 'CHARGER DERNIER CRT',
    deployAgainBtn: 'REDÉPLOYER',
    returnToDossierBtn: '[RETOUR AU DOSSIER]',
    archiveTitle: 'HEURE ZÉRO // MATRICE DES 12 FINS',
    endingsUnlockedSuffix: 'FINS DÉBLOQUÉES',
    closeBtn: 'FERMER',
    classifiedOutcome: 'ISSUE CLASSIFIÉE',
    outcomeRecordLabel: 'COMPTE RENDU D’ISSUE',
    sealedOutcomeHint:
      'Cette issue reste scellée tant que vous n’avez pas déclenché cette branche. Suivez les conditions ci-dessous.',
    routeConditionLabel: 'CONDITION DE ROUTE DÉTERMINISTE',
    returnEscBtn: 'RETOUR [ESC]',
    recordedBadge: 'ENREGISTRÉ',
    lockedPrefix: 'VERROUILLÉ',
    replayEndingBtn: 'REJOUER LA CINÉMATIQUE',
    returnToArchivesBtn: 'RETOUR AUX ARCHIVES',
    investigativeTrailLabel: 'PISTE D’ENQUÊTE',
    requiredClearanceLabel: 'ACCRÉDITATION REQUISE',
    archivesReplayBadge: 'CINÉMA DES ARCHIVES',
    rankLabels: {
      S: 'AGENT D’ÉLITE HEURE ZÉRO',
      A: 'EXTRACTION DE TERRAIN SALUÉE',
      B: 'SURVIVANT TACTIQUE',
      C: 'SURVIVANT DU CONFINEMENT',
      ZERO_HOUR: 'CONSUMÉ À L’HEURE ZÉRO',
    },
  },
  endings: {
    ending_01: {
      badgeText: 'FIN 01 / 12 — HEURE ZÉRO : SITE 10',
      shortTitle: 'HEURE ZÉRO : SITE 10',
      categoryLabel: 'VÉRITABLE FIN COOPÉRATIVE',
      unlockRequirementHint:
        'Cauchemar • 40/40 Archives • Neutralisant B2-13 • Grand Livre B2-12 • Partenaire INDEMNE',
      lockedBreadcrumbHint:
        'Survivez au protocole le plus impitoyable, rassemblez tous les dossiers cachés et sortez avec votre allié indemne.',
      archiveSummary:
        'Marcus Vance et la Dr Elena Rostova fuient ensemble avec les 40 dossiers classifiés et le Grand Livre, interceptant les coordonnées 78.4°N du Site 10.',
    },
    ending_02: {
      badgeText: 'FIN 02 / 12 — FANTÔME DE THE CRADLE',
      shortTitle: 'FANTÔME DE THE CRADLE',
      categoryLabel: 'VÉRITABLE FIN SOLO',
      unlockRequirementHint:
        'Cauchemar • 40/40 Archives • Neutralisant B2-13 • Grand Livre B2-12 • Extraction seul (Partenaire Disparu/Blessé)',
      archiveSummary:
        'Sortant seul dans la tempête avec tout le dossier Cauchemar et le Grand Livre, l’agent cible la forteresse polaire Site 10 d’Aegis-Vanguard.',
    },
    ending_03: {
      badgeText: 'FIN 03 / 12 — DEUX SURVIVANTS, UNE VÉRITÉ',
      shortTitle: 'DEUX SURVIVANTS, UNE VÉRITÉ',
      categoryLabel: 'BONNE FIN COOPÉRATIVE',
      unlockRequirementHint:
        'Standard/Hardcore (ou Cauchemar <40) • Neutralisant B2-13 • Grand Livre B2-12 • Partenaire INDEMNE',
      archiveSummary:
        'Les deux agents extraient côte à côte à l’aube et diffusent intégralement le Grand Livre Necrogenesis à la presse mondiale.',
    },
    ending_04: {
      badgeText: 'FIN 04 / 12 — TÉMOIN SOLITAIRE',
      shortTitle: 'TÉMOIN SOLITAIRE',
      categoryLabel: 'BONNE FIN SOLO',
      unlockRequirementHint:
        'Standard/Hardcore (ou Cauchemar <40) • Neutralisant B2-13 • Grand Livre B2-12 • Partenaire Disparu ou Blessé',
      archiveSummary:
        'Seul sur la jetée à l’aube, l’unique survivant divulgue le Grand Livre pour faire inculper la direction d’Aegis-Vanguard.',
    },
    ending_05: {
      badgeText: 'FIN 05 / 12 — PROMESSE TENUE',
      shortTitle: 'PROMESSE TENUE',
      categoryLabel: 'FIN DE SACRIFICE HÉROÏQUE',
      unlockRequirementHint:
        'Neutralisant B2-13 • Grand Livre B2-12 • Partenaire SACRIFIÉ (Pont B2-07 ou Cœur B2-13)',
      archiveSummary:
        'Honorant le dernier combat de votre partenaire en B2, vous diffusez le Grand Livre au lever du jour pour abattre Aegis-Vanguard.',
    },
    ending_06: {
      badgeText: 'FIN 06 / 12 — CENDRES SANS PREUVE',
      shortTitle: 'CENDRES SANS PREUVE',
      categoryLabel: 'FIN AMÈRE',
      unlockRequirementHint:
        'Neutralisant B2-13 • Apex vaincu • SANS Grand Livre • Partenaire survivant (INDEMNE/BLESSÉ)',
      archiveSummary:
        'Les deux agents survivent à la nuit, mais sans le Grand Livre de B2-12, Aegis-Vanguard étouffe The Cradle sous un faux incendie chimique.',
    },
    ending_07: {
      badgeText: 'FIN 07 / 12 — BRÈCHE DE CONTAMINATION',
      shortTitle: 'BRÈCHE DE CONTAMINATION',
      categoryLabel: 'MAUVAISE FIN A',
      unlockRequirementHint:
        'Monter par le Monte-Charge B2-15 SANS injecter le Neutralisant Cryogénique en B2-13',
      archiveSummary:
        'Sans neutralisation en B2-13, les spores de la Souche Mère percent le toit et déclenchent le bombardement Opération Cautérisation.',
    },
    ending_08: {
      badgeText: 'FIN 08 / 12 — NETTOYEUR RÉDUIT AU SILENCE',
      shortTitle: 'NETTOYEUR RÉDUIT AU SILENCE',
      categoryLabel: 'MAUVAISE FIN B',
      unlockRequirementHint:
        'Neutralisant B2-13 • SANS Grand Livre • Partenaire mort (DISPARU ou SACRIFIÉ)',
      archiveSummary:
        'Arrivé seul sur le quai brumeux sans témoin ni levier chiffré, une escouade de nettoyeurs d’Aegis ferme le dossier.',
    },
    ending_09: {
      badgeText: 'FIN 09 / 12 // CONSUMÉ À L’HEURE ZÉRO',
      shortTitle: 'CONSUMÉ À L’HEURE ZÉRO',
      categoryLabel: 'MAUVAISE FIN C',
      unlockRequirementHint:
        'Le chronomètre atteint 00:00:00 Minuit avant l’extraction en surface',
      archiveSummary:
        'À 00:00:00 Minuit, AEGIS CORE déclenche la Purge Thermique Heure Zéro, incinérant chaque niveau de The Cradle.',
    },
    ending_10: {
      badgeText: 'FIN 10 / 12 — LE PROTOCOLE SHIBA',
      shortTitle: 'LE PROTOCOLE SHIBA',
      categoryLabel: 'FIN SECRÈTE 1 • STANDARD',
      unlockRequirementHint:
        'Difficulté Standard • Anomalie NG+ : Utilisez la Clé Os (Micro-ondes 1F-02) sur la trappe Shiba en B2-12',
      lockedBreadcrumbHint:
        'Requiert la difficulté Standard : suivez la piste depuis 1F-02 jusqu’à la trappe Shiba en B2-12.',
      archiveSummary:
        'Derrière la console B2-12 siège le Directeur Shiba en lunettes noires : tout le confinement protégeait sa gamelle tiède.',
    },
    ending_11: {
      badgeText: 'FIN 11 / 12 — EXTRACTION SITE 99',
      shortTitle: 'EXTRACTION SITE 99',
      categoryLabel: 'FIN SECRÈTE 2 • HARDCORE',
      unlockRequirementHint:
        'Difficulté Hardcore • Anomalie NG+ : Activez les 3 Condensateurs de Verrière (1F-05, B1-06, B2-08) en 1F-04',
      lockedBreadcrumbHint:
        'Requiert la difficulté Hardcore : rassemblez les trois condensateurs de verrière et alignez-les en 1F-04.',
      archiveSummary:
        'La sous-bande 99.9 MHz appelle une soucoupe chromée sur l’Atrium, aspirant Vance, Elena et un Bio-Warden qui fait coucou.',
    },
    ending_12: {
      badgeText: 'FIN 12 / 12 — PAUSE CAFÉ DE L’ARCHITECTE',
      shortTitle: 'PAUSE CAFÉ DE L’ARCHITECTE',
      categoryLabel: 'FIN SECRÈTE 3 • CAUCHEMAR',
      unlockRequirementHint:
        'Difficulté Cauchemar • Secteur 00 (100% Maîtrise) : Pressez le Bouton Rouge du Secteur 00 sur la Console Maîtresse',
      lockedBreadcrumbHint:
        'Requiert la difficulté Cauchemar : déverrouillez le Secteur 00 et pressez le bouton rouge du Secteur 00.',
      archiveSummary:
        'Zoom arrière depuis The Cradle vers un bureau pluvieux à Hanoï avec un café phin vietnamien pendant la pause des acteurs.',
    },
  },
};

export const DE_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: 'NEUES ARCHIV-ABZEICHEN!',
    endingsLabel: 'ENDEN:',
    skipVoxBtn: 'SPRACHE ÜBERSPRINGEN',
    replayVoxBtn: 'SPRACHE WIEDERHOLEN',
    voxLabel: 'VOX',
    missionEvalPrefix: 'MISSIONSBEWERTUNG',
    partnerBonusBadge: '+15% PARTNERBONUS',
    timeRemainingLabel: 'RESTZEIT',
    savesHealsLabel: 'SAVES (≤3) • HEILUNGEN (≤4)',
    loreArchiveLabel: 'AKTEN GEBORGEN',
    totalWord: 'GESAMT',
    runWord: 'LAUF',
    partnerLabel: 'PARTNER',
    masterLedgerLabel: 'B2-12 HAUPTBUCH',
    cryoNeutralizerLabel: 'B2-13 NEUTRALISATOR',
    brassLocketLabel: 'B2-08 MEDAILLON',
    whistleblowerDriveLabel: 'B2-04 WHISTLEBLOWER',
    securedCheck: 'GESICHERT ✓',
    notRecovered: 'NICHT GEBORGEN',
    injectedCheck: 'INJIZIERT ✓',
    bypassed: 'UMGANGEN',
    unrecovered: 'UNGEBORGEN',
    sarahLilyCheck: 'SARAH & LILY ✓',
    relayCheck: '94.8 MHz RELAIS ✓',
    forgeriesExposedCheck: 'FÄLSCHUNGEN ENTLARVT ✓',
    unlockedRewardsTitle: 'FREIGESCHALTETE NG+ ANZÜGE & TRESORWAFFEN',
    ending09RewardsHint:
      'Ende #09 gespeichert! Entkomme vor 00:00 Mitternacht für NG+ Outfits und Schutzraum-Waffen.',
    otherRewardsHint:
      'Alle freigeschalteten NG+ Anzüge und Tresorwaffen bleiben in beiden Szenarien verfügbar.',
    persistentMatrixTitle: 'DAUERHAFTE 12-ENDEN-MATRIX',
    inspectAll12: 'ALLE 12 PRÜFEN →',
    loadLastSaveBtn: 'LETZTEN CRT-STAND LADEN',
    deployAgainBtn: 'ERNEUT STARTEN',
    returnToDossierBtn: '[ZURÜCK ZUM DOSSIER]',
    archiveTitle: 'STUNDE NULL // 12-ENDEN-MATRIX & ABZEICHEN',
    endingsUnlockedSuffix: 'ENDEN FREIGESCHALTET',
    closeBtn: 'SCHLIESSEN',
    classifiedOutcome: 'GEHEIMES ERGEBNIS',
    outcomeRecordLabel: 'ERGEBNISPROTOKOLL',
    sealedOutcomeHint:
      'Dieser Eintrag bleibt versiegelt, bis das jeweilige Ende in einem Lauf erreicht wird.',
    routeConditionLabel: 'DETERMINISTISCHE ROUTENBEDINGUNG',
    returnEscBtn: 'ZURÜCK [ESC]',
    recordedBadge: 'ERFASST',
    lockedPrefix: 'GESPERRT',
    replayEndingBtn: 'ENDSEQUENZ ABSPIELEN',
    returnToArchivesBtn: 'ZURÜCK ZUM ARCHIV',
    investigativeTrailLabel: 'ERMITTLUNGSSPUR',
    requiredClearanceLabel: 'ERFORDERLICHE FREIGABE',
    archivesReplayBadge: 'ARCHIV-WIEDERGABE',
    rankLabels: {
      S: 'ELITE-AGENT STUNDE NULL',
      A: 'BELOBIGTE EXTRAKTION',
      B: 'TAKTISCHER ÜBERLEBENDER',
      C: 'EINDÄMMUNGS-ÜBERLEBENDER',
      ZERO_HOUR: 'VON STUNDE NULL VERSCHLUNGEN',
    },
  },
  endings: {
    ending_01: {
      badgeText: 'ENDE 01 / 12 — STUNDE NULL: SITE 10',
      shortTitle: 'STUNDE NULL: SITE 10',
      categoryLabel: 'WAHRES KOOP-ENDE',
      unlockRequirementHint:
        'Alptraum • 40/40 Akten • B2-13 Neutralisator • B2-12 Hauptbuch • Partner UNVERLETZT',
      lockedBreadcrumbHint:
        'Überlebe das härteste Protokoll, finde alle geheimen Akten auf drei Ebenen und entkomme mit unverletztem Partner.',
      archiveSummary:
        'Marcus Vance und Dr. Elena Rostova entkommen gemeinsam mit allen 40 Geheimakten sowie dem Hauptbuch und orten 78.4°N unter dem Eis bei Site 10.',
    },
    ending_02: {
      badgeText: 'ENDE 02 / 12 — GEIST VON THE CRADLE',
      shortTitle: 'GEIST VON THE CRADLE',
      categoryLabel: 'WAHRES SOLO-ENDE',
      unlockRequirementHint:
        'Alptraum • 40/40 Akten • B2-13 Neutralisator • B2-12 Hauptbuch • Solo-Flucht (Partner Vermisst/Verwundet)',
      archiveSummary:
        'Allein im Küstensturm mit allen Alptraumdossiers und dem Hauptbuch nimmt der überlebende Agent die Polarfestung Site 10 ins Visier.',
    },
    ending_03: {
      badgeText: 'ENDE 03 / 12 — ZWEI ÜBERLEBENDE, EINE WAHRHEIT',
      shortTitle: 'ZWEI ÜBERLEBENDE, EINE WAHRHEIT',
      categoryLabel: 'GUTES KOOP-ENDE',
      unlockRequirementHint:
        'Standard/Hardcore (oder Alptraum <40) • B2-13 Neutralisator • B2-12 Hauptbuch • Partner UNVERLETZT',
      archiveSummary:
        'Beide Agenten entkommen bei Tagesanbruch Seite an Seite und senden das unzensierte Necrogenesis-Hauptbuch an die Weltpresse.',
    },
    ending_04: {
      badgeText: 'ENDE 04 / 12 — EINSAMER ZEUGE',
      shortTitle: 'EINSAMER ZEUGE',
      categoryLabel: 'GUTES SOLO-ENDE',
      unlockRequirementHint:
        'Standard/Hardcore (oder Alptraum <40) • B2-13 Neutralisator • B2-12 Hauptbuch • Partner Vermisst oder Verwundet',
      archiveSummary:
        'Allein auf dem morgendlichen Pier leakt der einzige Überlebende das Hauptbuch zur Anklage des Aegis-Vanguard-Vorstands.',
    },
    ending_05: {
      badgeText: 'ENDE 05 / 12 — VERSPRECHEN GEHALTEN',
      shortTitle: 'VERSPRECHEN GEHALTEN',
      categoryLabel: 'HELDENOPFER-ENDE',
      unlockRequirementHint:
        'B2-13 Neutralisator • B2-12 Hauptbuch • Partner GEOPFERT (B2-07 Zugbrücke oder B2-13 Kern)',
      archiveSummary:
        'Im Gedenken an das Opfer deines Partners in B2 sendest du bei Sonnenaufgang das Hauptbuch und stürzt Aegis-Vanguard.',
    },
    ending_06: {
      badgeText: 'ENDE 06 / 12 — ASCHE OHNE BEWEISE',
      shortTitle: 'ASCHE OHNE BEWEISE',
      categoryLabel: 'BITTERES ENDE',
      unlockRequirementHint:
        'B2-13 Neutralisator • Apex besiegt • KEIN Hauptbuch • Partner überlebt (UNVERLETZT/VERWUNDET)',
      archiveSummary:
        'Beide überleben die Nacht, doch ohne B2-12s Hauptbuch begräbt Aegis-Vanguard The Cradle unter einer erfundenen Chemiebrand-Geschichte.',
    },
    ending_07: {
      badgeText: 'ENDE 07 / 12 — KONTAMINATIONSBRUCH',
      shortTitle: 'KONTAMINATIONSBRUCH',
      categoryLabel: 'SCHLECHTES ENDE A',
      unlockRequirementHint:
        'B2-15 Lastenaufzug abschließen, OHNE den Kryo-Neutralisator in B2-13 zu injizieren',
      archiveSummary:
        'Ohne Neutralisation brechen Sporen des Mutterstamms durch das Dach und lösen den Luftschlag Operation Ausbrennen aus.',
    },
    ending_08: {
      badgeText: 'ENDE 08 / 12 — VERSTUMMTER AUFRÄUMER',
      shortTitle: 'VERSTUMMTER AUFRÄUMER',
      categoryLabel: 'SCHLECHTES ENDE B',
      unlockRequirementHint:
        'B2-13 Neutralisator • KEIN Hauptbuch • Partner tot (VERMISST oder GEOPFERT)',
      archiveSummary:
        'Allein auf dem nebligen Pier ohne Zeugen oder Druckmittel beseitigt ein Räumtrupp von Aegis-Vanguard die letzte Spur.',
    },
    ending_09: {
      badgeText: 'ENDE 09 / 12 // VON STUNDE NULL VERSCHLUNGEN',
      shortTitle: 'VON STUNDE NULL VERSCHLUNGEN',
      categoryLabel: 'SCHLECHTES ENDE C',
      unlockRequirementHint:
        'Anlagenchronometer erreicht 00:00:00 Mitternacht vor der Oberflächenflucht',
      archiveSummary:
        'Um 00:00:00 Mitternacht zündet AEGIS CORE die thermische Sterilisation Stunde Null und äschert alle Ebenen von The Cradle ein.',
    },
    ending_10: {
      badgeText: 'ENDE 10 / 12 — DAS SHIBA-PROTOKOLL',
      shortTitle: 'DAS SHIBA-PROTOKOLL',
      categoryLabel: 'GEHEIMES ENDE 1 • STANDARD',
      unlockRequirementHint:
        'Standard-Schwierigkeit • NG+ Anomalie: Knochenschlüssel (1F-02 Mikrowelle) an der Shiba-Klappe in B2-12 nutzen',
      lockedBreadcrumbHint:
        'Erfordert Standard-Schwierigkeit: folge der Spur aus 1F-02 bis zur Shiba-Klappe in B2-12.',
      archiveSummary:
        'Hinter der B2-12 Konsole sitzt Generaldirektor Shiba mit kleiner Sonnenbrille: Die ganze Abriegelung schützte nur sein warmes Futter.',
    },
    ending_11: {
      badgeText: 'ENDE 11 / 12 — EXTRAKTION SITE 99',
      shortTitle: 'EXTRAKTION SITE 99',
      categoryLabel: 'GEHEIMES ENDE 2 • HARDCORE',
      unlockRequirementHint:
        'Hardcore-Schwierigkeit • NG+ Anomalie: Alle 3 Glasdach-Kondensatoren (1F-05, B1-06, B2-08) in 1F-04 ausrichten',
      lockedBreadcrumbHint:
        'Erfordert Hardcore-Schwierigkeit: sammle drei Glasdach-Kondensatoren und richte sie unter dem 1F-04 Dach aus.',
      archiveSummary:
        'Subband 99.9 MHz ruft eine verchromte Untertasse über das Atrium und beamt Vance, Elena und einen winkenden Bio-Warden hoch.',
    },
    ending_12: {
      badgeText: 'ENDE 12 / 12 — KAFFEEPAUSE DES ARCHITEKTEN',
      shortTitle: 'KAFFEEPAUSE DES ARCHITEKTEN',
      categoryLabel: 'GEHEIMES ENDE 3 • ALPTRAUM',
      unlockRequirementHint:
        'Alptraum-Schwierigkeit • Sektor 00 (100% Meisterschaft): Roten Sektor-00-Knopf an der Hauptkonsole drücken',
      lockedBreadcrumbHint:
        'Erfordert Alptraum-Schwierigkeit: öffne Sektor 00 mit voller Meisterschaft und drücke den roten Knopf.',
      archiveSummary:
        'Zoomt aus The Cradle an einen verregneten Schreibtisch in Hanoi mit vietnamesischem Phin-Kaffee heraus, während die Crew Feierabend macht.',
    },
  },
};

export const RU_EPILOGUE_PACK: EpilogueAndEndingsPack = {
  epilogue: {
    newArchiveBadge: 'НОВЫЙ ЗНАЧОК АРХИВА!',
    endingsLabel: 'КОНЦОВКИ:',
    skipVoxBtn: 'ПРОПУСТИТЬ ОЗВУЧКУ',
    replayVoxBtn: 'ПОВТОРИТЬ ОЗВУЧКУ',
    voxLabel: 'ГОЛОС',
    missionEvalPrefix: 'ОЦЕНКА МИССИИ',
    partnerBonusBadge: '+15% БОНУС НАПАРНИКА',
    timeRemainingLabel: 'ОСТАЛОСЬ ВРЕМЕНИ',
    savesHealsLabel: 'СЕЙВЫ (≤3) • АПТЕЧКИ (≤4)',
    loreArchiveLabel: 'СОБРАНО ДОКУМЕНТОВ',
    totalWord: 'ВСЕГО',
    runWord: 'ЗАБЕГ',
    partnerLabel: 'НАПАРНИК',
    masterLedgerLabel: 'ГЛАВНАЯ КНИГА B2-12',
    cryoNeutralizerLabel: 'НЕЙТРАЛИЗАТОР B2-13',
    brassLocketLabel: 'МЕДАЛЬОН B2-08',
    whistleblowerDriveLabel: 'ДИСК РАЗОБЛАЧЕНИЯ B2-04',
    securedCheck: 'ПОЛУЧЕНО ✓',
    notRecovered: 'НЕ НАЙДЕНО',
    injectedCheck: 'ВВЕДЕНО ✓',
    bypassed: 'ПРОПУЩЕНО',
    unrecovered: 'УТРАЧЕНО',
    sarahLilyCheck: 'САРА И ЛИЛИ ✓',
    relayCheck: 'РЕТРАНСЛЯТОР 94.8 МГц ✓',
    forgeriesExposedCheck: 'ПОДЛОГИ РАСКРЫТЫ ✓',
    unlockedRewardsTitle: 'ОТКРЫТЫЕ КОСТЮМЫ NG+ И ОРУЖИЕ СЕЙФА',
    ending09RewardsHint:
      'Концовка #09 записана! Выберитесь до 00:00 Полуночи, чтобы открыть костюмы NG+ и оружие в сейфе.',
    otherRewardsHint:
      'Все открытые костюмы NG+ и оружие из пневматического сейфа доступны в обоих сценариях.',
    persistentMatrixTitle: 'МАТРИЦА 12 КОНЦОВОК',
    inspectAll12: 'СМОТРЕТЬ ВСЕ 12 →',
    loadLastSaveBtn: 'ЗАГРУЗИТЬ ПОСЛЕДНИЙ CRT',
    deployAgainBtn: 'НАЧАТЬ ЗАНОВО',
    returnToDossierBtn: '[ВЕРНУТЬСЯ К ДОСЬЕ]',
    archiveTitle: 'НУЛЕВОЙ ЧАС // МАТРИЦА 12 КОНЦОВОК',
    endingsUnlockedSuffix: 'КОНЦОВОК ОТКРЫТО',
    closeBtn: 'ЗАКРЫТЬ',
    classifiedOutcome: 'СЕКРЕТНЫЙ ИСХОД',
    outcomeRecordLabel: 'ЗАПИСЬ ИСХОДА',
    sealedOutcomeHint:
      'Расшифровка закрыта, пока вы не активируете эту ветку в игре. Выполните условия маршрута ниже.',
    routeConditionLabel: 'УСЛОВИЕ МАРШРУТА',
    returnEscBtn: 'НАЗАД [ESC]',
    recordedBadge: 'ЗАПИСАНО',
    lockedPrefix: 'ЗАБЛОК.',
    replayEndingBtn: 'ВОСПРОИЗВЕСТИ ФИНАЛ',
    returnToArchivesBtn: 'ВЕРНУТЬСЯ В АРХИВ',
    investigativeTrailLabel: 'СЛЕД РАССЛЕДОВАНИЯ',
    requiredClearanceLabel: 'ТРЕБУЕМЫЙ ДОПУСК',
    archivesReplayBadge: 'КИНОТЕАТР АРХИВА',
    rankLabels: {
      S: 'ЭЛИТНЫЙ ОПЕРАТИВНИК НУЛЕВОГО ЧАСА',
      A: 'ОБРАЗЦОВАЯ ЭВАКУАЦИЯ',
      B: 'ТАКТИЧЕСКИЙ ВЫЖИВШИЙ',
      C: 'ВЫЖИВШИЙ В КАРАНТИНЕ',
      ZERO_HOUR: 'ПОГЛОЩЁН НУЛЕВЫМ ЧАСОМ',
    },
  },
  endings: {
    ending_01: {
      badgeText: 'КОНЦОВКА 01 / 12 — НУЛЕВОЙ ЧАС: САЙТ 10',
      shortTitle: 'НУЛЕВОЙ ЧАС: САЙТ 10',
      categoryLabel: 'ИСТИННАЯ СОВМЕСТНАЯ КОНЦОВКА',
      unlockRequirementHint:
        'Кошмар • 40/40 Файлов • Нейтрализатор B2-13 • Главная книга B2-12 • Напарник НЕВРЕДИМ',
      lockedBreadcrumbHint:
        'Выдержите самый суровый протокол, соберите все скрытые документы на трёх уровнях и спаситесь с напарником невредимым.',
      archiveSummary:
        'Маркус Вэнс и д-р Елена Ростова спасаются вдвоём со всеми 40 секретными файлами и Главной книгой, перехватывая координаты 78.4°N подлёдного Сайта 10.',
    },
    ending_02: {
      badgeText: 'КОНЦОВКА 02 / 12 — ПРИЗРАК КОЛЫБЕЛИ',
      shortTitle: 'ПРИЗРАК КОЛЫБЕЛИ',
      categoryLabel: 'ИСТИННАЯ ОДИНОЧНАЯ КОНЦОВКА',
      unlockRequirementHint:
        'Кошмар • 40/40 Файлов • Нейтрализатор B2-13 • Главная книга B2-12 • Соло (Напарник Пропал/Ранен)',
      archiveSummary:
        'Выйдя в одиночку в прибрежный шторм со всеми досье Кошмара и Главной книгой, выживший агент нацеливается на полярный Сайт 10.',
    },
    ending_03: {
      badgeText: 'КОНЦОВКА 03 / 12 — ДВОЕ ВЫЖИВШИХ, ОДНА ПРАВДА',
      shortTitle: 'ДВОЕ ВЫЖИВШИХ, ОДНА ПРАВДА',
      categoryLabel: 'ХОРОШАЯ СОВМЕСТНАЯ КОНЦОВКА',
      unlockRequirementHint:
        'Стандарт/Хардкор (или Кошмар <40) • Нейтрализатор B2-13 • Главная книга B2-12 • Напарник НЕВРЕДИМ',
      archiveSummary:
        'Оба оперативника выходят на рассвете бок о бок и передают полную Главную книгу Necrogenesis мировым СМИ.',
    },
    ending_04: {
      badgeText: 'КОНЦОВКА 04 / 12 — ОДИНОКИЙ СВИДЕТЕЛЬ',
      shortTitle: 'ОДИНОКИЙ СВИДЕТЕЛЬ',
      categoryLabel: 'ХОРОШАЯ ОДИНОЧНАЯ КОНЦОВКА',
      unlockRequirementHint:
        'Стандарт/Хардкор (или Кошмар <40) • Нейтрализатор B2-13 • Главная книга B2-12 • Напарник Пропал или Ранен',
      archiveSummary:
        'Выйдя на рассветный причал в одиночку, единственный выживший публикует Главную книгу для суда над советом Aegis-Vanguard.',
    },
    ending_05: {
      badgeText: 'КОНЦОВКА 05 / 12 — СДЕРЖАННОЕ ОБЕЩАНИЕ',
      shortTitle: 'СДЕРЖАННОЕ ОБЕЩАНИЕ',
      categoryLabel: 'ГЕРОИЧЕСКОЕ ПОЖЕРТВОВАНИЕ',
      unlockRequirementHint:
        'Нейтрализатор B2-13 • Главная книга B2-12 • Напарник ПОЖЕРТВОВАЛ СОБОЙ (Мост B2-07 или Ядро B2-13)',
      archiveSummary:
        'Чтя последний бой павшего напарника на подуровне B2, вы передаёте Главную книгу на рассвете, чтобы сокрушить Aegis-Vanguard.',
    },
    ending_06: {
      badgeText: 'КОНЦОВКА 06 / 12 — ПЕПЕЛ БЕЗ ДОКАЗАТЕЛЬСТВ',
      shortTitle: 'ПЕПЕЛ БЕЗ ДОКАЗАТЕЛЬСТВ',
      categoryLabel: 'ГОРЬКАЯ КОНЦОВКА',
      unlockRequirementHint:
        'Нейтрализатор B2-13 • Апекс побеждён • БЕЗ Главной книги • Напарник выжил (НЕВРЕДИМ/РАНЕН)',
      archiveSummary:
        'Оба агента пережили ночь, но без Главной книги B2-12 корпорация Aegis-Vanguard хоронит Колыбель под историей о химическом пожаре.',
    },
    ending_07: {
      badgeText: 'КОНЦОВКА 07 / 12 — ПРОРЫВ ЗАРАЖЕНИЯ',
      shortTitle: 'ПРОРЫВ ЗАРАЖЕНИЯ',
      categoryLabel: 'ПЛОХАЯ КОНЦОВКА A',
      unlockRequirementHint:
        'Завершить грузовой лифт B2-15 БЕЗ введения Крионейтрализатора в B2-13',
      archiveSummary:
        'Не нейтрализованные споры Материнского штамма прорывают крышу комплекса и вызывают авиаудар Операции Выжигание.',
    },
    ending_08: {
      badgeText: 'КОНЦОВКА 08 / 12 — УСТРАНЁННЫЙ ЧИСТИЛЬЩИК',
      shortTitle: 'УСТРАНЁННЫЙ ЧИСТИЛЬЩИК',
      categoryLabel: 'ПЛОХАЯ КОНЦОВКА B',
      unlockRequirementHint:
        'Нейтрализатор B2-13 • БЕЗ Главной книги • Напарник погиб (ПРОПАЛ или ПОЖЕРТВОВАЛ СОБОЙ)',
      archiveSummary:
        'Выйдя в одиночку на туманный причал без свидетелей и шифрованного козыря, вы попадаете под огонь чистильщиков Aegis.',
    },
    ending_09: {
      badgeText: 'КОНЦОВКА 09 / 12 // ПОГЛОЩЁН НУЛЕВЫМ ЧАСОМ',
      shortTitle: 'ПОГЛОЩЁН НУЛЕВЫМ ЧАСОМ',
      categoryLabel: 'ПЛОХАЯ КОНЦОВКА C',
      unlockRequirementHint:
        'Хронометр объекта достигает 00:00:00 Полуночи до эвакуации на поверхность',
      archiveSummary:
        'В 00:00:00 Полуночи AEGIS CORE запускает Термическую Стерилизацию Нулевого Часа, испепеляя все уровни Колыбели.',
    },
    ending_10: {
      badgeText: 'КОНЦОВКА 10 / 12 — ПРОТОКОЛ СИБА',
      shortTitle: 'ПРОТОКОЛ СИБА',
      categoryLabel: 'СЕКРЕТНАЯ КОНЦОВКА 1 • СТАНДАРТ',
      unlockRequirementHint:
        'Сложность Стандарт • Аномалия NG+: Используйте Костяной ключ (микроволновка 1F-02) на люке Сиба в B2-12',
      lockedBreadcrumbHint:
        'Требуется сложность Стандарт: проследите путь от 1F-02 до люка Сиба в архиве B2-12.',
      archiveSummary:
        'За пультом B2-12 сидит Главный директор Сиба в миниатюрных очках: вся блокада охраняла его тёплую миску корма.',
    },
    ending_11: {
      badgeText: 'КОНЦОВКА 11 / 12 — ЭВАКУАЦИЯ НА САЙТ 99',
      shortTitle: 'ЭВАКУАЦИЯ НА САЙТ 99',
      categoryLabel: 'СЕКРЕТНАЯ КОНЦОВКА 2 • ХАРДКОР',
      unlockRequirementHint:
        'Сложность Хардкор • Аномалия NG+: Активируйте 3 Конденсатора купола (1F-05, B1-06, B2-08) под куполом 1F-04',
      lockedBreadcrumbHint:
        'Требуется сложность Хардкор: соберите три конденсатора купола на трёх этажах и активируйте их в 1F-04.',
      archiveSummary:
        'Поддиапазон 99.9 МГц вызывает хромированную тарелку над Атриумом, забирая Вэнса, Елену и вежливо машущего Био-стража.',
    },
    ending_12: {
      badgeText: 'КОНЦОВКА 12 / 12 — КОФЕ-ПАУЗА АРХИТЕКТОРА',
      shortTitle: 'КОФЕ-ПАУЗА АРХИТЕКТОРА',
      categoryLabel: 'СЕКРЕТНАЯ КОНЦОВКА 3 • КОШМАР',
      unlockRequirementHint:
        'Сложность Кошмар • Сектор 00 (100% Мастерство): Нажмите красную кнопку Сектора 00 на главной консоли',
      lockedBreadcrumbHint:
        'Требуется сложность Кошмар: откройте Сектор 00 при 100% мастерстве и нажмите красную кнопку Сектора 00.',
      archiveSummary:
        'Камера удаляется из Колыбели к дождливому ночному столу в Ханое с вьетнамским кофе фин, пока весь актёрский состав отдыхает.',
    },
  },
};
