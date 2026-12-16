import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const FR_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: {
    HALE: 'OVERLORD 01 // HALE',
    OVERLORD_HALE: 'OVERLORD 01 // HALE',
    ELENA: 'DR. ROSTOVA',
    ELENA_ROSTOVA: 'DR. ROSTOVA',
    VANCE: 'MARCUS VANCE',
    MARCUS_VANCE: 'MARCUS VANCE',
    FACILITY_AI: 'IA DE THE CRADLE',
    SYSTEM_TERMINAL: 'IA DE THE CRADLE',
    ARIS_THORNE: 'DR. THORNE',
    CHIEF_KOWALSKI: 'ING. KOWALSKI',
    GUARD_MERCER: 'SÉCURITÉ BIO',
    SUIT_BLACK_BOX: 'BOÎTE NOIRE',
    VAULT_TERMINAL: 'TERMINAL COFFRE',
    SHIBA_DOG: 'DIRECTEUR SHIBA',
    ARCHITECT: 'L’ARCHITECTE',
    SYSTEM: 'THE CRADLE',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Infiltration Porte Sud et Purge de Six Heures',
      zone: '1F 01 Porte Sud',
      script: sanitizeDialogueAndHudText(
        'Overlord Un sur neuf quatre point huit, Vance. La houle de tempête vient de déclencher les portes automatiques de la digue derrière toi. Tu as jusqu’à minuit avant que le dispositif thermique ne vitrifie toute l’île. Continue d’avancer vers l’intérieur et reste loin des passerelles ouvertes.',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Parasites des Balises du Secteur Quatre',
      zone: '1F 05 Serre Ouest',
      script: sanitizeDialogueAndHudText(
        'Un grain frappe dur sur le récif extérieur, Vance, je capte à peine la porteuse de ta combinaison. Des impulsions mortes du Secteur Quatre arrivent de cette aile de la serre. Continue de ratisser le pont supérieur et tiens toi loin des tourelles automatiques.',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Recoupement Accréditation Rostova',
      zone: '1F 07 Salle de Triage Médical',
      script: sanitizeDialogueAndHudText(
        'Attends, Vance. J’ai recoupé ce tampon d’accès sur notre manifeste en mer. Le Docteur Rostova est la biochimiste cryogénique en chef de ce site secret, et sa clé a tourné des heures après le verrouillage de midi. Soit elle respire encore dedans, soit Sterling a grillé ses identifiants.',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Pic de Signal Biologique en Sécurité',
      zone: '1F 10 Opérations de Sécurité',
      script: sanitizeDialogueAndHudText(
        'La porteuse a bondi quand ce volet blindé est tombé, Vance. Mon viseur thermique a capté un second rythme cardiaque de l’autre côté de la Sécurité. Si c’est Rostova derrière la vitre, reste sur tes gardes tant que nous ignorons si elle est nette, et file vers le puits de l’Atrium Principal.',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Descente Ascenseur Central vers Sous Sol B1',
      zone: '1F 04 Ascenseur de l’Atrium',
      script: sanitizeDialogueAndHudText(
        'Le treuil central te descend vers le pont de confinement inondé, Vance. Le béton armé et l’eau de mer hachent neuf quatre point huit ici sur le bateau. Toutes les caméras du complexe sont mortes sous l’étage principal, alors surveille tes angles dans le noir.',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Pic Thermique et Collier Électrique Neural',
      zone: 'Couloir de Confinement B1',
      script: sanitizeDialogueAndHudText(
        'Vance, un énorme pic thermique vient d’allumer ton couloir! Quoi que ce soit qui rôde là dessous, ça porte un collier neural actif qui lance des arcs électriques toutes les quelques secondes et encaisse le plomb ordinaire. N’échange pas de tirs dans un couloir étroit, coupe la ligne de vue et bouge.',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Signal de Détresse du Sas Cryogénique',
      zone: 'Approche Sas Cryogénique B1',
      script: sanitizeDialogueAndHudText(
        'Faible impulsion de transpondeur dans le sas de décontamination devant toi, Vance. C’est Rostova sur cette fréquence du labo, et les joints de pression lâchent vite. Ton choix, mercenaire: sors la de ce sas ou laisse la cloison et pousse vers les ponts inférieurs.',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Navire Relais au Large Triangulé',
      zone: 'Couloir Sortie B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Écoute bien, Vance. Le grain s’est dégagé juste assez pour que le radar côtier d’Aegis triangule mon navire relais. Je peux garder neuf quatre point huit ouvert jusqu’à minuit, pas une seconde de plus avant que leur brouillage ne nous coupe. Ne t’enlise pas en B1.',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Entrée Aile Cryogénique du Sous Sol B2',
      zone: 'B2 01 Entrée Sous Sol B2',
      script: sanitizeDialogueAndHudText(
        'La roche profonde réduit ma parabole marine à de la friture, Vance. Des conduites négatives courent dans tout le Sous Sol B2, et les serveurs d’archives de direction de Sterling doivent encore tourner là dessous. Attention au givre et garde ton arme de poing au sec.',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Mouvements vers l’Aqueduc Acide et l’Annexe',
      zone: 'Secteur B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'La houle cogne la coque ici dehors et la fenêtre de minuit file vite, Vance. Je piste de lourds contacts biologiques près de l’Aqueduc Acide et de l’Annexe de Sécurité gelée. Garde un souffle régulier dans ce froid et surveille chaque porte.',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Poignée de Main Grand Livre et Purge Réacteur',
      zone: 'Aile Réacteur B2 12 / B2 13',
      script: sanitizeDialogueAndHudText(
        'J’ai capté la poignée de main chiffrée du grand livre de Sterling sur mon antenne en mer, Vance! L’envoi est en file sur neuf quatre point huit, tiens juste ce pont du réacteur pendant que la purge cryo verrouille le cœur. Si ce neutralisant échoue, même brûler l’île n’empêchera pas la souche d’atteindre l’océan.',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Rafale Chiffrée Overlord Terminé',
      zone: 'B2 15 Ascension Monte Charge',
      script: sanitizeDialogueAndHudText(
        'La cage de fret monte, Vance! Le brouillage directionnel arrache presque mon mât, mais la rafale chiffrée franchit l’horizon en ce moment même. Survis à cette gaine et atteins le quai avant que minuit ne frappe zéro. Overlord terminé.',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Interception de Porteuse en Serre Ouest',
      zone: '1F 05 Serre Ouest',
      script: sanitizeDialogueAndHudText(
        'Attendez, je copie une porteuse de détresse en direct sur neuf quatre point huit venue de la Serre Ouest. Identifiez vous. Docteur Rostova? Écoutez bien, je suis Overlord Un, relais au large. La digue s’est verrouillée il y a quinze minutes, et le dispositif thermique de minuit vitrifiera toute l’île à zéro heure. Éloignez vous des conduites givrées rompues et avancez vers l’intérieur.',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Journaux d’Accréditation Cryogénique Clonés',
      zone: '1F 07 Salle de Triage Médical',
      script: sanitizeDialogueAndHudText(
        'J’ai sorti les mêmes tampons d’autorisation sur mon relais au large, Docteur Rostova. Le Directeur Sterling a cloné vos identifiants cryo des heures après la brèche de midi. Si vous voulez la preuve nette de n’avoir jamais validé d’essais humains, les journaux bruts du serveur sont au Sous Sol B2.',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Rencontre d’un Contractuel en Sécurité',
      zone: '1F 10 Opérations de Sécurité',
      script: sanitizeDialogueAndHudText(
        'La porteuse a bondi dans les parasites d’orage quand ce volet est tombé, Docteur. Mon viseur thermique a repéré un contractuel extérieur de l’autre côté de la vitre. Il ne fait pas partie de l’équipe de nettoyage de Sterling, alors retenez votre tir et avancez vers l’Atrium Principal.',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // ACTE I',
      actLabel: 'ACTE I // NIVEAU 1F',
      title: 'Verrouillage de Rappel du Monte Charge',
      zone: '1F 04 Atrium Principal',
      script: sanitizeDialogueAndHudText(
        'La télémétrie du treuil montre que la cage du puits central repose déjà en bas au Sous Sol B1, Docteur Rostova. Trois médaillons des fondateurs bloquent le frein de la console de l’atrium. Inspectez les ailes supérieures pour rappeler la cage.',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Descente par Rappel vers Sous Sol B1',
      zone: '1F 04 Ascenseur de l’Atrium',
      script: sanitizeDialogueAndHudText(
        'Le rappel du treuil a fonctionné, vous descendez vers le Sous Sol B1, Docteur. Le béton inondé et les interférences marines hachent neuf quatre point huit ici sur le bateau. Gardez vos bottes silencieuses dans cette eau stagnante, le son porte vite là dessous.',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Alerte Collier Biométrique Julian Thorne',
      zone: 'Couloir de Confinement B1',
      script: sanitizeDialogueAndHudText(
        'Docteur Rostova, un contact thermique massif vient d’entrer dans votre couloir! Attendez, cette balise du collier neural appartient à Julian Thorne. Quoi qu’il se soit injecté, l’homme que vous connaissiez n’est plus là. Coupez la ligne de vue et n’essayez pas de l’atteindre.',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Transpondeur Piégé dans le Sas Cryogénique',
      zone: 'Approche Sas Cryogénique B1',
      script: sanitizeDialogueAndHudText(
        'Transpondeur piégé pulsant dans le sas de décontamination devant vous, Rostova. C’est Vance, le contractuel d’en haut, et les joints du volet intérieur lâchent. À vous de décider, Docteur: forcez le verrou pour le sortir, ou laissez la cloison et foncez vers les labos du bas.',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // ACTE II',
      actLabel: 'ACTE II // SOUS SOL B1',
      title: 'Navire Relais au Large Triangulé',
      zone: 'Couloir Sortie B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Mauvais trafic radio, Rostova. Le grain s’est dégagé juste assez pour que le radar côtier d’Aegis triangule mon navire relais. Je peux garder neuf quatre point huit ouvert jusqu’à minuit avant que le brouillage directionnel ne me coupe des ondes. Continuez vers le puits de fret inférieur.',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Coffre du Sous Sol B2 et Cœur Serveur',
      zone: 'B2 01 Entrée Sous Sol B2',
      script: sanitizeDialogueAndHudText(
        'La roche profonde étouffe ma porteuse marine jusqu’au murmure, Docteur. La pression des collecteurs négatifs tient encore dans le Sous Sol B2. Votre ancienne réserve cryo et les serveurs de direction de Sterling sont tous deux sur ce pont, alors bougez prudemment dans le givre.',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Balayage Aqueduc et Annexe de Sécurité',
      zone: 'Secteur B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'La fenêtre de minuit se referme vite et la mer secoue fort au large, Rostova. Mon balayage thermique révèle un lourd mouvement près de l’Aqueduc Acide et de l’Annexe de Sécurité gelée. Restez méthodique, surveillez la brume glaciale et vérifiez chaque porte.',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Disque de Dénonciation et Purge du Réacteur',
      zone: 'Aile Réacteur B2 04 / B2 13',
      script: sanitizeDialogueAndHudText(
        'Mon antenne en mer a verrouillé votre disque de dénonciation chiffré, Docteur! Tenez le pont du réacteur pendant que le neutralisant cryo inonde le Cœur du Bioréacteur. Dès que ces évents de confinement se ferment, filez droit au vestibule de fret.',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // ACTE III',
      actLabel: 'ACTE III // SOUS SOL B2',
      title: 'Ascension de Fret Overlord Terminé',
      zone: 'B2 15 Ascension Monte Charge',
      script: sanitizeDialogueAndHudText(
        'La cage de fret monte, Elena! Le brouillage d’Aegis pilonne ma coque, mais votre disque de dénonciation et le grand livre de Sterling franchissent l’horizon en ce moment même. Survis à cette gaine d’ascenseur et dégage du quai avant que minuit ne marque zéro. Overlord terminé.',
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
    const elenaWindowText =
      elenaHoursLeft === 1
        ? '1 heure 45 minutes'
        : `${elenaHoursLeft} heures 45 minutes`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `Porteuse inconnue sur 94.8 mégahertz, identifiez vous! [short] Les portes extérieures de la digue ont sauté à {cyan:${vanceStartClock}} quand Recon 01 a forcé le mur sud. [beat] L’horloge indique {cyan:${elenaStartClock}}, laissant {amber:${elenaWindowText}} avant {crimson:00:00:00 Heure Zéro}. [short] La télémétrie situe ce casque de garde dans {cyan:1F 05 Serre Ouest}: qui transmet?`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `Bien reçu, Docteur Rostova, Overlord Un au large. [short] Un éclaireur a percé quinze minutes avant vous, alors restez vigilante dans le froid. [beat] Poussez vers l’{crimson:Atrium Principal} et trouvez un puits vers les ponts inférieurs avant minuit.`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `La digue automatique est verrouillée hermétiquement, Docteur Rostova. Votre seule sortie ouverte est le {crimson:Puits de Fret} au fond de {cyan:The Cradle}. [short] Un contractuel extérieur a forcé le portail sud quinze minutes avant vous, alors surveillez vos angles. Progressez vers l’{crimson:Atrium Principal} avant {crimson:00:00:00 Heure Zéro}!`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `Recon 01 Vance, ici {cyan:Overlord Un Commandant Hale} sur 94.8 MHz depuis le navire relais au large. [short] La houle de tempête a déclenché les portes automatiques de la digue à {cyan:${vanceStartClock}}, laissant {amber:${windowHrs} heures réelles} avant {crimson:00:00:00 Heure Zéro}. [beat] Je capte ta balise à {crimson:1F 01 Portail Sud}: confirme ton statut!`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `Reçu ferme, Vance. [short] Continue d’avancer vers l’intérieur, ratisse l’aile d’accueil et reste loin des passerelles ouvertes. [beat] Sous le Niveau 1F toutes les caméras du complexe sont mortes, alors garde les yeux ouverts et limite ton bruit dans le noir.`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `Les portes automatiques de la digue sont verrouillées à bloc, Vance, donc ton seul moyen de quitter cette île est le profond {crimson:Puits de Fret} avant {crimson:00:00:00 Heure Zéro}. [short] Continue d’avancer à travers le Niveau 1F et trouve un itinéraire vers le Sous Sol B1!`,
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
    const cs = isElena ? 'Docteur Rostova' : 'Vance';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 SERRE' : 'TX 01 // 1F 01 PORTAIL SUD',
        title: `TX 01 Contact Verrouillage de la Digue [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RELAIS EN MER OVERLORD UN',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Copie d’une porteuse de détresse en direct sur neuf quatre point huit depuis la Serre Ouest, ${cs}. [short] L’horloge indique {cyan:${activeStartClock}}, quinze minutes après le verrouillage de la digue, laissant {amber:${activeWindowTxt}} avant que le dispositif thermique ne vitrifie {crimson:The Cradle} à {crimson:00:00:00 minuit}. [beat] Éloignez vous des conduites givrées rompues, avancez vers l’intérieur et filez vers le {crimson:Monte Charge B2 15}.`
            : `Overlord Un sur neuf quatre point huit, Vance. [short] La houle de tempête vient de déclencher les portes automatiques de la digue derrière toi à {cyan:${activeStartClock}}. [beat] Tu as {amber:${activeWindowTxt}} jusqu’à {crimson:00:00:00 minuit} avant que le dispositif thermique ne vitrifie toute l’île. Continue d’avancer vers l’intérieur et reste loin des passerelles ouvertes.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `Cmdt. Hale (TX 01): Digue verrouillée après {cyan:${activeStartClock}}! Évitez les conduites rompues en {cyan:1F 05} et gagnez {crimson:B2 15} avant {crimson:00:00:00}.`
            : `Cmdt. Hale (TX 01): Portes de la digue déclenchées! Rejoins le {crimson:Puits de Fret B2 15} avant le dispositif thermique {crimson:00:00:00}.`,
        ),
        bullets: [
          {
            label: 'DISPOSITIF THERMIQUE DE MINUIT',
            richLine: sanitizeDialogueAndHudText(
              'Le dispositif thermique frappe à {crimson:00:00:00 minuit}, rejoins {crimson:Monte Charge B2 15} avant la vitrification de l’île.',
            ),
          },
          {
            label: 'VERROUILLAGE PÉRIMÈTRE TEMPÊTE',
            richLine: sanitizeDialogueAndHudText(
              'Portes automatiques de la digue scellées; pousse vers l’intérieur et évite les {amber:passerelles} exposées.',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 ATRIUM',
        title: `TX 02 Ascenseur Trois Emblèmes Atrium [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RELAIS EN MER OVERLORD UN',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Votre balise vient d’entrer dans {cyan:1F 04 Atrium Principal}, ${cs}. [short] La télémétrie du treuil montre la cage nord de l’{crimson:Ascenseur B1} déjà en bas au Sous Sol B1, bloquée par le {cyan:Piédestal à Trois Emblèmes}. [beat] Récupérez les {crimson:Emblèmes Soleil, Lune et Étoile} en {crimson:1F 03 Remise, 1F 07 Pharmacie Froide et 1F 09 Bureau} pour déverrouiller et rappeler la cage.`
            : `Ta balise vient d’entrer dans {cyan:1F 04 Atrium Principal}, ${cs}. [short] Les plans montrent l’{crimson:Ascenseur B1} nord retenu par le {cyan:Piédestal à Trois Emblèmes}. [beat] Récupère les {crimson:Emblèmes Soleil, Lune et Étoile} en {crimson:1F 03 Remise, 1F 07 Pharmacie Froide et 1F 09 Bureau} pour libérer les pinces du treuil.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? 'Cmdt. Hale (TX 02): Placez les {crimson:Emblèmes Soleil, Lune et Étoile} sur le {cyan:Piédestal 1F 04} pour rappeler {crimson:l’Ascenseur B1} en 1F.'
            : 'Cmdt. Hale (TX 02): Place les {crimson:Emblèmes Soleil, Lune et Étoile} de {cyan:1F 03, 1F 07 et 1F 09} dans le {cyan:Piédestal 1F 04}.',
        ),
        bullets: [
          {
            label: 'PIÉDESTAL DE VERROUILLAGE',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? 'Insérez les trois {crimson:Emblèmes Fondateurs} dans le {cyan:Piédestal 1F 04} pour rappeler {crimson:l’Ascenseur B1} du Sous Sol B1.'
                : 'Insère chaque {crimson:Emblème Fondateur} dans le {cyan:Piédestal 1F 04} pour libérer les pinces du puits nord.',
            ),
          },
          {
            label: 'SECTEURS AILE SUPÉRIEURE',
            richLine: sanitizeDialogueAndHudText(
              'Fouille {crimson:1F 03 Remise, 1F 07 Pharmacie Froide et 1F 09 Bureau} pour débloquer {crimson:l’Ascenseur B1}.',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F QUARANTAINE',
        title: `TX 03 Chiffre du Triage et Armurerie [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RELAIS EN MER OVERLORD UN',
        voiceScript: sanitizeDialogueAndHudText(
          `Je lis ta porteuse dans l’{cyan:Aile Quarantaine 1F}, ${cs}. [short] Le {cyan:Casier de Triage 1F 06} au nord est renferme de l’équipement de réserve et le code du coffre de l’{crimson:Armurerie 1F 11}. [beat] Garde un œil sur les flux de {cyan:1F 10 Sécurité}, et ne gâche pas de plomb sur les plaques frontales des {amber:Riot Husks Blindés}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 03): Prends le code en {cyan:1F 06} pour ouvrir {crimson:Armurerie 1F 11} et évite les {amber:plaques frontales Riot Husk}.',
        ),
        bullets: [
          {
            label: 'ACCÈS COFFRE DE L’ARMURERIE',
            richLine: sanitizeDialogueAndHudText(
              'Déchiffre {cyan:Casier 1F 06} pour ouvrir {crimson:Coffre Armurerie 1F 11} et son couloir de retour.',
            ),
          },
          {
            label: 'HÔTES À BOUCLIER BALISTIQUE',
            richLine: sanitizeDialogueAndHudText(
              '{amber:Les Riot Husks Lourds} dévient les tirs frontaux sur leurs plaques d’acier; contourne par derrière.',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 RELAIS AVEUGLE',
        title: `TX 04 Alerte Sas du Sous Sol B1 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // SIGNAL MARIN DÉGRADÉ',
        voiceScript: sanitizeDialogueAndHudText(
          `Tu as atteint le {cyan:Sous Sol B1}, ${cs}, où {amber:toutes les caméras du site sont mortes}. [short] Des capteurs sismiques viennent de signaler un survivant piégé dans le {crimson:Sas Décon B1 01} alors que l’oxygène chute! [beat] Dévie le courant depuis le {crimson:Fusible 400A en Générateur B1 07} ou une {cyan:Batterie Lithium en Conduit B1 02} juste à côté.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 04): Ouvre le {crimson:Sas B1 01} avec le {crimson:Fusible 400A B1 07} ou la {cyan:Batterie Lithium B1 02}.',
        ),
        bullets: [
          {
            label: 'OUVERTURE DU SAS DÉCON',
            richLine: sanitizeDialogueAndHudText(
              `Ouvre {crimson:Sas B1 01} via {crimson:Fusible 400A B1 07} ou {cyan:Batterie B1 02} (${airlockWaveSec}s de tenue).`,
            ),
          },
          {
            label: 'SANCTUAIRE CHAMBRE NOIRE',
            richLine: sanitizeDialogueAndHudText(
              'La {crimson:Chambre Noire Photo B1 03} au nord de B1 01 reste scellée contre les hostiles.',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 VERROU FRET',
        title: `TX 05 Énergie Générateur et Carte Cryo [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // SIGNAL MARIN DÉGRADÉ',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Les plans montrent que le {crimson:Monte Charge B1 04 vers B2} demande deux verrous levés, ${cs}. [short] Rétablis le {cyan:480V en Salle des Générateurs B1 07} et développe le {crimson:Film Morgue B1 06} dans la {cyan:Chambre Noire B1 03} pour atteindre la {crimson:Carte Cryo dans Coffre B1 10}. [beat] Surveille les {amber:Vannes Vapeur Rouges en B1 07} si Goliath te coince.`
            : `Les plans montrent que le {crimson:Monte Charge B1 04 vers B2} demande deux verrous levés, ${cs}. [short] Rétablis le {cyan:480V en Salle des Générateurs B1 07} et récupère la {crimson:Carte Cryo en B1 05 Autopsie}. [beat] Purge les {amber:Vannes Vapeur Rouges en B1 07} près de Goliath et vérifie le film {cyan:B1 03} pour le code coffre du {crimson:.44 Magnum}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? 'Cmdt. Hale (TX 05): {crimson:Ascenseur B2} exige {cyan:Énergie B1 07} plus {crimson:Carte B1 10} via {cyan:Bain Film B1 03}.'
            : 'Cmdt. Hale (TX 05): {crimson:Ascenseur B2} exige {cyan:Énergie B1 07} plus {crimson:Carte B1 05}. Utilise {amber:Vannes Vapeur} sur Goliath.',
        ),
        bullets: [
          {
            label: 'DOUBLE VERROU VERS B2',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Ouvre {crimson:Ascenseur B1 04 vers B2} avec {cyan:480V B1 07} et la {crimson:Carte Cryo du Coffre B1 10}.'
                : 'Ouvre {crimson:Ascenseur B1 04 vers B2} avec {cyan:480V B1 07} et la {crimson:Carte Cryo d’Autopsie B1 05}.',
            ),
          },
          {
            label: 'VANNES SALLE DES TURBINES',
            richLine: sanitizeDialogueAndHudText(
              'Purge les {amber:Vannes Vapeur Rouges} dans {cyan:B1 07} pour étourdir le Sujet 04 Goliath.',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // ALERTE SISMIQUE',
        title: 'TX 06 Alerte Collier du Bio Warden',
        frequencyLabel: '94.8 MHz // RAFALE SISMIQUE PRIORITAIRE',
        voiceScript: sanitizeDialogueAndHudText(
          `Pic sismique prioritaire sur neuf quatre point huit, ${cs}: de {amber:lourds pas de bottes} balaient le Sous Sol B1! [short] {amber:Cesse d’échanger des tirs au torse}, ce {amber:Bio Warden} referme les blessures par balle ordinaires à l’impact. [beat] Surcharge son {cyan:collier de choc neural} pour un {cyan:blocage de ${collarStunTxt} secondes}, ou coupe ta lumière à couvert et brise la ligne de vue.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdt. Hale (TX 06): {amber:Bio Warden guérit les tirs au corps}! Surcharge {cyan:Collier (${collarStunTxt}s)} ou abrite toi en {crimson:B1 03}.`,
        ),
        bullets: [
          {
            label: 'SURCHARGE DU COLLIER',
            richLine: sanitizeDialogueAndHudText(
              `Frappe à l’arc ou tir concentré le {amber:collier du Bio Warden} pour le bloquer {cyan:${collarStunTxt} secondes}.`,
            ),
          },
          {
            label: 'SILENCE OPTIQUE ET ABRI',
            richLine: sanitizeDialogueAndHudText(
              'Coupe ton faisceau derrière un abri pour briser sa vue ou replie toi en {crimson:Chambre Noire B1 03}.',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 AILE CHIRURGICALE EST',
        title: `TX 07 Couloir Inondé et Bloc Opératoire [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ALERTE ACOUSTIQUE SOUS SOL',
        voiceScript: sanitizeDialogueAndHudText(
          `Surveille tes pas dans l’aile chirurgicale est, ${cs}. [short] L’eau stagnante dans le {amber:Couloir B1 11} résonne comme le tonnerre sauf si tu tournes la {cyan:Roue de Drainage en B1 08 Pompage}. [beat] Récupère {cyan:grenades flash et équipement choc} dans {cyan:B1 13 Préparation} avant de forcer {crimson:B1 12 Bloc Opératoire} pour dégager ton partenaire indemne du {amber:Bio Warden}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 07): Draine {amber:B1 11} en {cyan:B1 08} et prends le matériel choc en {cyan:B1 13} avant {crimson:B1 12}.',
        ),
        bullets: [
          {
            label: 'DRAINAGE PAR VANNE DE POMPAGE',
            richLine: sanitizeDialogueAndHudText(
              'Tourne la {cyan:Roue de Drainage B1 08} pour étouffer les éclaboussures dans {amber:Couloir B1 11}.',
            ),
          },
          {
            label: 'INTERVENTION AU BLOC',
            richLine: sanitizeDialogueAndHudText(
              'Déploie {cyan:Flashbangs ou Cellules B1 13} sous 10s dans {crimson:B1 12} pour garder ton partenaire indemne.',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 ROCHE PROFONDE',
        title: `TX 08 Arrivée au Sous Sol B2 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // FRITURE ROCHE PROFONDE',
        voiceScript: sanitizeDialogueAndHudText(
          `Je copie à peine ta porteuse sous la roche profonde à {cyan:Quai B2 01}, ${cs}. [short] Recharge tes cellules au quai est, déverrouille l’{cyan:Échelle Raccourci B2 02} vers B1 04 et souffle dans le {crimson:Poste B2 03}. [beat] Prends des {amber:Herbes Bleues et du Gel Antidote} en {cyan:B2 03 et B2 04} avant de franchir le canal acide.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 08): Déverrouille {cyan:Échelle B2 02}, vérifie {crimson:B2 03} et emporte {amber:Herbes Bleues} de {cyan:B2 04}.',
        ),
        bullets: [
          {
            label: 'PUITS D’ÉCHELLE ET QUAI',
            richLine: sanitizeDialogueAndHudText(
              'Recharge en {cyan:B2 01}, ouvre {cyan:Échelle B2 02} vers B1 04 et abrite toi en {crimson:Poste B2 03}.',
            ),
          },
          {
            label: 'PRÉPARATION AQUEDUC ACIDE',
            richLine: sanitizeDialogueAndHudText(
              'Stocke {amber:Herbes Bleues et Gel Antidote} en {cyan:B2 03 et B2 04} avant de manœuvrer B2 07.',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 CRYO ET AQUEDUC',
        title: `TX 09 Neutralisant et Pont Levis [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // FRITURE ROCHE PROFONDE',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Les capteurs thermiques s’affolent dans {cyan:Cryolab B2 05}, ${cs}! [short] Purge les {amber:quatre Évents Cryogéniques} pour geler l’Hydre, puis mêle {crimson:Base Cryo de B2 08} et {crimson:Extrait de B2 09} dans la centrifugeuse. [beat] Garde des {amber:Herbes Bleues} sous la main en abaissant le {cyan:Pont B2 07} au dessus du flux acide.`
            : `Les capteurs thermiques s’affolent dans {cyan:Cryolab B2 05}, ${cs}! [short] Purge les {amber:quatre Évents Cryogéniques} pour geler l’Hydre, puis mêle {crimson:Base Cryo de B2 04} et {crimson:Extrait Botanique} pour synthétiser le {crimson:Neutralisant Cryogénique}. [beat] Garde des {amber:Herbes Bleues} près de toi en abaissant le {cyan:Pont Acide B2 07} à l’est.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 09): Gèle l’Hydre aux {amber:Évents Cryo}, synthétise le {crimson:Neutralisant} en {cyan:B2 05} et manœuvre {cyan:B2 07}.',
        ),
        bullets: [
          {
            label: 'SYNTHÈSE DU NEUTRALISANT',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Combine {crimson:Base B2 08 et Extrait B2 09} dans la {cyan:Centrifugeuse B2 05} pour dissoudre les {crimson:lianes B2 07}.'
                : 'Combine {crimson:Base B2 04 et Extrait B2 05} dans la {cyan:Centrifugeuse B2 05} pour dissoudre les {crimson:lianes B2 07}.',
            ),
          },
          {
            label: 'ÉCOULEMENT ACIDE AU PONT',
            richLine: sanitizeDialogueAndHudText(
              'Garde {amber:Herbes Bleues ou Gel Antidote} à la {cyan:Manivelle B2 07} contre les éclaboussures caustiques.',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 CŒUR RÉACTEUR',
        title: `TX 10 Siège du Cœur Bioréacteur [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // TÉLÉMÉTRIE THERMIQUE CRITIQUE',
        voiceScript: sanitizeDialogueAndHudText(
          `La chaleur du cœur passe dans le rouge, ${cs}: déverrouille les portes blindées sur le {cyan:Pont B2 10} et entre dans {crimson:B2 13 Cœur du Bioréacteur}! [short] Injecte le {crimson:Neutralisant Cryogénique} dans le {cyan:Port du Cœur} et tiens le pont pendant {cyan:${siegeSecTxt} secondes}. [beat] Vise les {amber:nœuds kystiques cramoisis brillants} pour trancher ces vrilles du cœur et libérer toute prise.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdt. Hale (TX 10): Injecte {crimson:Neutralisant} en {cyan:B2 13} ({cyan:${siegeSecTxt}s}: tranche les {amber:Nœuds Kystiques Cramoisis}).`,
        ),
        bullets: [
          {
            label: 'GELER LA SOUCHE MÈRE',
            richLine: sanitizeDialogueAndHudText(
              'Injecter le {crimson:Neutralisant Cryogénique} en {cyan:B2 13} brise l’armure de l’Apex Warden en {crimson:B2 15}.',
            ),
          },
          {
            label: 'POINT FAIBLE DES VRILLES',
            richLine: sanitizeDialogueAndHudText(
              'Frappe les {amber:nœuds kystiques cramoisis brillants} pour sectionner nettement les vrilles du cœur.',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 30 DERNIÈRES MIN',
        title: `TX 11 Alerte Trente Dernières Minutes [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // FLASH MARIN PRIORITAIRE',
        voiceScript: sanitizeDialogueAndHudText(
          `Trafic prioritaire sur neuf quatre point huit, ${cs}! [short] Les horloges de l’île viennent de sonner {crimson:23:30:00}, laissant {crimson:trente minutes avant 00:00:00 Heure Zéro}! [beat] Les conduites plasma sous le {amber:Sous Sol B2} dépassent deux mille degrés. [short] Inonde le {cyan:Cœur B2 13}, sécurise le {crimson:Grand Livre B2 12} et rejoins {crimson:l’Ascenseur B2 15} maintenant!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 11): Horloge à {crimson:23:30:00} ({crimson:reste 30m})! Purge {cyan:B2 13}, prends {crimson:Grand Livre B2 12}, file vers {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'TRENTE MINUTES AVANT MINUIT',
            richLine: sanitizeDialogueAndHudText(
              'À {crimson:00:00:00}, le plasma automatique Heure Zéro vitrifie chaque pont de {crimson:The Cradle}.',
            ),
          },
          {
            label: 'LISTE FINALE D’EXTRACTION',
            richLine: sanitizeDialogueAndHudText(
              'Achève la {cyan:Purge B2 13}, sécurise le {crimson:Grand Livre B2 12} et monte dans {crimson:B2 15}.',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 GAINE DE FRET',
        title: `TX 12 Grand Livre et Ascension Finale [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // LIAISON EXTRACTION EN MER',
        voiceScript: sanitizeDialogueAndHudText(
          `Dernière ligne droite, ${cs}! [short] Ne pars pas sans le {crimson:Grand Livre Necrogenesis} dans {cyan:B2 12 Archives} pour que personne n’enterre cette nuit, et prends des munitions de réserve en {crimson:B2 14}. [beat] Sur le {crimson:Monte Charge B2 15}, déclenche les {amber:Pylônes Électriques de coin} contre l’Apex Warden jusqu’à la descente du {crimson:Canon Électrique du Plafond}!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdt. Hale (TX 12): Prends {crimson:Grand Livre B2 12}, puis déclenche {amber:Pylônes Électriques} et tire le {crimson:Canon du Plafond} sur {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'PREUVE DU GRAND LIVRE',
            richLine: sanitizeDialogueAndHudText(
              'Emporter le {crimson:Grand Livre de B2 12} garantit qu’Aegis ne puisse étouffer l’épidémie.',
            ),
          },
          {
            label: 'CLIMAX GAINE DE FRET',
            richLine: sanitizeDialogueAndHudText(
              'Active les {amber:Pylônes Électriques} sur {crimson:B2 15} et décharge le {crimson:Canon du Plafond} pour dégager la gaine.',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        'Soudée de l’extérieur. Très bien, {crimson:Daniel}, où es tu passé?',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'Soudée de l’extérieur. [short] Très bien, Daniel, où es tu passé?',
      ),
      titleBadge: 'SCÈNE 01 // 1F 01 PORTAIL SUD',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        'La chute du conduit a tenu, et cette {cyan:radio 94.8 MHz} de garde a joint Hale. Attendez… une {cyan:visière antiémeute brisée} près des bacs, avec {amber:Caporal D. Vance} écrit sur la sangle.',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'La chute du conduit a tenu, et cette radio de neuf quatre point huit mégahertz a joint Hale. [short] Attendez, une visière antiémeute brisée près des bacs, avec Caporal D. Vance écrit sur la sangle.',
      ),
      titleBadge: 'SCÈNE 01 // 1F 05 SERRE OUEST',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Son {amber:blindage frontal} a encaissé la tourelle. Va falloir le contourner.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Son blindage frontal a encaissé la tourelle. [short] Va falloir le contourner.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Un {amber:blindage épais} en plein sur le torse. Les tirs directs ne feront rien.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Un blindage épais en plein sur le torse. [short] Les tirs directs ne feront rien.',
      ),
      titleBadge: 'SCÈNE 02 // 1F 08 COULOIR NORD',
    },
    scene_03_vance: [
      'Les mains! Montre tes mains tout de suite!',
      'Tirez pas! Je vous en prie, je suis sans arme! La blouse, regardez, je travaille ici!',
      'Rostova… aile cryogénique. Moi c’est Vance, extraction sous contrat. Évite l’escalier central, je descends vers B1.',
    ],
    scene_03_elena: [
      'Attendez, ne tirez pas! Docteur Elena Rostova, aile cryogénique!',
      'Reprenez votre souffle, Rostova. Je m’appelle Vance. Verrouillez cette porte derrière vous et baissez la tête.',
    ],
    scene_03_badge: 'SCÈNE 03 // 1F 10 SÉCURITÉ ET CCTV',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Les caméras du bâtiment sont mortes ici, Hale. Je passe ma {cyan:caméra corporelle} en direct maintenant.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Les caméras du bâtiment sont mortes ici, Hale. [short] Je passe ma caméra corporelle en direct maintenant.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Les flux du complexe sont coupés. Je bascule ma {cyan:caméra de revers} en direct maintenant.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Les flux du complexe sont coupés. [short] Je bascule ma caméra de revers en direct maintenant.',
      ),
      titleBadge: 'SCÈNE 04 // B1 01 ASCENSEUR DE SERVICE',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Les balles ont ricoché dessus! Regarde ce {cyan:collier} lumineux autour de son cou.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Les balles ont ricoché dessus! [short] Regarde ce collier lumineux autour de son cou.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Julian… mon Dieu. Ce {cyan:collier électrique} est la seule chose qui le freine encore.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Julian, mon Dieu. [short] Ce collier électrique est la seule chose qui le freine encore.',
      ),
      titleBadge: 'SCÈNE 05 // B1 01 VITRE D’OBSERVATION',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Recule! Vise son {cyan:collier} ou attire son attention!`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Recule! [short] Vise son collier ou attire son attention!`,
        ),
      titleBadge: 'SCÈNE 06 // B1 12 BLOC OPÉRATOIRE',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `Tu es là, ${call}! Reste vigilant, je vais signaler les {amber:points faibles} et te garder soigné.`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `Tu es là, ${call}! [short] Reste vigilant, je vais signaler les points faibles et te garder soigné.`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `Tu en as mis du temps, ${call}. Reste tout près, je couvre tes flancs.`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `Tu en as mis du temps, ${call}. [short] Reste tout près, je couvre tes flancs.`,
        ),
      titleBadge: 'SCÈNE 07 // B2 01 QUAI DE FRET',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        'Ma jambe est prise! Brise ce {crimson:nœud rouge} brillant sur le tentacule!',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        'Ma jambe est prise! [short] Brise ce nœud rouge brillant sur le tentacule!',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:Neutralisant} verrouillé! Purge du cœur active, tiens ce pont!',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        'Neutralisant verrouillé! [short] Purge du cœur active, tiens ce pont!',
      ),
      coreLockHud:
        'NEUTRALISANT CRYO VERROUILLÉ // VAGUES GLAÇANTES EN EXPANSION!',
      titleBadge: 'SCÈNE 08 // B2 13 CŒUR DU BIORÉACTEUR',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        'Sa carapace cède enfin! Finissons en avant {crimson:minuit}!',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        'Sa carapace cède enfin! [short] Finissons en avant minuit!',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        'Le {cyan:gaz cryo} a fissuré sa carapace! Fin du trajet, le colosse!',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        'Le gaz cryo a fissuré sa carapace! [short] Fin du trajet, le colosse!',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        'Sa carapace n’a pas gelé! Tiens la plateforme jusqu’à la surface!',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        'Sa carapace n’a pas gelé! [short] Tiens la plateforme jusqu’à la surface!',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        'Son armure est encore en train de {amber:régénérer}! Tiens la montée jusqu’à la surface!',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        'Son armure est encore en train de régénérer! [short] Tiens la montée jusqu’à la surface!',
      ),
      hudBanner:
        'MONTE CHARGE EN ASCENSION // SOUCHE APEX EN APPROCHE PAR LE HAUT!',
      titleBadge: 'SCÈNE 09 // B2 15 MONTE CHARGE',
    },
    b1AirlockBulkhead: {
      elenaRoute: 'La porte est coincée, docteur! Avancez, descendez vers B2!',
      vanceRoute: 'Vance, le volet tombe! Ne t’arrête pas pour moi, descends en B2 et arrête Sterling!',
      titleBadge: 'SAS B1 // CLOISON DE DÉCONTAMINATION',
    },
    b1AirlockTrust: {
      vanceRoute: [
        'Tu n’étais pas obligé d’ouvrir cette porte… la plupart des types dans ton uniforme m’auraient abandonnée.',
        'Mon frère Daniel était avec le Secteur Quatre quand les sirènes ont hurlé. J’en ai fini de laisser les gens derrière, Elena. Reste près de moi.',
      ],
      elenaRoute: [
        'J’ai cru que c’était fini là dedans. Tu as du cran pour une blouse blanche, docteur.',
        'C’est Elena. Et cette chose qui nous chasse ici bas était mon mentor, Julian Thorne… je ne fuirai pas avant de réparer ce que nous avons commencé.',
      ],
      titleBadge: 'SAS B1 05 // CONFIANCE ÉTABLIE',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `File vers le monte charge B2, ${callName}! Il ne voit rien dans la vapeur, fonce!`,
      vanceRoute: (callName) =>
        `Cours au monte charge B2, ${callName}! J’ai crevé la conduite de vapeur, bouge vite!`,
      titleBadge: 'SCÈNE B1 12 // DÉRIVATION VAPEUR',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `Le pignon est coincé à bloc, ${call}! Traverse maintenant, ne te retourne pas!`,
      vanceRoute: (call) =>
        `Le pont est bloqué… je ne peux pas sauter, ${call}. Termine le neutralisant!`,
      titleBadge: 'SCÈNE B2 07 // BLOCAGE DU PONT LEVIS',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `Abats cette créature sur l’ascenseur, ${call}! Bouge!`,
      vanceRoute: (call) =>
        `Rejoins le monte charge, ${call}! Je scelle la porte du cœur de l’intérieur!`,
      titleBadge: 'SCÈNE B2 13 // VERROU VANNE DE CONFINEMENT',
    },
    b214Pact: {
      elenaRoute:
        'L’horloge approche de zéro, Elena. Quoi qu’il y ait dans cette gaine, reste dans mes six heures. On sort d’ici ensemble.',
      vanceRoute:
        'Le cœur est purgé et nous tenons tout ce que Sterling a voulu cacher, Marcus. Une dernière montée. Ne t’avise surtout pas de jouer les téméraires maintenant.',
      titleBadge: 'B2 14 VESTIBULE // PACTE AVANT ASCENSEUR',
    },
    b208FrozenCorporal: {
      blackBox: 'Verrouillage d’urgence enclenché! Gardez les portes cryo scellées, ne les laissez pas atteindre l’ascenseur!',
      elenaLine:
        'À Daniel, Toujours, Sarah et Lily… Il a scellé l’annexe de l’intérieur pour les empêcher d’atteindre l’ascenseur. Repose en paix, Caporal. Je ferai en sorte qu’elles sachent la vérité.',
      vanceLine:
        'Même pas eu le temps de dire au revoir… tu as tenu la porte jusqu’à ce que le froid te prenne. J’ai le médaillon, Danny. Sarah et Lily sauront ce que tu as fait.',
      partnerAfterElena: 'Merci, Elena… Finissons en pour lui.',
      partnerAfterVance:
        'Il a scellé l’annexe de l’intérieur pour les bloquer avant l’ascenseur, Marcus. Je jure que nous veillerons à ce que Sarah et Lily connaissent la vérité.',
      titleBadge: 'B2 08 ANNEXE GLACÉE // CAPORAL DANIEL VANCE',
    },
    b204StageOnePurge: {
      terminal: 'Bonbonnes pathogènes Phase Un purgées. Catalyseur Neutralisant Cryogénique pur synthétisé.',
      elenaLine:
        'Mon nom figurait sur la formule qui a tout déclenché… maintenant elle va tout arrêter.',
      vanceLine:
        'Le coffre privé de Rostova… elle a brûlé ses propres échantillons et laissé le neutralisant prêt. Elle essayait de stopper ça dès le premier jour.',
      partnerAfterElena:
        'Tu es restée nettoyer le gâchis de Sterling au lieu de fuir, Elena. Portons ce catalyseur au cœur.',
      partnerAfterVance:
        'Merci de m’avoir fait confiance, Marcus. Injectons le cœur et finissons ce que Julian a commencé.',
      titleBadge: 'B2 04 COFFRE CRYO // PURGE PHASE UN',
    },
    defeat2c: {
      titleBadge: 'B2 // PARTENAIRE À TERRE',
      elenaCoverBurst:
        'Je les ai repoussés, continuez sans moi! Je vais ramper jusqu’au conduit!',
      vanceCoverBurst:
        'Ne t’arrête surtout pas, avance! J’ai bloqué leur approche!',
      vanceReaction:
        'Elena… je tiens ce pont. On se retrouve devant l’ascenseur.',
      elenaReaction:
        'Marcus… tiens bon encore un peu. Je finis le travail et je viens te chercher.',
    },
    partnerCallNames: {
      elenaTrust: 'Elena',
      elenaGuarded: 'Rostova',
      elenaDoc: 'docteur',
      vanceTrust: 'Marcus',
      vanceGuarded: 'Vance',
    },
    introChoices: {
      vanceBreach: 'Le périmètre du portail est tombé, Hale, le personnel a muté en Bio Husks! [short] J’entre dans The Cradle pour trouver Daniel et sécuriser l’extraction.',
      elenaBreach: 'Docteur Elena Rostova, aile cryogénique! J’ai ramassé la radio 94.8 MHz d’un garde tombé du Secteur Quatre près des bacs, là où le Caporal Daniel Vance nous a tenu la porte. [short] Je progresse vers l’Atrium avec mon badge de laboratoire et le Bio Scanner.',
      vanceExtraction: 'La porte sud est soudée à l’arc, Hale! [short] Donne moi un itinéraire d’extraction avant l’Heure Zéro.',
      elenaExtraction: 'Docteur Elena Rostova, aile cryogénique! J’ai trouvé la radio 94.8 MHz d’un garde après être descendue du conduit de la serre. [short] Des volets ont scellé le labo, donnez moi un chemin pour sortir de The Cradle avant l’Heure Zéro.',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: 'RÉCUPÉRÉ: BADGE D’ID FENDU',
      bannerDetail: 'Caporal D. Vance // Sécurité Secteur Quatre',
      voice: 'Secteur Quatre… fendu pile sur le nom. Il n’a pas laissé tomber ça par accident.',
    },
    f105VisorElena: {
      bannerTitle: 'RÉCUPÉRÉ: VISIÈRE ANTIÉMEUTE BRISÉE',
      bannerDetail: 'Radio Tactique Secteur 4 // Caporal D. Vance sur sangle',
      voice: 'Caporal Daniel Vance… mon Dieu, la visière est pulvérisée. Pourquoi des escouades se battaient dans la serre?',
    },
    f107TrialVance:
      'Docteur Elena Rostova… son tampon d’accréditation figure sur chaque registre d’arme biologique ici. Soit elle est mouillée, soit Sterling l’a piégée.',
    f107TrialElena:
      'Non, attendez… c’est mon code de lot. Ma signature. Ils ont pris mes travaux sur la régénération tissulaire et les ont testés sur des humains sans me le dire…',
    b108BarricadeVance:
      'Trois chargeurs vides en arc serré… et la photo d’anniversaire de Lily. Tiens bon, Danny. J’ai promis à Sarah de te ramener à la maison.',
    b108BarricadeElena:
      'Il a tenu ce couloir tout seul pour que mon équipe scelle la porte du bas… je suis chimiste, je n’ai jamais demandé que quelqu’un meure pour mes recherches.',
    b110DiagnosticVance:
      'Thorne s’est transformé en cette chose exprès juste pour verrouiller B1… le vieux essayait d’enfermer l’épidémie.',
    b110DiagnosticElena:
      'Julian… ton rythme cardiaque a grimpé juste avant la brèche. Tu t’es injecté uniquement pour tenir l’équipe d’assaut de Sterling hors de mon coffre.',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Presque à sec. Mains calmes, Elena… que chaque balle compte.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Trois cartouches… des serrures de pacotille et jamais assez de laiton.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Le système nerveux de Julian outrepasse complètement le limiteur… n’essaie pas de l’affronter de face.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Ce collier neural claque toutes les quelques secondes… reste hors de sa vue.',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Cette chute de température n’est pas une panne de courant… quelqu’un a détourné les lignes cryo à la main.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'La cloison est bombée de l’intérieur. Quelque chose de lourd voulait sortir… et mon souffle embue déjà la visée.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Le pouls se stabilise. Continue juste d’avancer.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Trop vieux pour ces heures sup… continue de bouger.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: 'Nous avons déjà le grand livre de Sterling, Elena. Chaque minute ici bas réduit notre marge de montée.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: 'Si je laisse ce réacteur ouvert, Marcus, le pathogène se déverse dans l’océan à minuit. Continue de marcher.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: 'On brûle la lumière du jour ici bas, Elena. L’horloge de purge se fiche de ton labo.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Si je ne neutralise pas ce cœur d’abord, Marcus, rien ne quittera cette île vivant. Continue de marcher.',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: 'Pas mal pour une blouse blanche. Tu n’as pas gelé sur place.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Je suis cryogénéticienne, Marcus. Geler sur place est la seule chose que je ne fais jamais.',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: 'Merci d’avoir gardé le médaillon, Elena. Sarah mérite de savoir.',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: 'Il a offert à mon équipe le temps de sceller B1, Marcus. Nous ne le gâcherons pas.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: 'L’échantillon… ne pas laisser Aegis… l’enterrer…',
    vanceBeat1: 'Non… pas comme ça… Hale, récupère les données…',
    elenaBeat2: 'Elena, répondez! Docteur Rostova, vous me recevez? Signal plat!',
    vanceBeat2: 'Vance? Vance, réponds! Réponds! J’ai perdu son signal!',
    zeroHourAi:
      'Chronomètre à l’Heure Zéro: 00:00:00 minuit. [beat] Lancement de la stérilisation thermique totale de The Cradle. [short] Toutes signatures biologiques purgées.',
    wardenAi: 'Directive Bio Warden accomplie. [beat] Signal perdu… constantes de l’intrus arrêtées.',
    apexAi: 'Spécimen de confinement Apex actif. [beat] Signal perdu… constantes de l’hôte à zéro.',
    deepAi: 'Menace biologique neutralisée. [beat] Signal perdu… confinement de The Cradle maintenu.',
    causeLabels: {
      bio_husk: 'BIO HUSK (ERREUR MUTÉE)',
      blind_crawler: 'RAMPANT AVEUGLE (EMBUSCADE SONORE)',
      acid_spitter: 'CRACHEUR D’ACIDE (TOXINE CORROSIVE)',
      armored_riot_husk: 'RIOT HUSK BLINDÉ (COUP DE BOUCLIER)',
      bio_warden: 'LE BIO WARDEN (TRAQUEUR)',
      boss: 'SUJET 04: LE GOLIATH',
      hydra: 'L’HYDRE BOTANIQUE (APEX CORROSIF)',
      apex: 'APEX BIO WARDEN (DÉCHAÎNÉ)',
      zero_hour: 'MAUVAISE FIN C // 00:00:00 PURGE HEURE ZÉRO',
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
        ? 'Grâce au Médaillon Familial en Laiton gravé récupéré en B2 08, le Caporal Daniel Vance reçoit une réhabilitation militaire complète lorsque le médaillon et sa pension sont remis directement à Sarah et Lily Vance.'
        : isElena
          ? 'Dans le Sous Sol B2, le caporal gelé du Secteur 4 en B2 08 et son souvenir familial sont restés derrière la cloison thermique scellée.'
          : 'Laissé derrière dans l’Annexe B2 08 glacée, le Médaillon Familial en Laiton de Daniel Vance n’a jamais pu revenir à Sarah et Lily Vance.';
      const driveClause = whistleblowerDriveRecovered
        ? 'Dans le même temps, le Disque de Dénonciation Chiffré du Dr Elena Rostova issu de B2 04 expose les autorisations falsifiées du Directeur Sterling devant la justice, lavant entièrement la réputation d’Elena.'
        : 'Le Disque de Dénonciation d’Aegis étant resté dans le Coffre Cryogénique B2 04, les signatures falsifiées de Sterling sur les essais Phase Un demeurent enfouies sous scellés.';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return 'Avant que la purge thermique de minuit ne coupe les ondes souterraines, l’ultime rafale 94.8 MHz d’Overlord Hale a capté la Boîte Noire de Daniel Vance ainsi que le Disque de Dénonciation d’Elena, transmettant la réhabilitation à Sarah et Lily et exposant les faux ordres de Sterling.';
    }
    if (danielLocketRecovered) {
      return 'Avant que la purge ne dévore le Secteur 09, la dernière rafale 94.8 MHz d’Overlord Hale a extrait la Boîte Noire et le registre du médaillon de Daniel Vance pour blanchir son nom devant Sarah et Lily, tandis que le Disque de Dénonciation restait en B2 04.';
    }
    if (whistleblowerDriveRecovered) {
      return 'Avant que la purge ne dévore le Secteur 09, l’ultime rafale 94.8 MHz d’Overlord Hale a téléversé le Disque de Dénonciation hors de The Cradle pour exposer les faux de Sterling, bien que le Médaillon de Daniel Vance soit resté en B2 08.';
    }
    return 'Avant que la purge ne tranche la porteuse 94.8 MHz, le relais d’Overlord Hale n’a archivé qu’une télémétrie partielle: le Médaillon de Daniel Vance en B2 08 comme le Disque de Dénonciation en B2 04 sont restés perdus dans le Secteur 09.';
  },

  getEndingContent: ({endingId, operativeId, partnerState}) => {
    const isElena = operativeId === 'elena';
    const opSpeaker = isElena ? 'ELENA' : 'VANCE';
    const partnerSpeaker = isElena ? 'VANCE' : 'ELENA';
    const partnerFullName = isElena ? 'MARCUS VANCE' : 'DR. ELENA ROSTOVA';

    switch (endingId) {
      case 'ending_01':
        return {
          subtitleTagline:
            'COORDONNÉES 78.4°N, 14.2°E VÉRIFIÉES // COMPLEXE JUMEAU SOUS GLACIAIRE: SITE 10',
          chronicleParagraphs: isElena
            ? [
                'Alors que la plateforme B2 15 jaillit dans le grain côtier, la Dr Elena Rostova et l’Agent Marcus Vance se hissent dans un hélicoptère Aegis réquisitionné quelques secondes avant que les charges thermites n’engloutissent The Cradle.',
                'Les 30 dossiers classifiés recoupés avec le Grand Livre B2 12, le Bio Scanner d’Elena capte une rafale du réacteur agonisant: quarante huit bioréacteurs s’éveillent sous la calotte polaire au Site 10.',
                'Aucun des deux ne met le cap vers un port sûr. Virant dans la tempête boréale avec les preuves des crimes du conseil et la plaque du Caporal Daniel Vance, Elena et Marcus verrouillent 78.4°N, 14.2°E pour rayer le Site 10 de la carte.',
              ]
            : [
                'Jaillissant sur l’hélipad balayé par la tempête, Marcus Vance et la Dr Elena Rostova s’emparent d’un hélicoptère d’extraction Aegis tandis que les charges souterraines précipitent The Cradle dans l’Atlantique.',
                'Dans la cabine, Elena relie le Grand Livre B2 12 à son archive Cauchemar de 30 fichiers décryptés, captant l’ultime poignée de main 94.8 MHz d’AEGIS CORE vers une base sœur sous la banquise nord: le Site 10, fort de quarante huit bioréacteurs.',
                'Vérifiant ses chargeurs près de la plaque de Daniel, Vance croise le regard de Rostova et pique au nord dans la tempête. L’Heure Zéro ne s’est pas arrêtée à The Cradle, et le Site 10 ne les verra jamais venir.',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'INTERCEPTION 94.8 MHz // ORIGINE: LIAISON ARCHIVE B2',
              script:
                'Apex Bio Warden éliminé. [short] Envoi de la télémétrie Modèle de Combat Oméga via relais polaire au Complexe Sœur Sous Glaciaire: {crimson:Site 10, Coordonnées 78.4 Nord, 14.2 Est}.',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `EXTRACTION COOPÉRATIVE // ${partnerFullName}`,
              script: isElena
                ? 'Nous tenons le {amber:Grand Livre} et les trente dossiers secrets, Docteur, et regardez ce pic radar! [short] Quarante huit cœurs actifs sous le glacier polaire au {cyan:Site 10}!'
                : 'Marcus, le {amber:Grand Livre} a décrypté les trente dossiers! [short] AEGIS CORE vient de réveiller quarante huit bioréacteurs sous la glace polaire au {cyan:Site 10}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'VÉRITABLE ÉPILOGUE COOPÉRATIF // CAP: 78.4°N, 14.2°E',
              script: isElena
                ? 'Le Commandant Hale pensait que The Cradle était tout le projet. [short] Garde le cap sur {cyan:78.4 Nord}, Marcus, on achève le Site 10 ensemble.'
                : 'Daniel est mort en essayant de nous prévenir à leur sujet, Elena. [short] Verrouille {cyan:78.4 Nord}, Aegis Vanguard n’a plus nulle part où fuir.',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            'DOSSIER CAUCHEMAR SOLO COMPLET // AGENT TRAQUANT LE SITE 10 POLAIRE',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Boitant hors de la plateforme B2 15 sous une pluie glaciale tandis que Marcus Vance blessé évacue séparément en canot sous couverture 94.8 MHz, la Dr Elena Rostova serre le Grand Livre et les 30 dossiers Cauchemar.'
                  : 'Sortant de la plateforme B2 15 noircie sous la pluie côtière, seule survivante de combat de The Cradle, la Dr Elena Rostova protège le Grand Livre B2 12 et les 30 fichiers sous sa blouse déchirée.',
                'Alors que la fonderie s’effondre derrière elle, son Bio Scanner décrypte l’ultime chiffre du Dr Aris Thorne: The Cradle n’était qu’un creuset d’essai pour le Site 10 sous glaciaire par 78.4°N, 14.2°E.',
                'Diffusant des miroirs chiffrés du Grand Livre aux tribunaux internationaux depuis le quai trempé, Elena s’efface dans le brouillard avant l’aube avec chaque formule pour détruire le Site 10 seule.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Débouchant sur la jetée battue par la pluie tandis qu’Elena Rostova blessée évacue au sud via 94.8 MHz, Marcus Vance emporte le Grand Livre B2 12 et les 30 dossiers hors du brasier.'
                  : 'Débouchant seul sur la jetée sous la pluie tandis que les charges abattent The Cradle derrière lui, Marcus Vance demeure l’unique survivant portant le Grand Livre B2 12 et les 30 dossiers Cauchemar.',
                'Sur sa tablette tactique clignote le relais polaire intercepté d’AEGIS CORE: quarante huit bioréacteurs sœurs s’éveillant sous la glace au Site 10 (78.4°N, 14.2°E).',
                'Après avoir transmis le Grand Livre aux organes mondiaux de contrôle au nom du Caporal Daniel Vance, Marcus engage un chargeur neuf et disparaît dans la tempête nord pour chasser le Site 10.',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: 'CHIFFRE ULTIME OUVERT // 30 / 30 ARCHIVES CAUCHEMAR',
              script:
                'Si vous avez récupéré les trente archives et le Grand Livre, écoutez bien. [beat] The Cradle n’était qu’un terrain d’essai, quarante huit bioréacteurs actifs attendent sous la glace au {crimson:Site 10, 78.4 Nord}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'VÉRITABLE ÉPILOGUE SOLO // FANTÔME DE THE CRADLE',
              script: isElena
                ? 'Le {amber:Grand Livre} se diffuse vers le monde entier, et le {cyan:Site 10} est sur mon scanner. [short] Aegis Vanguard a créé ce cauchemar, je vais y mettre fin moi même.'
                : 'Le {amber:Grand Livre} vient de passer en direct sur tous les médias, Hale. [short] Coordonnées {cyan:78.4 Nord} verrouillées, j’arrive pour le Site 10.',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline:
            'AUBE SUR LA JETÉE // LES DEUX AGENTS EXTRAIENT VIVANTS AVEC LE GRAND LIVRE',
          chronicleParagraphs: [
            'Une froide lumière dorée perce l’horizon atlantique tandis que Marcus Vance et la Dr Elena Rostova quittent le monte charge B2 15 pour la jetée en bois, laissant les ruines gelées de The Cradle fumer derrière eux.',
            'La Souche Mère figée à jamais par le Neutralisant Cryogénique et le Grand Livre B2 12 intact en main, les deux survivants diffusent par satellite des preuves irréfutables avant le décollage des hélicoptères de nettoyage.',
            'À midi, des mandats d’arrêt frappent la tour d’Aegis Vanguard tandis que le Commandant R. Hale est écroué: deux témoins debout côte à côte au grand jour avec une vérité incontestable.',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `EXTRACTION À L’AUBE // ${partnerFullName}`,
              script: isElena
                ? 'Le soleil se lève sur la jetée, Docteur, et le {amber:Grand Livre Necrogenesis} vient d’atteindre quatre vingt dix huit… cent pour cent envoyé!'
                : 'Le jour se lève sur l’eau, Marcus, et le {amber:Grand Livre Necrogenesis} vient d’être transmis à toutes les rédactions internationales!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'BONNE FIN COOPÉRATIVE // AEGIS VANGUARD DÉMASQUÉ',
              script: isElena
                ? 'Julian Thorne et Daniel Vance ne seront pas enterrés sous un mensonge. [short] On a réussi ensemble, Marcus, et le monde connaît enfin la vérité.'
                : 'Aucune équipe de nettoyage ne peut effacer ça maintenant, Docteur. [short] Deux survivants, une vérité, on a vraiment réussi.',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline:
            'SEUL TÉMOIN À L’AUBE // DIFFUSION EN SOLITAIRE DU GRAND LIVRE',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Une brume pâle dérive sur la jetée quand la Dr Elena Rostova sort de la gaine B2 15 et reprend contact sur 94.8 MHz avec Marcus Vance blessé, sorti par le conduit B2 03.'
                  : 'Une brume pâle couvre le quai désert lorsque la Dr Elena Rostova descend seule du monte charge B2 15, unique survivante à pied du niveau le plus profond de The Cradle.',
                'Meurtrie et épuisée, elle serre le Grand Livre B2 12 contre elle. Posant son émetteur portable sur une bitte rouillée, elle diffuse l’intégralité du registre aux cours internationales de bioéthique.',
                'L’action d’Aegis Vanguard s’effondre en quelques heures lors des perquisitions fédérales: le témoignage d’une scientifique inflexible a fait tomber un empire.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Une aube gris or éclaire la jetée quand Marcus Vance sort de B2 15 et capte un appel soulagé sur 94.8 MHz de la Dr Elena Rostova blessée en sécurité plus bas sur la côte.'
                  : 'Une aube gris or se lève sur la jetée tandis que Marcus Vance quitte B2 15 seul, emportant la plaque sanglante de son frère Daniel et le Grand Livre B2 12.',
                'La Souche Mère figée sous des centaines de tonnes de roche, Vance branche sa radio tactique sur les fréquences côtières d’urgence et diffuse sans censure tout le registre d’Aegis Vanguard.',
                'Envoyé comme nettoyeur jetable, Marcus Vance disparaît dans le brouillard du matin comme l’unique témoin qui a réduit en cendres la direction d’Aegis Vanguard.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'BONNE FIN SOLO // TÉMOIN SOLITAIRE À L’AUBE',
              script: isElena
                ? 'Le cœur est figé et le {amber:Grand Livre} émet sur tous les canaux ouverts. [short] Cela a presque tout coûté, mais Aegis Vanguard répondra de The Cradle.'
                : 'Ils m’ont envoyé nettoyer leur gâchis… [short] À la place, le {amber:Grand Livre} vient de sortir dans le monde entier. Repose en paix, Daniel, c’est terminé.',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline:
            'EN MÉMOIRE D’UN ALLIÉ TOMBÉ // DIFFUSER LA VÉRITÉ PAYÉE DE SA VIE',
          chronicleParagraphs: isElena
            ? [
                'Une aube écarlate embrase les vagues de l’Atlantique lorsque la Dr Elena Rostova s’agenouille seule au bord du quai, posant l’insigne tactique brûlé de Marcus Vance près de son terminal.',
                'En bas dans le Sous Sol B2, Marcus a donné sa vie pour contenir l’horreur le temps qu’Elena gèle la Souche Mère et remonte le Grand Livre B2 12 à la surface.',
                'Lorsque l’envoi atteint cent pour cent et que les médias mondiaux révèlent The Cradle, Elena murmure un serment face à la marée: ni Marcus ni Daniel Vance ne seront oubliés.',
              ]
            : [
                'Une aube écarlate baigne la jetée alors que Marcus Vance pose le badge fêlé du laboratoire de la Dr Elena Rostova à côté de son émetteur radio.',
                'Tout au fond du Sous Sol B2, Elena a sacrifié sa propre chance d’évacuation pour offrir à Marcus les secondes nécessaires afin de geler le réacteur et fuir avec le Grand Livre B2 12.',
                'Regardant l’envoi atteindre cent pour cent sur les satellites de presse, Vance salue en silence le cap fumant. Sa vie a acheté la vérité, et Aegis Vanguard s’effondre avant la nuit.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `ÉPILOGUE DE SACRIFICE HÉROÏQUE // EN HOMMAGE À ${partnerFullName}`,
              script: isElena
                ? 'Tu as tenu la ligne au Sous Sol B2 pour que j’atteigne la surface, Marcus. [beat] Le {amber:Grand Livre Necrogenesis} est en ligne partout dans le monde, promesse tenue.'
                : 'Tu m’as ouvert le passage pour achever l’Heure Zéro, Elena. [beat] Ton {amber:Grand Livre} vient d’exposer chaque nom au conseil d’Aegis Vanguard, promesse tenue.',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline:
            'SURVIE SANS PREUVE DE B2 12 // AEGIS VANGUARD ENSEVELIT THE CRADLE SOUS LA CENDRE',
          chronicleParagraphs: [
            'La Dr Elena Rostova et Marcus Vance quittent vivants la fonderie côtière après avoir gelé le cœur et brisé l’Apex Bio Warden, mais ils remontent les mains vides sans le Grand Livre de B2 12.',
            'En quarante minutes, des hélicoptères noirs sans matricule d’Aegis Vanguard encerclent le cap, effacent toute sauvegarde serveur et déclarent un simple incendie accidentel de solvants.',
            'En vie mais privés de preuves cryptographiques, ils regardent depuis la baie la cendre grise retomber sur l’eau, sachant que les architectes de l’Heure Zéro financent déjà leur prochain site secret.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'CONTRÔLE MÉDIAS AEGIS // DOSSIER CLASSÉ',
              script:
                'Tous les disques optiques de B2 12 ont été incinérés par les équipes de confinement. [short] Le communiqué officiel reste inchangé: {amber:incendie accidentel de solvant industriel, zéro implication biologique}.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'SURVIE AMÈRE // DES CENDRES SANS PREUVE',
              script: isElena
                ? 'Nous avons survécu à la nuit et stoppé le pathogène… [beat] mais sans le {crimson:Grand Livre B2 12}, Aegis Vanguard vient d’enterrer chaque crime sous la cendre.'
                : 'Nous sommes sortis en respirant, Docteur… [beat] mais sans ce {crimson:Grand Livre} de B2 12, Hale et son conseil s’en sortent les mains propres.',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline:
            'B2 13 NON NEUTRALISÉ // LE PATHOGÈNE PERCE LA SURFACE ET DÉCLENCHE LE RAID AÉRIEN',
          chronicleParagraphs: [
            'En forçant les portes de B2 15 en surface sans avoir injecté le Neutralisant Cryogénique en B2 13, le survivant trébuche sur le quai au moment où un geyser de spores carmin et émeraude jaillit du puits d’ascenseur!',
            'Sans frein en sous sol, le Bioréacteur en ébullition fait sauter le toit de la fonderie côtière, forçant le Commandement Overlord à autoriser l’Opération Cautérisation à pleine puissance.',
            'Des chasseurs de frappe surgissent des nuages dans un rugissement, changeant jetée, fonderie et rivage en brasier de napalm sous les sirènes hurlant sur la baie.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'BRÈCHE CODE OMÉGA // B2 13 SOUCHE MÈRE NON NEUTRALISÉE!',
              script:
                'Alerte critique: le Bioréacteur B2 13 n’a jamais reçu de neutralisation cryo! [short] {crimson:Panache de spores Souche 09 détecté perçant le puits de surface}!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'OPÉRATION CAUTÉRISATION // FRAPPE AÉRIENNE AUTORISÉE',
              script:
                'Le pathogène a percé le toit de la fonderie! [beat] Toutes les escadrilles, feu à volonté: {crimson:rasez au napalm toute la jetée côtière et le complexe jusqu’à la roche}!',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline:
            'NI PARTENAIRE NI GRAND LIVRE // EMBUSCADE DE NETTOYEURS SUR LE QUAI BRUMEUX',
          chronicleParagraphs: [
            'Le survivant titube hors du monte charge B2 15 dans un brouillard côtier suffocant, seul, sans renfort et sans le Grand Livre B2 12 pour servir de garantie.',
            'À mi chemin sur le quai de bois glissant, six faisceaux laser cramoisis venus de pistolets mitrailleurs silencieux déchirent la brume quand une escouade de nettoyeurs d’Aegis Vanguard sort de l’ombre.',
            'Sans témoin allié ni archive prête à émettre, Overlord 01 ordonne d’effacer la dernière piste gênante de The Cradle dans l’eau sombre.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // ESCADRON DE NETTOYAGE SUR LE QUAI',
              script: isElena
                ? 'Beau travail pour avoir gelé le réacteur à notre place, Docteur Rostova. [beat] Dommage que vous soyez remontée {crimson:seule et sans le Grand Livre B2 12}. [short] Équipe Alpha, fermez le dossier.'
                : 'Merci d’avoir neutralisé ce cœur, Vance. [beat] Dommage d’être remonté {crimson:seul avec zéro levier de B2 12}. [short] Équipe Nettoyeur Alpha, effacez le dernier témoin.',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline:
            'CHRONOMÈTRE 00:00:00 MINUIT EXPIRÉ // PURGE THERMIQUE TOTALE',
          chronicleParagraphs: [
            'Dans chaque couloir de The Cradle, les horloges numériques basculent à l’unisson de 23:59:59 à un 00:00:00 MINUIT écarlate clignotant.',
            'Sous le Sous Sol B2, AEGIS CORE coupe toutes les sécurités et déclenche la Purge de Stérilisation Thermique Heure Zéro: une vague de plasma à trois mille degrés balaie chaque gaine de B2 jusqu’à 1F.',
            'Piégé dans le labyrinthe passé minuit, l’agent, chaque spécimen et chaque secret du Projet Necrogenesis sont vitrifiés en silence sous la roche côtière.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'CHRONOMÈTRE 00:00:00 MINUIT // PURGE HEURE ZÉRO EN COURS',
              script:
                'Le chronomètre de l’installation a atteint {crimson:00:00:00 minuit}. [short] Exécution de la stérilisation thermique automatisée Heure Zéro sur les quarante secteurs de The Cradle.',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // SIGNAL PERDU DANS LA VAGUE THERMIQUE',
              script:
                'L’Heure Zéro vient de partir… la température du cœur dépasse trois mille degrés. [beat] Tous les transpondeurs souterrains sont à plat. The Cradle n’est plus.',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline:
            'TRAPPE EMPREINTE DE PATTE OUVERTE // L’UNITÉ BON CHIEN 09 PILOTAIT TOUT!',
          chronicleParagraphs: [
            'En tournant la tiède Clé Os Ternie dans la trappe cachée derrière le serveur B2 12, l’agent s’attend à une salle d’arme biologique et tombe sur une cabine de contrôle néon très confortable!',
            'Juché sur un fauteuil pivotant avec de minuscules lunettes de soleil et un casque DJ tactique, un Shiba Inu duveteux tire deux leviers d’arcade pour faire marcher le Bio Warden et protéger son bol chaud de croquettes du micro ondes 1F 02!',
            'Après des grattouilles diplomatiques sur le ventre, l’agent et le Directeur en Chef Shiba remontent tranquillement par l’ascenseur exécutif tandis que Hale annule la frappe aérienne, médusé.',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FIN 10 / 12 // DERRIÈRE LA CONSOLE B2 12',
              script: isElena
                ? 'Attendez… derrière la trappe des archives B2 12… [short] un Shiba Inu en minuscules lunettes noires tirait les leviers du Bio Warden depuis le début?!'
                : 'Cessez le feu! Derrière le rack serveur B2 12… [short] un Shiba Inu portant un casque tactique pilotait le Bio Warden?!',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'OS OS v9.0 // DIRECTEUR EN CHEF SHIBA [OUAF!]',
              script:
                'Ouaf! Wouf wouf! [short] Traduction: {amber:Tous les pas lourds du verrouillage étaient calibrés uniquement pour protéger mes croquettes tièdes au micro ondes}! [beat] Gratouilles acceptées!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // OVERLORD COMPLÈTEMENT MÉDUSÉ',
              script:
                'Contrôle, annulez l’Opération Cautérisation tout de suite… [short] le {cyan:Directeur en Chef Shiba} surclasse tout le conseil d’administration!',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline:
            '3 CONDENSATEURS STELLAIRES ALIGNÉS // TÉLÉPORTÉS À BORD DU VAISSEAU SITE 99!',
          chronicleParagraphs: [
            'En alignant les trois Condensateurs Stellaires Brillants (de la fougère 1F 05, tiroir neuf de la morgue B1 06 et conduit glacé B2 08) sous la verrière de 1F 04, un pilier cyan perce les nuages sur 99.9 MHz!',
            'Une soucoupe chromée façon années 90 descend au dessus du toit brisé, baignant l’Atrium d’une lueur émeraude sans gravité et soulevant Elena, Marcus Vance et un Bio Warden ahuri qui fait coucou poliment.',
            'Une trêve interstellaire immédiate est déclarée tandis que tous trois flottent vers le Vaisseau Mère Site 99 pour une croisière galactique VIP.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'SOUS BANDE 99.9 MHz // RAYON TRACTEUR SOUCOUPE SITE 99',
              script:
                'Salutations, Terriens de The Cradle! [short] Téléportation de {cyan:l’Agent Vance, du Docteur Rostova et d’un Bio Warden perplexe qui salue} vers la Station Orbitale Site 99!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FIN 11 / 12 // TRÊVE INTERSTELLAIRE PROCLAMÉE',
              script: isElena
                ? 'La gravité vient de couper, et même le Bio Warden fait signe de la main! [short] Prochain arrêt: {violet:Vaisseau Mère Site 99}!'
                : 'Bien mieux que le monte charge B2! [short] Tiens bien ton manteau, le grand, on part dans les étoiles!',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline:
            'QUATRIÈME MUR BRISÉ // CAFÉ PHIN DE MINUIT PAR NUIT PLUVIEUSE À HANOÏ',
          chronicleParagraphs: [
            'Appuyer sur le Bouton Rouge lumineux dans le Secteur 00 dissout les murs de béton de The Cradle, reculant doucement à travers un écran cathodique chaleureux jusqu’à un bureau en bois par une nuit pluvieuse à Hanoï.',
            'À côté du clavier, un filtre phin vietnamien en inox égoutte lentement du café noir sur du lait concentré tandis que les réverbères ambrés scintillent à travers les gouttes sur la vitre.',
            'En coulisses dans la salle de pause des acteurs, le Bio Warden et les Bio Husks raccrochent leurs badges et trinquent avec des tasses de café aux côtés de Marcus Vance et du Dr Elena Rostova. Merci d’avoir percé tous les secrets de Necrogenesis: Heure Zéro! (@2026 Developed by MrLuke1618.)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'FIN 12 / 12 // LA PAUSE CAFÉ DE L’ARCHITECTE',
              script:
                'Rupture du quatrième mur activée! [beat] Recul depuis {cyan:The Cradle} vers un bureau pluvieux de minuit à {amber:Hanoï}, avec un café phin vietnamien tout frais qui coule près du moniteur CRT.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'LOGE DES ACTEURS // PAUSE DE FIN DE TOURNAGE',
              script: isElena
                ? 'Regardez en coulisses: même le Bio Warden a pointé la sortie pour un café chaud à minuit! [short] Pas une seule spore en vue.'
                : 'Même le Bio Warden prend cinq minutes pour un café de minuit à Hanoï! [short] On a bien mérité une pause nous aussi.',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'MERCI D’AVOIR JOUÉ // @2026 Developed by MrLuke1618.',
              script:
                'Merci d’avoir maîtrisé chaque couloir, énigme et secret de Necrogenesis: Heure Zéro! [beat] {cyan:@2026 Developed by MrLuke1618.}',
            },
          ],
        };
    }
  },
};
