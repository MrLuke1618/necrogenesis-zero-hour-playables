import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const DE_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: {
    HALE: 'OVERLORD 01 // HALE',
    OVERLORD_HALE: 'OVERLORD 01 // HALE',
    ELENA: 'DR. ROSTOVA',
    ELENA_ROSTOVA: 'DR. ROSTOVA',
    VANCE: 'MARCUS VANCE',
    MARCUS_VANCE: 'MARCUS VANCE',
    FACILITY_AI: 'KI VON THE CRADLE',
    SYSTEM_TERMINAL: 'KI VON THE CRADLE',
    ARIS_THORNE: 'DR. THORNE',
    CHIEF_KOWALSKI: 'ING. KOWALSKI',
    GUARD_MERCER: 'BIOSICHERHEIT',
    SUIT_BLACK_BOX: 'ANZUG BLACKBOX',
    VAULT_TERMINAL: 'TRESOR TERMINAL',
    SHIBA_DOG: 'DIREKTOR SHIBA',
    ARCHITECT: 'DER ARCHITEKT',
    SYSTEM: 'THE CRADLE',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Durchbruch Südtor und Sechs Stunden Säuberung',
      zone: '1F 01 Südtor',
      script: sanitizeDialogueAndHudText(
        'Overlord Eins auf vierundneunzig Komma acht, Vance. Die Sturmflut hat gerade die automatischen Seemauertore hinter dir ausgelöst. Du hast bis Mitternacht, bevor die thermische Ausfallsicherung die ganze Insel verglast. Rücke weiter nach innen vor und bleib von den offenen Laufstegen weg.',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Transponder Rauschen aus Sektor Vier',
      zone: '1F 05 Westliches Gewächshaus',
      script: sanitizeDialogueAndHudText(
        'Die Böen peitschen hart gegen das Außenriff, Vance, ich empfange den Träger deines Anzugs kaum noch. Aus dem Gewächshaustrakt kommen tote Transponder Signale aus Sektor Vier. Durchkämme weiter das Oberdeck und bleib den Geschützen fern.',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Abgleich der Freigabe von Rostova',
      zone: '1F 07 Medizinische Triage',
      script: sanitizeDialogueAndHudText(
        'Moment, Vance. Ich habe diesen Stempel in unserem Schiffverzeichnis gegengeprüft. Doktor Rostova ist die leitende Kryobiochemikerin dieser Geheimanlage, und ihr Schlüssel war Stunden nach der Mittagsabriegelung aktiv. Entweder atmet sie dort drinnen noch, oder Sterling hat ihre Kennung verbrannt.',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Biosignal Spitze in der Sicherheitszentrale',
      zone: '1F 10 Sicherheitszentrale',
      script: sanitizeDialogueAndHudText(
        'Der Träger schlug aus, als dieses Schott fiel, Vance. Mein Wärmesichtgerät hat auf der anderen Seite der Sicherheitszentrale einen zweiten Herzschlag erfasst. Falls hinter dem Glas Rostova steht, bleib wachsam, bis wir wissen, ob sie sauber ist, und rück zum Schacht im Hauptatrium vor.',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Abstieg des Zentralaufzugs zu Unterebene B1',
      zone: '1F 04 Hauptatrium Aufzug',
      script: sanitizeDialogueAndHudText(
        'Der Zentralaufzug fährt dich hinab aufs überflutete Eindämmungsdeck, Vance. Stahlbeton und Meerwasser zerfetzen die vierundneunzig Komma acht hier draußen auf dem Boot. Unterhalb der Hauptebene sind alle Kameras tot, also achte im Dunkeln auf jede Ecke.',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Hitzespitze und neurales Schockhalsband',
      zone: 'B1 Eindämmungskorridor',
      script: sanitizeDialogueAndHudText(
        'Vance, eine gewaltige Hitzespitze hat gerade deinen Gang erleuchtet! Was auch immer dort unten jagt, trägt ein neurales Halsband, das alle paar Sekunden funkt, und schüttelt normale Kugeln ab. Liefere dir im engen Gang keinen Schusswechsel, brich die Sichtlinie und bleib in Bewegung.',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Notsignal aus der Kryoschleuse',
      zone: 'Zugang B1 Kryoschleuse',
      script: sanitizeDialogueAndHudText(
        'Schwacher Transponder Impuls hinter der Dekontaminationsschleuse voraus, Vance. Es ist Rostova auf ihrer Laborfrequenz, und die Druckdichtungen geben schnell nach. Deine Entscheidung, Söldner: hol sie aus der Schleuse oder lass das Schott und stoß auf die unteren Decks vor.',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Hochsee Relaisboot angepeilt',
      zone: 'Ausgangskorridor B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Hör gut zu, Vance. Der Sturm riss gerade weit genug auf, damit Aegis Küstenradar mein Relaisboot anpeilen konnte. Ich halte die vierundneunzig Komma acht bis Mitternacht offen, keine Sekunde länger, bevor uns ihr Störsender abschneidet. Lass dich auf B1 nicht festnageln.',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Eintritt in den Kryotrakt von Unterebene B2',
      zone: 'B2 01 Zugang Unterebene B2',
      script: sanitizeDialogueAndHudText(
        'Tiefer Fels zerschneidet meine Schiffsantenne bis auf pures Rauschen, Vance. Minusleitungen laufen über die gesamte Ebene B2, und Sterlings Archivserver dürften da unten noch laufen. Achte auf den Frost und halt deine Waffe trocken.',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Bewegung am Säureaquädukt und im Anbau',
      zone: 'Sektor B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'Die Dünung hämmert draußen gegen den Rumpf und das Mitternachtsfenster schmilzt dahin, Vance. Schwere biologische Kontakte beim Säureaquädukt und dem gefrorenen Sicherheitsanbau. Ruhig atmen in der Kälte und jede Tür im Blick behalten.',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Hauptbuch Signal und Reaktorsäuberung',
      zone: 'Reaktortrakt B2 12 / B2 13',
      script: sanitizeDialogueAndHudText(
        'Meine Bootsschüssel hat den verschlüsselten Handschlag von Sterlings Hauptbuch erfasst, Vance! Upload wartet auf vierundneunzig Komma acht, halt nur das Reaktordeck, bis die Kryospülung den Kern verschließt. Versagt der Neutralisator, hält selbst der Inselbrand den Stamm nicht vom Meer fern.',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Verschlüsselte Sendung Overlord Ende',
      zone: 'B2 15 Aufstieg Lastenaufzug',
      script: sanitizeDialogueAndHudText(
        'Der Frachtkorb klettert, Vance! Richtungsstörer reißen mir fast den Mast ab, aber das verschlüsselte Paket jagt jetzt über den Horizont. Überstehe den Schacht und erreich den Pier, bevor Mitternacht auf Null fällt. Overlord Ende.',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Notrufträger aus dem Westgewächshaus',
      zone: '1F 05 Westliches Gewächshaus',
      script: sanitizeDialogueAndHudText(
        'Moment, ich empfange einen aktiven Notrufträger auf vierundneunzig Komma acht aus dem Westgewächshaus. Identifizieren Sie sich. Doktor Rostova? Hören Sie gut zu, ich bin Overlord Eins auf dem Hochseerelais. Die Seemauer schloss vor fünfzehn Minuten, und die thermische Ausfallsicherung verglast um null Uhr die ganze Insel. Bleiben Sie weg von den geborstenen Frostleitungen und rücken Sie nach innen vor.',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Geklonte Kryo Freigabeprotokolle',
      zone: '1F 07 Medizinische Triage',
      script: sanitizeDialogueAndHudText(
        'Ich habe dieselben Freigabestempel auf meinem Seerelais gezogen, Doktor Rostova. Direktor Sterling klonte Ihre Kryokennung Stunden nach dem Mittagsbruch. Wenn Sie saubere Beweise wollen, dass Sie diese Menschenversuche nie unterschrieben haben, liegen die Rohdaten des Servers unten in Unterebene B2.',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Begegnung mit Söldner in der Zentrale',
      zone: '1F 10 Sicherheitszentrale',
      script: sanitizeDialogueAndHudText(
        'Der Träger sprang im Sturmrauschen hoch, als das Schott fiel, Doktor. Mein Wärmesichtgerät hat auf der anderen Glasseite einen externen Auftragnehmer erfasst. Er gehört nicht zu Sterlings Räumtrupp, also halten Sie das Feuer zurück und gehen zum Hauptatrium.',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // AKT I',
      actLabel: 'AKT I // EBENE 1F',
      title: 'Aufzug Rückruf im Hauptatrium',
      zone: '1F 04 Hauptatrium',
      script: sanitizeDialogueAndHudText(
        'Die Windentelemetrie zeigt, dass der Zentralkorb bereits unten in Unterebene B1 steht, Doktor Rostova. Die Drei Emblem Verriegelung an der Atriumkonsole hält die Bremse fest. Holen Sie die fehlenden Medaillons aus den oberen Flügeln, um den Korb hochzuholen.',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Abstieg per Rückruf nach Unterebene B1',
      zone: '1F 04 Hauptatrium Aufzug',
      script: sanitizeDialogueAndHudText(
        'Der Windenrückruf hat gegriffen, Sie fahren in Unterebene B1 ein, Doktor. Gefluteter Beton und Seewasserstörung zerreißen die vierundneunzig Komma acht hier auf dem Boot. Treten Sie im stehenden Wasser leise auf, Schall trägt da unten weit.',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Biometrischer Halsbandalarm Julian Thorne',
      zone: 'B1 Eindämmungskorridor',
      script: sanitizeDialogueAndHudText(
        'Doktor Rostova, ein gewaltiger Wärmekontakt hat gerade Ihren Korridor betreten! Moment, diese Markierung am Neuralhalsband gehört zu Julian Thorne. Was immer er sich gespritzt hat, der Mann, den Sie kannten, ist fort. Brechen Sie die Sichtlinie und versuchen Sie nicht, ihn zu erreichen.',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Eingeschlossenes Signal in der Kryoschleuse',
      zone: 'Zugang B1 Kryoschleuse',
      script: sanitizeDialogueAndHudText(
        'Eingeschlossener Transponder pulst in der Dekontaminationsschleuse voraus, Rostova. Es ist Vance, der Söldner von oben, und die inneren Dichtungen versagen. Ihre Entscheidung, Doktor: überbrücken Sie die Sperre und holen ihn raus, oder lassen Sie das Schott und eilen zu den unteren Laboren.',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // AKT II',
      actLabel: 'AKT II // UNTEREBENE B1',
      title: 'Hochsee Relaisboot angepeilt',
      zone: 'Ausgangskorridor B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Schlechter Funkverkehr, Rostova. Der Sturm riss gerade weit genug auf, damit Aegis Küstenradar mein Relaisboot anpeilen konnte. Ich halte vierundneunzig Komma acht bis Mitternacht offen, bevor Richtungsstörer mich abschneiden. Stoßen Sie weiter Richtung unterer Frachtschacht vor.',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Tresor und Serverkern von Unterebene B2',
      zone: 'B2 01 Zugang Unterebene B2',
      script: sanitizeDialogueAndHudText(
        'Tiefer Fels drückt meinen Seeträger bis zum Flüstern nieder, Doktor. Der Minusleitungsdruck auf Unterebene B2 hält noch stand. Ihr altes Kryoarchiv und Sterlings Vorstandsserver liegen beide auf diesem Deck, also bewegen Sie sich vorsichtig im Frost.',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Suchlauf an Aquädukt und Sicherheitsanbau',
      zone: 'Sektor B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'Das Mitternachtsfenster schließt sich schnell und draußen rollt schwere See, Rostova. Mein Wärmescan zeigt dichte Aktivität beim Säureaquädukt und dem gefrorenen Sicherheitsanbau. Bleiben Sie methodisch im Frostnebel und achten Sie auf jedes Schott.',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Whistleblower Laufwerk und Reaktorspülung',
      zone: 'Reaktortrakt B2 04 / B2 13',
      script: sanitizeDialogueAndHudText(
        'Meine Bootsschüssel hat Ihr verschlüsseltes Whistleblower Laufwerk erfasst, Doktor! Halten Sie das Reaktordeck, während der Kryoneutralisator den Bioreaktorkern flutet. Sobald die Klappen schließen, gehen Sie direkt zum Frachtvestibül.',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // AKT III',
      actLabel: 'AKT III // UNTEREBENE B2',
      title: 'Lastenaufstieg Overlord Ende',
      zone: 'B2 15 Aufstieg Lastenaufzug',
      script: sanitizeDialogueAndHudText(
        'Der Frachtkorb klettert, Elena! Aegis Störsender hämmern gegen meinen Rumpf, aber Ihr Whistleblower Laufwerk und Sterlings Hauptbuch schießen gerade über den Horizont hinaus. Überstehen Sie den Schacht und erreichen den Pier vor Null Uhr. Overlord Ende.',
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
        ? '1 Stunde 45 Minuten'
        : `${elenaHoursLeft} Stunden 45 Minuten`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `Unbekannter Träger auf 94.8 Megahertz, identifizieren Sie sich! [short] Die äußeren Seemauertore lösten um {cyan:${vanceStartClock}} aus, als Recon 01 die Südmauer durchbrach. [beat] Die Uhr zeigt {cyan:${elenaStartClock}}, bleiben {amber:${elenaWindowText}} bis {crimson:00:00:00 Stunde Null}. [short] Die Ortung meldet das Wachfunkgerät in {cyan:1F 05 Westgewächshaus}: wer sendet dort?`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `Verstanden, Doktor Rostova, Overlord Eins auf See. [short] Ein Spitzenmann ist fünfzehn Minuten vor Ihnen eingedrungen, bleiben Sie in der Kälte wachsam. [beat] Stoßen Sie vor Mitternacht zum {crimson:Hauptatrium} vor und suchen einen Schacht zu den unteren Decks.`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `Die automatische Seemauer ist fest verriegelt, Doktor Rostova. Ihr einziger offener Ausgang ist der {crimson:Frachtschacht} ganz unten in {cyan:The Cradle}. [short] Ein externer Söldner durchbrach das Südtor fünfzehn Minuten vor Ihnen, achten Sie auf jede Ecke. Erreichen Sie das {crimson:Hauptatrium} vor {crimson:00:00:00 Stunde Null}!`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `Recon 01 Vance, hier {cyan:Overlord Eins Commander Hale} auf 94.8 MHz vom Hochseerelaisboot. [short] Sturmflut hat um {cyan:${vanceStartClock}} die automatischen Seemauertore ausgelöst, bleiben {amber:${windowHrs} Echtzeitstunden} bis {crimson:00:00:00 Stunde Null}. [beat] Ich orte deine Bake an {crimson:1F 01 Südtor}: bestätige deinen Status!`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `Klar verstanden, Vance. [short] Rücke weiter nach innen vor, säubere den Empfangstrakt und meide offene Laufstege. [beat] Unter Ebene 1F sind alle Kameras tot, also achte auf Ecken und Lärm im Dunkeln.`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `Die Seemauertore sind dicht verschweißt, Vance, dein einziger Weg von dieser Insel ist der {crimson:tiefe Frachtschacht} vor {crimson:00:00:00 Stunde Null}. [short] Rücke durch Ebene 1F vor und finde eine Route hinab zu Unterebene B1!`,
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
    const cs = isElena ? 'Doktor Rostova' : 'Vance';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 GEWÄCHSHAUS' : 'TX 01 // 1F 01 SÜDTOR',
        title: `TX 01 Seemauer Abriegelungskontakt [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // HOCHSEERELAIS OVERLORD EINS',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Kopiere aktiven Notrufträger auf vierundneunzig Komma acht aus dem Westgewächshaus, ${cs}. [short] Die Uhr steht auf {cyan:${activeStartClock}}, fünfzehn Minuten nach der Seemauer Sperre, bleiben {amber:${activeWindowTxt}} bevor die thermische Ausfallsicherung {crimson:The Cradle} um {crimson:00:00:00 Mitternacht} verglast. [beat] Bleiben Sie weg von geborstenen Frostleitungen und streben Sie zum {crimson:Lastenaufzug B2 15}.`
            : `Overlord Eins auf vierundneunzig Komma acht, Vance. [short] Die Sturmflut hat gerade die automatischen Seemauertore hinter dir bei {cyan:${activeStartClock}} ausgelöst. [beat] Du hast {amber:${activeWindowTxt}} bis {crimson:00:00:00 Mitternacht}, bevor die thermische Ausfallsicherung die ganze Insel verglast. Rücke weiter nach innen vor und bleib von offenen Laufstegen weg.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `Cmdr. Hale (TX 01): Seemauer dicht nach {cyan:${activeStartClock}}! Frostleitungen in {cyan:1F 05} meiden und vor {crimson:00:00:00} nach {crimson:B2 15}.`
            : `Cmdr. Hale (TX 01): Seemauertore geschlossen! Erreiche {crimson:Frachtschacht B2 15} vor Ausfallsicherung {crimson:00:00:00}.`,
        ),
        bullets: [
          {
            label: 'MITTERNACHTS AUSFALLSICHERUNG',
            richLine: sanitizeDialogueAndHudText(
              'Thermische Sicherung zündet um {crimson:00:00:00 Mitternacht}, erreiche {crimson:B2 15} bevor die Insel verglast.',
            ),
          },
          {
            label: 'STURMFLUT ABRIEGELUNG',
            richLine: sanitizeDialogueAndHudText(
              'Automatische Seemauertore versiegelt; nach innen vorrücken und offene {amber:Laufstege} meiden.',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 ATRIUM',
        title: `TX 02 Atrium Drei Emblem Aufzug [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // HOCHSEERELAIS OVERLORD EINS',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Ihre Bake hat {cyan:1F 04 Hauptatrium} betreten, ${cs}. [short] Windentelemetrie zeigt den Nordkorb des {crimson:Aufzugs B1} bereits unten in B1, gesperrt durch das {cyan:Drei Emblem Podest}. [beat] Holen Sie {crimson:Sonne, Mond und Stern} aus {crimson:1F 03, 1F 07 und 1F 09}, um die Verriegelung zu lösen und den Korb hochzuholen.`
            : `Deine Bake hat {cyan:1F 04 Hauptatrium} betreten, ${cs}. [short] Baupläne zeigen den {crimson:Aufzug B1} festgeklammert durch das {cyan:Drei Emblem Podest}. [beat] Hol {crimson:Sonne, Mond und Stern} aus {crimson:1F 03, 1F 07 und 1F 09}, um die Windenklammern zu lösen.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? 'Cmdr. Hale (TX 02): Setzen Sie {crimson:Sonne, Mond und Stern} in {cyan:Podest 1F 04} für {crimson:Aufzug B1}.'
            : 'Cmdr. Hale (TX 02): Setze {crimson:Sonne, Mond und Stern} aus {cyan:1F 03, 1F 07, 1F 09} in {cyan:1F 04} ein.',
        ),
        bullets: [
          {
            label: 'ATRIUM VERRIEGELUNGSPODEST',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? 'Setzen Sie alle drei {crimson:Gründerembleme} in {cyan:1F 04} ein, um {crimson:Aufzug B1} hochzurufen.'
                : 'Setze jedes {crimson:Gründeremblem} in {cyan:1F 04} ein, um die Nordschacht Klammern zu lösen.',
            ),
          },
          {
            label: 'OBERE FLÜGELSEKTOREN',
            richLine: sanitizeDialogueAndHudText(
              'Durchsuche {crimson:1F 03 Schuppen, 1F 07 Apotheke und 1F 09 Büro} für den {crimson:Aufzug B1}.',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F QUARANTÄNE',
        title: `TX 03 Triage Code und Waffenkammer [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // HOCHSEERELAIS OVERLORD EINS',
        voiceScript: sanitizeDialogueAndHudText(
          `Lese deinen Träger im {cyan:Quarantänetrakt 1F}, ${cs}. [short] Der nordöstliche {cyan:Triageschrank 1F 06} birgt Reserveausrüstung und den Tresorcode für {crimson:1F 11 Waffenkammer}. [beat] Behalte die Schirme von {cyan:1F 10 Sicherheit} im Auge und verschwende kein Blei an den Frontplatten gepanzerter {amber:Riot Husks}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 03): Hol den Code in {cyan:1F 06} für {crimson:Waffenkammer 1F 11} und meide {amber:Riot Husk Frontplatten}.',
        ),
        bullets: [
          {
            label: 'ZUGANG WAFFENKAMMER',
            richLine: sanitizeDialogueAndHudText(
              'Entschlüssle {cyan:1F 06} für {crimson:Waffenkammer 1F 11} und ihren Rückkorridor.',
            ),
          },
          {
            label: 'SCHILDBEWERTETE GEGNER',
            richLine: sanitizeDialogueAndHudText(
              '{amber:Schwere Riot Husks} lenken Frontaltreffer von ihren Stahlplatten ab; flankiere sie.',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 BLINDER FUNK',
        title: `TX 04 Schleusenalarm Unterebene B1 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // GESCHWÄCHTES SEESIGNAL',
        voiceScript: sanitizeDialogueAndHudText(
          `Du hast {cyan:Unterebene B1} erreicht, ${cs}, wo {amber:jede Anlagekamera tot ist}. [short] Seismische Sensoren meldeten gerade einen Überlebenden in der {crimson:Dekon Schleuse B1 01} bei fallendem Kammersauerstoff! [beat] Leite Strom von der {crimson:400A Sicherung in B1 07} oder einer {cyan:Lithiumbatterie in B1 02} direkt nebenan um.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 04): Entriegele {crimson:Schleuse B1 01} mit {crimson:400A Sicherung B1 07} oder {cyan:Batterie B1 02}.',
        ),
        bullets: [
          {
            label: 'DURCHBRUCH DEKONSCHLEUSE',
            richLine: sanitizeDialogueAndHudText(
              `Öffne {crimson:B1 01} per {crimson:400A Sicherung B1 07} oder {cyan:Batterie B1 02} (${airlockWaveSec}s Haltezeit).`,
            ),
          },
          {
            label: 'DUNKELKAMMER ABGESCHOTTET',
            richLine: sanitizeDialogueAndHudText(
              'Die {crimson:Dunkelkammer B1 03} nördlich von B1 01 bleibt vor Feinden abgeriegelt.',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 FRACHTSPERRE',
        title: `TX 05 Generatorstrom und Kryokarte [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // GESCHWÄCHTES SEESIGNAL',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Pläne zeigen, dass der {crimson:Lastenaufzug B1 04 nach B2} zwei Sperren hat, ${cs}. [short] Stelle {cyan:480V in Generatorhalle B1 07} her und entwickle den {crimson:Film aus B1 06 Leichenhalle} in {cyan:B1 03} für die {crimson:Kryokarte in B1 10}. [beat] Achte auf {amber:Rote Dampfventile in B1 07}, falls Goliath dich stellt.`
            : `Pläne zeigen, dass der {crimson:Lastenaufzug B1 04 nach B2} zwei Sperren hat, ${cs}. [short] Stelle {cyan:480V in Generatorhalle B1 07} her und birg die {crimson:Kryokarte in B1 05 Autopsie}. [beat] Entlaste {amber:Rote Dampfventile in B1 07} nahe Goliath und prüfe {cyan:B1 03} Film für den {crimson:.44 Magnum} Tresorcode.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? 'Cmdr. Hale (TX 05): {crimson:Aufzug B2} braucht {cyan:Strom B1 07} plus {crimson:Karte B1 10} via {cyan:Bad B1 03}.'
            : 'Cmdr. Hale (TX 05): {crimson:Aufzug B2} braucht {cyan:Strom B1 07} plus {crimson:Karte B1 05}. Nutze {amber:Ventile} gegen Goliath.',
        ),
        bullets: [
          {
            label: 'DOPPELSPERRE ZU B2',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Öffne {crimson:B1 04} mit {cyan:480V B1 07} und der {crimson:Kryokarte aus B1 10}.'
                : 'Öffne {crimson:B1 04} mit {cyan:480V B1 07} und der {crimson:Kryokarte aus B1 05}.',
            ),
          },
          {
            label: 'TURBINENHALLE DAMPFVENTILE',
            richLine: sanitizeDialogueAndHudText(
              'Öffne {amber:Rote Dampfventile} in {cyan:B1 07}, um Subjekt 04 Goliath ins Taumeln zu bringen.',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // SEISMISCHER ALARM',
        title: 'TX 06 Warnung Halsband Bio Warden',
        frequencyLabel: '94.8 MHz // PRIORITÄTS SEISMIK',
        voiceScript: sanitizeDialogueAndHudText(
          `Prioritäts Seismosignal auf vierundneunzig Komma acht, ${cs}: {amber:schwere Stiefelschritte} fegen durch Unterebene B1! [short] {amber:Hör auf mit Körpertreffern}, dieser {amber:Bio Warden} schließt normale Einschüsse sofort. [beat] Überlaste sein {cyan:neurales Schockhalsband} für {cyan:${collarStunTxt} Sekunden Taumel}, oder lösch dein Licht hinter Deckung und brich die Sichtlinie.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdr. Hale (TX 06): {amber:Bio Warden schließt Wunden}! Überlaste {cyan:Halsband (${collarStunTxt}s)} oder suche Schutz in {crimson:B1 03}.`,
        ),
        bullets: [
          {
            label: 'HALSBAND ÜBERLASTUNG',
            richLine: sanitizeDialogueAndHudText(
              `Überlaste das {amber:Bio Warden Halsband} für {cyan:${collarStunTxt} Sekunden} per Schock oder Fokus.`,
            ),
          },
          {
            label: 'OPTIK STILLE UND DECKUNG',
            richLine: sanitizeDialogueAndHudText(
              'Schalte den Strahl hinter Deckung aus oder zieh dich in {crimson:Dunkelkammer B1 03} zurück.',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 OP TRAKT OST',
        title: `TX 07 Überfluteter Gang und OP Saal [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // AKUSTIKALARM UNTEREBENE',
        voiceScript: sanitizeDialogueAndHudText(
          `Achte auf deine Schritte im östlichen OP Trakt, ${cs}. [short] Stehendes Wasser in {amber:Korridor B1 11} dröhnt wie Donner, sofern du nicht das {cyan:Ablassrad in B1 08 Pumpenbucht} drehst. [beat] Hol {cyan:Betäubungsladungen} aus {cyan:B1 13 Vorbereitung}, ehe du {crimson:B1 12 OP Saal} brichst, um deinen Partner vom {amber:Bio Warden} zu lösen.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 07): Entwässere {amber:B1 11} in {cyan:B1 08} und prüfe {cyan:B1 13} vor {crimson:B1 12 OP Saal}.',
        ),
        bullets: [
          {
            label: 'PUMPEN ABLASSVENTIL',
            richLine: sanitizeDialogueAndHudText(
              'Drehe das {cyan:Ablassrad B1 08}, um lautes Platschen in {amber:B1 11} zu ersticken.',
            ),
          },
          {
            label: 'OP EINGRIFF',
            richLine: sanitizeDialogueAndHudText(
              'Nutze {cyan:Blendgranate oder Zelle aus B1 13} binnen 10s in {crimson:B1 12}.',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 TIEFENGESTEIN',
        title: `TX 08 Ankunft auf Unterebene B2 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // TIEFENGESTEIN RAUSCHEN',
        voiceScript: sanitizeDialogueAndHudText(
          `Kopiere deinen Träger kaum noch durch tiefen Fels bei {cyan:Landeplatz B2 01}, ${cs}. [short] Lade Zellen am Ostdock nach, entriegle die {cyan:Leiter B2 02} hoch nach B1 04 und schnauf in {crimson:Unterkunft B2 03} durch. [beat] Packe {amber:Blaue Kräuter und Gegengiftgel} aus {cyan:B2 03 und B2 04} vor dem Säurekanal ein.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 08): Entriegle {cyan:Leiter B2 02}, prüfe {crimson:B2 03} und nimm {amber:Blaue Kräuter} aus {cyan:B2 04}.',
        ),
        bullets: [
          {
            label: 'LEITERSCHACHT UND DOCK',
            richLine: sanitizeDialogueAndHudText(
              'Lade in {cyan:B2 01}, öffne {cyan:B2 02} nach B1 04 und finde Schutz in {crimson:B2 03}.',
            ),
          },
          {
            label: 'AQUÄDUKT VORBEREITUNG',
            richLine: sanitizeDialogueAndHudText(
              'Nimm {amber:Blaue Kräuter und Gegengiftgel} aus {cyan:B2 03 und B2 04} vor B2 07 mit.',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 KRYO UND AQUÄDUKT',
        title: `TX 09 Neutralisator und Zugbrücke [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // TIEFENGESTEIN RAUSCHEN',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Wärmeschirme schlugen im {cyan:Kryolabor B2 05} aus, ${cs}! [short] Öffne die {amber:vier Kryo Kühldüsen} zum Einfrieren der Hydra und jage {crimson:Basis aus B2 08} mit {crimson:Extrakt aus B2 09} durch die Zentrifuge. [beat] Halt {amber:Blaue Kräuter} bereit, wenn du die {cyan:Brücke B2 07} über den Säurefluss kurbelst.`
            : `Wärmeschirme schlugen im {cyan:Kryolabor B2 05} aus, ${cs}! [short] Öffne die {amber:vier Kryo Kühldüsen} zum Einfrieren der Hydra und braue {crimson:Basis aus B2 04} mit {crimson:Pflanzenextrakt} zum {crimson:Kryoneutralisator}. [beat] Halt {amber:Blaue Kräuter} nahe, wenn du die {cyan:Säure Zugbrücke B2 07} nach Osten senkst.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 09): Friere Hydra an {amber:Kühldüsen} ein, braue {crimson:Neutralisator} in {cyan:B2 05} und senke {cyan:B2 07}.',
        ),
        bullets: [
          {
            label: 'SYNTHESE DES NEUTRALISATORS',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Kombiniere {crimson:Basis B2 08 und Extrakt B2 09} in {cyan:B2 05} gegen {crimson:Ranken B2 07}.'
                : 'Kombiniere {crimson:Basis B2 04 und Extrakt B2 05} in {cyan:B2 05} gegen {crimson:Ranken B2 07}.',
            ),
          },
          {
            label: 'SÄUREFLUSS AN DER BRÜCKE',
            richLine: sanitizeDialogueAndHudText(
              'Halt {amber:Blaues Kraut oder Gegengiftgel} an {cyan:Kurbel B2 07} gegen Spritzer bereit.',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 REAKTORKERN',
        title: `TX 10 Belagerung des Bioreaktorkerns [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // KRITISCHE KERNTELEMETRIE',
        voiceScript: sanitizeDialogueAndHudText(
          `Kernhitze läuft tief ins Rote, ${cs}: entriegle die Panzertüren auf {cyan:Brücke B2 10} und geh in {crimson:B2 13 Bioreaktorkern}! [short] Injiziere den {crimson:Kryoneutralisator} in den {cyan:Kernport} und halt das Deck für {cyan:${siegeSecTxt} Sekunden}. [beat] Ziele auf die {amber:glühend roten Zystenknoten}, um Tentakel zu kappen und jede Schlinge zu lösen.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdr. Hale (TX 10): Injiziere {crimson:Neutralisator} in {cyan:B2 13} ({cyan:${siegeSecTxt}s}: kappe {amber:Rote Zystenknoten}).`,
        ),
        bullets: [
          {
            label: 'MUTTERSTAMM EINFRIEREN',
            richLine: sanitizeDialogueAndHudText(
              'Die Injektion in {cyan:B2 13} zersprengt den Panzer des Apex Warden auf {crimson:B2 15}.',
            ),
          },
          {
            label: 'TENTAKEL SCHWACHPUNKT',
            richLine: sanitizeDialogueAndHudText(
              'Triff {amber:glühend rote Zystenknoten}, um Kerntentakel sauber durchzutrennen.',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 LETZTE 30 MIN',
        title: `TX 11 Warnung Letzte Dreißig Minuten [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // PRIORITÄTS SEEFUNK',
        voiceScript: sanitizeDialogueAndHudText(
          `Prioritätsmeldung auf vierundneunzig Komma acht, ${cs}! [short] Die Inseluhren schlugen gerade {crimson:23:30:00}, bleiben {crimson:dreißig Minuten bis 00:00:00 Stunde Null}! [beat] Plasmarohre unter {amber:Unterebene B2} überschreiten zweitausend Grad. [short] Spüle {cyan:B2 13}, sichere das {crimson:Hauptbuch B2 12} und erreiche sofort {crimson:Aufzug B2 15}!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 11): Uhr auf {crimson:23:30:00} ({crimson:30m übrig})! Spüle {cyan:B2 13}, hol {crimson:Buch B2 12}, ab zu {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'DREISSIG MINUTEN BIS MITTERNACHT',
            richLine: sanitizeDialogueAndHudText(
              'Um {crimson:00:00:00} verglast das automatische Plasma der Stunde Null jedes Deck von {crimson:The Cradle}.',
            ),
          },
          {
            label: 'LETZTE EXTRAKTIONSLISTE',
            richLine: sanitizeDialogueAndHudText(
              'Schließe {cyan:Spülung B2 13} ab, sichere {crimson:Hauptbuch B2 12} und besteige {crimson:B2 15}.',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 FRACHTSCHACHT',
        title: `TX 12 Hauptbuch und Endaufstieg [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // HOCHSEE EXTRAKTIONSVERBINDUNG',
        voiceScript: sanitizeDialogueAndHudText(
          `Endspurt, ${cs}! [short] Geh nicht ohne das {crimson:Necrogenesis Hauptbuch} aus {cyan:B2 12 Datenarchiv}, damit niemand diese Nacht begräbt, und greif dir Reservemunition in {crimson:B2 14}. [beat] Auf dem {crimson:Lastenaufzug B2 15} löse die {amber:Schockpylone} gegen den Apex Warden aus, bis die {crimson:Decken Railgun} fällt!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdr. Hale (TX 12): Hol {crimson:Hauptbuch B2 12}, zünde {amber:Schockpylone} und feuere die {crimson:Decken Railgun} auf {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'HAUPTBUCH BEWEIS',
            richLine: sanitizeDialogueAndHudText(
              'Das {crimson:Hauptbuch aus B2 12} stellt sicher, dass Aegis den Ausbruch nicht begraben kann.',
            ),
          },
          {
            label: 'FRACHTSCHACHT FINALE',
            richLine: sanitizeDialogueAndHudText(
              'Zünde {amber:Schockpylone} auf {crimson:B2 15} und entlade die {crimson:Decken Railgun}, um den Schacht zu räumen.',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        'Von außen verschweißt. Na schön, {crimson:Daniel}, wo steckst du?',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'Von außen verschweißt. [short] Na schön, Daniel, wo steckst du?',
      ),
      titleBadge: 'SZENE 01 // 1F 01 SÜDTOR',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        'Der Schacht hat gehalten, und dieses {cyan:94.8 MHz Wachfunkgerät} hat Hale erreicht. Moment… ein {cyan:zersplittertes Einsatzvisier} bei den Pflanzkübeln, mit {amber:Cpl. D. Vance} auf dem Gurt.',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'Der Schacht hat gehalten, und dieses vierundneunzig Komma acht Megahertz Wachfunkgerät hat Hale erreicht. [short] Moment, ein zersplittertes Einsatzvisier bei den Pflanzkübeln, mit Korporal D. Vance auf dem Gurt.',
      ),
      titleBadge: 'SZENE 01 // 1F 05 WESTGEWÄCHSHAUS',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        '{amber:Frontpanzerung} hat sogar das Geschütz weggesteckt. Muss das Ding flankieren.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Frontpanzerung hat sogar das Geschütz weggesteckt. [short] Muss das Ding flankieren.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '{amber:Schwere Panzerplatten} quer über der Brust. Direkte Schüsse richten kaum etwas aus.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Schwere Panzerplatten quer über der Brust. [short] Direkte Schüsse richten kaum etwas aus.',
      ),
      titleBadge: 'SZENE 02 // 1F 08 NORDKORRIDOR',
    },
    scene_03_vance: [
      'Hände! Zeig mir sofort deine Hände!',
      'Nicht schießen! Bitte, ich bin unbewaffnet! Kittel, sehen Sie, ich arbeite hier!',
      'Rostova… Kryotrakt. Ich heiße Vance, Vertragsräumung. Bleib weg von der Haupttreppe, ich gehe nach B1.',
    ],
    scene_03_elena: [
      'Warten Sie, nicht schießen! Doktor Elena Rostova, Kryotrakt!',
      'Durchatmen, Rostova. Ich bin Vance. Schließen Sie die Tür hinter sich ab und bleiben Sie unten.',
    ],
    scene_03_badge: 'SZENE 03 // 1F 10 SICHERHEITSZENTRALE',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Die Gebäudekameras sind hier unten tot, Hale. Ich schalte meine {cyan:Bodycam} jetzt live.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Die Gebäudekameras sind hier unten tot, Hale. [short] Ich schalte meine Bodycam jetzt live.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Die internen Kameras sind komplett getrennt. Ich schalte meine {cyan:Reverskamera} jetzt auf Livestream.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Die internen Kameras sind komplett getrennt. [short] Ich schalte meine Reverskamera jetzt auf Livestream.',
      ),
      titleBadge: 'SZENE 04 // B1 01 WARTUNGSAUFZUG',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Kugeln sind glatt an ihm abgeprallt! Schau dir dieses leuchtende {cyan:Halsband} an seinem Nacken an.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Kugeln sind glatt an ihm abgeprallt! [short] Schau dir dieses leuchtende Halsband an seinem Nacken an.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Julian… oh Gott. Dieses {cyan:Schockhalsband} ist das Einzige, was ihn noch bremst.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Julian, oh Gott. [short] Dieses Schockhalsband ist das Einzige, was ihn noch bremst.',
      ),
      titleBadge: 'SZENE 05 // B1 01 BEOBACHTUNGSGLAS',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Bleib zurück! Triff sein {cyan:Halsband} oder zieh seinen Blick auf dich!`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Bleib zurück! [short] Triff sein Halsband oder zieh seinen Blick auf dich!`,
        ),
      titleBadge: 'SZENE 06 // B1 12 OP SAAL',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `Du hast es geschafft, ${call}! Bleib wachsam, ich markiere {amber:Schwachstellen} und flicke dich zusammen.`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `Du hast es geschafft, ${call}! [short] Bleib wachsam, ich markiere Schwachstellen und flicke dich zusammen.`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `Hat ja lange genug gedauert, ${call}. Bleib dicht dran, ich decke deine Flanken.`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `Hat ja lange genug gedauert, ${call}. [short] Bleib dicht dran, ich decke deine Flanken.`,
        ),
      titleBadge: 'SZENE 07 // B2 01 FRACHTPLATTFORM',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        'Mein Bein steckt fest! Zerstöre diesen leuchtend {crimson:roten Knoten} am Tentakel!',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        'Mein Bein steckt fest! [short] Zerstöre diesen leuchtend roten Knoten am Tentakel!',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:Neutralisator} eingerastet! Kernspülung aktiv, halte dieses Deck!',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        'Neutralisator eingerastet! [short] Kernspülung aktiv, halte dieses Deck!',
      ),
      coreLockHud:
        'KRYONEUTRALISATOR VERRIEGELT // EISIGE FROSTWELLEN BREITEN SICH AUS!',
      titleBadge: 'SZENE 08 // B2 13 BIOREAKTORKERN',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        'Seine Schale bricht endlich! Beenden wir das vor {crimson:Mitternacht}!',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        'Seine Schale bricht endlich! [short] Beenden wir das vor Mitternacht!',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        'Das {cyan:Kryogas} hat seine Panzerung gesprengt! Endstation, Großer!',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        'Das Kryogas hat seine Panzerung gesprengt! [short] Endstation, Großer!',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        'Seine Schale ist nicht gefroren! Halte das Aufzugsdeck bis zum Durchbruch!',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        'Seine Schale ist nicht gefroren! [short] Halte das Aufzugsdeck bis zum Durchbruch!',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        'Sein Panzer {amber:regeneriert} immer noch! Überlebe den Aufstieg bis oben!',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        'Sein Panzer regeneriert immer noch! [short] Überlebe den Aufstieg bis oben!',
      ),
      hudBanner:
        'LASTENAUFZUG STEIGT AUF // APEX STAMM NÄHERT SICH VON OBEN!',
      titleBadge: 'SZENE 09 // B2 15 LASTENAUFZUG',
    },
    b1AirlockBulkhead: {
      elenaRoute: 'Die Tür klemmt, Doktor! Gehen Sie weiter, runter nach B2!',
      vanceRoute: 'Vance, das Schott fällt! Bleib nicht wegen mir stehen, geh nach B2 und stopp Sterling!',
      titleBadge: 'SCHLEUSE B1 // DEKON TRENNWAND',
    },
    b1AirlockTrust: {
      vanceRoute: [
        'Du hättest diese Tür nicht öffnen müssen… die meisten Kerle in deiner Uniform hätten mich zurückgelassen.',
        'Mein Bruder Daniel war in Sektor Vier, als die Sirenen losgingen. Ich lasse niemanden mehr zurück, Elena. Bleib dicht dran.',
      ],
      elenaRoute: [
        'Dachte, das war es da drin. Du hast Mut für einen Laborkittel, Doktor.',
        'Nenn mich Elena. Und das Ding, das uns hier unten jagt, war mein Mentor, Julian Thorne… ich renne nicht weg, bevor wir das bereinigt haben.',
      ],
      titleBadge: 'B1 05 DEKONSCHLEUSE // VERTRAUEN GEWONNEN',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `Lauf zum Lastenaufzug B2, ${callName}! Er sieht nichts im Dampf, los!`,
      vanceRoute: (callName) =>
        `Renn zum Lastenaufzug B2, ${callName}! Ich habe die Dampfleitung gesprengt, beweg dich!`,
      titleBadge: 'SZENE B1 12 // DAMPFLEITUNG ABLENKUNG',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `Zahnrad ist verkeilt, ${call}! Sofort rüber, schau nicht zurück!`,
      vanceRoute: (call) =>
        `Die Brücke ist verriegelt… ich schaffe den Sprung nicht, ${call}. Vollende den Neutralisator!`,
      titleBadge: 'SZENE B2 07 // ZUGBRÜCKEN SPERRE',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `Mach das Biest auf dem Aufzug fertig, ${call}! Beweg dich!`,
      vanceRoute: (call) =>
        `Ab zum Lastenaufzug, ${call}! Ich verriegle die Kerntür von innen!`,
      titleBadge: 'SZENE B2 13 // KÜHLVENTIL VERSIEGELUNG',
    },
    b214Pact: {
      elenaRoute:
        'Die Uhr steht fast auf Null, Elena. Was auch immer in diesem Schacht wartet, bleib in meinem Rücken. Wir gehen hier zusammen raus.',
      vanceRoute:
        'Der Kern ist gespült und wir haben alles, was Sterling verbergen wollte, Marcus. Eine letzte Fahrt nach oben. Wag es ja nicht, jetzt leichtsinnig zu werden.',
      titleBadge: 'B2 14 VORHALLE // PAKT VOR DEM AUFZUG',
    },
    b208FrozenCorporal: {
      blackBox: 'Schottüberbrückung gesperrt! Haltet die Kryotüren dicht, lasst sie nicht zum Aufzug!',
      elenaLine:
        'Für Daniel, Immer, Sarah und Lily… Er hat den Anbau von innen verriegelt, damit sie den Aufzug nicht erreichen. Ruhe sanft, Korporal. Ich sorge dafür, dass sie die Wahrheit erfahren.',
      vanceLine:
        'Konnte mich nicht einmal verabschieden… hast einfach die Tür gehalten, bis dich die Kälte holte. Ich habe das Medaillon, Danny. Sarah und Lily werden erfahren, was du getan hast.',
      partnerAfterElena: 'Danke, Elena… Bringen wir das für ihn zu Ende.',
      partnerAfterVance:
        'Er hat den Anbau von innen versiegelt, damit sie nicht zum Aufzug gelangen, Marcus. Ich schwöre, wir bringen Sarah und Lily die Wahrheit.',
      titleBadge: 'B2 08 EISIGER ANBAU // KORPORAL DANIEL VANCE',
    },
    b204StageOnePurge: {
      terminal: 'Erregerkanister Phase Eins gesäubert. Reiner Kryo Neutralisator Katalysator synthetisiert.',
      elenaLine:
        'Mein Name stand auf der Formel, mit der alles begann… jetzt wird sie es beenden.',
      vanceLine:
        'Rostovas Privattresor… sie hat ihre eigenen Proben verbrannt und den Neutralisator bereitgestellt. Sie wollte das vom ersten Tag an aufhalten.',
      partnerAfterElena:
        'Du bist geblieben, um Sterlings Dreck wegzuräumen, statt zu fliehen, Elena. Bringen wir den Katalysator zum Kern.',
      partnerAfterVance:
        'Danke für dein Vertrauen, Marcus. Injizieren wir den Kern und beenden, was Julian begann.',
      titleBadge: 'B2 04 KRYOARCHIV // PHASE EINS SÄUBERUNG',
    },
    defeat2c: {
      titleBadge: 'B2 // PARTNER AM BODEN',
      elenaCoverBurst:
        'Ich habe sie zurückgedrängt, gehen Sie weiter! Ich schaffe es zum Schacht!',
      vanceCoverBurst:
        'Bleib nicht stehen, weiter vor! Ich halte dir den Rücken frei!',
      vanceReaction:
        'Elena… ich übernehme ab hier. Wir sehen uns am Aufzug.',
      elenaReaction:
        'Marcus… halt durch. Ich bringe das zu Ende und hole dich raus.',
    },
    partnerCallNames: {
      elenaTrust: 'Elena',
      elenaGuarded: 'Rostova',
      elenaDoc: 'Doktor',
      vanceTrust: 'Marcus',
      vanceGuarded: 'Vance',
    },
    introChoices: {
      vanceBreach: 'Der Außenring am Haupttor ist gefallen, Hale, die Belegschaft ist zu Bio Husks mutiert! [short] Ich rücke in The Cradle vor, um Daniel zu finden und die Extraktion zu sichern.',
      elenaBreach: 'Doktor Elena Rostova, Kryotrakt! Ich habe bei den Pflanzkübeln das 94.8 MHz Funkgerät eines gefallenen Wächters aus Sektor Vier aufgehoben, wo Korporal Daniel Vance uns die Tür aufgehalten hat. [short] Ich gehe mit meinem Laborausweis und Bioscanner Richtung Atrium.',
      vanceExtraction: 'Das Südtor ist lichtbogenverschweißt, Hale! [short] Gib mir eine Schemaroute zur Extraktion vor Stunde Null.',
      elenaExtraction: 'Doktor Elena Rostova, Kryotrakt! Nach dem Sturz aus dem Gewächshausschacht fand ich das 94.8 MHz Funkgerät eines Wächters. [short] Quarantäneschotts haben das Biolabor versiegelt, geben Sie mir einen Weg aus The Cradle vor Stunde Null.',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: 'GEBORGEN: GESPRUNGENER DIENSTAUSWEIS',
      bannerDetail: 'Cpl. D. Vance // Sicherheit Sektor Vier',
      voice: 'Sektor Vier… genau durch das Namensschild gesprungen. Den hat er nicht aus Versehen verloren.',
    },
    f105VisorElena: {
      bannerTitle: 'GEBORGEN: ZERSPLITTERTES VISIER',
      bannerDetail: 'Taktikfunk Sektor 4 // Cpl. D. Vance am Riemen',
      voice: 'Korporal Daniel Vance… oh Gott, das Visier ist zertrümmert. Warum haben Sicherheitstrupps im Gewächshaus gekämpft?',
    },
    f107TrialVance:
      'Doktor Elena Rostova… ihr Freigabestempel prangt auf jedem einzelnen Biowaffenprotokoll hier. Entweder steckt sie mit drin, oder Sterling hat sie ans Messer geliefert.',
    f107TrialElena:
      'Nein, warten Sie… das ist mein Chargencode. Meine Signatur. Sie haben meine Geweberegenerationsarbeit genommen und ohne mein Wissen an Menschen getestet…',
    b108BarricadeVance:
      'Drei leere Magazine in einem engen Bogen… und Lilys Geburtstagsfoto. Halte durch, Danny. Ich habe Sarah versprochen, dich nach Hause zu bringen.',
    b108BarricadeElena:
      'Er hat diesen Flur ganz allein gehalten, damit mein Team die untere Tür versiegeln konnte… ich bin Chemikerin, ich wollte nie, dass jemand für meine Forschung stirbt.',
    b110DiagnosticVance:
      'Thorne hat sich absichtlich in dieses Ding verwandelt, nur um B1 abzuriegeln… der alte Mann wollte den Ausbruch einsperren.',
    b110DiagnosticElena:
      'Julian… dein Puls schoss kurz vor der Breche hoch. Du hast es dir nur gespritzt, um Sterlings Stoßtrupp aus meinem Tresor herauszuhalten.',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Fast leer. Ruhige Hände, Elena… jeder Treffer muss sitzen.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Noch drei Schuss… billige Konzernschlösser und nie genug Messing.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Julians Nervensystem übersteuert den Begrenzer völlig… nicht frontal gegen ihn kämpfen.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Dieses Neuralhalsband feuert alle paar Sekunden… bleib aus seiner Sichtlinie.',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Dieser Temperatursturz ist kein Stromausfall… jemand hat die Kryoleitungen manuell umgeleitet.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Das Schott ist von innen verbogen. Irgendetwas Schweres wollte raus… und mein Atem beschlägt schon die Visierung.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Puls stabilisiert sich. Einfach weitergehen.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Zu alt für solche Überstunden… weiter in Bewegung bleiben.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: 'Wir haben Sterlings Hauptbuch schon, Elena. Jede Minute hier unten frisst unsere Aufstiegsreserve.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: 'Wenn ich diesen Reaktor unversiegelt lasse, Marcus, strömt der Erreger um Mitternacht ins Meer. Lauf weiter.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: 'Wir verbrennen hier unten wertvolle Zeit, Elena. Die Säuberungsuhr wartet nicht auf dein Labor.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Wenn ich diesen Kern nicht zuerst neutralisiere, Marcus, verlässt nichts diese Insel lebend. Geh weiter.',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: 'Nicht übel für einen Laborkittel. Bist nicht erstarrt.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Ich bin Kryogenetikerin, Marcus. Zu erstarren ist das Einzige, was ich nie tue.',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: 'Danke, dass du das Medaillon genommen hast, Elena. Sarah verdient die Wahrheit.',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: 'Er hat meinem Team genug Zeit erkauft, B1 zu versiegeln, Marcus. Wir vergeuden das nicht.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: 'Die Probe… darf nicht zulassen, dass Aegis… sie begräbt…',
    vanceBeat1: 'Nein… nicht so… Hale, schnapp dir die Daten…',
    elenaBeat2: 'Elena, melden Sie sich! Doktor Rostova, hören Sie mich? Nulllinie!',
    vanceBeat2: 'Vance? Vance, antworte! Komm rein! Signal verloren!',
    zeroHourAi:
      'Chronometer auf Stunde Null: 00:00:00 Mitternacht. [beat] Leite vollständige thermische Sterilisation in The Cradle ein. [short] Alle biologischen Signaturen getilgt.',
    wardenAi: 'Bio Warden Direktive erfüllt. [beat] Signal verloren… Eindringling terminiert.',
    apexAi: 'Apex Eindämmungsexemplar aktiv. [beat] Signal verloren… Vitalwerte auf Null.',
    deepAi: 'Biologische Bedrohung neutralisiert. [beat] Signal verloren… Eindämmung aufrechterhalten.',
    causeLabels: {
      bio_husk: 'BIO HUSK (MUTIERTER SCHLURFER)',
      blind_crawler: 'BLINDER KRIECHER (AKUSTIK HINTERHALT)',
      acid_spitter: 'SÄURESPUCKER (ÄTZENDES BIOGIFT)',
      armored_riot_husk: 'GEPANZERTER RIOT HUSK (SCHILDSCHLAG)',
      bio_warden: 'DER BIO WARDEN (VERFOLGER)',
      boss: 'SUBJEKT 04: DER GOLIATH',
      hydra: 'DIE BOTANISCHE HYDRA (ÄTZENDES APEX)',
      apex: 'APEX BIO WARDEN (ENTFESSELT)',
      zero_hour: 'SCHLECHTES ENDE C // 00:00:00 STUNDE NULL SÄUBERUNG',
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
        ? 'Mit dem gravierten Messing Familienmedaillon aus B2 08 erhält Korporal Daniel Vance volle militärische Rehabilitierung, während Medaillon und Hinterbliebenenrente direkt an Sarah und Lily Vance übergeben werden.'
        : isElena
          ? 'In Unterebene B2 verblieben der erfrorene Korporal aus Sektor 4 in B2 08 und sein persönliches Andenken hinter dem versiegelten Thermoanbau.'
          : 'Zurückgelassen im gefrorenen Anbau B2 08 konnte Daniel Vances Messing Familienmedaillon nicht zu Sarah und Lily Vance heimkehren.';
      const driveClause = whistleblowerDriveRecovered
        ? 'Zugleich legt Dr. Elena Rostovas verschlüsseltes Aegis Whistleblower Laufwerk aus B2 04 vor offenem Gericht Direktor Sterlings gefälschte Testfreigaben offen und stellt Elenas wissenschaftlichen Ruf vollständig wieder her.'
        : 'Da das Aegis Whistleblower Laufwerk im Kryoarchivtresor B2 04 zurückblieb, bleiben Sterlings gefälschte Unterschriften auf den Phase Eins Studien in geheimen Prozessen vergraben.';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return 'Bevor die thermische Mitternachtssäuberung den Funk unterbrach, fing Overlord Hales letzter 94.8 MHz Impuls Daniel Vances Blackbox Dienstakte zusammen mit Elenas Whistleblower Laufwerk auf und übermittelte Daniels Rehabilitierung an Sarah und Lily sowie Sterlings Fälschungen.';
    }
    if (danielLocketRecovered) {
      return 'Bevor die Mitternachtssäuberung Sektor 09 verschlang, extrahierte Overlord Hales letzter 94.8 MHz Impuls Daniel Vances Blackbox Akte für Sarah und Lily, während das Whistleblower Laufwerk in B2 04 ungeborgen blieb.';
    }
    if (whistleblowerDriveRecovered) {
      return 'Bevor die Mitternachtssäuberung Sektor 09 verschlang, lud Overlord Hales letzter 94.8 MHz Impuls das Whistleblower Laufwerk hoch, um Sterlings Fälschungen aufzudecken, doch Daniel Vances Medaillon verblieb in B2 08.';
    }
    return 'Bevor die Mitternachtssäuberung den 94.8 MHz Träger kappte, konnte Overlord Hales Relais nur Teiltelemetrie sichern: Sowohl Daniel Vances Messingmedaillon in B2 08 als auch Elenas Whistleblower Laufwerk in B2 04 blieben in Sektor 09 zurück.';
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
            'KOORDINATEN 78.4°N, 14.2°O BESTÄTIGT // SUBGLAZIALE SCHWESTERANLAGE: SITE 10',
          chronicleParagraphs: isElena
            ? [
                'Als die Frachtplattform B2 15 in den Küstensturm stößt, ziehen sich Dr. Elena Rostova und Agent Marcus Vance in einen gekaperten Aegis Hubschrauber, Sekunden bevor Thermitladungen The Cradle ins Meer stürzen.',
                'Nachdem alle 30 Geheimakten mit dem B2 12 Hauptbuch abgeglichen sind, fängt Dr. Rostovas Bioscanner einen letzten Richtstrahl des sterbenden Reaktors auf: achtundvierzig aktive Bioreaktoren fahren bereits unter dem Polareis bei Site 10 hoch.',
                'Keiner der beiden nimmt Kurs auf einen sicheren Hafen. Mit Beweisen für die Verbrechen des Vorstands und Korporal Daniel Vances Marke steuern Elena und Marcus in den Nordsturm und programmieren 78.4°N, 14.2°O ein, um Site 10 an der Wurzel auszulöschen.',
              ]
            : [
                'Auf das sturmgepeitschte Küsten Helideck stürmend kapern Marcus Vance und Dr. Elena Rostova einen abfliegenden Aegis Hubschrauber, während Sprengladungen The Cradle in den Atlantik versenken.',
                'In der Kabine verbindet Elena das B2 12 Hauptbuch mit ihrem entschlüsselten 30 Akten Alptraumarchiv und fängt AEGIS COREs letztes 94.8 MHz Signal an eine Schwesteranlage unterm Nordeis auf: Subglazial Site 10 mit achtundvierzig erwachten Bioreaktoren.',
                'Neben Daniels geborgener Marke prüft Vance seine Ersatzmagazine, blickt zu Rostova und dreht den Hubschrauber nach Norden in den Sturm. Stunde Null endete nicht in The Cradle, und Site 10 wird sie nicht kommen sehen.',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: '94.8 MHz RICHTSTRAHL ABGEFANGEN // URSPRUNG: B2 ARCHIV',
              script:
                'Apex Bio Warden terminiert. [short] Sende Kampfmodell Omega Telemetrie über Polarrelais an Subglaziale Schwesteranlage: {crimson:Site 10, Koordinaten 78.4 Nord, 14.2 Ost}.',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `KOOPERATIVE EXTRAKTION // ${partnerFullName}`,
              script: isElena
                ? 'Wir haben das {amber:Hauptbuch} und alle dreißig Geheimakten, Doktor, und schau dir diese Radarspitze an! [short] Achtundvierzig aktive Kerne unter dem Polargletscher bei {cyan:Site 10}!'
                : 'Marcus, das {amber:Hauptbuch} hat alle dreißig Akten entschlüsselt! [short] AEGIS CORE hat gerade achtundvierzig Bioreaktoren unterm Polareis bei {cyan:Site 10} angepingt!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'WAHRER KOOPERATIVER EPILOG // KURS: 78.4°N, 14.2°O',
              script: isElena
                ? 'Commander Hale dachte, The Cradle sei das ganze Projekt. [short] Halte Kurs auf {cyan:78.4 Nord}, Marcus, wir beenden Site 10 gemeinsam.'
                : 'Daniel starb bei dem Versuch, uns vor ihnen zu warnen, Elena. [short] Setz {cyan:78.4 Nord} fest, Aegis Vanguard hat kein Versteck mehr.',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            'SOLO ALPTRAUMDOSSIER KOMPLETT // EINSAMER AGENT JAGT POLAR SITE 10',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Humpelnd verlässt Dr. Elena Rostova die Frachtplattform B2 15 in eisigen Küstenregen, während ein verwundeter Marcus Vance getrennt im Beiboot unter 94.8 MHz Schutz ablegt, und umklammert das Hauptbuch samt aller 30 Alptraumakten.'
                  : 'Als einzige Kampfüberlebende von The Cradle tritt Dr. Elena Rostova von der versengten Plattform B2 15 in den peitschenden Regen und presst das B2 12 Hauptbuch sowie alle 30 Geheimakten an ihren zerrissenen Laborkittel.',
                'Während die Gießerei hinter ihr einstürzt, entschlüsselt ihr Bioscanner Dr. Aris Thornes letzte Totmann Chiffre: The Cradle war nur ein Eichungsprüfstand für das subglaziale Site 10 bei 78.4°N, 14.2°O.',
                'Vom regennassen Pier aus sendet sie verschlüsselte Kopien des Hauptbuchs an internationale Gerichte und verschwindet im Morgennebel, bewaffnet mit jeder Formel zur Zerschlagung von Site 10.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Auf das regenpeitschende Küstenpier tretend, während eine verwundete Dr. Elena Rostova separat über 94.8 MHz südwärts evakuiert, trägt Marcus Vance das B2 12 Hauptbuch und alle 30 Akten aus dem Inferno.'
                  : 'Allein auf das sturmgepeitschte Pier tretend, während Sprengladungen The Cradle hinter ihm begraben, steht Marcus Vance als einziger Überlebender mit dem B2 12 Hauptbuch und allen 30 Alptraumdossiers da.',
                'Auf seinem Taktikpad blinkt das abgefangene Polarrelais von AEGIS CORE: achtundvierzig Schwester Bioreaktoren erwachen unterm Eis bei Site 10 (78.4°N, 14.2°O).',
                'Nachdem er das Hauptbuch im Namen von Korporal Daniel Vance an weltweite Aufsichtskanäle gefunkt hat, lädt Marcus ein frisches Magazin durch und verschwindet in den Nordsturm, um Site 10 allein zu jagen.',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: 'TOTMANN CHIFFRE ENTSPERRT // 30 / 30 ALPTRAUMDOSSIER',
              script:
                'Wenn Sie alle dreißig Berichte und das Hauptbuch geborgen haben, hören Sie genau zu. [beat] The Cradle war nur ein Testfeld, achtundvierzig aktive Bioreaktoren warten unterm Eis bei {crimson:Site 10, 78.4 Nord}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'WAHRER SOLO EPILOG // GEIST VON THE CRADLE',
              script: isElena
                ? 'Das {amber:Hauptbuch} geht an die ganze Welt hinaus, und {cyan:Site 10} leuchtet auf meinem Scanner. [short] Aegis Vanguard hat diesen Alptraum erschaffen, ich beende ihn selbst.'
                : 'Das {amber:Hauptbuch} ging gerade über jeden Nachrichtenticker, Hale. [short] Koordinaten {cyan:78.4 Nord} stehen fest, ich komme nach Site 10.',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline:
            'MORGENROT ÜBER DEM PIER // BEIDE AGENTEN ENTKOMMEN LEBEND MIT DEM HAUPTBUCH',
          chronicleParagraphs: [
            'Kaltes goldenes Sonnenlicht bricht am Atlantikhorizont an, als Marcus Vance und Dr. Elena Rostova vom Lastenaufzug B2 15 auf das Holzpier treten und die gefrorenen Ruinen von The Cradle qualmend hinter sich lassen.',
            'Da der Mutterstamm vom Kryoneutralisator dauerhaft gestoppt und das B2 12 Hauptbuch unversehrt ist, senden beide über Satellit unwiderlegbare Beweise für Aegis Vanguards illegale Menschenversuche, ehe Räumhubschrauber starten können.',
            'Bis zum Mittag durchsuchen Haftbefehle den Konzernturm von Aegis Vanguard, während Commander R. Hale in Gewahrsam landet: zwei Zeugen Seite an Seite im Tageslicht mit einer unumstößlichen Wahrheit.',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `KOOPERATIVE MORGENEXTRAKTION // ${partnerFullName}`,
              script: isElena
                ? 'Die Sonne geht über dem Pier auf, Doktor, und das {amber:Necrogenesis Hauptbuch} steht bei achtundneunzig… einhundert Prozent hochgeladen!'
                : 'Sonnenaufgang über dem Wasser, Marcus, und das {amber:Necrogenesis Hauptbuch} wurde gerade an jede internationale Redaktion gesendet!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'GUTES KOOP ENDE // AEGIS VANGUARD ENTLARVT',
              script: isElena
                ? 'Julian Thorne und Daniel Vance werden nicht in einer Vertuschung begraben. [short] Wir haben es gemeinsam rausgeschafft, Marcus, und die Welt kennt endlich die Wahrheit.'
                : 'Kein Räumtrupp wischt das jetzt noch weg, Doktor. [short] Zwei Überlebende, eine Wahrheit, wir haben es wirklich geschafft.',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline:
            'EINZIGER ZEUGE BEI TAGESANBRUCH // HAUPTBUCH ALLEIN GESENDET',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Blasser Morgennebel zieht über das Pier, als Dr. Elena Rostova aus Schacht B2 15 tritt und auf 94.8 MHz Kontakt zu einem verwundeten Marcus Vance aufnimmt, der durch den Kanal B2 03 entkam.'
                  : 'Blasser Morgennebel treibt über das stille Pier, als Dr. Elena Rostova allein vom Lastenaufzug B2 15 schreitet, einzige Überlebende aus dem tiefsten Stockwerk von The Cradle.',
                'Zerschunden und erschöpft presst sie das unzensierte B2 12 Hauptbuch an sich. Auf einem rostigen Poller richtet sie ihren Sender aus und funkt jeden Eintrag an internationale Bioethik Gerichte.',
                'Binnen Stunden stürzt Aegis Vanguards Aktie ab, als Bundesmarshals das Hauptquartier stürmen: Die Aussage einer unbeugsamen Wissenschaftlerin brachte ein Imperium zu Fall.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Graugoldene Dämmerung bricht über dem Pier an, als Marcus Vance von B2 15 tritt und auf 94.8 MHz ein erleichtertes Lebenszeichen der verwundeten Dr. Elena Rostova weiter südlich empfängt.'
                  : 'Graugoldene Dämmerung bricht über dem Pier an, als Marcus Vance allein von B2 15 geht, mit der blutigen Marke seines Bruders Daniel und dem B2 12 Hauptbuch.',
                'Während der Mutterstamm unter hunderten Tonnen Fels vereist liegt, speist Vance sein Funkgerät in offene Küstennotfrequenzen ein und sendet das gesamte Aegis Hauptbuch ungekürzt.',
                'Als entbehrlicher Aufräumer hineingeschickt, geht Marcus Vance als einziger Zeuge in den Morgennebel, der den Vorstand von Aegis Vanguard zu Asche verbrannte.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'GUTES SOLO ENDE // EINSAMER ZEUGE AM MORGEN',
              script: isElena
                ? 'Der Kern ist fest gefroren, und das {amber:Hauptbuch} sendet auf jedem offenen Kanal. [short] Es hat fast alles gekostet, aber Aegis Vanguard wird für The Cradle büßen.'
                : 'Haben mich reingeschickt, um ihren Dreck aufzuwischen… [short] Stattdessen ging das {amber:Hauptbuch} gerade weltweit raus. Ruhe sanft, Daniel, es ist vollbracht.',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline:
            'IM GEDENKEN AN EINEN GEFALLENEN PARTNER // DIE MIT DEM LEBEN ERKAUFTE WAHRHEIT',
          chronicleParagraphs: isElena
            ? [
                'Purpurrotes Morgenlicht ergießt sich über die Atlantikwellen, als Dr. Elena Rostova allein am Rand des Piers kniet und Marcus Vances versengtes Taktikabzeichen neben ihr Sendeterminal legt.',
                'Unten in Unterebene B2 opferte Marcus sein Leben im Kampf gegen das Grauen, damit Elena den Mutterstamm einfrieren und das B2 12 Hauptbuch hinaufbringen konnte.',
                'Als der Balken hundert Prozent erreicht und Weltmedien die Geschichte von The Cradle melden, flüstert Elena über die Morgenflut ein Gelübde: Weder Marcus noch Daniel Vance werden je vergessen.',
              ]
            : [
                'Purpurrotes Morgenlicht überzieht das Pier, als Marcus Vance Dr. Elena Rostovas gesprungenen Laborausweis neben seinen taktischen Funksender legt.',
                'Tief in Unterebene B2 opferte Elena ihr eigenes Fluchtfenster, um Marcus die Sekunden zu erkaufen, den Reaktor einzufrieren und mit dem B2 12 Hauptbuch zu entkommen.',
                'Während der Upload auf internationalen Pressesatelliten hundert Prozent erreicht, salutiert Vance schweigend Richtung qualmendes Kap. Ihr Leben kaufte die Wahrheit, und Aegis Vanguard fällt noch vor Sonnenuntergang.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `HELDENOPFER EPILOG // ZU EHREN VON ${partnerFullName}`,
              script: isElena
                ? 'Du hast in Unterebene B2 die Stellung gehalten, damit ich nach oben komme, Marcus. [beat] Das {amber:Necrogenesis Hauptbuch} ist weltweit live, Versprechen gehalten.'
                : 'Du hast mir die Lücke erkauft, Stunde Null zu beenden, Elena. [beat] Dein {amber:Hauptbuch} hat jeden Namen im Vorstand von Aegis Vanguard entlarvt, Versprechen gehalten.',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline:
            'ÜBERLEBT OHNE B2 12 BEWEISE // AEGIS VANGUARD BEGRÄBT THE CRADLE IN ASCHE',
          chronicleParagraphs: [
            'Dr. Elena Rostova und Marcus Vance entkommen der Küstengießerei lebend, nachdem sie den Kern eingefroren und den Apex Bio Warden zerschmettert haben, stehen jedoch mit leeren Händen ohne das B2 12 Hauptbuch da.',
            'Binnen vierzig Minuten kreisen schwarze unmarkierte Aegis Hubschrauber über der Landzunge, löschen alle Server Backups und erklären das Desaster zum versehentlichen Industriebrand.',
            'Lebend aber ohne kryptographische Beweise blicken sie über die Bucht, während graue Asche aufs Wasser sinkt, wissend, dass die Drahtzieher längst ihre nächste Geheimanlage finanzieren.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'AEGIS MEDIENKONTROLLE // AKTE VERSIEGELT',
              script:
                'Alle optischen Laufwerke in B2 12 wurden von Räumtrupps verbrannt. [short] Offizielle Pressemitteilung bleibt: {amber:versehentlicher Lösungsmittelbrand, keinerlei biologische Beteiligung}.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'BITTERES ÜBERLEBEN // ASCHE OHNE BEWEISE',
              script: isElena
                ? 'Wir haben die Nacht überlebt und den Erreger gestoppt… [beat] aber ohne das {crimson:B2 12 Hauptbuch} hat Aegis Vanguard jedes Verbrechen unter Asche begraben.'
                : 'Wir atmen noch da draußen, Doktor… [beat] aber ohne dieses {crimson:Hauptbuch} aus B2 12 kommen Hale und sein Vorstand sauber davon.',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline:
            'B2 13 NICHT NEUTRALISIERT // ERREGER BRICHT DURCH UND LÖST LUFTANGRIFF AUS',
          chronicleParagraphs: [
            'Nach gewaltsamem Öffnen der Oberflächentüren von B2 15 ohne Injektion des Kryoneutralisators in B2 13 schießt ein Geysir karminsmaragdener Mutterstamm Sporen aus dem Aufzugsschacht hinter dem Überlebenden empor!',
            'Ungebremst sprengt der brodelnde Bioreaktor das Dach der Küstengießerei und zwingt das Overlord Kommando, Operation Ausbrennen mit voller Stärke zu befehlen.',
            'Höhenkampfjets heulen aus den Wolken herab und verwandeln Pier, Gießerei und Küstenlinie in einen Napalm Feuersturm unter heulenden Sirenen.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'CODE OMEGA BRUCH // B2 13 MUTTERSTAMM UNNEUTRALISIERT!',
              script:
                'Kritischer Alarm: Bioreaktor B2 13 wurde niemals kryoneutralisiert! [short] {crimson:Unkontrollierte Sporenwolke Stamm 09 durchbricht Oberflächenschacht}!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'OPERATION AUSBRENNEN // LUFTSCHLAG FREIGEGEBEN',
              script:
                'Der Erreger hat das Hallendach durchbrochen! [beat] Alle Jagdstaffeln, Waffen frei: {crimson:bombardiert das gesamte Küstenpier und die Anlage bis auf den Grundfels}!',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline:
            'KEIN PARTNER, KEIN HAUPTBUCH // HINTERHALT DURCH RÄUMTRUPP AM NEBELPIER',
          chronicleParagraphs: [
            'Der Überlebende stolpert vom Lastenaufzug B2 15 in erstickenden Küstennebel, allein, ohne Rückendeckung und ohne B2 12 Hauptbuch als Lebensversicherung.',
            'Auf halbem Weg über das glitschige Holzpier zerschneiden sechs rote Laserpunkte schallgedämpfter Maschinenpistolen den Dunst, als ein Räumkommando von Aegis Vanguard aus dem Schatten tritt.',
            'Ohne überlebenden Zeugen und ohne automatisches Archiv befiehlt Overlord 01, den letzten losen Faden von The Cradle im dunklen Wasser auszulöschen.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // RÄUMTRUPP AM PIERPERIMETER',
              script: isElena
                ? 'Gute Arbeit beim Einfrieren des Reaktors für uns, Doktor Rostova. [beat] Schade, dass Sie {crimson:allein und ohne das B2 12 Hauptbuch} heraufkamen. [short] Trupp Alpha, Akte schließen.'
                : 'Danke für das Neutralisieren des Kerns, Vance. [beat] Zu dumm, dass du {crimson:allein und ohne B2 12 Druckmittel} aufgetaucht bist. [short] Räumtrupp Alpha, letzten Zeugen tilgen.',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline:
            '00:00:00 MITTERNACHT UHR ABGELAUFEN // VOLLE THERMISCHE STERILISATION',
          chronicleParagraphs: [
            'In jedem Gang von The Cradle springen die digitalen Wanduhren gleichzeitig von 23:59:59 auf ein blutrot blinkendes 00:00:00 MITTERNACHT.',
            'Tief unter Unterebene B2 löst AEGIS CORE alle Sperren und zündet die anlagenweite Stunde Null Thermische Sterilisation: eine dreitausend Grad heiße Plasmawelle tost durch jeden Schacht von B2 bis 1F.',
            'Nach Mitternacht im Labyrinth gefangen werden der Agent, jedes Exemplar und jedes Geheimnis von Projekt Necrogenesis unter dem Küstenfels zu stillem Glas geschmolzen.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'CHRONOMETER 00:00:00 MITTERNACHT // STUNDE NULL LÄUFT',
              script:
                'Anlagenchronometer hat {crimson:00:00:00 Mitternacht} erreicht. [short] Vollständige thermische Sterilisation Stunde Null über alle vierzig Sektoren von The Cradle wird ausgeführt.',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // SIGNAL IN HITZEWELLE VERLOREN',
              script:
                'Stunde Null hat gerade gezündet… Kerntemperatur übersteigt dreitausend Grad. [beat] Alle Untergrund Transponder sind tot. The Cradle existiert nicht mehr.',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline:
            'PFOTENKLAPPE GEÖFFNET // EINHEIT BRAVER JUNGE 09 STEUERTE ALLES!',
          chronicleParagraphs: [
            'Beim Drehen des warmen Angelaufenen Knochenschlüssels in der geheimen Pfotenklappe hinter dem Serverrack B2 12 rechnet der Agent mit einer Biowaffenkammer und findet stattdessen eine gemütliche Neon Kabine!',
            'Auf einem Drehstuhl mit winziger Sonnenbrille und taktischen DJ Kopfhörern sitzt ein flauschiger Shiba Inu und reißt an zwei Hebeln, die den Bio Warden nur dirigierten, um seinen warmen Napf Trockenfutter in der 1F 02 Mikrowelle zu schützen!',
            'Nach diplomatischem Bauchkraulen fahren Agent und Generaldirektor Shiba gemütlich im Chefaufzug nach oben, während Commander Hale sprachlos den Luftschlag abbricht.',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'ENDE 10 / 12 // HINTER DER B2 12 ARCHIVKONSOLE',
              script: isElena
                ? 'Moment… hinter der Luke im B2 12 Datenarchiv… [short] ein Shiba Inu mit winziger Sonnenbrille hat die ganze Zeit die Hebel des Bio Warden gezogen?!'
                : 'Feuer einstellen! Hinter dem B2 12 Serverrack… [short] ein Shiba Inu mit Taktik Kopfhörern hat den Bio Warden gesteuert?!',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'BONE OS v9.0 // GENERALDIREKTOR SHIBA [WUFF!]',
              script:
                'Wau! Wuff wuff! [short] Übersetzung: {amber:Alle schweren Stampfschritte waren streng kalibriert, um mein warmes Mikrowellenfutter zu beschützen}! [beat] Bauchkraulen akzeptiert!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // OVERLORD VÖLLIG FASSUNGSLOS',
              script:
                'Zentrale, Operation Ausbrennen sofort abbrechen… [short] {cyan:Generaldirektor Shiba} steht im Rang über dem gesamten Vorstand!',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline:
            '3 STERNENKONDENSATOREN AUSGERICHTET // AN BORD VON SITE 99 GEBEAMT!',
          chronicleParagraphs: [
            'Als alle drei Leuchtenden Sternenkondensatoren (vom Farn in 1F 05, Schubfach neun der Leichenhalle B1 06 und dem vereisten Schacht in B2 08) unterm Atrium Glasdach 1F 04 ausgerichtet sind, durchstößt ein cyanfarbener Strahl auf 99.9 MHz die Wolken!',
            'Eine verchromte fliegende Untertasse der Neunziger senkt sich über das zerbrochene Glasdach, taucht das Atrium in schwereloses Smaragdlicht und hebt Elena, Marcus Vance und einen verdutzt winkenden Bio Warden empor.',
            'Sofort wird ein interstellarer Waffenstillstand ausgerufen, während alle drei zum VIP Galaxisflug in das Site 99 Mutterschiff schweben.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'UNTERBAND 99.9 MHz // SITE 99 TRAKTORSTRAHL',
              script:
                'Grüße, Erdlinge von The Cradle! [short] Beame {cyan:Agent Vance, Doktor Rostova und einen verwirrt winkenden Bio Warden} hoch zur Orbitalstation Site 99!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'ENDE 11 / 12 // INTERSTELLARER WAFFENSTILLSTAND',
              script: isElena
                ? 'Die Schwerkraft ist aus, und der Bio Warden winkt freundlich! [short] Nächster Halt: {violet:Mutterschiff Site 99}!'
                : 'Besser als der Lastenaufzug in B2! [short] Halt deinen Mantel fest, Großer, wir fliegen zu den Sternen!',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline:
            'VIERTE WAND DURCHBROCHEN // MITTERNACHTS PHIN KAFFEE IN EINER REGENNACHT IN HANOI',
          chronicleParagraphs: [
            'Ein Druck auf den leuchtend roten Überbrückungsknopf in Sektor 00 löst die Betonwände von The Cradle auf und zoomt sanft durch einen warmen CRT Monitor auf einen Holztisch in einer verregneten Mitternacht in Hanoi.',
            'Neben der Tastatur tropft ein vietnamesischer Edelstahl Phin Filter langsam dunklen Kaffee über Kondensmilch, während warme Straßenlaternen durch Regentropfen auf der Fensterscheibe schimmern.',
            'Im Backstage Pausenraum hängen der Bio Warden und die Bio Husks ihre Ausweise auf und stoßen mit Kaffeetassen auf Marcus Vance und Dr. Elena Rostova an. Danke fürs Entdecken jedes Geheimnisses von Necrogenesis: Stunde Null! (@2026 Developed by MrLuke1618.)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'ENDE 12 / 12 // KAFFEEPAUSE DES ARCHITEKTEN',
              script:
                'Durchbruch der vierten Wand aktiv! [beat] Zoom heraus aus {cyan:The Cradle} an einen regnerischen Mitternachtstisch in {amber:Hanoi}, mit frischem vietnamesischem Phin Kaffee neben dem CRT Monitor.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'DARSTELLER LOUNGE // FEIERABENDPAUSE',
              script: isElena
                ? 'Schau hinter die Kulissen: Sogar der Bio Warden hat für einen heißen Mitternachtskaffee ausgestempelt! [short] Keine einzige Spore weit und breit.'
                : 'Selbst der Bio Warden macht fünf Minuten Pause für Mitternachtskaffee in Hanoi! [short] Verdient haben wir uns das auch.',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'DANKE FÜRS SPIELEN // @2026 Developed by MrLuke1618.',
              script:
                'Danke, dass du jeden Korridor, jedes Rätsel und jedes Geheimnis von Necrogenesis: Stunde Null gemeistert hast! [beat] {cyan:@2026 Developed by MrLuke1618.}',
            },
          ],
        };
    }
  },
};
