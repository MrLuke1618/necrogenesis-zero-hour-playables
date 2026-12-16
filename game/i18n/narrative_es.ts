import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const ES_NARRATIVE_PACK: LocaleNarrativePack = {
  speakerBadges: {
    HALE: 'OVERLORD 01 // HALE',
    OVERLORD_HALE: 'OVERLORD 01 // HALE',
    ELENA: 'DRA. ROSTOVA',
    ELENA_ROSTOVA: 'DRA. ROSTOVA',
    VANCE: 'MARCUS VANCE',
    MARCUS_VANCE: 'MARCUS VANCE',
    FACILITY_AI: 'IA DE THE CRADLE',
    SYSTEM_TERMINAL: 'IA DE THE CRADLE',
    ARIS_THORNE: 'DR. THORNE',
    CHIEF_KOWALSKI: 'ING. KOWALSKI',
    GUARD_MERCER: 'SEGURIDAD BIO',
    SUIT_BLACK_BOX: 'CAJA NEGRA TRAJE',
    VAULT_TERMINAL: 'TERMINAL BÓVEDA',
    SHIBA_DOG: 'DIRECTOR SHIBA',
    ARCHITECT: 'EL ARQUITECTO',
    SYSTEM: 'THE CRADLE',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Inserción Puerta Sur y Purga de Seis Horas',
      zone: '1F 01 Puerta Sur',
      script: sanitizeDialogueAndHudText(
        'Overlord Uno en nueve cuatro punto ocho, Vance. La marejada acaba de activar las compuertas automáticas del malecón detrás de ti. Tienes hasta medianoche antes de que el sistema térmico vitrifique toda la isla. Sigue avanzando hacia adentro y mantente lejos de las pasarelas abiertas.',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Estática de Transpondedores del Sector Cuatro',
      zone: '1F 05 Invernadero Oeste',
      script: sanitizeDialogueAndHudText(
        'La borrasca golpea duro sobre el arrecife exterior, Vance, apenas copio la portadora de tu traje. Capto pulsos muertos de transpondedor del Sector Cuatro desde el ala del invernadero. Sigue barriendo la cubierta superior y aléjate de las torretas automáticas.',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Cruce de Autorización de Rostova',
      zone: '1F 07 Sala de Triaje Médico',
      script: sanitizeDialogueAndHudText(
        'Espera, Vance. Crucé ese sello de autorización con nuestro manifiesto mar adentro. La Doctora Rostova es la bioquímica criogénica principal de esta instalación secreta, y su llave se usó horas después del cierre de mediodía. O sigue respirando adentro, o Sterling quemó sus credenciales.',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Pico de Señal Biológica en Seguridad',
      zone: '1F 10 Operaciones de Seguridad',
      script: sanitizeDialogueAndHudText(
        'La portadora saltó cuando cayó esa compuerta blindada, Vance. Mi visor térmico captó un segundo latido al otro lado de Seguridad. Si detrás del cristal es Rostova, mantén la guardia alta hasta saber si está limpia, y muévete hacia el pozo del Atrio Principal.',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Descenso del Ascensor Central al Subnivel B1',
      zone: '1F 04 Ascensor del Atrio',
      script: sanitizeDialogueAndHudText(
        'El montacargas central te baja hacia la cubierta de contención inundada, Vance. El hormigón armado y el agua de mar están destrozando la nueve cuatro punto ocho aquí en el barco. Todas las cámaras están muertas bajo la planta principal, así que vigila las esquinas en la oscuridad.',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Pico Térmico y Collar Neural Eléctrico',
      zone: 'Pasillo de Contención B1',
      script: sanitizeDialogueAndHudText(
        'Vance, un pico térmico enorme acaba de iluminar tu pasillo! Sea lo que sea lo que acecha allá abajo, lleva un collar neural activo que suelta arcos cada pocos segundos y rechaza el plomo normal. No intercambies tiros en un pasillo estrecho, rompe línea de visión y sigue moviéndote.',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Señal de Auxilio de la Esclusa Criogénica',
      zone: 'Acceso Esclusa Criogénica B1',
      script: sanitizeDialogueAndHudText(
        'Pulso débil de transpondedor dentro de la esclusa de descontaminación adelante, Vance. Es Rostova en esa frecuencia del laboratorio, y los sellos de presión fallan rápido. Tu decisión, contratista: sácala de esa esclusa o deja el mamparo y empuja hacia las cubiertas inferiores.',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Barco Repetidor Mar Adentro Triangularizado',
      zone: 'Pasillo de Salida B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Escucha bien, Vance. La borrasca despejó lo justo para que el radar costero de Aegis triangulara mi barco repetidor. Puedo mantener nueve cuatro punto ocho abierta hasta medianoche, ni un segundo más antes de que su interferencia nos deje a oscuras. No te atasques en B1.',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Entrada al Ala Criogénica del Subnivel B2',
      zone: 'B2 01 Entrada Subnivel B2',
      script: sanitizeDialogueAndHudText(
        'La roca profunda está cortando mi antena marina hasta dejarla en pura estática, Vance. Líneas bajo cero cruzan todo el Subnivel B2, y los servidores de archivo ejecutivos de Sterling deberían seguir girando ahí abajo. Cuidado con la escarcha y mantén tu arma seca.',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Movimiento en el Acueducto Ácido y el Anexo',
      zone: 'Sector B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'El oleaje golpea el casco aquí afuera y la ventana de medianoche se agota rápido, Vance. Rastreando contactos biológicos pesados cerca del Acueducto Ácido y el Anexo de Seguridad congelado. Mantén firme la respiración en ese frío y vigila cada puerta.',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Enlace del Libro Mayor y Purga del Reactor',
      zone: 'Ala del Reactor B2 12 / B2 13',
      script: sanitizeDialogueAndHudText(
        'Capté el enlace cifrado del libro mayor de Sterling en la antena del barco, Vance! La subida está en cola en nueve cuatro punto ocho, solo sostén esa cubierta del reactor mientras la purga criogénica sella el núcleo. Si ese neutralizador falla, ni quemar la isla impedirá que la cepa llegue al mar.',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Ráfaga Cifrada Overlord Fuera',
      zone: 'B2 15 Ascenso Montacargas',
      script: sanitizeDialogueAndHudText(
        'La jaula de carga está subiendo, Vance! La interferencia direccional casi parte mi mástil, pero la ráfaga cifrada cruza el horizonte ahora mismo. Sobrevive a ese pozo y pisa el muelle antes de que medianoche marque cero. Overlord fuera.',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Intercepción de Portadora en Invernadero Oeste',
      zone: '1F 05 Invernadero Oeste',
      script: sanitizeDialogueAndHudText(
        'Espera, copio una portadora de auxilio en vivo en nueve cuatro punto ocho desde el Invernadero Oeste. Identifíquese. Doctora Rostova? Escuche bien, soy Overlord Uno, repetidor mar adentro. El malecón se cerró hace quince minutos, y el sistema térmico de medianoche vitrificará toda la isla a las cero horas. Aléjese de las líneas heladas rotas y siga avanzando hacia adentro.',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Registros Clonados de Acceso Criogénico',
      zone: '1F 07 Sala de Triaje Médico',
      script: sanitizeDialogueAndHudText(
        'Saqué los mismos sellos de autorización en mi repetidor mar adentro, Doctora Rostova. El Director Sterling clonó sus credenciales criogénicas horas después de la brecha del mediodía. Si quiere pruebas limpias de que nunca firmó ensayos en humanos, los registros crudos del servidor están en el Subnivel B2.',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Avistamiento de Contratista en Seguridad',
      zone: '1F 10 Operaciones de Seguridad',
      script: sanitizeDialogueAndHudText(
        'La portadora saltó entre la estática de tormenta cuando cayó esa compuerta, Doctora. Mi visor térmico captó a un contratista externo al otro lado del cristal. No forma parte del equipo de limpieza de Sterling, así que contenga el fuego y avance hacia el Atrio Principal.',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // ACTO I',
      actLabel: 'ACTO I // PLANTA 1F',
      title: 'Enclavamiento de Retorno del Ascensor',
      zone: '1F 04 Atrio Principal',
      script: sanitizeDialogueAndHudText(
        'La telemetría del cabrestante muestra que la jaula del pozo central ya descansa abajo en el Subnivel B1, Doctora Rostova. Tres medallones de los fundadores bloquean el freno de la consola del atrio. Revise las alas superiores para hacer subir la jaula de nuevo.',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Descenso por Retorno al Subnivel B1',
      zone: '1F 04 Ascensor del Atrio',
      script: sanitizeDialogueAndHudText(
        'El llamado del cabrestante funcionó, está bajando al Subnivel B1, Doctora. El hormigón inundado y la interferencia del agua marina están destrozando la nueve cuatro punto ocho aquí en el barco. Mantenga sus botas en silencio en esa agua estancada, el sonido viaja rápido allá abajo.',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Alerta Biométrica del Collar de Julian Thorne',
      zone: 'Pasillo de Contención B1',
      script: sanitizeDialogueAndHudText(
        'Doctora Rostova, un contacto térmico enorme acaba de entrar en su pasillo! Espere, esa etiqueta del collar neural pertenece a Julian Thorne. Se haya inyectado lo que sea, el hombre que conoció ya no existe. Rompa línea de visión y no intente alcanzarlo.',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Transpondedor Atrapado en la Esclusa Criogénica',
      zone: 'Acceso Esclusa Criogénica B1',
      script: sanitizeDialogueAndHudText(
        'Transpondedor atrapado pulsando dentro de la esclusa de descontaminación adelante, Rostova. Es Vance, el contratista de arriba, y los sellos de la compuerta interior están fallando. Su decisión, Doctora: anule el cierre y sáquelo, o deje el mamparo y empuje hacia los laboratorios inferiores.',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // ACTO II',
      actLabel: 'ACTO II // SUBNIVEL B1',
      title: 'Barco Repetidor Mar Adentro Triangularizado',
      zone: 'Pasillo de Salida B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Mal tráfico de radio, Rostova. La borrasca despejó lo justo para que el radar costero de Aegis triangulara mi barco repetidor. Puedo mantener nueve cuatro punto ocho abierta hasta medianoche antes de que la interferencia direccional me corte del aire. Siga avanzando hacia el pozo de carga inferior.',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Bóveda del Subnivel B2 y Núcleo del Servidor',
      zone: 'B2 01 Entrada Subnivel B2',
      script: sanitizeDialogueAndHudText(
        'La roca profunda está ahogando mi portadora marina hasta dejarla en un susurro, Doctora. La presión de los colectores bajo cero aún resiste en el Subnivel B2. Su antiguo archivo criogénico y los servidores ejecutivos de Sterling están ambos en esta cubierta, así que muévase con cuidado en la escarcha.',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Barrido en el Acueducto y Anexo de Seguridad',
      zone: 'Sector B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'La ventana de medianoche se agota rápido y el mar cabecea duro mar adentro, Rostova. Mi barrido térmico muestra movimiento pesado cerca del Acueducto Ácido y el Anexo de Seguridad congelado. Manténgase metódica, vigile la bruma helada y revise cada puerta.',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Unidad de Denuncia y Purga del Reactor',
      zone: 'Ala del Reactor B2 04 / B2 13',
      script: sanitizeDialogueAndHudText(
        'La antena de mi barco fijó su unidad de denuncia cifrada, Doctora! Sostenga la cubierta del reactor mientras el neutralizador criogénico inunda el Núcleo Biorreactor. En cuanto se cierren esas compuertas de contención, vaya directo al vestíbulo de carga.',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // ACTO III',
      actLabel: 'ACTO III // SUBNIVEL B2',
      title: 'Ascenso de Carga Overlord Fuera',
      zone: 'B2 15 Ascenso Montacargas',
      script: sanitizeDialogueAndHudText(
        'La jaula de carga está subiendo, Elena! La interferencia de Aegis golpea duro mi casco, pero su unidad de denuncia y el libro mayor de Sterling cruzan el horizonte ahora mismo. Sobreviva a ese pozo del ascensor y despeje el muelle antes de que medianoche marque cero. Overlord fuera.',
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
        ? '1 hora y 45 minutos'
        : `${elenaHoursLeft} horas y 45 minutos`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `Portadora desconocida en 94.8 megahercios, identifíquese! [short] Las compuertas exteriores del malecón saltaron a las {cyan:${vanceStartClock}} cuando Recon 01 irrumpió por el muro sur. [beat] El reloj marca {cyan:${elenaStartClock}}, quedan {amber:${elenaWindowText}} hasta {crimson:00:00:00 Hora Cero}. [short] La telemetría sitúa ese auricular de guardia dentro de {cyan:1F 05 Invernadero Oeste}: quién transmite?`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `Copiado, Doctora Rostova, Overlord Uno mar adentro. [short] Un hombre de vanguardia irrumpió quince minutos antes que usted, manténgase alerta en el frío. [beat] Empuje hacia el {crimson:Atrio Principal} y halle un pozo hacia las cubiertas inferiores antes de medianoche.`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `El malecón automático cerró hermético, Doctora Rostova. Su única salida abierta es el {crimson:Pozo de Carga} al fondo de {cyan:The Cradle}. [short] Un contratista externo rompió la puerta sur quince minutos antes que usted, así que vigile las esquinas. Avance hacia el {crimson:Atrio Principal} antes de {crimson:00:00:00 Hora Cero}!`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `Recon 01 Vance, aquí {cyan:Overlord Uno Comandante Hale} en 94.8 MHz desde el barco repetidor mar adentro. [short] La marejada activó las compuertas del malecón a las {cyan:${vanceStartClock}}, dejando {amber:${windowHrs} horas reales} hasta {crimson:00:00:00 Hora Cero}. [beat] Leo tu baliza en {crimson:1F 01 Puerta Sur}: confirma tu estado!`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `Copia firme, Vance. [short] Sigue avanzando hacia adentro, barre el ala de recepción y mantente lejos de las pasarelas abiertas. [beat] Bajo la Planta 1F todas las cámaras del complejo están muertas, así que mantén los ojos abiertos y vigila tu ruido en la oscuridad.`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `Las compuertas automáticas del malecón están selladas, Vance, así que tu única salida de esta isla es el profundo {crimson:Pozo de Carga} antes de {crimson:00:00:00 Hora Cero}. [short] Sigue avanzando hacia adentro por la Planta 1F y encuentra una ruta hacia el Subnivel B1!`,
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
    const cs = isElena ? 'Doctora Rostova' : 'Vance';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 INVERNADERO' : 'TX 01 // 1F 01 PUERTA SUR',
        title: `TX 01 Contacto de Cierre del Malecón [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // REPETIDOR MAR ADENTRO OVERLORD UNO',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Copio una portadora de auxilio en vivo en nueve cuatro punto ocho desde el Invernadero Oeste, ${cs}. [short] El reloj marca {cyan:${activeStartClock}}, quince minutos después del cierre del malecón, dejando {amber:${activeWindowTxt}} antes de que el sistema térmico vitrifique {crimson:The Cradle} a las {crimson:00:00:00 medianoche}. [beat] Aléjese de las líneas heladas rotas, siga avanzando hacia adentro y empuje hacia el {crimson:Montacargas B2 15}.`
            : `Overlord Uno en nueve cuatro punto ocho, Vance. [short] La marejada acaba de activar las compuertas automáticas del malecón detrás de ti a las {cyan:${activeStartClock}}. [beat] Tienes {amber:${activeWindowTxt}} hasta {crimson:00:00:00 medianoche} antes de que el sistema térmico vitrifique toda la isla. Sigue avanzando hacia adentro y mantente lejos de las pasarelas abiertas.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `Cmdte. Hale (TX 01): Malecón cerrado tras las {cyan:${activeStartClock}}! Aléjese de líneas rotas en {cyan:1F 05} y llegue a {crimson:B2 15} antes de {crimson:00:00:00}.`
            : `Cmdte. Hale (TX 01): Compuertas del malecón cerradas! Llega al {crimson:Pozo de Carga B2 15} antes del fallo térmico {crimson:00:00:00}.`,
        ),
        bullets: [
          {
            label: 'SISTEMA TÉRMICO DE MEDIANOCHE',
            richLine: sanitizeDialogueAndHudText(
              'El sistema térmico dispara a las {crimson:00:00:00 medianoche}, alcanza {crimson:B2 15 Montacargas} antes de que la isla se vitrifique.',
            ),
          },
          {
            label: 'CIERRE PERIMETRAL POR TORMENTA',
            richLine: sanitizeDialogueAndHudText(
              'Compuertas automáticas del malecón selladas; empuja hacia adentro y evita {amber:pasarelas} expuestas.',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 ATRIO',
        title: `TX 02 Ascensor Tres Emblemas del Atrio [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // REPETIDOR MAR ADENTRO OVERLORD UNO',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Su baliza acaba de entrar en {cyan:1F 04 Atrio Principal}, ${cs}. [short] La telemetría muestra la jaula norte del {crimson:Ascensor B1} ya abajo en el Subnivel B1, bloqueada por el {cyan:Pedestal de Tres Emblemas}. [beat] Recupere los {crimson:Emblemas Sol, Luna y Estrella} de {crimson:1F 03 Cobertizo, 1F 07 Farmacia Fría y 1F 09 Estudio} para anular el bloqueo y llamar la jaula.`
            : `Tu baliza acaba de entrar en {cyan:1F 04 Atrio Principal}, ${cs}. [short] Los planos muestran el {crimson:Ascensor B1} norte sujeto por el {cyan:Pedestal de Tres Emblemas}. [beat] Recupera los {crimson:Emblemas Sol, Luna y Estrella} de {crimson:1F 03 Cobertizo, 1F 07 Farmacia Fría y 1F 09 Estudio} para soltar las mordazas del cabrestante.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? 'Cmdte. Hale (TX 02): Coloque los {crimson:Emblemas Sol, Luna y Estrella} en {cyan:Pedestal 1F 04} para llamar al {crimson:Ascensor B1} a 1F.'
            : 'Cmdte. Hale (TX 02): Coloca los {crimson:Emblemas Sol, Luna y Estrella} de {cyan:1F 03, 1F 07 y 1F 09} en el {cyan:Pedestal 1F 04}.',
        ),
        bullets: [
          {
            label: 'PEDESTAL DE ENCLAVAMIENTO',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? 'Coloque los tres {crimson:Emblemas Fundadores} en {cyan:1F 04 Pedestal} para llamar al {crimson:Ascensor B1} desde el Subnivel B1.'
                : 'Coloca cada {crimson:Emblema Fundador} en el {cyan:Pedestal 1F 04} para soltar las mordazas del pozo norte.',
            ),
          },
          {
            label: 'SECTORES DEL ALA SUPERIOR',
            richLine: sanitizeDialogueAndHudText(
              'Registra {crimson:1F 03 Cobertizo, 1F 07 Farmacia Fría y 1F 09 Estudio} para abrir el {crimson:Ascensor B1}.',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F CUARENTENA',
        title: `TX 03 Cifrado de Triaje y Armería [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // REPETIDOR MAR ADENTRO OVERLORD UNO',
        voiceScript: sanitizeDialogueAndHudText(
          `Leo tu portadora dentro del {cyan:Ala de Cuarentena 1F}, ${cs}. [short] El {cyan:Casillero de Triaje 1F 06} al noreste guarda equipo de reserva y el código de la bóveda para la {crimson:Armería 1F 11}. [beat] Vigila las pantallas de {cyan:1F 10 Seguridad}, y no desperdicies plomo contra las placas frontales de los {amber:Riot Husks Blindados}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 03): Toma el código en {cyan:1F 06} para abrir {crimson:Armería 1F 11} y evita {amber:placas frontales de Riot Husks}.',
        ),
        bullets: [
          {
            label: 'ACCESO BÓVEDA DE ARMERÍA',
            richLine: sanitizeDialogueAndHudText(
              'Descifra {cyan:Casillero 1F 06} para abrir {crimson:Bóveda Armería 1F 11} y su pasillo de regreso.',
            ),
          },
          {
            label: 'HUÉSPEDES CON ESCUDO BALÍSTICO',
            richLine: sanitizeDialogueAndHudText(
              '{amber:Riot Husks Pesados} desvían tiros frontales con sus placas de acero; flanquéalos por detrás.',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 ENLACE CIEGO',
        title: `TX 04 Alerta Esclusa Subnivel B1 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // SEÑAL MARINA DEGRADADA',
        voiceScript: sanitizeDialogueAndHudText(
          `Llegaste al {cyan:Subnivel B1}, ${cs}, donde {amber:todas las cámaras están muertas}. [short] Sensores sísmicos detectaron a un superviviente atrapado dentro de {crimson:Esclusa B1 01} mientras cae el oxígeno! [beat] Desvía energía desde el {crimson:Fusible 400A en Generador B1 07} o una {cyan:Batería de Litio en Conducto B1 02} justo al lado.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 04): Abre {crimson:Esclusa B1 01} usando {crimson:Fusible 400A B1 07} o {cyan:Batería de Litio B1 02}.',
        ),
        bullets: [
          {
            label: 'APERTURA DE ESCLUSA',
            richLine: sanitizeDialogueAndHudText(
              `Abre {crimson:Esclusa B1 01} con {crimson:Fusible 400A B1 07} o {cyan:Batería B1 02} (aguante ${airlockWaveSec}s).`,
            ),
          },
          {
            label: 'REFUGIO DEL CUARTO OSCURO',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:Cuarto Oscuro Fotográfico B1 03} al norte de B1 01 sigue sellado contra hostiles.',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 CIERRE CARGA',
        title: `TX 05 Energía del Generador y Tarjeta [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // SEÑAL MARINA DEGRADADA',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Los planos muestran que el {crimson:Montacargas B1 04 a B2} exige dos cierres liberados, ${cs}. [short] Restaura {cyan:480V en Sala de Generadores B1 07} y revela el {crimson:Carrete de Morgue B1 06} en {cyan:Cuarto Oscuro B1 03} para llegar a la {crimson:Tarjeta Criogénica en Bóveda B1 10}. [beat] Vigila las {amber:Válvulas de Vapor Rojas en B1 07} si Goliat te acorrala.`
            : `Los planos muestran que el {crimson:Montacargas B1 04 a B2} exige dos cierres liberados, ${cs}. [short] Restaura {cyan:480V en Sala de Generadores B1 07} y recupera la {crimson:Tarjeta Criogénica en B1 05 Autopsia}. [beat] Purga las {amber:Válvulas de Vapor Rojas en B1 07} cerca de Goliat y revisa la película {cyan:B1 03} para el código de la caja del {crimson:.44 Magnum}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? 'Cmdte. Hale (TX 05): {crimson:Ascensor B2} requiere {cyan:Energía B1 07} más {crimson:Tarjeta B1 10} vía {cyan:Baño de Película B1 03}.'
            : 'Cmdte. Hale (TX 05): {crimson:Ascensor B2} requiere {cyan:Energía B1 07} más {crimson:Tarjeta B1 05}. Usa {amber:Válvulas} contra Goliat.',
        ),
        bullets: [
          {
            label: 'DOBLE BLOQUEO A B2',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Abre {crimson:Ascensor B1 04 a B2} con {cyan:480V B1 07} y la {crimson:Tarjeta Criogénica de B1 10}.'
                : 'Abre {crimson:Ascensor B1 04 a B2} con {cyan:480V B1 07} y la {crimson:Tarjeta Criogénica de B1 05}.',
            ),
          },
          {
            label: 'VÁLVULAS DE TURBINAS',
            richLine: sanitizeDialogueAndHudText(
              'Purga {amber:Válvulas de Vapor Rojas} dentro de {cyan:B1 07} para aturdir al Sujeto 04 Goliat.',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // ALERTA SÍSMICA',
        title: 'TX 06 Aviso del Collar del Bio Warden',
        frequencyLabel: '94.8 MHz // RÁFAGA SÍSMICA PRIORITARIA',
        voiceScript: sanitizeDialogueAndHudText(
          `Pico sísmico prioritario en nueve cuatro punto ocho, ${cs}: {amber:pisadas pesadas} barren el Subnivel B1! [short] {amber:Deja de intercambiar tiros al cuerpo}, ese {amber:Bio Warden} cierra heridas normales al impacto. [beat] Sobrecarga su {cyan:collar de choque neural} para un {cyan:aturdimiento de ${collarStunTxt} segundos}, o apaga tu luz tras cobertura y rompe línea de visión.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdte. Hale (TX 06): {amber:Bio Warden sana tiros al cuerpo}! Sobrecarga {cyan:Collar (${collarStunTxt}s)} o refúgiate en {crimson:B1 03}.`,
        ),
        bullets: [
          {
            label: 'SOBRECARGA DEL COLLAR',
            richLine: sanitizeDialogueAndHudText(
              `Descarga o impacta el {amber:collar del Bio Warden} para aturdirlo {cyan:${collarStunTxt} segundos}.`,
            ),
          },
          {
            label: 'SILENCIO ÓPTICO Y COBERTURA',
            richLine: sanitizeDialogueAndHudText(
              'Corta tu haz tras cobertura para romper visión o retrocede a {crimson:Cuarto Oscuro B1 03}.',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 ALA QUIRÚRGICA ESTE',
        title: `TX 07 Pasillo Inundado y Quirófano [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ALERTA ACÚSTICA SUBNIVEL',
        voiceScript: sanitizeDialogueAndHudText(
          `Cuida tus pasos en el ala quirúrgica este, ${cs}. [short] El agua estancada en {amber:Pasillo B1 11} retumba como trueno salvo que gires la {cyan:Rueda de Drenaje en B1 08 Bombeo}. [beat] Toma {cyan:granadas aturdidoras y equipo de choque} en {cyan:B1 13 Preparación} antes de entrar en {crimson:B1 12 Quirófano} si quieres sacar ileso a tu compañero del {amber:Bio Warden}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 07): Drena {amber:B1 11} en {cyan:B1 08} y revisa equipo aturdidor en {cyan:B1 13} antes de {crimson:B1 12 Quirófano}.',
        ),
        bullets: [
          {
            label: 'DRENAJE DE BOMBEO',
            richLine: sanitizeDialogueAndHudText(
              'Gira la {cyan:Rueda de Drenaje B1 08} para silenciar chapoteos en {amber:Pasillo B1 11}.',
            ),
          },
          {
            label: 'INTERVENCIÓN EN QUIRÓFANO',
            richLine: sanitizeDialogueAndHudText(
              'Despliega {cyan:Aturdidoras o Celdas B1 13} en menos de 10s en {crimson:B1 12} para proteger a tu compañero.',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 ROCA PROFUNDA',
        title: `TX 08 Informe de Llegada a B2 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ESTÁTICA ROCA PROFUNDA',
        voiceScript: sanitizeDialogueAndHudText(
          `Apenas copio tu portadora bajo roca profunda en {cyan:Muelle B2 01}, ${cs}. [short] Recarga celdas en el muelle este, destraba la {cyan:Escalera Atajo B2 02} de vuelta a B1 04 y toma aire en {crimson:Litera B2 03}. [beat] Empaca {amber:Hierbas Azules y Gel Antídoto} de {cyan:B2 03 y B2 04} antes de cruzar el canal ácido.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 08): Destraba {cyan:Escalera B2 02}, revisa {crimson:B2 03} y lleva {amber:Hierbas Azules} de {cyan:B2 04}.',
        ),
        bullets: [
          {
            label: 'POZO DE ESCALERA Y MUELLE',
            richLine: sanitizeDialogueAndHudText(
              'Recarga en {cyan:B2 01}, abre {cyan:Escalera B2 02} a B1 04 y refúgiate en {crimson:Litera B2 03}.',
            ),
          },
          {
            label: 'PREPARACIÓN ACUEDUCTO ÁCIDO',
            richLine: sanitizeDialogueAndHudText(
              'Almacena {amber:Hierbas Azules y Gel Antídoto} en {cyan:B2 03 y B2 04} antes de accionar B2 07.',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 CRIO Y ACUEDUCTO',
        title: `TX 09 Neutralizador y Puente Levadizo [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ESTÁTICA ROCA PROFUNDA',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Los visores térmicos se dispararon dentro de {cyan:Criolab B2 05}, ${cs}! [short] Purga los {amber:cuatro Respiraderos Criogénicos} para congelar a la Hidra y mezcla {crimson:Base Criogénica de B2 08} con {crimson:Extracto de B2 09} en la centrífuga. [beat] Ten {amber:Hierbas Azules} a mano al girar el {cyan:Puente Levadizo B2 07} sobre el flujo ácido.`
            : `Los visores térmicos se dispararon dentro de {cyan:Criolab B2 05}, ${cs}! [short] Purga los {amber:cuatro Respiraderos Criogénicos} para congelar a la Hidra y mezcla {crimson:Base Criogénica de B2 04} con {crimson:Extracto Botánico} para obtener el {crimson:Neutralizador Criogénico}. [beat] Ten {amber:Hierbas Azules} cerca al bajar el {cyan:Puente Ácido B2 07} al este.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 09): Congela la Hidra en {amber:Respiraderos}, sintetiza {crimson:Neutralizador} en {cyan:B2 05} y acciona {cyan:B2 07}.',
        ),
        bullets: [
          {
            label: 'SÍNTESIS DE NEUTRALIZADOR',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Combina {crimson:Base B2 08 y Extracto B2 09} en {cyan:Centrífuga B2 05} para disolver las {crimson:enredaderas B2 07}.'
                : 'Combina {crimson:Base B2 04 y Extracto B2 05} en {cyan:Centrífuga B2 05} para disolver las {crimson:enredaderas B2 07}.',
            ),
          },
          {
            label: 'DESBORDAMIENTO ÁCIDO EN PUENTE',
            richLine: sanitizeDialogueAndHudText(
              'Ten {amber:Hierbas Azules o Gel Antídoto} listos en la {cyan:Manivela B2 07} por salpicaduras cáusticas.',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 NÚCLEO REACTOR',
        title: `TX 10 Asedio del Núcleo Biorreactor [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // TELEMETRÍA TÉRMICA CRÍTICA',
        voiceScript: sanitizeDialogueAndHudText(
          `El calor del núcleo está en línea roja, ${cs}: desbloquea las compuertas en {cyan:Puente B2 10} y entra en {crimson:B2 13 Núcleo Biorreactor}! [short] Inyecta el {crimson:Neutralizador Criogénico} en el {cyan:Puerto del Núcleo} y sostén la cubierta {cyan:${siegeSecTxt} segundos}. [beat] Apunta a los {amber:nodos quísticos carmesí brillantes} para cortar esos tentáculos y soltar cualquier agarre.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdte. Hale (TX 10): Inyecta {crimson:Neutralizador} en {cyan:B2 13} ({cyan:${siegeSecTxt}s}: corta {amber:Nodos Quísticos Carmesí}).`,
        ),
        bullets: [
          {
            label: 'CONGELAR CEPA MADRE',
            richLine: sanitizeDialogueAndHudText(
              'Inyectar {crimson:Neutralizador Criogénico} en {cyan:B2 13} quiebra la coraza del Apex Warden en {crimson:B2 15}.',
            ),
          },
          {
            label: 'PUNTO DÉBIL DE QUISTES',
            richLine: sanitizeDialogueAndHudText(
              'Golpea los {amber:nodos quísticos carmesí brillantes} para cortar tentáculos de raíz.',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 ÚLTIMOS 30 MIN',
        title: `TX 11 Aviso de Últimos Treinta Minutos [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RÁFAGA MARINA PRIORITARIA',
        voiceScript: sanitizeDialogueAndHudText(
          `Tráfico prioritario en nueve cuatro punto ocho, ${cs}! [short] Los relojes de la isla acaban de marcar {crimson:23:30:00}, quedan {crimson:treinta minutos hasta 00:00:00 Hora Cero}! [beat] Las líneas de plasma bajo el {amber:Subnivel B2} superan los dos mil grados. [short] Inunda {cyan:Núcleo B2 13}, asegura el {crimson:Libro Mayor B2 12} y alcanza {crimson:Ascensor B2 15} ya!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 11): Reloj en {crimson:23:30:00} ({crimson:quedan 30m})! Purga {cyan:B2 13}, saca {crimson:Libro B2 12} y ve a {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'TREINTA MINUTOS A MEDIANOCHE',
            richLine: sanitizeDialogueAndHudText(
              'A las {crimson:00:00:00}, el plasma automático de Hora Cero vitrificará cada cubierta de {crimson:The Cradle}.',
            ),
          },
          {
            label: 'LISTA FINAL DE EXTRACCIÓN',
            richLine: sanitizeDialogueAndHudText(
              'Completa {cyan:Purga B2 13}, asegura {crimson:Libro Mayor B2 12} y sube a {crimson:Ascensor B2 15}.',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 POZO DE CARGA',
        title: `TX 12 Libro Mayor y Ascenso Final [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ENLACE DE EXTRACCIÓN MAR ADENTRO',
        voiceScript: sanitizeDialogueAndHudText(
          `Tramo final, ${cs}! [short] No salgas sin el {crimson:Libro Mayor Necrogenesis} dentro de {cyan:B2 12 Archivo de Datos} para que nadie entierre esta noche, y toma munición extra en {crimson:B2 14}. [beat] En el {crimson:Montacargas B2 15}, activa los {amber:Pilones Eléctricos de esquina} contra el Apex Warden hasta que baje el {crimson:Cañón de Riel del Techo}!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 12): Toma {crimson:Libro Mayor B2 12}, luego activa {amber:Pilones Eléctricos} y dispara el {crimson:Cañón de Riel} en {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'PRUEBA DEL LIBRO MAYOR',
            richLine: sanitizeDialogueAndHudText(
              'Llevar el {crimson:Libro Mayor de B2 12} garantiza que Aegis no pueda ocultar el brote.',
            ),
          },
          {
            label: 'CLÍMAX POZO DE CARGA',
            richLine: sanitizeDialogueAndHudText(
              'Activa {amber:Pilones Eléctricos} en {crimson:B2 15} y descarga el {crimson:Cañón de Riel} para despejar el pozo.',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        'Soldada por fuera. Muy bien, {crimson:Daniel}, dónde demonios estás?',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'Soldada por fuera. [short] Muy bien, Daniel, dónde demonios estás?',
      ),
      titleBadge: 'ESCENA 01 // 1F 01 PUERTA SUR',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        'La caída por el ducto aguantó, y esa {cyan:radio 94.8 MHz} de guardia conectó con Hale. Espera… un {cyan:visor antidisturbios roto} junto a las macetas, con {amber:Cabo D. Vance} grabado en la correa.',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'La caída por el ducto aguantó, y esa radio de nueve cuatro punto ocho megahercios conectó con Hale. [short] Espera, un visor antidisturbios roto junto a las macetas, con Cabo D. Vance grabado en la correa.',
      ),
      titleBadge: 'ESCENA 01 // 1F 05 INVERNADERO OESTE',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Ese {amber:blindaje frontal} rechazó hasta la torreta. Hay que flanquearlo.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Ese blindaje frontal rechazó hasta la torreta. [short] Hay que flanquearlo.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '{amber:Placas pesadas} justo sobre el pecho. Los tiros directos no servirán de mucho.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Placas pesadas justo sobre el pecho. [short] Los tiros directos no servirán de mucho.',
      ),
      titleBadge: 'ESCENA 02 // 1F 08 PASILLO NORTE',
    },
    scene_03_vance: [
      'Arriba las manos! Que vea esas manos ahora mismo!',
      'No dispare! Por favor, no estoy armada! La bata, mire, trabajo aquí!',
      'Rostova… ala criogénica. Me llamo Vance, extracción contratada. Aléjate de la escalera principal, bajo hacia B1.',
    ],
    scene_03_elena: [
      'Espere, espere, no dispare! Doctora Elena Rostova, ala criogénica!',
      'Respira hondo, Rostova. Me llamo Vance. Cierra esa puerta por detrás y mantén la cabeza baja.',
    ],
    scene_03_badge: 'ESCENA 03 // 1F 10 SEGURIDAD Y CCTV',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Las cámaras del edificio están muertas aquí abajo, Hale. Paso mi {cyan:cámara corporal} a emisión en vivo ahora.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Las cámaras del edificio están muertas aquí abajo, Hale. [short] Paso mi cámara corporal a emisión en vivo ahora.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Las señales del complejo están cortadas. Cambio mi {cyan:cámara de solapa} a transmisión directa ahora.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Las señales del complejo están cortadas. [short] Cambio mi cámara de solapa a transmisión directa ahora.',
      ),
      titleBadge: 'ESCENA 04 // B1 01 ASCENSOR DE SERVICIO',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Las balas le rebotaron encima! Mira ese {cyan:collar} brillante en su cuello.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Las balas le rebotaron encima! [short] Mira ese collar brillante en su cuello.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Julian… Dios mío. Ese {cyan:collar eléctrico} es lo único que lo está frenando.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Julian, Dios mío. [short] Ese collar eléctrico es lo único que lo está frenando.',
      ),
      titleBadge: 'ESCENA 05 // B1 01 CRISTAL DE OBSERVACIÓN',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Atrás! Golpea su {cyan:collar} o atrae su atención!`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Atrás! [short] Golpea su collar o atrae su atención!`,
        ),
      titleBadge: 'ESCENA 06 // B1 12 QUIRÓFANO',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `Llegaste, ${call}! Mantente alerta, te marcaré los {amber:puntos débiles} y te mantendré curado.`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `Llegaste, ${call}! [short] Mantente alerta, te marcaré los puntos débiles y te mantendré curado.`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `Ya era hora, ${call}. Quédate cerca, te cubro los flancos.`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `Ya era hora, ${call}. [short] Quédate cerca, te cubro los flancos.`,
        ),
      titleBadge: 'ESCENA 07 // B2 01 MUELLE DE CARGA',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        'Me atrapó la pierna! Rompe ese {crimson:nodo rojo} brillante en el tentáculo!',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        'Me atrapó la pierna! [short] Rompe ese nodo rojo brillante en el tentáculo!',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:Neutralizador} acoplado! Purga del núcleo activa, sostén esta cubierta!',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        'Neutralizador acoplado! [short] Purga del núcleo activa, sostén esta cubierta!',
      ),
      coreLockHud:
        'NEUTRALIZADOR CRIOGÉNICO SELLADO // ONDAS BAJO CERO EXTENDIÉNDOSE!',
      titleBadge: 'ESCENA 08 // B2 13 NÚCLEO BIORREACTOR',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        'Su caparazón por fin se quiebra! Terminemos esto antes de {crimson:medianoche}!',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        'Su caparazón por fin se quiebra! [short] Terminemos esto antes de medianoche!',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        'El {cyan:gas criogénico} rajó su coraza! Fin del trayecto, grandulón!',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        'El gas criogénico rajó su coraza! [short] Fin del trayecto, grandulón!',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        'Su coraza no se congeló! Resiste en el ascensor hasta salir a la superficie!',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        'Su coraza no se congeló! [short] Resiste en el ascensor hasta salir a la superficie!',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        'Su blindaje sigue {amber:regenerándose}! Aguanta el ascenso hasta romper la superficie!',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        'Su blindaje sigue regenerándose! [short] Aguanta el ascenso hasta romper la superficie!',
      ),
      hudBanner:
        'MONTACARGAS EN ASCENSO // CEPA APEX DESCENDIENDO DESDE ARRIBA!',
      titleBadge: 'ESCENA 09 // B2 15 MONTACARGAS',
    },
    b1AirlockBulkhead: {
      elenaRoute: 'La puerta se atascó, doctora! Siga moviéndose, baje hacia B2!',
      vanceRoute: 'Vance, la compuerta cae! No te detengas por mí, baja a B2 y detén a Sterling!',
      titleBadge: 'ESCLUSA B1 // PARTICIÓN DE DESCONTAMINACIÓN',
    },
    b1AirlockTrust: {
      vanceRoute: [
        'No tenías por qué abrir esa puerta… casi todos con tu uniforme me habrían dejado atrás.',
        'Mi hermano Daniel estaba en el Sector Cuatro cuando sonaron las sirenas. Se acabó dejar gente atrás, Elena. Quédate cerca.',
      ],
      elenaRoute: [
        'Creí que ahí adentro era mi fin. Tienes agallas para llevar bata, doctora.',
        'Es Elena. Y esa cosa que nos caza aquí abajo era mi mentor, Julian Thorne… no voy a huir hasta arreglar lo que empezamos.',
      ],
      titleBadge: 'ESCLUSA B1 05 // CONFIANZA GANADA',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `Corre al montacargas B2, ${callName}! No puede ver entre el vapor, ve!`,
      vanceRoute: (callName) =>
        `Corre al montacargas B2, ${callName}! Volé la línea de vapor, muévete mientras está ciego!`,
      titleBadge: 'ESCENA B1 12 // DESVÍO CON LÍNEA DE VAPOR',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `El engranaje quedó trabado, ${call}! Cruza ya, no mires atrás!`,
      vanceRoute: (call) =>
        `El puente está fijo… no alcanzo a saltar, ${call}. Termina el neutralizador!`,
      titleBadge: 'ESCENA B2 07 // BLOQUEO DEL PUENTE',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `Acaba con esa criatura en el ascensor, ${call}! Muévete!`,
      vanceRoute: (call) =>
        `Ve al montacargas, ${call}! Estoy sellando la puerta del núcleo desde adentro!`,
      titleBadge: 'ESCENA B2 13 // SELLO DE VÁLVULA',
    },
    b214Pact: {
      elenaRoute:
        'El reloj casi está en cero, Elena. Espere lo que espere en ese pozo, quédate a mis seis. Saldremos de aquí juntos.',
      vanceRoute:
        'El núcleo está purgado y tenemos todo lo que Sterling intentó ocultar, Marcus. Un último viaje arriba. No te atrevas a ser temerario ahora.',
      titleBadge: 'B2 14 VESTÍBULO // PACTO ANTES DEL ASCENSOR',
    },
    b208FrozenCorporal: {
      blackBox: 'Anulación de mamparo bloqueada! Mantengan cerradas las puertas frías, no los dejen llegar al ascensor!',
      elenaLine:
        'Para Daniel, Siempre, Sarah y Lily… Selló el anexo desde adentro para que no pudieran alcanzar el ascensor. Descansa en paz, Cabo. Me aseguraré de que sepan la verdad.',
      vanceLine:
        'Ni siquiera pude despedirme… solo sostuve la puerta hasta que el frío te llevó. Tengo el relicario, Danny. Sarah y Lily sabrán lo que hiciste.',
      partnerAfterElena: 'Gracias, Elena… Terminemos esto por él.',
      partnerAfterVance:
        'Selló el anexo desde adentro para frenarlos antes del ascensor, Marcus. Juro que nos aseguraremos de que Sarah y Lily conozcan la verdad.',
      titleBadge: 'B2 08 ANEXO BAJO CERO // CABO DANIEL VANCE',
    },
    b204StageOnePurge: {
      terminal: 'Contenedores de patógeno Fase Uno purgados. Catalizador Neutralizador Criogénico puro sintetizado.',
      elenaLine:
        'Mi nombre estaba en la fórmula que empezó todo esto… ahora la misma fórmula va a terminarlo.',
      vanceLine:
        'La bóveda privada de Rostova… quemó sus propias muestras y dejó listo el neutralizador. Intentaba detener esto desde el primer día.',
      partnerAfterElena:
        'Te quedaste a limpiar el desastre de Sterling en lugar de huir, Elena. Llevemos ese catalizador al núcleo.',
      partnerAfterVance:
        'Gracias por confiar en mí, Marcus. Inyectemos el núcleo y terminemos lo que Julian empezó.',
      titleBadge: 'B2 04 BÓVEDA CRIOGÉNICA // PURGA FASE UNO',
    },
    defeat2c: {
      titleBadge: 'B2 // COMPAÑERO ABATIDO',
      elenaCoverBurst:
        'Ya los hice retroceder, sigue adelante! Me retiraré hacia el conducto de servicio!',
      vanceCoverBurst:
        'No te detengas por mí, sigue avanzando! Ya contuve la retaguardia!',
      vanceReaction:
        'Elena… yo sostengo esta cubierta. Nos vemos junto al ascensor.',
      elenaReaction:
        'Marcus… aguanta un poco más. Terminaré esto y volveré por ti.',
    },
    partnerCallNames: {
      elenaTrust: 'Elena',
      elenaGuarded: 'Rostova',
      elenaDoc: 'doctora',
      vanceTrust: 'Marcus',
      vanceGuarded: 'Vance',
    },
    introChoices: {
      vanceBreach: 'El perímetro de la puerta principal cayó, Hale, el personal mutó en Bio Husks! [short] Entro en The Cradle para hallar a Daniel y asegurar la extracción.',
      elenaBreach: 'Doctora Elena Rostova, ala criogénica! Recogí la radio 94.8 MHz de un guardia caído del Sector Cuatro junto a las macetas, donde el Cabo Daniel Vance sostuvo la puerta por nosotros. [short] Avanzo hacia el Atrio con mi placa del laboratorio y el Bioescáner.',
      vanceExtraction: 'La puerta sur está soldada por arco, Hale! [short] Dame una ruta esquemática hacia la extracción antes de la Hora Cero.',
      elenaExtraction: 'Doctora Elena Rostova, ala criogénica! Encontré la radio 94.8 MHz de un guardia tras bajar por el ducto del invernadero. [short] Las compuertas sellaron el laboratorio, dame una ruta para salir de The Cradle antes de la Hora Cero.',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: 'RECUPERADO: PLACA DE ID AGRIETADA',
      bannerDetail: 'Cabo D. Vance // Seguridad Sector Cuatro',
      voice: 'Sector Cuatro… partida justo sobre el nombre. No dejó caer esto por accidente.',
    },
    f105VisorElena: {
      bannerTitle: 'RECUPERADO: VISOR ANTIDISTURBIOS ROTO',
      bannerDetail: 'Radio Táctica Sector 4 // Cabo D. Vance en correa',
      voice: 'Cabo Daniel Vance… Dios mío, el visor está destrozado. Por qué peleaban los escuadrones dentro del invernadero?',
    },
    f107TrialVance:
      'Doctora Elena Rostova… su sello de autorización está en cada registro de arma biológica aquí. O está sucia, o Sterling la dejó colgada.',
    f107TrialElena:
      'No, espera… ese es mi código de lote. Mi firma. Tomaron mi trabajo de regeneración de tejidos y lo probaron en personas sin decírmelo…',
    b108BarricadeVance:
      'Tres cargadores vacíos en arco cerrado… y la foto de cumpleaños de Lily. Aguanta, Danny. Le prometí a Sarah que te traería a casa.',
    b108BarricadeElena:
      'Sostuvo este pasillo él solo para que mi equipo pudiera sellar la puerta inferior… soy química, nunca pedí que nadie muriera por mi investigación.',
    b110DiagnosticVance:
      'Thorne se convirtió en esa cosa a propósito solo para cerrar B1… el viejo estaba intentando enjaular el brote.',
    b110DiagnosticElena:
      'Julian… tu ritmo cardíaco se disparó justo antes de la brecha. Te inyectaste solo para mantener al equipo de asalto de Sterling fuera de mi bóveda.',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Casi sin munición. Pulso firme, Elena… haz que cuenten las últimas.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Quedan tres cartuchos… cerraduras baratas de empresa y nunca suficiente latón.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'El sistema nervioso de Julian está anulando por completo el limitador… no intentes pelear de frente con él.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Ese collar neural dispara cada pocos segundos… quédate fuera de su línea de vista.',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Esta caída de temperatura no es un fallo eléctrico… alguien desvió las líneas criogénicas manualmente.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'El mamparo está combado desde adentro. Algo pesado quería salir… y el aliento ya empaña las miras.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'El pulso se estabiliza. Solo sigue avanzando.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Demasiado viejo para estas horas extra… sigue moviéndote.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: 'Ya tenemos el libro mayor de Sterling, Elena. Cada minuto aquí abajo recorta nuestro margen de ascenso.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: 'Si dejo ese reactor sin sellar, Marcus, el patógeno saldrá al océano a medianoche. Sigue caminando.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: 'Estamos quemando tiempo aquí abajo, Elena. Al reloj de purga no le importa tu laboratorio.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Si no neutralizo ese núcleo primero, Marcus, nada saldrá vivo de esta isla. Sigue caminando.',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: 'Nada mal para una bata de laboratorio. No te quedaste helada.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Soy genetista criogénica, Marcus. Quedarme helada es lo único que jamás hago.',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: 'Te agradezco que guardaras el relicario, Elena. Sarah merece saberlo.',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: 'Él le ganó a mi equipo el tiempo necesario para sellar B1, Marcus. No lo desperdiciaremos.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: 'La muestra… no puedo dejar que Aegis… la entierre…',
    vanceBeat1: 'No… así no… Hale, recupera los datos…',
    elenaBeat2: 'Elena, responde! Doctora Rostova, me copia? La señal cayó a cero!',
    vanceBeat2: 'Vance? Vance, responde! Adelante! Perdí su señal!',
    zeroHourAi:
      'Cronómetro en Hora Cero: 00:00:00 medianoche. [beat] Iniciando esterilización térmica completa en todo The Cradle. [short] Todas las firmas biológicas han sido purgadas.',
    wardenAi: 'Directiva Bio Warden completada. [beat] Señal perdida… signos vitales del intruso terminados.',
    apexAi: 'Espécimen de contención Apex activo. [beat] Señal perdida… signos vitales del huésped planos.',
    deepAi: 'Amenaza biológica neutralizada. [beat] Señal perdida… contención de The Cradle mantenida.',
    causeLabels: {
      bio_husk: 'BIO HUSK (CAMINANTE MUTADO)',
      blind_crawler: 'RASTREADOR CIEGO (EMBOSCADA SÓNICA)',
      acid_spitter: 'ESCUPIDOR DE ÁCIDO (TOXINA CORROSIVA)',
      armored_riot_husk: 'RIOT HUSK BLINDADO (GOLPE DE ESCUDO)',
      bio_warden: 'EL BIO WARDEN (ACECHADOR)',
      boss: 'SUJETO 04: EL GOLIAT',
      hydra: 'LA HIDRA BOTÁNICA (APEX CORROSIVO)',
      apex: 'APEX BIO WARDEN (DESATADO)',
      zero_hour: 'FINAL MALO C // 00:00:00 PURGA HORA CERO',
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
        ? 'Con el Relicario Familiar de Latón grabado recuperado en B2 08, el Cabo Daniel Vance recibe exoneración militar completa al entregarse el relicario y su pensión directamente en manos de Sarah y Lily Vance.'
        : isElena
          ? 'Dentro del Subnivel B2, el cabo congelado del Sector 4 en B2 08 y su recuerdo familiar permanecieron sin recuperar tras el anexo térmico sellado.'
          : 'Dejado atrás dentro del congelado Anexo B2 08, el Relicario Familiar de Latón de Daniel Vance no pudo regresar con Sarah y Lily Vance.';
      const driveClause = whistleblowerDriveRecovered
        ? 'Al mismo tiempo, la Unidad de Denuncia Cifrada de la Dra. Elena Rostova desde B2 04 expone las autorizaciones falsificadas del Director Sterling ante corte abierta, limpiando por completo el nombre científico de Elena.'
        : 'Al quedar la Unidad de Denuncia de Aegis sin recuperar en la Bóveda Criogénica B2 04, las firmas falsificadas de Sterling en las pruebas Fase Uno siguen sepultadas en litigios clasificados.';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return 'Antes de que la purga de medianoche cortara las comunicaciones subterráneas, la última ráfaga de 94.8 MHz de Overlord Hale captó el registro de caja negra de Daniel Vance junto a la Unidad de Denuncia de Elena, enviando su reivindicación a Sarah y Lily y exponiendo las órdenes falsificadas de Sterling.';
    }
    if (danielLocketRecovered) {
      return 'Antes de que la purga consumiera el Sector 09, la ráfaga final de 94.8 MHz de Overlord Hale extrajo la caja negra y el relicario de Daniel Vance para limpiar su nombre ante Sarah y Lily, mientras la Unidad de Denuncia de Elena permaneció sin recuperar en B2 04.';
    }
    if (whistleblowerDriveRecovered) {
      return 'Antes de que la purga consumiera el Sector 09, la ráfaga final de 94.8 MHz de Overlord Hale subió la Unidad de Denuncia de Aegis para exponer las falsificaciones de Sterling, aunque el Relicario de Daniel Vance quedó en B2 08.';
    }
    return 'Antes de que la purga cortara la portadora de 94.8 MHz, el repetidor de Overlord Hale solo logró archivar telemetría parcial: tanto el Relicario de Daniel Vance en B2 08 como la Unidad de Denuncia en B2 04 permanecieron sin recuperar dentro del Sector 09.';
  },

  getEndingContent: ({endingId, operativeId, partnerState}) => {
    const isElena = operativeId === 'elena';
    const opSpeaker = isElena ? 'ELENA' : 'VANCE';
    const partnerSpeaker = isElena ? 'VANCE' : 'ELENA';
    const partnerFullName = isElena ? 'MARCUS VANCE' : 'DRA. ELENA ROSTOVA';

    switch (endingId) {
      case 'ending_01':
        return {
          subtitleTagline:
            'COORDENADAS 78.4°N, 14.2°E VERIFICADAS // COMPLEJO GEMELO SUBGLACIAL: SITIO 10',
          chronicleParagraphs: isElena
            ? [
                'Cuando la plataforma de carga B2 15 irrumpe en la tormenta costera, la Dra. Elena Rostova y el agente Marcus Vance suben a un helicóptero de Aegis capturado segundos antes de que las cargas de termita hundan The Cradle en el océano.',
                'Con los 30 archivos clasificados cruzados con el Libro Mayor B2 12, el Bioescáner de la Dra. Rostova intercepta una ráfaga automática desde el reactor moribundo: cuarenta y ocho biorreactores activos ya están despertando bajo el hielo polar en el Sitio 10.',
                'Ninguno de los dos pone rumbo a puerto seguro. Virando hacia el vendaval del norte con las pruebas de los crímenes de la junta y la placa del Cabo Daniel Vance, Elena y Marcus fijan las coordenadas 78.4°N, 14.2°E para arrasar el Sitio 10 desde la raíz.',
              ]
            : [
                'Irrumpiendo en el helipuerto costero azotado por la tormenta, Marcus Vance y la Dra. Elena Rostova toman un helicóptero de extracción de Aegis mientras las cargas subterráneas derrumban The Cradle en el Atlántico.',
                'Dentro de la cabina, Elena conecta el Libro Mayor B2 12 a su archivo Pesadilla de 30 archivos descifrados, captando el último saludo de 94.8 MHz de AEGIS CORE hacia un complejo hermano bajo la plataforma glacial del norte: Sitio 10, con cuarenta y ocho biorreactores despiertos.',
                'Comprobando sus cargadores junto a la placa recuperada de Daniel, Vance sostiene la mirada de Rostova y vira el helicóptero hacia el norte en plena tormenta. La Hora Cero no terminó en The Cradle, y el Sitio 10 nunca los verá llegar.',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'INTERCEPCIÓN 94.8 MHz // ORIGEN: ENLACE ARCHIVO B2',
              script:
                'Apex Bio Warden eliminado. [short] Subiendo telemetría del Modelo de Combate Omega vía enlace polar al Complejo Hermano Subglacial: {crimson:Sitio 10, Coordenadas 78.4 Norte, 14.2 Este}.',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `EXTRACCIÓN COOPERATIVA // ${partnerFullName}`,
              script: isElena
                ? 'Tenemos el {amber:Libro Mayor} y los treinta archivos clasificados, Doctora, y mire ese pico en el radar! [short] Cuarenta y ocho núcleos activos bajo el glaciar polar en el {cyan:Sitio 10}!'
                : 'Marcus, el {amber:Libro Mayor} descifró los treinta archivos! [short] AEGIS CORE acaba de activar cuarenta y ocho biorreactores bajo el hielo polar en el {cyan:Sitio 10}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'EPÍLOGO VERDADERO COOPERATIVO // RUMBO: 78.4°N, 14.2°E',
              script: isElena
                ? 'El Comandante Hale creyó que The Cradle era todo el proyecto. [short] Mantén el rumbo en {cyan:78.4 Norte}, Marcus, acabaremos juntos con el Sitio 10.'
                : 'Daniel murió intentando advertirnos sobre ellos, Elena. [short] Fija {cyan:78.4 Norte}, Aegis Vanguard ya no tiene dónde esconderse.',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            'DOSSIER PESADILLA EN SOLITARIO COMPLETO // AGENTE CAZANDO EL SITIO 10 POLAR',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Cojeando fuera de la plataforma B2 15 hacia la lluvia helada mientras un Marcus Vance herido evacúa por separado en lancha bajo cobertura de 94.8 MHz, la Dra. Elena Rostova abraza el Libro Mayor y los 30 archivos Pesadilla.'
                  : 'Saliendo de la chamuscada plataforma B2 15 hacia la lluvia costera como única superviviente de combate de The Cradle, la Dra. Elena Rostova sujeta el Libro Mayor B2 12 y los 30 archivos clasificados contra su bata rasgada.',
                'Mientras la fundición colapsa detrás, su Bioescáner descifra la última clave de hombre muerto del Dr. Aris Thorne: The Cradle era solo un crisol de calibración para el Sitio 10 subglacial en 78.4°N, 14.2°E.',
                'Subiendo copias cifradas del Libro Mayor a tribunales internacionales desde el muelle empapado, Elena desaparece en la niebla previa al alba con cada fórmula necesaria para desmantelar el Sitio 10 por su cuenta.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Saliendo al muelle azotado por la lluvia mientras una Dra. Elena Rostova herida extrae por la costa sur vía radio 94.8 MHz, Marcus Vance saca el Libro Mayor B2 12 y los 30 archivos fuera del infierno.'
                  : 'Saliendo solo al muelle bajo el temporal mientras las cargas derrumban The Cradle atrás, Marcus Vance queda como único superviviente portando el Libro Mayor B2 12 y los 30 expedientes Pesadilla.',
                'En su tableta táctica destella el enlace polar interceptado de AEGIS CORE: cuarenta y ocho biorreactores hermanos despertando bajo el hielo en el Sitio 10 (78.4°N, 14.2°E).',
                'Tras transmitir el Libro Mayor a canales globales de supervisión en nombre del Cabo Daniel Vance, Marcus monta un cargador nuevo y desaparece en la borrasca del norte para cazar el Sitio 10.',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: 'CLAVE DE HOMBRE MUERTO ABIERTA // 30 / 30 ARCHIVOS',
              script:
                'Si recuperaste los treinta registros y el Libro Mayor, escucha bien. [beat] The Cradle era solo un campo de pruebas, cuarenta y ocho biorreactores activos aguardan bajo el hielo en {crimson:Sitio 10, 78.4 Norte}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'EPÍLOGO VERDADERO EN SOLITARIO // FANTASMA DE THE CRADLE',
              script: isElena
                ? 'El {amber:Libro Mayor} se está subiendo al mundo, y el {cyan:Sitio 10} está en mi escáner. [short] Aegis Vanguard creó esta pesadilla, yo misma la terminaré.'
                : 'El {amber:Libro Mayor} acaba de salir en directo en todos los medios, Hale. [short] Coordenadas {cyan:78.4 Norte} fijadas, voy por el Sitio 10.',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline:
            'ALBA SOBRE EL MUELLE // AMBOS AGENTES EXTRAEN VIVOS CON EL LIBRO MAYOR',
          chronicleParagraphs: [
            'La fría luz dorada del alba rompe el horizonte atlántico mientras Marcus Vance y la Dra. Elena Rostova bajan del montacargas B2 15 al muelle de madera, dejando atrás las ruinas heladas de The Cradle.',
            'Con la Cepa Madre detenida para siempre por el Neutralizador Criogénico y el Libro Mayor B2 12 intacto, ambos transmiten pruebas irrefutables de los experimentos ilegales de Aegis Vanguard antes de que despeguen los helicópteros de limpieza.',
            'Al mediodía, órdenes de allanamiento irrumpen en la torre ejecutiva de Aegis Vanguard mientras el Comandante R. Hale queda detenido: dos testigos de pie juntos a plena luz del día con una sola verdad irrefutable.',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `EXTRACCIÓN AL AMANECER // ${partnerFullName}`,
              script: isElena
                ? 'Está saliendo el sol sobre el muelle, Doctora, y el {amber:Libro Mayor Necrogenesis} acaba de llegar al noventa y ocho… cien por ciento subido!'
                : 'Amanece sobre el agua, Marcus, y el {amber:Libro Mayor Necrogenesis} acaba de transmitirse a todas las redacciones internacionales!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL BUENO COOPERATIVO // AEGIS VANGUARD EXPUESTO',
              script: isElena
                ? 'Julian Thorne y Daniel Vance no quedarán enterrados en un encubrimiento. [short] Salimos juntos, Marcus, y el mundo por fin sabe la verdad.'
                : 'Ningún equipo de limpieza podrá borrar esto ahora, Doctora. [short] Dos supervivientes, una verdad, realmente lo logramos.',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline:
            'ÚNICO EXTRACTOR AL AMANECER // TRANSMITIENDO EL LIBRO MAYOR A SOLAS',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'La niebla matinal flota sobre el muelle mientras la Dra. Elena Rostova sale del pozo B2 15 y enlaza en 94.8 MHz con un Marcus Vance herido que escapó por la alcantarilla B2 03.'
                  : 'Pálida niebla del alba cubre el muelle silencioso cuando la Dra. Elena Rostova sale sola del montacargas B2 15, única superviviente en caminar fuera del nivel más profundo de The Cradle.',
                'Aunque golpeada y exhausta, aprieta el Libro Mayor B2 12 contra su pecho. Apoyando su transmisor portátil en un bolardo oxidado, difunde cada asiento del libro a cortes internacionales de bioética.',
                'Las acciones de Aegis Vanguard se desploman en cuestión de horas mientras alguaciles federales allanan su sede: el testimonio de una científica implacable derrumbó un imperio.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Un alba gris dorada ilumina el muelle cuando Marcus Vance baja de B2 15 y capta una señal aliviada en 94.8 MHz de la Dra. Elena Rostova herida recuperándose costa abajo.'
                  : 'Un alba gris dorada rompe sobre el muelle mientras Marcus Vance camina solo desde B2 15 llevando la placa ensangrentada de su hermano Daniel y el Libro Mayor B2 12.',
                'Con la Cepa Madre congelada bajo cientos de toneladas de roca, Vance conecta su radio táctica a frecuencias de emergencia costeras y transmite íntegro el libro de Aegis Vanguard.',
                'Enviado como limpiador desechable, Marcus Vance se adentra en la niebla matinal como el único testigo que redujo a cenizas la junta de Aegis Vanguard.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL BUENO EN SOLITARIO // TESTIGO AL ALBA',
              script: isElena
                ? 'El núcleo está congelado y el {amber:Libro Mayor} se transmite en todos los canales abiertos. [short] Costó casi todo, pero Aegis Vanguard responderá por The Cradle.'
                : 'Me enviaron aquí a limpiar su desastre… [short] En cambio, el {amber:Libro Mayor} acaba de hacerse público en todo el mundo. Descansa en paz, Daniel, ya está hecho.',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline:
            'EN MEMORIA DE UN ALIADO CAÍDO // TRANSMITIENDO LA VERDAD PAGADA CON SU VIDA',
          chronicleParagraphs: isElena
            ? [
                'El amanecer carmesí se derrama sobre las olas del Atlántico mientras la Dra. Elena Rostova se arrodilla sola al borde del muelle, colocando la placa táctica chamuscada de Marcus Vance junto a su terminal.',
                'Abajo en el Subnivel B2, Marcus entregó su vida conteniendo el horror para que Elena pudiera congelar la Cepa Madre y llevar el Libro Mayor B2 12 a la superficie.',
                'Cuando la barra llega al cien por ciento y las cadenas globales difunden la historia de The Cradle, Elena susurra una promesa frente a la marea: ni Marcus ni Daniel Vance serán olvidados jamás.',
              ]
            : [
                'El amanecer carmesí baña el muelle de madera mientras Marcus Vance posa la placa agrietada del laboratorio de la Dra. Elena Rostova junto a su transmisor táctico.',
                'En lo hondo del Subnivel B2, Elena sacrificó su propia ventana de extracción para comprarle a Marcus los segundos necesarios para congelar el reactor y escapar con el Libro Mayor B2 12.',
                'Al ver la subida alcanzar el cien por ciento en satélites de prensa internacionales, Vance saluda en silencio hacia el cabo humeante. Su vida compró la verdad, y Aegis Vanguard cae antes del ocaso.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `EPÍLOGO DE SACRIFICIO HEROICO // EN HONOR A ${partnerFullName}`,
              script: isElena
                ? 'Mantuviste la línea en el Subnivel B2 para que yo alcanzara la superficie, Marcus. [beat] El {amber:Libro Mayor Necrogenesis} ya recorre el mundo, promesa cumplida.'
                : 'Me compraste la oportunidad de terminar la Hora Cero, Elena. [beat] Tu {amber:Libro Mayor} acaba de exponer cada nombre de la junta de Aegis Vanguard, promesa cumplida.',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline:
            'SUPERVIVENCIA SIN PRUEBAS DE B2 12 // AEGIS VANGUARD ENTIERRA THE CRADLE EN CENIZAS',
          chronicleParagraphs: [
            'La Dra. Elena Rostova y Marcus Vance logran salir vivos de la fundición costera tras congelar la Cepa Madre y quebrar al Apex Bio Warden, pero emergen con las manos vacías al dejar atrás el Libro Mayor de B2 12.',
            'En cuarenta minutos, helicópteros negros sin matrícula de Aegis Vanguard rodean el cabo, borran cada copia de servidor y declaran el desastre como un incendio accidental de disolventes.',
            'Vivos pero desprovistos de pruebas criptográficas, ven desde la bahía cómo la ceniza gris se posa sobre el agua, sabiendo que los arquitectos de la Hora Cero ya financian su siguiente sitio secreto.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'CONTENCIÓN MEDIÁTICA AEGIS // CASO SELLADO',
              script:
                'Todas las unidades ópticas de B2 12 han sido incineradas por los equipos de contención. [short] El comunicado oficial se mantiene: {amber:incendio accidental de disolventes industriales, cero implicación biológica}.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'SUPERVIVENCIA AMARGA // CENIZAS SIN PRUEBAS',
              script: isElena
                ? 'Sobrevivimos la noche y frenamos el patógeno… [beat] pero sin el {crimson:Libro Mayor B2 12}, Aegis Vanguard acaba de enterrar cada crimen bajo ceniza.'
                : 'Salimos respirando, Doctora… [beat] pero sin ese {crimson:Libro Mayor} de B2 12, Hale y su junta directiva acaban de salir impunes.',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline:
            'B2 13 SIN NEUTRALIZAR // EL PATÓGENO ALCANZA LA SUPERFICIE Y ACTIVA BOMBARDEO',
          chronicleParagraphs: [
            'Al forzar las puertas de B2 15 en superficie sin haber inyectado el Neutralizador Criogénico en B2 13, un géiser de esporas carmesí y esmeralda de la Cepa Madre irrumpe por el hueco del ascensor tras el superviviente!',
            'Sin freno en el subsuelo, el Biorreactor hirviendo revienta el techo de la fundición costera y obliga al Mando Overlord a autorizar la Operación Cauterizar a máxima potencia.',
            'Cazas de ataque a gran altura rugen desde las nubes, convirtiendo todo el muelle, la fundición y la costa en un infierno de napalm mientras las sirenas aúllan por toda la bahía.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'BRECHA CÓDIGO OMEGA // B2 13 CEPA MADRE SIN NEUTRALIZAR!',
              script:
                'Alerta crítica: el Biorreactor B2 13 nunca recibió neutralización criogénica! [short] {crimson:Detectada columna de esporas Cepa 09 rompiendo el pozo de superficie}!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'OPERACIÓN CAUTERIZAR // ATAQUE AÉREO AUTORIZADO',
              script:
                'El patógeno ha roto el techo de la fundición! [beat] Todas las escuadrillas, fuego libre: {crimson:bombardeen con napalm todo el muelle y el complejo hasta la roca madre}!',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline:
            'SIN COMPAÑERO NI LIBRO MAYOR // EMBOSCADO POR LIMPIADORES EN EL MUELLE',
          chronicleParagraphs: [
            'El superviviente sale tambaleándose del montacargas B2 15 hacia una niebla costera asfixiante, completamente solo y sin el Libro Mayor B2 12 para usarlo como seguro.',
            'A mitad del muelle de madera resbaladizo, seis haces láser carmesí de subfusiles silenciados atraviesan la bruma cuando un escuadrón limpiador de Aegis Vanguard emerge de las sombras.',
            'Sin compañero vivo que corrobore su historia ni archivo cifrado listo para emitirse, Overlord 01 ordena borrar al último cabo suelto de The Cradle en las aguas oscuras.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // EQUIPO LIMPIADOR EN EL PERÍMETRO DEL MUELLE',
              script: isElena
                ? 'Buen trabajo congelando el reactor por nosotros, Doctora Rostova. [beat] Lástima que subiera {crimson:sola y sin el Libro Mayor B2 12}. [short] Equipo Alpha, cierren el expediente.'
                : 'Aprecio que neutralizaras el núcleo, Vance. [beat] Lástima que salieras {crimson:solo y con cero respaldo de B2 12}. [short] Equipo Limpiador Alpha, eliminen al último testigo.',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline:
            'CRONÓMETRO 00:00:00 MEDIANOCHE EXPIRADO // PURGA TÉRMICA TOTAL',
          chronicleParagraphs: [
            'En todos los pasillos de The Cradle, los relojes digitales de pared saltan al unísono de 23:59:59 a un parpadeante y sangriento 00:00:00 MEDIANOCHE.',
            'En lo profundo del Subnivel B2, AEGIS CORE libera todos los enclavamientos e inicia la Purga de Esterilización Térmica Hora Cero: una ola de plasma a tres mil grados ruge por cada pozo desde B2 hasta 1F.',
            'Atrapado en el laberinto pasada la medianoche, el agente, cada espécimen y cada secreto del Proyecto Necrogenesis quedan vitrificados en silencio bajo la roca costera.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'CRONÓMETRO 00:00:00 MEDIANOCHE // EJECUTANDO PURGA HORA CERO',
              script:
                'El cronómetro de la instalación alcanzó las {crimson:00:00:00 medianoche}. [short] Ejecutando esterilización térmica automatizada Hora Cero en los cuarenta sectores de The Cradle.',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // SEÑAL PERDIDA EN LA OLA TÉRMICA',
              script:
                'Hora Cero acaba de disparar… la temperatura del núcleo supera los tres mil grados. [beat] Todos los transpondedores cayeron a cero. The Cradle ya no existe.',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline:
            'TRAMPILLA CON HUELLA ABIERTA // LA UNIDAD BUEN CHICO 09 LO CONTROLABA TODO!',
          chronicleParagraphs: [
            'Al girar la tibia Llave de Hueso Deslustrada en la trampilla secreta tras el rack B2 12, el agente se prepara para una cámara biológica y se topa con una acogedora cabina de neón!',
            'Sentado en una silla giratoria con gafas de sol diminutas y auriculares tácticos de DJ hay un esponjoso Shiba Inu tirando de palancas gemelas para hacer marchar al Bio Warden y proteger su cuenco caliente de croquetas del microondas de 1F 02!',
            'Tras una diplomática sesión de caricias en la panza, el agente y el Director Jefe Shiba suben tranquilamente en el ascensor ejecutivo mientras Hale cancela el bombardeo atónito.',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL 10 / 12 // DETRÁS DE LA CONSOLA B2 12',
              script: isElena
                ? 'Espera… detrás de la trampilla de B2 12… [short] un Shiba Inu con gafas diminutas ha estado manejando las palancas del Bio Warden todo este tiempo?!'
                : 'Alto el fuego! Detrás de la consola de servidores B2 12… [short] un Shiba Inu con auriculares tácticos estaba pilotando al Bio Warden?!',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'HUESO OS v9.0 // DIRECTOR JEFE SHIBA [GUAU!]',
              script:
                'Guau! Guau guau! [short] Traducción: {amber:Todos los pisotones del cierre fueron calibrados estrictamente para proteger mis croquetas tibias del microondas}! [beat] Caricias en la panza aceptadas!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // OVERLORD COMPLETAMENTE DESCONCERTADO',
              script:
                'Control, aborte Operación Cauterizar de inmediato… [short] el {cyan:Director Jefe Shiba} tiene mayor rango que toda la junta directiva!',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline:
            '3 CONDENSADORES ESTELARES ALINEADOS // ABDUCIDOS POR LA NAVE NODRIZA SITIO 99!',
          chronicleParagraphs: [
            'Al alinear los tres Condensadores Estelares Brillantes (del helecho de 1F 05, la gaveta nueve de la morgue B1 06 y el conducto helado de B2 08) bajo el tragaluz de 1F 04, un pilar cian atraviesa las nubes en 99.9 MHz!',
            'Un platillo volante cromado de los años noventa desciende sobre el techo roto, bañando el Atrio en luz esmeralda sin gravedad y elevando a Elena, Marcus Vance y a un Bio Warden perplejo que saluda amablemente.',
            'Declarada una tregua interestelar inmediata, todos flotan hacia la Nave Nodriza Sitio 99 para una excursión galáctica en primera clase.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'SUBBANDA 99.9 MHz // RAYO TRACTOR PLATILLO SITIO 99',
              script:
                'Saludos, terrícolas de The Cradle! [short] Subiendo a {cyan:Agente Vance, Doctora Rostova y un Bio Warden confundido que saluda} a la Estación Orbital Sitio 99!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL 11 / 12 // TREGUA INTERESTELAR DECLARADA',
              script: isElena
                ? 'La gravedad se apagó y el Bio Warden está saludando con la mano! [short] Próxima parada: {violet:Nave Nodriza Sitio 99}!'
                : 'Mucho mejor que bajar en el montacargas B2! [short] Sujétate la gabardina, grandulón, nos vamos al espacio!',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline:
            'RUPTURA DE LA CUARTA PARED // CAFÉ PHIN DE MEDIANOCHE EN UNA NOCHE LLUVIOSA DE HANÓI',
          chronicleParagraphs: [
            'Al pulsar el Botón Rojo brillante dentro del Sector 00, los muros de hormigón de The Cradle se disuelven y la cámara retrocede a través de un cálido monitor CRT hasta un escritorio de madera bajo la lluvia nocturna de Hanói.',
            'Junto al teclado, un filtro phin vietnamita de acero gotea lentamente café oscuro sobre leche condensada mientras farolas ámbar brillan tras las gotas de la ventana.',
            'En la sala de descanso del elenco, el Bio Warden y los Bio Husks cuelgan sus credenciales y brindan con tazas de café junto a Marcus Vance y la Dra. Elena Rostova. Gracias por descubrir cada secreto de Necrogenesis: Hora Cero! (@2026 Developed by MrLuke1618.)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'FINAL 12 / 12 // PAUSA DEL CAFÉ DEL ARQUITECTO',
              script:
                'Anulación de cuarta pared activada! [beat] Alejando el plano de {cyan:The Cradle} hacia un escritorio bajo la lluvia en {amber:Hanói}, con café vietnamita recién goteado junto al monitor CRT.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'SALA DEL ELENCO // DESCANSO FUERA DE TURNO',
              script: isElena
                ? 'Mira tras bambalinas: hasta el Bio Warden fichó su salida para tomar café caliente a medianoche! [short] Ni una sola espora a la vista.'
                : 'Hasta el Bio Warden se toma cinco minutos para un café de medianoche en Hanói! [short] Supongo que también nos ganamos un respiro.',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'GRACIAS POR JUGAR // @2026 Developed by MrLuke1618.',
              script:
                'Gracias por dominar cada pasillo, acertijo y secreto de Necrogenesis: Hora Cero! [beat] {cyan:@2026 Developed by MrLuke1618.}',
            },
          ],
        };
    }
  },
};
