import {sanitizeDialogueAndHudText} from '../../constants';
import {LocaleNarrativePack} from './narrativeTypes';

export const PT_NARRATIVE_PACK: LocaleNarrativePack = {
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
    CHIEF_KOWALSKI: 'ENG. KOWALSKI',
    GUARD_MERCER: 'SEGURANÇA BIO',
    SUIT_BLACK_BOX: 'CAIXA PRETA TRAJE',
    VAULT_TERMINAL: 'TERMINAL COFRE',
    SHIBA_DOG: 'DIRETOR SHIBA',
    ARCHITECT: 'O ARQUITETO',
    SYSTEM: 'THE CRADLE',
  },

  vanceRadio: {
    VANCE_RADIO_01: {
      txCode: 'TX 01 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Invasão Portão Sul e Purga de Seis Horas',
      zone: '1F 01 Portão Sul',
      script: sanitizeDialogueAndHudText(
        'Overlord Um na nove quatro ponto oito, Vance. A ressaca da tempestade acabou de acionar os portões automáticos do dique atrás de você. Você tem até meia noite antes que o sistema térmico vitrifique toda a ilha. Continue avançando para dentro e fique longe das passarelas abertas.',
      ),
    },
    VANCE_RADIO_02: {
      txCode: 'TX 02 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Estática de Transpondedores do Setor Quatro',
      zone: '1F 05 Estufa Oeste',
      script: sanitizeDialogueAndHudText(
        'A tormenta está batendo forte no recife externo, Vance, mal consigo copiar a portadora do seu traje. Captando pulsos mortos de transponder do Setor Quatro vindos daquela ala da estufa. Continue varrendo o convés superior e fique longe das torres automáticas.',
      ),
    },
    VANCE_RADIO_03: {
      txCode: 'TX 03 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Cruzamento de Credencial de Rostova',
      zone: '1F 07 Ala de Triagem Médica',
      script: sanitizeDialogueAndHudText(
        'Espere, Vance. Puxei esse carimbo de autorização do nosso manifesto em alto mar. A Doutora Rostova é a bioquímica criogênica chefe desta base secreta, e a chave dela girou horas após o bloqueio do meio dia. Ou ela ainda respira lá dentro, ou Sterling queimou as credenciais dela.',
      ),
    },
    VANCE_RADIO_04: {
      txCode: 'TX 04 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Pico de Sinal Biológico na Segurança',
      zone: '1F 10 Operações de Segurança',
      script: sanitizeDialogueAndHudText(
        'A portadora disparou quando aquela comporta desceu, Vance. Meu visor térmico captou um segundo batimento cardíaco do outro lado da Segurança. Se for Rostova atrás do vidro, mantenha a guarda alta até sabermos se ela está limpa, e siga para o poço do Átrio Principal.',
      ),
    },
    VANCE_RADIO_05: {
      txCode: 'TX 05 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Descida do Elevador Central para o Subnível B1',
      zone: '1F 04 Elevador do Átrio',
      script: sanitizeDialogueAndHudText(
        'O guincho central está descendo você para o convés de contenção alagado, Vance. Concreto armado e água do mar estão retalhando a nove quatro ponto oito aqui no barco. Todas as câmeras estão mortas abaixo do andar principal, então vigie os cantos no escuro.',
      ),
    },
    VANCE_RADIO_06: {
      txCode: 'TX 06 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Pico Térmico e Coleira de Choque Neural',
      zone: 'Corredor de Contenção B1',
      script: sanitizeDialogueAndHudText(
        'Vance, um pico térmico enorme acabou de acender seu corredor! Seja lá o que esteja caçando lá embaixo, usa uma coleira neural ativa soltando faíscas a cada poucos segundos e ignora chumbo comum. Não troque tiros num corredor estreito, quebre a linha de visão e siga andando.',
      ),
    },
    VANCE_RADIO_07: {
      txCode: 'TX 07 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Sinal de Socorro na Câmara Criogênica',
      zone: 'Acesso à Câmara B1',
      script: sanitizeDialogueAndHudText(
        'Pulso fraco de transponder dentro da câmara de descontaminação à frente, Vance. É Rostova naquela frequência do laboratório, e as vedações de pressão estão falhando rápido. Escolha sua, contratado: tire ela dessa câmara ou deixe a antepara e avance para os conveses inferiores.',
      ),
    },
    VANCE_RADIO_08: {
      txCode: 'TX 08 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Barco Retransmissor Triangularizado',
      zone: 'Corredor de Saída B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Escute bem, Vance. A tempestade abriu o suficiente para o radar costeiro da Aegis triangular meu barco retransmissor. Consigo manter nove quatro ponto oito aberta até meia noite, nem um segundo a mais antes que o bloqueio nos corte no escuro. Não fique atolado em B1.',
      ),
    },
    VANCE_RADIO_09: {
      txCode: 'TX 09 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Entrada na Ala Criogênica do Subnível B2',
      zone: 'B2 01 Entrada Subnível B2',
      script: sanitizeDialogueAndHudText(
        'Rocha profunda está cortando minha antena marítima até sobrar só estática, Vance. Linhas subzero cruzam todo o Subnível B2, e os servidores de arquivo executivo de Sterling ainda devem estar rodando aí embaixo. Cuidado com a geada e mantenha sua arma seca.',
      ),
    },
    VANCE_RADIO_10: {
      txCode: 'TX 10 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Movimento no Aqueduto Ácido e Anexo',
      zone: 'Setor B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'As ondas estão martelando o casco aqui fora e a janela da meia noite está se esgotando rápido, Vance. Rastreando contatos biológicos pesados perto do Aqueduto Ácido e do Anexo de Segurança congelado. Mantenha a respiração firme nesse frio e vigie cada porta.',
      ),
    },
    VANCE_RADIO_11: {
      txCode: 'TX 11 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Sinal do Livro Razão e Purga do Reator',
      zone: 'Ala do Reator B2 12 / B2 13',
      script: sanitizeDialogueAndHudText(
        'Peguei o aperto de mão criptografado do livro razão de Sterling na antena do barco, Vance! O envio está na fila na nove quatro ponto oito, apenas segure o convés do reator enquanto a purga criogênica trava o núcleo. Se esse neutralizador falhar, nem queimar a ilha impedirá a cepa de chegar ao mar.',
      ),
    },
    VANCE_RADIO_12: {
      txCode: 'TX 12 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Pacote Criptografado Overlord Desligando',
      zone: 'B2 15 Subida do Elevador de Carga',
      script: sanitizeDialogueAndHudText(
        'A gaiola de carga está subindo, Vance! Bloqueio direcional está rasgando meu mastro, mas a rajada criptografada está cruzando o horizonte agora mesmo. Sobreviva a esse poço e chegue ao píer antes que a meia noite bata zero. Overlord desligando.',
      ),
    },
  },

  elenaRadio: {
    ELENA_RADIO_01: {
      txCode: 'TX 01 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Interceptação de Portadora na Estufa Oeste',
      zone: '1F 05 Estufa Oeste',
      script: sanitizeDialogueAndHudText(
        'Espere, copiando uma portadora de socorro ao vivo na nove quatro ponto oito vinda da Estufa Oeste. Identifique se. Doutora Rostova? Escute bem, sou Overlord Um, retransmissor em alto mar. O dique travou há quinze minutos, e o sistema térmico da meia noite vai vitrificar toda a ilha às zero horas. Afaste se das linhas geladas rompidas e siga avançando para dentro.',
      ),
    },
    ELENA_RADIO_02: {
      txCode: 'TX 02 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Registros Clonados de Acesso Criogênico',
      zone: '1F 07 Ala de Triagem Médica',
      script: sanitizeDialogueAndHudText(
        'Puxei os mesmos carimbos de autorização no meu retransmissor em alto mar, Doutora Rostova. O Diretor Sterling clonou suas credenciais criogênicas horas após a brecha do meio dia. Se quiser provas limpas de que nunca assinou testes em humanos, os registros brutos do servidor ficam no Subnível B2.',
      ),
    },
    ELENA_RADIO_03: {
      txCode: 'TX 03 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Avistamento de Contratado na Segurança',
      zone: '1F 10 Operações de Segurança',
      script: sanitizeDialogueAndHudText(
        'A portadora saltou na estática da tempestade quando aquela comporta caiu, Doutora. Meu visor térmico captou um contratado externo do outro lado do vidro. Ele não faz parte da varredura de limpeza de Sterling, então segure o fogo e avance rumo ao Átrio Principal.',
      ),
    },
    ELENA_RADIO_04: {
      txCode: 'TX 04 // ATO I',
      actLabel: 'ATO I // ANDAR 1F',
      title: 'Intertravamento de Retorno do Elevador',
      zone: '1F 04 Átrio Principal',
      script: sanitizeDialogueAndHudText(
        'A telemetria do guincho mostra que a gaiola do poço central já repousa lá embaixo no Subnível B1, Doutora Rostova. Três medalhões dos fundadores travam o freio do console do átrio. Vasculhe as alas superiores para trazer a gaiola de volta.',
      ),
    },
    ELENA_RADIO_05: {
      txCode: 'TX 05 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Descida por Retorno ao Subnível B1',
      zone: '1F 04 Elevador do Átrio',
      script: sanitizeDialogueAndHudText(
        'O retorno do guincho funcionou, você está descendo para o Subnível B1, Doutora. Concreto alagado e interferência da água do mar estão rasgando a nove quatro ponto oito aqui no barco. Mantenha suas botas silenciosas nessa água parada, o som viaja rápido lá embaixo.',
      ),
    },
    ELENA_RADIO_06: {
      txCode: 'TX 06 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Alerta Biométrico da Coleira de Julian Thorne',
      zone: 'Corredor de Contenção B1',
      script: sanitizeDialogueAndHudText(
        'Doutora Rostova, um contato térmico massivo acabou de entrar no seu corredor! Espere, essa etiqueta da coleira neural pertence a Julian Thorne. Seja lá o que ele tenha injetado em si mesmo, o homem que você conhecia já se foi. Quebre a linha de visão e não tente alcançá lo.',
      ),
    },
    ELENA_RADIO_07: {
      txCode: 'TX 07 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Transponder Preso na Câmara Criogênica',
      zone: 'Acesso à Câmara B1',
      script: sanitizeDialogueAndHudText(
        'Transponder preso pulsando dentro da câmara de descontaminação à frente, Rostova. É Vance, o contratado lá de cima, e as vedações da comporta interna estão falhando. Escolha sua, Doutora: anule a trava e tire ele de lá, ou deixe a antepara e avance para os laboratórios inferiores.',
      ),
    },
    ELENA_RADIO_08: {
      txCode: 'TX 08 // ATO II',
      actLabel: 'ATO II // SUBNÍVEL B1',
      title: 'Barco Retransmissor Triangularizado',
      zone: 'Corredor de Saída B1 08 / B1 10',
      script: sanitizeDialogueAndHudText(
        'Tráfego ruim, Rostova. A tormenta abriu o bastante para o radar costeiro da Aegis triangular meu barco retransmissor. Consigo manter nove quatro ponto oito aberta até meia noite antes que o bloqueio direcional me tire do ar. Continue avançando para o poço de carga inferior.',
      ),
    },
    ELENA_RADIO_09: {
      txCode: 'TX 09 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Cofre do Subnível B2 e Núcleo do Servidor',
      zone: 'B2 01 Entrada Subnível B2',
      script: sanitizeDialogueAndHudText(
        'Rocha profunda está sufocando minha portadora marítima até virar sussurro, Doutora. A pressão dos coletores subzero ainda resiste no Subnível B2. Seu antigo arquivo criogênico e os servidores executivos de Sterling ficam ambos neste convés, então mova se com cautela na geada.',
      ),
    },
    ELENA_RADIO_10: {
      txCode: 'TX 10 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Varredura no Aqueduto e Anexo de Segurança',
      zone: 'Setor B2 07 / B2 08',
      script: sanitizeDialogueAndHudText(
        'A janela da meia noite está fechando rápido e o mar está jogando pesado lá fora, Rostova. Minha varredura térmica mostra movimento intenso perto do Aqueduto Ácido e do Anexo de Segurança congelado. Seja metódica, observe a neblina gelada e cheque cada porta.',
      ),
    },
    ELENA_RADIO_11: {
      txCode: 'TX 11 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Drive de Denúncia e Purga do Reator',
      zone: 'Ala do Reator B2 04 / B2 13',
      script: sanitizeDialogueAndHudText(
        'A antena do meu barco travou no seu drive de denúncia criptografado, Doutora! Segure o convés do reator enquanto o neutralizador criogênico inunda o Núcleo Biorreator. Assim que as comportas de contenção fecharem, vá direto para o vestíbulo de carga.',
      ),
    },
    ELENA_RADIO_12: {
      txCode: 'TX 12 // ATO III',
      actLabel: 'ATO III // SUBNÍVEL B2',
      title: 'Subida de Carga Overlord Desligando',
      zone: 'B2 15 Subida do Elevador de Carga',
      script: sanitizeDialogueAndHudText(
        'A gaiola de carga está subindo, Elena! O bloqueio da Aegis está martelando meu casco, mas seu drive de denúncia e o livro razão de Sterling estão cruzando o horizonte agora mesmo. Sobreviva a esse poço do elevador e limpe o píer antes que meia noite marque zero. Overlord desligando.',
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
        ? '1 hora e 45 minutos'
        : `${elenaHoursLeft} horas e 45 minutos`;
    if (operativeId === 'elena') {
      return {
        introPrompt: sanitizeDialogueAndHudText(
          `Portadora desconhecida em 94.8 megahertz, identifique se! [short] Os portões externos do dique dispararam às {cyan:${vanceStartClock}} quando Recon 01 invadiu o muro sul. [beat] O relógio marca {cyan:${elenaStartClock}}, restando {amber:${elenaWindowText}} até {crimson:00:00:00 Hora Zero}. [short] A telemetria localiza esse fone de guarda dentro de {cyan:1F 05 Estufa Oeste}: quem está transmitindo?`,
        ),
        breachFollowup: sanitizeDialogueAndHudText(
          `Copiado, Doutora Rostova, Overlord Um em alto mar. [short] Um batedor invadiu quinze minutos antes de você, então fique alerta no frio. [beat] Avance em direção ao {crimson:Átrio Principal} e encontre um poço até os conveses inferiores antes da meia noite.`,
        ),
        extractionFollowup: sanitizeDialogueAndHudText(
          `O dique automático travou firme, Doutora Rostova. Sua única saída aberta é o {crimson:Poço de Carga} no fundo de {cyan:The Cradle}. [short] Um contratado externo invadiu o portão sul quinze minutos antes de você, então vigie seus cantos. Siga rumo ao {crimson:Átrio Principal} antes de {crimson:00:00:00 Hora Zero}!`,
        ),
      };
    }
    return {
      introPrompt: sanitizeDialogueAndHudText(
        `Recon 01 Vance, aqui é {cyan:Overlord Um Comandante Hale} na 94.8 MHz do barco retransmissor em alto mar. [short] A ressaca acionou os portões automáticos do dique às {cyan:${vanceStartClock}}, deixando {amber:${windowHrs} horas reais} até {crimson:00:00:00 Hora Zero}. [beat] Leio sua baliza em {crimson:1F 01 Portão Sul}: confirme sua situação!`,
      ),
      breachFollowup: sanitizeDialogueAndHudText(
        `Cópia limpa, Vance. [short] Continue avançando para dentro, varra a ala de recepção e fique longe das passarelas abertas. [beat] Abaixo do Andar 1F todas as câmeras do complexo estão mortas, então mantenha os olhos abertos e controle o barulho no escuro.`,
      ),
      extractionFollowup: sanitizeDialogueAndHudText(
        `Os portões automáticos do dique estão travados, Vance, então sua única saída desta ilha é o profundo {crimson:Poço de Carga} antes de {crimson:00:00:00 Hora Zero}. [short] Continue avançando pelo Andar 1F e encontre uma rota até o Subnível B1!`,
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
    const cs = isElena ? 'Doutora Rostova' : 'Vance';
    return {
      intel_01_deployment: {
        code: isElena ? 'TX 01 // 1F 05 ESTUFA' : 'TX 01 // 1F 01 PORTÃO SUL',
        title: `TX 01 Contato de Bloqueio do Dique [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RETRANSMISSOR EM ALTO MAR OVERLORD UM',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Copio uma portadora de socorro ao vivo na nove quatro ponto oito vinda da Estufa Oeste, ${cs}. [short] O relógio marca {cyan:${activeStartClock}}, quinze minutos após o bloqueio do dique, deixando {amber:${activeWindowTxt}} antes que o sistema térmico vitrifique {crimson:The Cradle} à {crimson:00:00:00 meia noite}. [beat] Afaste se das linhas geladas rompidas, avance para dentro e siga para o {crimson:Elevador de Carga B2 15}.`
            : `Overlord Um na nove quatro ponto oito, Vance. [short] A ressaca acabou de acionar os portões automáticos do dique atrás de você às {cyan:${activeStartClock}}. [beat] Você tem {amber:${activeWindowTxt}} até {crimson:00:00:00 meia noite} antes que o sistema térmico vitrifique toda a ilha. Continue avançando para dentro e fique longe das passarelas abertas.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? `Cmdte. Hale (TX 01): Dique travado após {cyan:${activeStartClock}}! Afaste se das linhas rompidas em {cyan:1F 05} e chegue a {crimson:B2 15} antes de {crimson:00:00:00}.`
            : `Cmdte. Hale (TX 01): Portões do dique acionados! Alcance o {crimson:Poço de Carga B2 15} antes da proteção térmica {crimson:00:00:00}.`,
        ),
        bullets: [
          {
            label: 'PROTEÇÃO TÉRMICA DA MEIA NOITE',
            richLine: sanitizeDialogueAndHudText(
              'O sistema térmico dispara à {crimson:00:00:00 meia noite}, chegue ao {crimson:Elevador B2 15} antes da ilha vitrificar.',
            ),
          },
          {
            label: 'BLOQUEIO DO PERÍMETRO NA TEMPESTADE',
            richLine: sanitizeDialogueAndHudText(
              'Portões automáticos do dique fechados; avance para dentro e evite {amber:passarelas} expostas.',
            ),
          },
        ],
      },
      intel_02_atrium: {
        code: 'TX 02 // 1F 04 ÁTRIO',
        title: `TX 02 Elevador dos Três Emblemas [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RETRANSMISSOR EM ALTO MAR OVERLORD UM',
        voiceScript: sanitizeDialogueAndHudText(
          isElena
            ? `Sua baliza acabou de entrar em {cyan:1F 04 Átrio Principal}, ${cs}. [short] A telemetria do guincho mostra a gaiola norte do {crimson:Elevador B1} já lá embaixo no Subnível B1, travada pelo {cyan:Pedestal de Três Emblemas}. [beat] Recupere os {crimson:Emblemas Sol, Lua e Estrela} de {crimson:1F 03 Depósito, 1F 07 Farmácia Fria e 1F 09 Escritório} para anular o intertravamento e chamar a gaiola.`
            : `Sua baliza acabou de entrar em {cyan:1F 04 Átrio Principal}, ${cs}. [short] As plantas mostram o {crimson:Elevador B1} norte preso pelo {cyan:Pedestal de Três Emblemas}. [beat] Recupere os {crimson:Emblemas Sol, Lua e Estrela} de {crimson:1F 03 Depósito, 1F 07 Farmácia Fria e 1F 09 Escritório} para soltar as travas do guincho.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isElena
            ? 'Cmdte. Hale (TX 02): Encaixe os {crimson:Emblemas Sol, Lua e Estrela} no {cyan:Pedestal 1F 04} para chamar o {crimson:Elevador B1} para 1F.'
            : 'Cmdte. Hale (TX 02): Encaixe os {crimson:Emblemas Sol, Lua e Estrela} de {cyan:1F 03, 1F 07 e 1F 09} no {cyan:Pedestal 1F 04}.',
        ),
        bullets: [
          {
            label: 'PEDESTAL DE INTERTRAVAMENTO',
            richLine: sanitizeDialogueAndHudText(
              isElena
                ? 'Encaixe os três {crimson:Emblemas Fundadores} no {cyan:Pedestal 1F 04} para chamar o {crimson:Elevador B1} do Subnível B1.'
                : 'Encaixe cada {crimson:Emblema Fundador} no {cyan:Pedestal 1F 04} para liberar as travas do poço norte.',
            ),
          },
          {
            label: 'SETORES DA ALA SUPERIOR',
            richLine: sanitizeDialogueAndHudText(
              'Vasculhe {crimson:1F 03 Depósito, 1F 07 Farmácia Fria e 1F 09 Escritório} para destravar o {crimson:Elevador B1}.',
            ),
          },
        ],
      },
      intel_07_quarantine_armory: {
        code: 'TX 03 // 1F QUARENTENA',
        title: `TX 03 Cifra da Triagem e Arsenal [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RETRANSMISSOR EM ALTO MAR OVERLORD UM',
        voiceScript: sanitizeDialogueAndHudText(
          `Lendo sua portadora dentro da {cyan:Ala de Quarentena 1F}, ${cs}. [short] O {cyan:Armário de Triagem 1F 06} a nordeste guarda equipamento reserva e a cifra do cofre para o {crimson:Arsenal 1F 11}. [beat] Fique de olho nas telas de {cyan:1F 10 Segurança}, e não desperdice chumbo nas placas frontais de {amber:Riot Husks Blindados}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 03): Pegue a cifra em {cyan:1F 06} para abrir {crimson:Arsenal 1F 11} e evite {amber:placas frontais de Riot Husks}.',
        ),
        bullets: [
          {
            label: 'ACESSO AO COFRE DO ARSENAL',
            richLine: sanitizeDialogueAndHudText(
              'Decifre {cyan:Armário 1F 06} para destravar {crimson:Cofre Arsenal 1F 11} e seu corredor de retorno.',
            ),
          },
          {
            label: 'HOSPEDEIROS COM ESCUDO BALÍSTICO',
            richLine: sanitizeDialogueAndHudText(
              '{amber:Riot Husks Pesados} desviam disparos frontais com placas de aço; flanqueie por trás.',
            ),
          },
        ],
      },
      intel_03_b1_containment: {
        code: 'TX 04 // B1 01 RETRANSMISSÃO CEGA',
        title: `TX 04 Alerta da Câmara Subnível B1 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // SINAL MARÍTIMO DEGRADADO',
        voiceScript: sanitizeDialogueAndHudText(
          `Você alcançou o {cyan:Subnível B1}, ${cs}, onde {amber:todas as câmeras estão mortas}. [short] Sensores sísmicos acabaram de marcar um sobrevivente preso dentro da {crimson:Câmara B1 01} com o oxigênio caindo! [beat] Desvie energia do {crimson:Fusível 400A em Gerador B1 07} ou de uma {cyan:Bateria de Lítio em Duto B1 02} logo ao lado.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 04): Destranque {crimson:Câmara B1 01} usando {crimson:Fusível 400A B1 07} ou {cyan:Bateria de Lítio B1 02}.',
        ),
        bullets: [
          {
            label: 'ABERTURA DA CÂMARA',
            richLine: sanitizeDialogueAndHudText(
              `Destranque {crimson:Câmara B1 01} com {crimson:Fusível 400A B1 07} ou {cyan:Bateria B1 02} (resistência de ${airlockWaveSec}s).`,
            ),
          },
          {
            label: 'SANTUÁRIO DA CÂMARA ESCURA',
            richLine: sanitizeDialogueAndHudText(
              '{crimson:Câmara Escura Fotográfica B1 03} ao norte de B1 01 segue selada contra hostis.',
            ),
          },
        ],
      },
      intel_08_b1_power_morgue: {
        code: 'TX 05 // B1 04 TRAVA DE CARGA',
        title: `TX 05 Energia do Gerador e Cartão [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // SINAL MARÍTIMO DEGRADADO',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `As plantas mostram que o {crimson:Elevador de Carga B1 04 para B2} exige duas travas abertas, ${cs}. [short] Restaure {cyan:480V no Salão dos Geradores B1 07} e revele o {crimson:Rolo de Filme de B1 06 Necrotério} na {cyan:Câmara Escura B1 03} para alcançar o {crimson:Cartão Criogênico no Cofre B1 10}. [beat] Atenção às {amber:Válvulas de Vapor Vermelhas em B1 07} se Goliat cercar você.`
            : `As plantas mostram que o {crimson:Elevador de Carga B1 04 para B2} exige duas travas abertas, ${cs}. [short] Restaure {cyan:480V no Salão dos Geradores B1 07} e recupere o {crimson:Cartão Criogênico em B1 05 Autópsia}. [beat] Purgue as {amber:Válvulas de Vapor Vermelhas em B1 07} perto de Goliat e confira o filme {cyan:B1 03} para o código do cofre da {crimson:.44 Magnum}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          isNightmare
            ? 'Cmdte. Hale (TX 05): {crimson:Elevador B2} exige {cyan:Energia B1 07} mais {crimson:Cartão B1 10} via {cyan:Banho Químico B1 03}.'
            : 'Cmdte. Hale (TX 05): {crimson:Elevador B2} exige {cyan:Energia B1 07} mais {crimson:Cartão B1 05}. Use {amber:Válvulas de Vapor} em Goliat.',
        ),
        bullets: [
          {
            label: 'INTERTRAVAMENTO DUPLO B2',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Libere {crimson:Elevador B1 04 para B2} com {cyan:480V B1 07} e {crimson:Cartão Criogênico do Cofre B1 10}.'
                : 'Libere {crimson:Elevador B1 04 para B2} com {cyan:480V B1 07} e {crimson:Cartão Criogênico de B1 05}.',
            ),
          },
          {
            label: 'VÁLVULAS DA SALA DE TURBINAS',
            richLine: sanitizeDialogueAndHudText(
              'Purgue {amber:Válvulas de Vapor Vermelhas} dentro de {cyan:B1 07} para atordoar o Sujeito 04 Goliat.',
            ),
          },
        ],
      },
      intel_04_bio_warden: {
        code: 'TX 06 // ALERTA SÍSMICO',
        title: 'TX 06 Aviso da Coleira do Bio Warden',
        frequencyLabel: '94.8 MHz // RAJADA SÍSMICA PRIORITÁRIA',
        voiceScript: sanitizeDialogueAndHudText(
          `Pico sísmico prioritário na nove quatro ponto oito, ${cs}: {amber:passos pesados de coturno} estão varrendo o Subnível B1! [short] {amber:Pare de trocar tiros no torso}, esse {amber:Bio Warden} fecha ferimentos comuns de bala no impacto. [beat] Sobrecarregue a {cyan:coleira de choque neural} dele para um {cyan:atordoamento de ${collarStunTxt} segundos}, ou apague sua luz atrás de cobertura e quebre a linha de visão.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdte. Hale (TX 06): {amber:Bio Warden cura tiros no corpo}! Sobrecarregue {cyan:Coleira (${collarStunTxt}s)} ou abrigue se em {crimson:B1 03}.`,
        ),
        bullets: [
          {
            label: 'SOBRECARGA NA COLEIRA',
            richLine: sanitizeDialogueAndHudText(
              `Atinja com arco ou foco a {amber:coleira do Bio Warden} para atordoá lo por {cyan:${collarStunTxt} segundos}.`,
            ),
          },
          {
            label: 'SILÊNCIO ÓPTICO E COBERTURA',
            richLine: sanitizeDialogueAndHudText(
              'Corte seu feixe atrás de cobertura para quebrar visão ou recue para a {crimson:Câmara Escura B1 03}.',
            ),
          },
        ],
      },
      intel_09_b1_theater: {
        code: 'TX 07 // B1 ALA CIRÚRGICA LESTE',
        title: `TX 07 Corredor Alagado e Ala Cirúrgica [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ALERTA ACÚSTICO SUBNÍVEL',
        voiceScript: sanitizeDialogueAndHudText(
          `Cuide onde pisa na ala cirúrgica leste, ${cs}. [short] Água parada no {amber:Corredor B1 11} ecoa feito trovão a menos que gire a {cyan:Roda de Drenagem em B1 08 Bombas}. [beat] Pegue {cyan:granadas de luz e equipamento de choque} em {cyan:B1 13 Preparo} antes de invadir {crimson:B1 12 Centro Cirúrgico} se quiser tirar seu parceiro ileso do {amber:Bio Warden}.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 07): Drene {amber:B1 11} em {cyan:B1 08} e confira equipamento de choque em {cyan:B1 13} antes de {crimson:B1 12}.',
        ),
        bullets: [
          {
            label: 'DRENAGEM NAS BOMBAS',
            richLine: sanitizeDialogueAndHudText(
              'Gire a {cyan:Roda de Drenagem B1 08} para silenciar respingos altos no {amber:Corredor B1 11}.',
            ),
          },
          {
            label: 'INTERVENÇÃO CIRÚRGICA',
            richLine: sanitizeDialogueAndHudText(
              'Use {cyan:Flashbangs ou Células de B1 13} em até 10s dentro de {crimson:B1 12} para manter seu parceiro ileso.',
            ),
          },
        ],
      },
      intel_05_b2_cryo: {
        code: 'TX 08 // B2 01 ROCHA PROFUNDA',
        title: `TX 08 Chegada ao Subnível B2 [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ESTÁTICA DE ROCHA PROFUNDA',
        voiceScript: sanitizeDialogueAndHudText(
          `Mal copio sua portadora pela rocha profunda em {cyan:Plataforma B2 01}, ${cs}. [short] Recarregue suas células na doca leste, destrave a {cyan:Escada Atalho B2 02} de volta a B1 04 e tome fôlego em {crimson:Alojamento B2 03}. [beat] Guarde {amber:Ervas Azuis e Gel Antídoto} de {cyan:B2 03 e B2 04} antes de cruzar o canal ácido.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 08): Destrave {cyan:Escada B2 02}, confira {crimson:B2 03} e leve {amber:Ervas Azuis} de {cyan:B2 04}.',
        ),
        bullets: [
          {
            label: 'POÇO DE ESCADA E DOCA',
            richLine: sanitizeDialogueAndHudText(
              'Recarregue em {cyan:B2 01}, abra {cyan:Escada B2 02} para B1 04 e abrigue se em {crimson:Alojamento B2 03}.',
            ),
          },
          {
            label: 'PREPARO PARA O AQUEDUTO ÁCIDO',
            richLine: sanitizeDialogueAndHudText(
              'Separe {amber:Ervas Azuis e Gel Antídoto} em {cyan:B2 03 e B2 04} antes de girar B2 07.',
            ),
          },
        ],
      },
      intel_10_b2_aqueduct: {
        code: 'TX 09 // B2 CRIO E AQUEDUTO',
        title: `TX 09 Neutralizador e Ponte Levadiça [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // ESTÁTICA DE ROCHA PROFUNDA',
        voiceScript: sanitizeDialogueAndHudText(
          isNightmare
            ? `Visores térmicos dispararam dentro do {cyan:Criolab B2 05}, ${cs}! [short] Purgue os {amber:quatro Dutos de Resfriamento} para congelar a Hidra, depois misture {crimson:Base Criogênica de B2 08} e {crimson:Extrato de B2 09} na centrífuga. [beat] Tenha {amber:Ervas Azuis} por perto ao girar a {cyan:Ponte Levadiça B2 07} sobre o escoamento ácido.`
            : `Visores térmicos dispararam dentro do {cyan:Criolab B2 05}, ${cs}! [short] Purgue os {amber:quatro Dutos de Resfriamento} para congelar a Hidra, depois misture {crimson:Base Criogênica de B2 04} e {crimson:Extrato Botânico} formando o {crimson:Neutralizador Criogênico}. [beat] Tenha {amber:Ervas Azuis} perto ao baixar a {cyan:Ponte Ácida B2 07} a leste.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 09): Congele a Hidra nos {amber:Dutos}, sintetize {crimson:Neutralizador} em {cyan:B2 05} e gire {cyan:B2 07}.',
        ),
        bullets: [
          {
            label: 'SÍNTESE DO NEUTRALIZADOR',
            richLine: sanitizeDialogueAndHudText(
              isNightmare
                ? 'Combine {crimson:Base B2 08 e Extrato B2 09} na {cyan:Centrífuga B2 05} para dissolver as {crimson:vinhas B2 07}.'
                : 'Combine {crimson:Base B2 04 e Extrato B2 05} na {cyan:Centrífuga B2 05} para dissolver as {crimson:vinhas B2 07}.',
            ),
          },
          {
            label: 'ESCOAMENTO ÁCIDO NA PONTE',
            richLine: sanitizeDialogueAndHudText(
              'Mantenha {amber:Ervas Azuis ou Gel Antídoto} prontos na {cyan:Manivela B2 07} contra respingos cáusticos.',
            ),
          },
        ],
      },
      intel_06_aegis_core: {
        code: 'TX 10 // B2 13 NÚCLEO REATOR',
        title: `TX 10 Cerco ao Núcleo Biorreator [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // TELEMETRIA TÉRMICA CRÍTICA',
        voiceScript: sanitizeDialogueAndHudText(
          `O calor do núcleo está no limite vermelho, ${cs}: destranque as portas blindadas na {cyan:Ponte B2 10} e entre em {crimson:B2 13 Núcleo Biorreator}! [short] Injete o {crimson:Neutralizador Criogênico} na {cyan:Porta do Núcleo} e segure o convés por {cyan:${siegeSecTxt} segundos}. [beat] Mire nos {amber:nodos císticos carmesins brilhantes} para cortar esses tentáculos do núcleo e soltar qualquer amarra.`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          `Cmdte. Hale (TX 10): Injete {crimson:Neutralizador} em {cyan:B2 13} ({cyan:${siegeSecTxt}s}: corte {amber:Nodos Císticos Carmesins}).`,
        ),
        bullets: [
          {
            label: 'CONGELAR CEPA MÃE',
            richLine: sanitizeDialogueAndHudText(
              'Injetar {crimson:Neutralizador Criogênico} em {cyan:B2 13} estilhaça a carapaça do Apex Warden em {crimson:B2 15}.',
            ),
          },
          {
            label: 'PONTO FRACO DOS CISTOS',
            richLine: sanitizeDialogueAndHudText(
              'Acertar {amber:nodos císticos carmesins brilhantes} corta os tentáculos do núcleo na hora.',
            ),
          },
        ],
      },
      intel_11_final_30m: {
        code: 'TX 11 // 23:30:00 ÚLTIMOS 30 MIN',
        title: `TX 11 Alerta dos Últimos Trinta Minutos [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // RAJADA MARÍTIMA PRIORITÁRIA',
        voiceScript: sanitizeDialogueAndHudText(
          `Tráfego prioritário na nove quatro ponto oito, ${cs}! [short] Os relógios da ilha acabam de bater {crimson:23:30:00}, restando {crimson:trinta minutos até 00:00:00 Hora Zero}! [beat] Tubos de plasma sob o {amber:Subnível B2} já passam de dois mil graus. [short] Inunde o {cyan:Núcleo B2 13}, garanta o {crimson:Livro Razão B2 12} e chegue ao {crimson:Elevador B2 15} agora!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 11): Relógio em {crimson:23:30:00} ({crimson:faltam 30m})! Purgue {cyan:B2 13}, pegue {crimson:Livro B2 12} e vá a {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'TRINTA MINUTOS ATÉ MEIA NOITE',
            richLine: sanitizeDialogueAndHudText(
              'Às {crimson:00:00:00}, o plasma automático da Hora Zero vitrifica cada convés de {crimson:The Cradle}.',
            ),
          },
          {
            label: 'LISTA FINAL DE EXTRAÇÃO',
            richLine: sanitizeDialogueAndHudText(
              'Conclua {cyan:Purga B2 13}, garanta {crimson:Livro Razão B2 12} e embarque em {crimson:Elevador B2 15}.',
            ),
          },
        ],
      },
      intel_12_freight_climax: {
        code: 'TX 12 // B2 15 POÇO DE CARGA',
        title: `TX 12 Livro Razão e Subida Final [${diffLabel}]`,
        frequencyLabel: '94.8 MHz // LINK DE EXTRAÇÃO EM ALTO MAR',
        voiceScript: sanitizeDialogueAndHudText(
          `Reta final, ${cs}! [short] Não saia sem o {crimson:Livro Razão Necrogenesis} dentro de {cyan:B2 12 Arquivo de Dados} para ninguém enterrar esta noite, e pegue munição reserva em {crimson:B2 14}. [beat] No {crimson:Elevador de Carga B2 15}, acione os {amber:Pilones de Choque de canto} contra o Apex Warden até o {crimson:Canhão Elétrico do Teto} descer!`,
        ),
        bannerSummary: sanitizeDialogueAndHudText(
          'Cmdte. Hale (TX 12): Pegue {crimson:Livro Razão B2 12}, depois acione {amber:Pilones de Choque} e dispare o {crimson:Canhão do Teto} em {crimson:B2 15}!',
        ),
        bullets: [
          {
            label: 'PROVA DO LIVRO RAZÃO',
            richLine: sanitizeDialogueAndHudText(
              'Levar o {crimson:Livro Razão de B2 12} garante que a Aegis não consiga esconder o surto.',
            ),
          },
          {
            label: 'CLÍMAX DO POÇO DE CARGA',
            richLine: sanitizeDialogueAndHudText(
              'Acione {amber:Pilones de Choque} em {crimson:B2 15} e dispare o {crimson:Canhão do Teto} para liberar o poço.',
            ),
          },
        ],
      },
    };
  },

  cutscenes: {
    scene_01_vance: {
      subtitle: sanitizeDialogueAndHudText(
        'Soldada por fora. Certo, {crimson:Daniel}, onde é que você está?',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'Soldada por fora. [short] Certo, Daniel, onde é que você está?',
      ),
      titleBadge: 'CENA 01 // 1F 01 PORTÃO SUL',
    },
    scene_01_elena: {
      subtitle: sanitizeDialogueAndHudText(
        'A queda pelo duto segurou, e esse {cyan:rádio 94.8 MHz} de guarda conectou com Hale. Espere… um {cyan:visor antimotim rachado} junto às floreiras, com {amber:Cabo D. Vance} escrito na alça.',
      ),
      voiceScript: sanitizeDialogueAndHudText(
        'A queda pelo duto segurou, e esse rádio de nove quatro ponto oito megahertz conectou com Hale. [short] Espere, um visor antimotim rachado junto às floreiras, com Cabo D. Vance escrito na alça.',
      ),
      titleBadge: 'CENA 01 // 1F 05 ESTUFA OESTE',
    },
    scene_02: {
      subtitleVance: sanitizeDialogueAndHudText(
        'A {amber:blindagem frontal} segurou até a torreta. Tenho que flanquear essa coisa.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'A blindagem frontal segurou até a torreta. [short] Tenho que flanquear essa coisa.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        '{amber:Placas pesadas} bem no peito. Tiros diretos não vão resolver muita coisa.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Placas pesadas bem no peito. [short] Tiros diretos não vão resolver muita coisa.',
      ),
      titleBadge: 'CENA 02 // 1F 08 CORREDOR NORTE',
    },
    scene_03_vance: [
      'Mãos! Quero ver suas mãos agora mesmo!',
      'Não atire! Por favor, estou desarmada! O jaleco, olhe, eu trabalho aqui!',
      'Rostova… ala criogênica. Meu nome é Vance, extração contratada. Fique longe da escada principal, estou descendo para B1.',
    ],
    scene_03_elena: [
      'Espere, espere, não atire! Doutora Elena Rostova, ala criogênica!',
      'Respire fundo, Rostova. Meu nome é Vance. Tranque essa porta atrás de você e mantenha a cabeça baixa.',
    ],
    scene_03_badge: 'CENA 03 // 1F 10 SEGURANÇA E CFTV',
    scene_04: {
      subtitleVance: sanitizeDialogueAndHudText(
        'As câmeras do prédio morreram aqui embaixo, Hale. Ligando minha {cyan:câmera corporal} ao vivo agora.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'As câmeras do prédio morreram aqui embaixo, Hale. [short] Ligando minha câmera corporal ao vivo agora.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Os feeds da instalação foram cortados. Passando minha {cyan:câmera de lapela} para transmissão direta agora.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Os feeds da instalação foram cortados. [short] Passando minha câmera de lapela para transmissão direta agora.',
      ),
      titleBadge: 'CENA 04 // B1 01 ELEVADOR DE SERVIÇO',
    },
    scene_05: {
      subtitleVance: sanitizeDialogueAndHudText(
        'Os tiros ricochetearam nele! Olha aquela {cyan:coleira} brilhando no pescoço dele.',
      ),
      voiceVance: sanitizeDialogueAndHudText(
        'Os tiros ricochetearam nele! [short] Olha aquela coleira brilhando no pescoço dele.',
      ),
      subtitleElena: sanitizeDialogueAndHudText(
        'Julian… meu Deus. Essa {cyan:coleira de choque} é a única coisa segurando ele.',
      ),
      voiceElena: sanitizeDialogueAndHudText(
        'Julian, meu Deus. [short] Essa coleira de choque é a única coisa segurando ele.',
      ),
      titleBadge: 'CENA 05 // B1 01 VIDRO DE OBSERVAÇÃO',
    },
    scene_06: {
      subtitle: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Fique atrás! Acerte a {cyan:coleira} dele ou puxe o foco dele!`,
        ),
      voice: (name) =>
        sanitizeDialogueAndHudText(
          `${name}! Fique atrás! [short] Acerte a coleira dele ou puxe o foco dele!`,
        ),
      titleBadge: 'CENA 06 // B1 12 CENTRO CIRÚRGICO',
    },
    scene_07: {
      subtitleVance: (call) =>
        sanitizeDialogueAndHudText(
          `Você conseguiu, ${call}! Fique atento, vou apontar os {amber:pontos fracos} e manter você curado.`,
        ),
      voiceVance: (call) =>
        sanitizeDialogueAndHudText(
          `Você conseguiu, ${call}! [short] Fique atento, vou apontar os pontos fracos e manter você curado.`,
        ),
      subtitleElena: (call) =>
        sanitizeDialogueAndHudText(
          `Demorou bastante, ${call}. Cole em mim, estou cobrindo os flancos.`,
        ),
      voiceElena: (call) =>
        sanitizeDialogueAndHudText(
          `Demorou bastante, ${call}. [short] Cole em mim, estou cobrindo os flancos.`,
        ),
      titleBadge: 'CENA 07 // B2 01 PLATAFORMA DE CARGA',
    },
    scene_08: {
      subtitlePartner: sanitizeDialogueAndHudText(
        'Minha perna está presa! Quebre aquele {crimson:nódulo vermelho} brilhando no tentáculo!',
      ),
      voicePartner: sanitizeDialogueAndHudText(
        'Minha perna está presa! [short] Quebre aquele nódulo vermelho brilhando no tentáculo!',
      ),
      subtitleSolo: sanitizeDialogueAndHudText(
        '{cyan:Neutralizador} travado! Purga do núcleo ativa, segure este convés!',
      ),
      voiceSolo: sanitizeDialogueAndHudText(
        'Neutralizador travado! [short] Purga do núcleo ativa, segure este convés!',
      ),
      coreLockHud:
        'NEUTRALIZADOR CRIOGÊNICO TRAVADO // ONDAS SUBZERO SE ESPALHANDO!',
      titleBadge: 'CENA 08 // B2 13 NÚCLEO BIORREATOR',
    },
    scene_09: {
      subtitleShatteredElena: sanitizeDialogueAndHudText(
        'A casca dele finalmente está rachando! Vamos acabar com isso antes da {crimson:meia noite}!',
      ),
      voiceShatteredElena: sanitizeDialogueAndHudText(
        'A casca dele finalmente está rachando! [short] Vamos acabar com isso antes da meia noite!',
      ),
      subtitleShatteredVance: sanitizeDialogueAndHudText(
        'O {cyan:gás criogênico} rachou a armadura dele! Fim da linha, grandão!',
      ),
      voiceShatteredVance: sanitizeDialogueAndHudText(
        'O gás criogênico rachou a armadura dele! [short] Fim da linha, grandão!',
      ),
      subtitleIntactElena: sanitizeDialogueAndHudText(
        'A casca dele não congelou! Segure o convés do elevador até romper a superfície!',
      ),
      voiceIntactElena: sanitizeDialogueAndHudText(
        'A casca dele não congelou! [short] Segure o convés do elevador até romper a superfície!',
      ),
      subtitleIntactVance: sanitizeDialogueAndHudText(
        'A armadura dele ainda está {amber:regenerando}! Sobreviva à subida até a superfície!',
      ),
      voiceIntactVance: sanitizeDialogueAndHudText(
        'A armadura dele ainda está regenerando! [short] Sobreviva à subida até a superfície!',
      ),
      hudBanner:
        'ELEVADOR DE CARGA SUBINDO // CEPA APEX CHEGANDO POR CIMA!',
      titleBadge: 'CENA 09 // B2 15 ELEVADOR DE CARGA',
    },
    b1AirlockBulkhead: {
      elenaRoute: 'A porta travou, doutora! Continue andando, desça para B2!',
      vanceRoute: 'Vance, a comporta está descendo! Não pare por mim, desça para B2 e detenha Sterling!',
      titleBadge: 'CÂMARA B1 // PARTIÇÃO DE DESCONTAMINAÇÃO',
    },
    b1AirlockTrust: {
      vanceRoute: [
        'Você não precisava abrir aquela porta… quase todo mundo com esse uniforme teria me deixado para trás.',
        'Meu irmão Daniel estava no Setor Quatro quando as sirenes tocaram. Cansei de abandonar pessoas, Elena. Fique por perto.',
      ],
      elenaRoute: [
        'Achei que estava acabado lá dentro. Você tem coragem para quem usa jaleco, doutora.',
        'É Elena. E aquela coisa caçando a gente aqui embaixo era meu mentor, Julian Thorne… não vou fugir até consertar o que começamos.',
      ],
      titleBadge: 'CÂMARA B1 05 // CONFIANÇA ESTABELECIDA',
    },
    b112Sterilizer: {
      elenaRoute: (callName) =>
        `Saia daqui, ${callName}! Ele não consegue enxergar no vapor, vá!`,
      vanceRoute: (callName) =>
        `Corra, ${callName}! Explodi a linha de vapor, mexa se enquanto ele está cego!`,
      titleBadge: 'CENA B1 12 // DESVIO NA LINHA DE VAPOR',
    },
    b207Sacrifice: {
      elenaRoute: (call) => `A engrenagem travou firme, ${call}! Atravesse agora, não olhe para trás!`,
      vanceRoute: (call) =>
        `A ponte está travada… não alcanço o salto, ${call}. Termine o neutralizador!`,
      titleBadge: 'CENA B2 07 // TRAVA DA PONTE LEVADIÇA',
    },
    b213ValveSacrifice: {
      elenaRoute: (call) => `Derrube aquela criatura no elevador, ${call}! Mexa se!`,
      vanceRoute: (call) =>
        `Vá para o elevador de carga, ${call}! Estou selando a porta do núcleo por dentro!`,
      titleBadge: 'CENA B2 13 // SELO DA VÁLVULA',
    },
    b214Pact: {
      elenaRoute:
        'O relógio está quase no zero, Elena. Haja o que houver esperando nesse poço, fique na minha cola. Nós vamos sair daqui juntos.',
      vanceRoute:
        'O núcleo está purgado e temos tudo que Sterling tentou esconder, Marcus. Uma última subida. Nem pense em fazer besteira agora.',
      titleBadge: 'B2 14 VESTÍBULO // PACTO ANTES DO ELEVADOR',
    },
    b208FrozenCorporal: {
      blackBox: 'Anulação de antepara travada! Mantenham as portas frias seladas, não deixem chegarem ao elevador!',
      elenaLine:
        'Para Daniel, Sempre, Sarah e Lily… Ele selou o anexo por dentro para que não chegassem ao elevador. Descanse em paz, Cabo. Vou garantir que recebam a verdade.',
      vanceLine:
        'Nem tive chance de dizer adeus… só segurou a porta até o frio levar você. Peguei o medalhão, Danny. Sarah e Lily vão saber o que você fez.',
      partnerAfterElena: 'Obrigado, Elena… Vamos terminar isso por ele.',
      partnerAfterVance:
        'Ele selou o anexo por dentro para não chegarem ao elevador, Marcus. Juro que vamos garantir que Sarah e Lily saibam a verdade.',
      titleBadge: 'B2 08 ANEXO SUBZERO // CABO DANIEL VANCE',
    },
    b204StageOnePurge: {
      terminal: 'Recipientes de patógeno Fase Um purgados. Catalisador Neutralizador Criogênico puro sintetizado.',
      elenaLine:
        'Meu nome estava na fórmula que começou tudo isso… agora ela mesma vai encerrar.',
      vanceLine:
        'O cofre particular de Rostova… ela queimou as próprias amostras e deixou o neutralizador pronto. Estava tentando parar isso desde o primeiro dia.',
      partnerAfterElena:
        'Você ficou para limpar a sujeira de Sterling em vez de fugir, Elena. Vamos levar esse catalisador ao núcleo.',
      partnerAfterVance:
        'Obrigada por confiar em mim, Marcus. Vamos injetar o núcleo e terminar o que Julian começou.',
      titleBadge: 'B2 04 COFRE CRIOGÊNICO // PURGA FASE UM',
    },
    defeat2c: {
      titleBadge: 'B2 // PARCEIRO FERIDO',
      elenaCoverBurst:
        'Eu segurei eles, continue seguindo! Vou recuar para o duto de serviço!',
      vanceCoverBurst:
        'Não pare por mim, siga em frente! Eu bloqueei a retaguarda!',
      vanceReaction:
        'Elena… eu seguro este convés. Te encontro no elevador.',
      elenaReaction:
        'Marcus… aguente firme. Eu vou encerrar isso e voltar por você.',
    },
    partnerCallNames: {
      elenaTrust: 'Elena',
      elenaGuarded: 'Rostova',
      elenaDoc: 'doutora',
      vanceTrust: 'Marcus',
      vanceGuarded: 'Vance',
    },
    introChoices: {
      vanceBreach: 'O perímetro do portão principal caiu, Hale, a equipe mutou em Bio Husks! [short] Entrando em The Cradle para achar Daniel e garantir a extração.',
      elenaBreach: 'Doutora Elena Rostova, ala criogênica! Peguei o rádio 94.8 MHz de um guarda caído do Setor Quatro perto das floreiras, onde o Cabo Daniel Vance segurou a porta por nós. [short] Avançando ao Átrio com meu crachá do laboratório e Bio Scanner.',
      vanceExtraction: 'O portão sul foi soldado por completo, Hale! [short] Me dê uma rota esquemática para extração antes da Hora Zero.',
      elenaExtraction: 'Doutora Elena Rostova, ala criogênica! Achei o rádio 94.8 MHz de um guarda após cair pelo duto da estufa. [short] Comportas de quarentena selaram o laboratório, me dê uma rota para sair de The Cradle antes da Hora Zero.',
    },
  },

  breadcrumbs: {
    f105BadgeVance: {
      bannerTitle: 'RECUPERADO: CRACHÁ DE ID RACHADO',
      bannerDetail: 'Cabo D. Vance // Segurança Setor Quatro',
      voice: 'Setor Quatro… rachado bem em cima do nome. Ele não deixou isso cair por acidente.',
    },
    f105VisorElena: {
      bannerTitle: 'RECUPERADO: VISOR ANTIMOTIM QUEBRADO',
      bannerDetail: 'Rádio Tático Setor 4 // Cabo D. Vance na alça',
      voice: 'Cabo Daniel Vance… meu Deus, o visor está estilhaçado. Por que esquadrões de segurança estavam lutando dentro da estufa?',
    },
    f107TrialVance:
      'Doutora Elena Rostova… o carimbo de autorização dela está em cada registro de arma biológica aqui. Ou ela está suja, ou Sterling jogou a culpa nela.',
    f107TrialElena:
      'Não, espere… esse é o meu código de lote. Minha assinatura. Pegaram minha pesquisa de regeneração de tecidos e testaram em pessoas sem me contar…',
    b108BarricadeVance:
      'Três carregadores vazios num arco fechado… e a foto de aniversário da Lily. Aguenta aí, Danny. Eu prometi para a Sarah que traria você para casa.',
    b108BarricadeElena:
      'Ele segurou este corredor sozinho para minha equipe selar a porta inferior… sou química, nunca pedi para ninguém morrer pela minha pesquisa.',
    b110DiagnosticVance:
      'Thorne se transformou naquela coisa de propósito só para trancar B1… o velho estava tentando enjaular o surto.',
    b110DiagnosticElena:
      'Julian… seus batimentos dispararam logo antes da brecha. Você se injetou só para manter o esquadrão de Sterling fora do meu cofre.',
  },

  getAmbientLines: (triggerId, operativeId, hasMasterLedger) => {
    const isElena = operativeId === 'elena';
    switch (triggerId) {
      case 'ambient_low_ammo':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'Quase seca. Mãos firmes, Elena… faça cada disparo contar.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Três cartuchos sobrando… fechaduras baratas da empresa e nunca latão bastante.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_warden_escape':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'O sistema nervoso de Julian está anulando completamente o limitador… não tente enfrentar ele de frente.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Aquela coleira neural solta descarga a cada poucos segundos… fique fora da linha de visão dele.',
                prosody: 'SHAKEN',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_zone3_cold':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'A queda de temperatura não é falha de energia… alguém desviou as linhas criogênicas manualmente.',
                prosody: 'CLINICAL',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Antepara empenada por dentro. Algo pesado queria sair… e a respiração já embaça a mira.',
                prosody: 'DRY',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_critical_heal':
        return isElena
          ? [
              {
                speaker: 'ELENA',
                text: 'O pulso está estabilizando. Só continue andando.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'VANCE',
                text: 'Velho demais para esse tipo de hora extra… siga em frente.',
                prosody: 'GUARDED',
                channel: 'LOCAL',
              },
            ];
      case 'ambient_b2_core_friction':
        if (hasMasterLedger) {
          return [
            {
              speaker: 'VANCE',
              text: 'Já temos o livro razão de Sterling, Elena. Cada minuto aqui embaixo corta nossa margem de subida.',
              prosody: 'DRY',
              channel: 'LOCAL',
            },
            {
              speaker: 'ELENA',
              text: 'Se eu deixar aquele reator aberto, Marcus, o patógeno vaza para o oceano à meia noite. Continue andando.',
              prosody: 'RESOLUTE',
              channel: 'LOCAL',
            },
          ];
        }
        return [
          {
            speaker: 'VANCE',
            text: 'Estamos queimando tempo aqui embaixo, Elena. O relógio da purga não liga para o seu laboratório.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Se eu não neutralizar aquele núcleo antes, Marcus, nada sai vivo desta ilha. Continue andando.',
            prosody: 'RESOLUTE',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_ambush_clear':
        return [
          {
            speaker: 'VANCE',
            text: 'Nada mal para um jaleco. Você não congelou.',
            prosody: 'DRY',
            channel: 'LOCAL',
          },
          {
            speaker: 'ELENA',
            text: 'Sou geneticista criogênica, Marcus. Congelar é a única coisa que eu nunca faço.',
            prosody: 'CLINICAL',
            channel: 'LOCAL',
          },
        ];
      case 'ambient_b2_post_locket':
        return isElena
          ? [
              {
                speaker: 'VANCE',
                text: 'Agradeço por pegar o medalhão, Elena. A Sarah merece saber.',
                prosody: 'SOMBER',
                channel: 'LOCAL',
              },
            ]
          : [
              {
                speaker: 'ELENA',
                text: 'Ele ganhou para minha equipe o tempo necessário para selar B1, Marcus. Não vamos desperdiçar.',
                prosody: 'RESOLUTE',
                channel: 'LOCAL',
              },
            ];
    }
  },

  defeat: {
    elenaBeat1: 'A amostra… não posso deixar a Aegis… enterrar isso…',
    vanceBeat1: 'Não… assim não… Hale, pegue os dados…',
    elenaBeat2: 'Elena, responda! Doutora Rostova, está ouvindo? O sinal zerou!',
    vanceBeat2: 'Vance? Vance, responda! Na escuta! Perdi o sinal dele!',
    zeroHourAi:
      'Cronômetro na Hora Zero: 00:00:00 meia noite. [beat] Iniciando esterilização térmica total em todo The Cradle. [short] Todas as assinaturas biológicas foram purgadas.',
    wardenAi: 'Diretiva Bio Warden concluída. [beat] Sinal perdido… sinais vitais do intruso encerrados.',
    apexAi: 'Espécime de contenção Apex ativo. [beat] Sinal perdido… sinais vitais do hospedeiro zerados.',
    deepAi: 'Ameaça biológica neutralizada. [beat] Sinal perdido… contenção de The Cradle mantida.',
    causeLabels: {
      bio_husk: 'BIO HUSK (CAMINHANTE MUTADO)',
      blind_crawler: 'RASTEJADOR CEGO (EMBOSCADA SÔNICA)',
      acid_spitter: 'CUSPIDOR DE ÁCIDO (TOXINA CORROSIVA)',
      armored_riot_husk: 'RIOT HUSK BLINDADO (GOLPE DE ESCUDO)',
      bio_warden: 'O BIO WARDEN (PERSEGUIDOR)',
      boss: 'SUJEITO 04: O GOLIAS',
      hydra: 'A HIDRA BOTÂNICA (APEX CORROSIVO)',
      apex: 'APEX BIO WARDEN (LIBERADO)',
      zero_hour: 'FINAL RUIM C // 00:00:00 PURGA HORA ZERO',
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
        ? 'Com o Medalhão Familiar de Latão gravado recuperado em B2 08, o Cabo Daniel Vance recebe exoneração militar completa quando o medalhão e a pensão são entregues diretamente a Sarah e Lily Vance.'
        : isElena
          ? 'No Subnível B2, o cabo congelado do Setor 4 em B2 08 e sua lembrança pessoal ficaram para trás além do anexo térmico selado.'
          : 'Deixado para trás no gelado Anexo B2 08, o Medalhão Familiar de Latão de Daniel Vance não pôde voltar às mãos de Sarah e Lily Vance.';
      const driveClause = whistleblowerDriveRecovered
        ? 'Ao mesmo tempo, o Drive de Denúncia Criptografado da Dra. Elena Rostova de B2 04 expõe em tribunal aberto as autorizações falsificadas do Diretor Sterling, limpando por completo o nome científico de Elena.'
        : 'Como o Drive de Denúncia da Aegis ficou no Cofre Criogênico B2 04, as assinaturas falsificadas de Sterling nos registros da Fase Um seguem ocultas em processos sigilosos.';
      return `${locketClause} ${driveClause}`;
    }
    if (danielLocketRecovered && whistleblowerDriveRecovered) {
      return 'Antes que a purga térmica da meia noite cortasse os sinais subterrâneos, a última rajada em 94.8 MHz de Overlord Hale captou o registro da Caixa Preta de Daniel Vance e o Drive de Denúncia de Elena, enviando a reabilitação para Sarah e Lily e expondo as ordens falsificadas de Sterling.';
    }
    if (danielLocketRecovered) {
      return 'Antes que a purga consumisse o Setor 09, a última rajada em 94.8 MHz de Overlord Hale extraiu a Caixa Preta e o registro do medalhão de Daniel Vance para limpar seu nome diante de Sarah e Lily, enquanto o Drive de Denúncia em B2 04 permaneceu perdido.';
    }
    if (whistleblowerDriveRecovered) {
      return 'Antes que a purga consumisse o Setor 09, a última rajada em 94.8 MHz de Overlord Hale enviou o Drive de Denúncia para fora de The Cradle expondo as fraudes de Sterling, embora o Medalhão de Daniel Vance tenha ficado em B2 08.';
    }
    return 'Antes que a purga cortasse a portadora de 94.8 MHz, o retransmissor de Overlord Hale só arquivou telemetria parcial: tanto o Medalhão de Daniel Vance em B2 08 quanto o Drive de Denúncia em B2 04 permaneceram irrecuperáveis no Setor 09.';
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
            'COORDENADAS 78.4°N, 14.2°E VERIFICADAS // INSTALAÇÃO IRMÃ SUBGLACIAL: SITE 10',
          chronicleParagraphs: isElena
            ? [
                'Quando a plataforma B2 15 irrompe na tempestade costeira, a Dra. Elena Rostova e o Agente Marcus Vance sobem num helicóptero Aegis tomado segundos antes de cargas de termita afundarem The Cradle no mar.',
                'Com todos os 30 arquivos sigilosos cruzados com o Livro Razão B2 12, o Bio Scanner de Rostova intercepta uma rajada do reator moribundo: quarenta e oito biorreatores ativos já estão entrando em operação sob o gelo polar no Site 10.',
                'Nenhum dos dois ruma para porto seguro. Inclinando contra o vendaval do norte com provas completas dos crimes da diretoria e a placa do Cabo Daniel Vance, Elena e Marcus travam 78.4°N, 14.2°E no computador de voo para destruir o Site 10 pela raiz.',
              ]
            : [
                'Saltando no heliporto costeiro sob a tormenta, Marcus Vance e a Dra. Elena Rostova tomam um helicóptero de extração da Aegis enquanto cargas subterrâneas derrubam The Cradle no Atlântico.',
                'Na cabine, Elena conecta o Livro Razão B2 12 ao arquivo Pesadelo de 30 dossiês decifrados, captando o último sinal em 94.8 MHz do AEGIS CORE para uma base irmã sob a calota polar: Site 10 Subglacial, com quarenta e oito biorreatores acordados.',
                'Conferindo os carregadores reserva ao lado da placa recuperada de Daniel, Vance encara Rostova e vira a aeronave rumo ao norte na tempestade. A Hora Zero não acabou em The Cradle, e o Site 10 não os verá chegar.',
              ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'INTERCEPTAÇÃO 94.8 MHz // ORIGEM: ARQUIVO B2',
              script:
                'Apex Bio Warden eliminado. [short] Enviando telemetria do Modelo de Combate Ômega via enlace polar para Complexo Irmão Subglacial: {crimson:Site 10, Coordenadas 78.4 Norte, 14.2 Leste}.',
            },
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `EXTRAÇÃO COOPERATIVA // ${partnerFullName}`,
              script: isElena
                ? 'Pegamos o {amber:Livro Razão} e todos os trinta arquivos sigilosos, Doutora, e olhe esse pico no radar! [short] Quarenta e oito núcleos ativos sob a geleira polar no {cyan:Site 10}!'
                : 'Marcus, o {amber:Livro Razão} decifrou todos os trinta arquivos! [short] O AEGIS CORE acabou de acionar quarenta e oito biorreatores sob o gelo polar no {cyan:Site 10}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'EPÍLOGO VERDADEIRO COOPERATIVO // RUMO: 78.4°N, 14.2°E',
              script: isElena
                ? 'O Comandante Hale achou que The Cradle era o projeto inteiro. [short] Mantenha o rumo em {cyan:78.4 Norte}, Marcus, vamos encerrar o Site 10 juntos.'
                : 'Daniel morreu tentando avisar sobre eles, Elena. [short] Trave em {cyan:78.4 Norte}, a Aegis Vanguard não tem mais onde se esconder.',
            },
          ],
        };

      case 'ending_02':
        return {
          subtitleTagline:
            'DOSSIÊ PESADELO SOLO COMPLETO // AGENTE CAÇANDO O SITE 10 POLAR',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Mancando para fora da plataforma B2 15 sob chuva gelada enquanto Marcus Vance ferido evacua separado de barco sob cobertura em 94.8 MHz, a Dra. Elena Rostova segura firme o Livro Razão e todos os 30 arquivos Pesadelo.'
                  : 'Saindo da plataforma B2 15 chamuscada sob chuva costeira intensa como única sobrevivente de combate de The Cradle, a Dra. Elena Rostova aperta o Livro Razão B2 12 e todos os 30 arquivos contra o jaleco rasgado.',
                'Enquanto a fundição desaba atrás, seu Bio Scanner decodifica a cifra final de Aris Thorne: The Cradle era apenas um campo de testes para o Site 10 Subglacial em 78.4°N, 14.2°E.',
                'Enviando espelhos criptografados do Livro Razão a tribunais internacionais do píer molhado, Elena desaparece na névoa antes da alvorada armada com cada fórmula para desmontar o Site 10 sozinha.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Emergindo no píer costeiro sob chuva forte enquanto uma Dra. Elena Rostova ferida extrai pela costa sul via 94.8 MHz, Marcus Vance carrega o Livro Razão B2 12 e todos os 30 arquivos fora do inferno.'
                  : 'Emergindo sozinho no píer batido pela tempestade enquanto cargas derrubam The Cradle atrás dele, Marcus Vance permanece como único sobrevivente levando o Livro Razão B2 12 e os 30 dossiês Pesadelo.',
                'Em seu tablet tático pisca o enlace polar interceptado do AEGIS CORE: quarenta e oito biorreatores irmãos despertando sob o gelo no Site 10 (78.4°N, 14.2°E).',
                'Após transmitir o Livro Razão a canais globais de supervisão em nome do Cabo Daniel Vance, Marcus encaixa um pente novo e some na borrasca do norte para caçar o Site 10 sozinho.',
              ],
          voicedSteps: [
            {
              speaker: 'ARIS_THORNE',
              voiceSpeaker: 'ARIS_THORNE',
              banner: 'CIFRA FINAL ABERTA // 30 / 30 DOSSIÊ PESADELO',
              script:
                'Se recuperou todos os trinta registros e o Livro Razão, escute bem. [beat] The Cradle era apenas campo de provas, quarenta e oito biorreatores ativos aguardam sob o gelo no {crimson:Site 10, 78.4 Norte}!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'EPÍLOGO VERDADEIRO SOLO // FANTASMA DE THE CRADLE',
              script: isElena
                ? 'O {amber:Livro Razão} está sendo enviado ao mundo, e o {cyan:Site 10} está no meu scanner. [short] A Aegis Vanguard criou este pesadelo, eu mesma vou encerrar tudo.'
                : 'O {amber:Livro Razão} acabou de entrar ao vivo em toda a imprensa, Hale. [short] Coordenadas {cyan:78.4 Norte} travadas, estou indo atrás do Site 10.',
            },
          ],
        };

      case 'ending_03':
        return {
          subtitleTagline:
            'ALVORADA SOBRE O PÍER // AMBOS AGENTES EXTRAEM VIVOS COM O LIVRO RAZÃO',
          chronicleParagraphs: [
            'Luz dourada fria rompe o horizonte atlântico enquanto Marcus Vance e a Dra. Elena Rostova descem do elevador de carga B2 15 para o píer de madeira, deixando as ruínas congeladas de The Cradle fumegando atrás.',
            'Com a Cepa Mãe contida em definitivo pelo Neutralizador Criogênico e o Livro Razão B2 12 intacto, ambos transmitem provas irrefutáveis dos experimentos ilegais da Aegis Vanguard antes da decolagem da equipe de limpeza.',
            'Ao meio dia, mandados urgentes varrem a torre executiva da Aegis Vanguard enquanto o Comandante R. Hale vai preso: duas testemunhas de pé lado a lado à luz do dia com uma verdade inegável.',
          ],
          voicedSteps: [
            {
              speaker: partnerSpeaker,
              voiceSpeaker: partnerSpeaker,
              banner: `EXTRAÇÃO AO AMANHECER // ${partnerFullName}`,
              script: isElena
                ? 'O sol está nascendo sobre o píer, Doutora, e o {amber:Livro Razão Necrogenesis} acabou de bater noventa e oito… cem por cento enviado!'
                : 'Amanheceu sobre a água, Marcus, e o {amber:Livro Razão Necrogenesis} acabou de ser transmitido a todas as redações internacionais!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL BOM COOPERATIVO // AEGIS VANGUARD EXPOSTA',
              script: isElena
                ? 'Julian Thorne e Daniel Vance não serão enterrados num acobertamento. [short] Saímos juntos, Marcus, e o mundo finalmente sabe a verdade.'
                : 'Nenhuma equipe de limpeza apaga isso agora, Doutora. [short] Dois sobreviventes, uma verdade, conseguimos de fato.',
            },
          ],
        };

      case 'ending_04':
        return {
          subtitleTagline:
            'ÚNICO SOBREVIVENTE AO AMANHECER // TRANSMITINDO O LIVRO RAZÃO SOZINHO',
          chronicleParagraphs: isElena
            ? [
                partnerState === 'WOUNDED'
                  ? 'Névoa pálida da alvorada flutua sobre o píer enquanto a Dra. Elena Rostova emerge do poço B2 15, conectando em 94.8 MHz com Marcus Vance ferido que mancou para fora pela galeria B2 03.'
                  : 'Névoa pálida da manhã cobre o píer silencioso quando a Dra. Elena Rostova sai do elevador de carga B2 15 sozinha, única sobrevivente a caminhar para fora do nível mais fundo de The Cradle.',
                'Mesmo machucada e exausta, segura firme o Livro Razão B2 12 contra o peito. Apoiando o transmissor portátil num cabeço enferrujado, transmite cada página às cortes internacionais de bioética.',
                'As ações da Aegis Vanguard despencam em horas quando agentes federais invadem a sede: o testemunho de uma cientista incansável derrubou um império.',
              ]
            : [
                partnerState === 'WOUNDED'
                  ? 'Um amanhecer cinza dourado rompe no píer quando Marcus Vance desce de B2 15 e capta um sinal aliviado em 94.8 MHz da Dra. Elena Rostova ferida se recuperando pela costa.'
                  : 'Um amanhecer cinza dourado nasce sobre o píer enquanto Marcus Vance sai sozinho de B2 15 carregando a placa manchada de sangue do irmão Daniel e o Livro Razão B2 12.',
                'Com a Cepa Mãe congelada sob centenas de toneladas de rocha, Vance liga o rádio tático às frequências costeiras de emergência e transmite sem cortes o livro inteiro da Aegis Vanguard.',
                'Mandado lá para dentro como limpador descartável, Marcus Vance entra na neblina da manhã como a única testemunha que incendiou a diretoria da Aegis Vanguard.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL BOM SOLO // TESTEMUNHA SOLITÁRIA AO AMANHECER',
              script: isElena
                ? 'O núcleo está congelado firme, e o {amber:Livro Razão} está transmitindo em todo canal aberto. [short] Custou quase tudo, mas a Aegis Vanguard vai responder por The Cradle.'
                : 'Me mandaram aqui para limpar a sujeira deles… [short] Em vez disso, o {amber:Livro Razão} acabou de virar público no mundo todo. Descanse em paz, Daniel, está feito.',
            },
          ],
        };

      case 'ending_05':
        return {
          subtitleTagline:
            'EM MEMÓRIA DO ALIADO CAÍDO // TRANSMITINDO A VERDADE PAGA COM A VIDA',
          chronicleParagraphs: isElena
            ? [
                'Um amanhecer carmesim se espalha pelas ondas do Atlântico enquanto a Dra. Elena Rostova se ajoelha sozinha na borda do píer, pousando o crachá tático chamuscado de Marcus Vance ao lado do transmissor.',
                'Lá embaixo no Subnível B2, Marcus deu a vida segurando o horror para que Elena pudesse congelar a Cepa Mãe e trazer o Livro Razão B2 12 à superfície.',
                'Quando a barra atinge cem por cento e emissoras globais dão a notícia de The Cradle, Elena sussurra uma promessa diante da maré: nem Marcus nem Daniel Vance serão esquecidos jamais.',
              ]
            : [
                'Um amanhecer carmesim cobre o píer enquanto Marcus Vance apoia o crachá rachado do laboratório da Dra. Elena Rostova junto ao transmissor de rádio.',
                'Nas profundezas do Subnível B2, Elena sacrificou a própria janela de extração para comprar a Marcus os segundos necessários para congelar o biorreator e escapar com o Livro Razão B2 12.',
                'Observando o envio atingir cem por cento nos satélites de imprensa, Vance presta continência em silêncio ao promontório fumegante. A vida dela comprou a verdade, e a Aegis Vanguard cai antes do pôr do sol.',
              ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: `EPÍLOGO DE SACRIFÍCIO HEROICO // HONRANDO ${partnerFullName}`,
              script: isElena
                ? 'Você segurou a linha no Subnível B2 para eu alcançar a superfície, Marcus. [beat] O {amber:Livro Razão Necrogenesis} está no ar no mundo todo, promessa cumprida.'
                : 'Você comprou a brecha para eu encerrar a Hora Zero, Elena. [beat] Seu {amber:Livro Razão} acabou de expor cada nome na diretoria da Aegis Vanguard, promessa cumprida.',
            },
          ],
        };

      case 'ending_06':
        return {
          subtitleTagline:
            'SOBREVIVEU SEM PROVAS DE B2 12 // AEGIS VANGUARD ENTERRA THE CRADLE EM CINZAS',
          chronicleParagraphs: [
            'A Dra. Elena Rostova e Marcus Vance saem vivos da fundição costeira após congelar a Cepa Mãe e estilhaçar o Apex Bio Warden, mas emergem de mãos vazias sem o Livro Razão de B2 12.',
            'Em quarenta minutos, helicópteros pretos sem identificação da Aegis Vanguard cercam a península, apagam cada backup e declaram o desastre um incêndio acidental de solvente químico.',
            'Vivos mas sem provas criptográficas, observam da outra margem da baía a cinza cinzenta assentar na água, sabendo que os arquitetos da Hora Zero já financiam sua próxima base oculta.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'CONTENÇÃO DE MÍDIA AEGIS // CASO SELADO',
              script:
                'Todos os discos ópticos de B2 12 foram incinerados pelas equipes de contenção. [short] O comunicado oficial permanece: {amber:incêndio acidental de solvente industrial, zero envolvimento biológico}.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'SOBREVIVÊNCIA AMARGA // CINZAS SEM PROVAS',
              script: isElena
                ? 'Sobrevivemos à noite e paramos o patógeno… [beat] mas sem o {crimson:Livro Razão B2 12}, a Aegis Vanguard acabou de enterrar cada crime sob cinzas.'
                : 'Saímos respirando, Doutora… [beat] mas sem aquele {crimson:Livro Razão} de B2 12, Hale e a diretoria escaparam limpos.',
            },
          ],
        };

      case 'ending_07':
        return {
          subtitleTagline:
            'B2 13 NÃO NEUTRALIZADO // PATÓGENO ROMPE A SUPERFÍCIE E ACIONA ATAQUE AÉREO',
          chronicleParagraphs: [
            'Forçando as portas de B2 15 na superfície sem ter injetado o Neutralizador Criogênico em B2 13, o sobrevivente tropeça no píer bem quando um gêiser de esporos esmeralda e carmesim explode pelo poço do elevador!',
            'Sem controle no subsolo, o Biorreator fervente arranca o teto da fundição costeira, obrigando o Comando Overlord a autorizar a Operação Cauterizar em potência máxima.',
            'Caças de alta altitude rugem das nuvens, transformando todo o píer, fundição e litoral numa tempestade de fogo de napalm enquanto sirenes uivam pela baía.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'BRECHA CÓDIGO ÔMEGA // B2 13 CEPA MÃE NÃO NEUTRALIZADA!',
              script:
                'Alerta crítico: Biorreator B2 13 nunca foi criogenicamente neutralizado! [short] {crimson:Pluma não contida de esporos Cepa 09 rompendo o poço de superfície}!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: 'OPERAÇÃO CAUTERIZAR // ATAQUE AÉREO AUTORIZADO',
              script:
                'O patógeno rompeu o telhado da fundição! [beat] Todas as esquadrilhas, armas livres: {crimson:bombardeiem todo o píer costeiro e a fundição até a rocha matriz}!',
            },
          ],
        };

      case 'ending_08':
        return {
          subtitleTagline:
            'SEM PARCEIRO, SEM LIVRO RAZÃO // EMBOSCADO POR LIMPADORES NO PÍER NEBULOSO',
          chronicleParagraphs: [
            'O sobrevivente sai cambaleando do elevador de carga B2 15 para dentro de um nevoeiro costeiro sufocante, sozinho, sem reforço e sem o Livro Razão B2 12 como trunfo.',
            'Na metade do píer de madeira escorregadio, seis feixes de mira laser carmesim cortam a névoa de submetralhadoras silenciadas quando um esquadrão limpador da Aegis Vanguard surge das sombras.',
            'Sem parceiro vivo para confirmar sua história nem arquivo programado para transmitir, Overlord 01 ordena apagar a última ponta solta de The Cradle nas águas escuras.',
          ],
          voicedSteps: [
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // EQUIPE DE LIMPEZA NO PERÍMETRO DO PÍER',
              script: isElena
                ? 'Bom trabalho congelando o reator para nós, Doutora Rostova. [beat] Pena que subiu {crimson:sozinha e sem o Livro Razão B2 12}. [short] Equipe Alpha, encerrem o arquivo.'
                : 'Agradeço por neutralizar o núcleo, Vance. [beat] Pena que apareceu {crimson:sozinho com zero poder de barganha de B2 12}. [short] Equipe Limpadora Alpha, apaguem a última testemunha.',
            },
          ],
        };

      case 'ending_09':
        return {
          subtitleTagline:
            'CRONÔMETRO 00:00:00 MEIA NOITE EXPIRADO // PURGA TÉRMICA TOTAL',
          chronicleParagraphs: [
            'Por todos os corredores de The Cradle, os cronômetros digitais de parede saltam em uníssono de 23:59:59 para um vermelho piscante 00:00:00 MEIA NOITE.',
            'Nas profundezas do Subnível B2, o AEGIS CORE desliga todas as travas de segurança e dispara a Purga de Esterilização Térmica Hora Zero: uma onda de plasma a três mil graus varrendo cada poço de B2 até 1F.',
            'Preso no labirinto após a meia noite, o agente, cada espécime e cada segredo do Projeto Necrogenesis são vitrificados em vidro silencioso sob a rocha costeira.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'CRONÔMETRO 00:00:00 MEIA NOITE // EXECUTANDO PURGA HORA ZERO',
              script:
                'O cronômetro da instalação atingiu {crimson:00:00:00 meia noite}. [short] Executando Esterilização Térmica automatizada Hora Zero em todos os quarenta setores de The Cradle.',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // SINAL PERDIDO NA ONDA TÉRMICA',
              script:
                'Hora Zero acabou de disparar… temperatura do núcleo passando de três mil graus. [beat] Todos os transponders subterrâneos zeraram. The Cradle se foi.',
            },
          ],
        };

      case 'ending_10':
        return {
          subtitleTagline:
            'ESCOTILHA COM PATA ABERTA // A UNIDADE BOM GAROTO 09 COMANDAVA TUDO!',
          chronicleParagraphs: [
            'Girando a morna Chave de Osso Desgastada na escotilha oculta atrás do rack B2 12, o agente se prepara para uma câmara biológica e dá de cara com uma aconchegante cabine neon!',
            'Empoleirado numa cadeira giratória com óculos escuros minúsculos e fones de DJ táticos está um Shiba Inu fofinho puxando alavancas gêmeas para fazer o Bio Warden marchar e proteger sua tigela de ração quentinha no microondas de 1F 02!',
            'Após carinhos diplomáticos na barriga, o agente e o Diretor Chefe Shiba sobem no elevador executivo rumo à liberdade enquanto o Comandante Hale cancela a Operação Cauterizar em silêncio atônito.',
          ],
          voicedSteps: [
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL 10 / 12 // ATRÁS DO CONSOLE B2 12',
              script: isElena
                ? 'Espere… atrás da escotilha do Arquivo B2 12… [short] um Shiba Inu de óculos escuros minúsculos esteve puxando as alavancas do Bio Warden esse tempo todo?!'
                : 'Cessar fogo! Atrás do rack de servidores B2 12… [short] um Shiba Inu de fones táticos estava pilotando o Bio Warden?!',
            },
            {
              speaker: 'SHIBA_DOG',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'OSSO OS v9.0 // DIRETOR CHEFE SHIBA [AU!]',
              script:
                'Au! Au au! [short] Tradução: {amber:Todos os pisões do bloqueio foram calibrados estritamente para proteger minha ração quentinha do microondas}! [beat] Carinho na barriga aceito!',
            },
            {
              speaker: 'HALE',
              voiceSpeaker: 'HALE',
              banner: '94.8 MHz // OVERLORD TOTALMENTE PERPLEXO',
              script:
                'Controle, aborte a Operação Cauterizar imediatamente… [short] o {cyan:Diretor Chefe Shiba} tem patente acima de toda a diretoria!',
            },
          ],
        };

      case 'ending_11':
        return {
          subtitleTagline:
            '3 CAPACITORES ESTELARES ALINHADOS // ABDUZIDOS PELA NAVE MÃE SITE 99!',
          chronicleParagraphs: [
            'Quando os três Capacitores Estelares Brilhantes (da samambaia de 1F 05, gaveta nove do necrotério B1 06 e duto congelado de B2 08) se alinham sob a claraboia de 1F 04, um pilar ciano atravessa as nuvens em 99.9 MHz!',
            'Um disco voador cromado estilo anos noventa desce sobre o telhado quebrado, banhando o Átrio em luz esmeralda sem gravidade e erguendo Elena, Marcus Vance e um Bio Warden confuso que acena educadamente.',
            'Declarada uma trégua interestelar imediata, todos flutuam para dentro da Nave Mãe Site 99 num passeio galáctico VIP.',
          ],
          voicedSteps: [
            {
              speaker: 'FACILITY_AI',
              voiceSpeaker: 'FACILITY_AI',
              banner: 'SUBBANDA 99.9 MHz // RAIO TRATOR DISCO SITE 99',
              script:
                'Saudações, terráqueos de The Cradle! [short] Abduzindo {cyan:Agente Vance, Doutora Rostova e um Bio Warden confuso acenando} para a Estação Orbital Site 99!',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'FINAL 11 / 12 // TRÉGUA INTERESTELAR DECLARADA',
              script: isElena
                ? 'A gravidade acabou de desligar, e o Bio Warden está acenando oi! [short] Próxima parada: {violet:Nave Mãe Site 99}!'
                : 'Bem melhor que subir no elevador de carga B2! [short] Segure o sobretudo, grandalhão, estamos indo para o espaço!',
            },
          ],
        };

      case 'ending_12':
        return {
          subtitleTagline:
            'QUEBRA DA QUARTA PAREDE // CAFÉ PHIN NA MADRUGADA CHUVOSA DE HANÓI',
          chronicleParagraphs: [
            'Pressionar o Botão Vermelho brilhante dentro do Setor 00 dissolve as paredes de concreto de The Cradle, afastando a câmera através de um monitor CRT acolhedor para uma mesa de madeira numa noite chuvosa em Hanói.',
            'Ao lado do teclado, um filtro phin vietnamita de inox goteja lentamente café escuro sobre leite condensado enquanto postes âmbar brilham através das gotas na janela.',
            'Nos bastidores da Sala do Elenco, o Bio Warden e os Bio Husks penduram os crachás e brindam canecas de café com Marcus Vance e a Dra. Elena Rostova. Obrigado por desvendar cada segredo de Necrogenesis: Hora Zero! (@2026 Developed by MrLuke1618.)',
          ],
          voicedSteps: [
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'FINAL 12 / 12 // INTERVALO DO CAFÉ DO ARQUITETO',
              script:
                'Anulação da quarta parede ativada! [beat] Afastando a câmera de {cyan:The Cradle} para uma mesa chuvosa de madrugada em {amber:Hanói}, com café phin vietnamita pingando ao lado do monitor CRT.',
            },
            {
              speaker: opSpeaker,
              voiceSpeaker: opSpeaker,
              banner: 'SALA DO ELENCO // PAUSA DE FIM DE TURNO',
              script: isElena
                ? 'Olhe nos bastidores: até o Bio Warden bateu o ponto para um café quente da madrugada! [short] Nem um único esporo à vista.'
                : 'Até o Bio Warden tira cinco minutos para um café na madrugada de Hanói! [short] Acho que também merecemos descansar.',
            },
            {
              speaker: 'ARCHITECT',
              voiceSpeaker: 'ARCHITECT',
              banner: 'OBRIGADO POR JOGAR // @2026 Developed by MrLuke1618.',
              script:
                'Obrigado por dominar cada corredor, enigma e segredo de Necrogenesis: Hora Zero! [beat] {cyan:@2026 Developed by MrLuke1618.}',
            },
          ],
        };
    }
  },
};
