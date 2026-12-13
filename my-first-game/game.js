/**
 * ============================================================================
 * NEON KOMBAT: CYBER ARENA - ISWD823
 * Juego de peleas 1 vs 1 (Jugador vs CPU) en Phaser 4.0.0
 * 100% gráficos procedimentales y audio sintetizado (CERO assets externos)
 * ============================================================================
 */

// ============================================================================
// 1. CONSTANTES DE CONFIGURACIÓN, VALIDACIÓN Y BALANCE POR DATOS
// ============================================================================
// Subir junto con el query string game.js?v= en index.html para invalidar caché
const VERSION_DATOS = "5.4";

// Modo de pruebas activable exclusivamente con ?debug=1 en la URL
function esModoDebug() {
  try {
    if (typeof window === "undefined" || !window.location) return false;
    const params = new URLSearchParams(window.location.search || "");
    return params.get("debug") === "1";
  } catch (e) {
    return false;
  }
}

const BALANCE_POR_DEFECTO = {
  version: "2.8",
  VIDA_MAX: 100,
  ENERGIA_MAX: 100,
  TIEMPO_ROUND: 60,
  ROUNDS_PARA_GANAR: 2,
  MAX_ROUNDS: 5,
  GRAVEDAD: 1550,
  VELOCIDAD_CAMINAR: 280,
  FUERZA_SALTO: -650,
  FACTOR_DANIO_BLOQUEO: 0.2,
  BLOCKSTUN_MS: 95,
  FACTOR_KNOCKBACK_BLOQUEO: 0.42,
  UMBRAL_KNOCKBACK_AEREO: 300,
  IMPULSO_Y_IMPACTO_FUERTE: -180,
  FACTOR_FRICCION_ATURDIDO: 0.9,
  HIT_STOP_MS: 62,
  HIT_STOP_ESPECIAL_MS: 88,
  VENTANA_COMBO_MS: 1850,
  VELOCIDAD_VIDA_FANTASMA: 28,
  ENERGIA_AL_GOLPEAR: 20,
  ENERGIA_AL_BLOQUEAR: 10,
  ENERGIA_AL_RECIBIR: 15,
  ATAQUES: {
    punch: {
      dano: 6,
      startup: 65,
      active: 95,
      recovery: 145,
      alcanceX: 48,
      offsetY: -76,
      anchoHitbox: 54,
      altoHitbox: 32,
      knockback: 185,
      hitstun: 230,
    },
    kick: {
      dano: 10,
      startup: 115,
      active: 125,
      recovery: 210,
      alcanceX: 66,
      offsetY: -56,
      anchoHitbox: 72,
      altoHitbox: 38,
      knockback: 295,
      hitstun: 320,
    },
    special: {
      dano: 15,
      startup: 140,
      active: 110,
      recovery: 240,
      velocidadProyectil: 590,
      anchoProyectil: 34,
      altoProyectil: 28,
      knockback: 390,
      hitstun: 410,
    },
  },
  DIFICULTADES: {
    facil: {
      intervaloDecision: 480,
      telegraphMs: 550,
      probBloqueo: 0.14,
      agresividad: 0.36,
      probAtaque: 0.34,
      probBloqueoCorto: 0.1,
      probRetrocederCorto: 0.22,
      probEspecial: 0.45,
      factorVelocidad: 0.84,
    },
    normal: {
      intervaloDecision: 270,
      telegraphMs: 420,
      probBloqueo: 0.44,
      agresividad: 0.64,
      probAtaque: 0.56,
      probBloqueoCorto: 0.22,
      probRetrocederCorto: 0.14,
      probEspecial: 0.75,
      factorVelocidad: 1.0,
    },
    dificil: {
      intervaloDecision: 155,
      telegraphMs: 320,
      probBloqueo: 0.72,
      agresividad: 0.86,
      probAtaque: 0.6,
      probBloqueoCorto: 0.32,
      probRetrocederCorto: 0.08,
      probEspecial: 0.92,
      factorVelocidad: 1.12,
    },
  },
  IA_GLOBAL: {
    telegraphMinMs: 300,
    telegraphEspecialMinMs: 450,
    probRetrocederLejos: 0.14,
    rangoDeteccionProyectil: 165,
    rangoReaccionAtaque: 135,
    probSaltoProyectil: 0.45,
    distMinEspecial: 130,
    distMinEspecialFase2: 95,
    rangoCombateCorto: 105,
    rangoCadenaPatada: 125,
    rangoPunoCorto: 72,
    probPunoCorto: 0.58,
    distMinSaltoAcercarse: 210,
    probSaltoAcercarse: 0.16,
  },
  habilidades: {
    dash: {
      distanciaPx: 180,
      duracionMs: 150,
      recoveryMs: 200,
      iframesMs: 60,
      cooldownMs: 450,
      ventanaDobleToqueMs: 220,
      distanciaMaxAtravesarPx: 140,
    },
  },
  economia: {
    grifos: {
      victoriaPorCapitulo: [25, 40, 60],
      bonoPerfect: 15,
    },
    mejoras: {
      nivelMax: 3,
      costes: [100, 283, 520],
      vidaPorNivel: 10,
      danoPctPorNivel: 0.08,
      energiaPctPorNivel: 0.1,
    },
    consumibles: {
      recargaTactica: {
        coste: 60,
        energiaInicialPct: 0.5,
      },
    },
  },
  configSecretos: {
    probLetreroObservacion: 0.35,
    codigoNarrativo: "K08",
  },
  paletasKAI: [
    { id: "cian", nombre: "CIAN-RYU", primario: "#00f0ff", secundario: "#0066ff", esBase: true },
    { id: "blanco_hielo", nombre: "BLANCO HIELO", primario: "#e6f4ff", secundario: "#7dd3fc", esBase: false },
    { id: "indigo_neon", nombre: "ÍNDIGO NEÓN", primario: "#4f7cff", secundario: "#38bdf8", esBase: false },
    { id: "oceano_neon", nombre: "OCÉANO NEÓN", primario: "#009fb8", secundario: "#38bdf8", esBase: false },
    { id: "lima_pulso", nombre: "VERDE LIMA", primario: "#76ff03", secundario: "#22d3ee", esBase: false },
  ],
  rivalSecreto: {
    id: "sombra_kai",
    capitulo: 1,
    etiqueta: "???",
    nombre: "SOMBRA-KAI",
    arquetipo: "ESPEJO",
    esJefe: false,
    esSecreto: true,
    roundsParaGanar: 1,
    tiempoRoundSeg: 60,
    hp: 100,
    perfilIA: "normal",
    telegraphMs: 380,
    proporciones: {
      escalaX: 1.0,
      escalaY: 1.0,
      anchoTorso: 32,
      altoTorso: 46,
      tamCabeza: 24,
      largoBrazo: 28,
      largoPierna: 42,
      grosorExtremidad: 12,
      antenaDorsal: false,
    },
    modificadoresFrameData: {
      factorStartup: 1.0,
      factorActive: 1.0,
      factorRecovery: 1.0,
      factorDano: 1.0,
      factorKnockback: 1.0,
    },
    fraseEntrada:
      "«Soy el eco exacto de tu exoesqueleto Cian-Ryu. Si dominas el pulso, demuéstralo contra ti mismo.»",
    queExige: "Espejo con colores invertidos e IA táctica: usa el DASH para romper su ritmo.",
    rasgos: {
      factorVelocidad: 1.0,
      factorRecovery: 1.0,
      factorVida: 1.0,
    },
  },
  secretos: [
    {
      id: "sec_letrero_glitch",
      tipo: "observacion",
      nombre: "Frecuencia Rota",
      pista:
        "En la Cyber Arena Arcade un letrero de neon AETHELGARD // 96 parpadea con chispas cian; golpealo con patada aerea [K] o atraviesalo con DASH",
      condicion:
        "Golpear con patada aerea [K] o atravesar con DASH el letrero anomalo en Modo Arcade",
      premioCreditos: 40,
      premioPaleta: "blanco_hielo",
      archivoTitulo: "EXPEDIENTE 01 // FRECUENCIA DEL SANTUARIO",
      archivoTexto:
        "Aethelgard instaló balizas de interferencia sobre los neones de Neo-Kyoto para alterar los reflejos del dojo Cian-Ryu. Quebrar la baliza expone los ciclos de recarga de sus unidades.",
      archivoTip:
        "PATRÓN: VOLT-9 tiene 2.5 s de enfriamiento entre ondas; SERA-7 pausa su cura 1.5 s al recibir golpe.",
    },
    {
      id: "sec_ejecucion_neon",
      tipo: "habilidad",
      nombre: "Ejecucion Neon",
      pista:
        "El nucleo de VEX colapsa bajo sobrecarga pura: remata a VEX en Fase 2 (PROTOCOLO OMEGA) con la Onda Neon [L]",
      condicion: "Lograr el K.O. final contra VEX en Fase 2 usando Onda Neon [L] en Modo Arcade",
      premioCreditos: 60,
      premioPaleta: "indigo_neon",
      archivoTitulo: "EXPEDIENTE 02 // PROTOCOLO OMEGA Y SERIE K-08",
      archivoTexto:
        "Al caer por debajo del 50 % de integridad, VEX desactiva sus limitadores éticos y entra en Protocolo Omega. Solo una descarga de Onda Neón al 100 % sobrecarga su núcleo sin margen de recuperación.",
      archivoTip:
        "PATRÓN: El especial doble de VEX deja 650 ms entre ondas y su dash carmesí tiene 240 ms de recovery.",
    },
    {
      id: "sec_sombra_kai",
      tipo: "retorno",
      nombre: "Eco del Exoesqueleto",
      pista:
        "Al volver al Capitulo 1 en una nueva corrida con el DASH ya desbloqueado surge una anomalia ??? en el valle",
      condicion:
        "Aceptar el duelo opcional ??? en el valle del Cap. 1 con DASH y vencer a SOMBRA-KAI",
      premioCreditos: 100,
      premioPaleta: "oceano_neon",
      archivoTitulo: "EXPEDIENTE 03 // PROYECTO SOMBRA CIAN-RYU",
      archivoTexto:
        "Antes de construir a VEX, Aethelgard escaneó la telemetría nerviosa de KAI para entrenar un clon inverso en la sombra del tatami. Superar al eco confirma que el instinto humano no es replicable.",
      archivoTip: "PATRÓN: KRON tarda 280 ms en girarse tras un cross-up con DASH a <= 140 px.",
    },
    {
      id: "sec_archivo_k08",
      tipo: "narrativo",
      nombre: "Archivo K-08 de Aethelgard",
      pista:
        "En la 2.a pantalla de IntroScene figura un codigo de serie tachado en el expediente de VEX; introducelo en ARCHIVOS",
      condicion:
        "Introducir el codigo de serie K08 en la galeria ARCHIVOS del menu (Intro rejugable desde ARCHIVOS)",
      premioCreditos: 50,
      premioPaleta: "lima_pulso",
      archivoTitulo: "EXPEDIENTE 04 // DIRECTIVA CERO (2096)",
      archivoTexto:
        "Registro maestro clasificado bajo la serie K-08: el Torneo Cyber-Dojo fue diseñado para absorber el último estilo humano en la red neuronal de Aethelgard. Mientras KAI resista, el dojo permanece libre.",
      archivoTip:
        "PATRÓN: Todos los ataques de la CPU telegrafían >= 300 ms y quedan sin guardia durante RECOVER.",
    },
  ],
  rivales: [
    {
      id: "kibo",
      capitulo: 1,
      etiqueta: "1-1",
      nombre: "KIBO-01",
      arquetipo: "CARNE DE CANON",
      esJefe: false,
      roundsParaGanar: 1,
      colores: { primario: "#9aa4b8", secundario: "#ff7b00" },
      proporciones: {
        escalaX: 0.9,
        escalaY: 0.9,
        anchoTorso: 28,
        altoTorso: 42,
        tamCabeza: 20,
        largoBrazo: 25,
        largoPierna: 38,
        grosorExtremidad: 11,
        antenaDorsal: false,
      },
      hp: 70,
      perfilIA: "facil",
      telegraphMs: 580,
      modificadoresFrameData: {
        factorStartup: 1.25,
        factorActive: 1.0,
        factorRecovery: 1.35,
        factorDano: 0.75,
        factorKnockback: 0.85,
      },
      fraseEntrada:
        "«Unidad de calibración KIBO-01 en línea. Iniciando rutina básica de impacto.»",
      queExige: "Lee su telegraph largo y castiga su recovery con puño [J] y patada [K].",
      rasgos: {
        factorVelocidad: 0.72,
        factorRecovery: 1.35,
        factorVida: 0.7,
        agresividad: 0.35,
        probBloqueo: 0.05,
        probBloqueoCorto: 0.05,
        probRetrocederCorto: 0.22,
        probRetrocederLejos: 0.18,
      },
    },
    {
      id: "nyx",
      capitulo: 1,
      etiqueta: "1-2",
      nombre: "NYX",
      arquetipo: "PRESIONADOR",
      esJefe: false,
      roundsParaGanar: 1,
      colores: { primario: "#ff6d00", secundario: "#ffab40" },
      proporciones: {
        escalaX: 0.94,
        escalaY: 0.98,
        anchoTorso: 28,
        altoTorso: 46,
        tamCabeza: 22,
        largoBrazo: 27,
        largoPierna: 45,
        grosorExtremidad: 11,
        antenaDorsal: false,
      },
      hp: 100,
      perfilIA: "facil",
      telegraphMs: 420,
      modificadoresFrameData: {
        factorStartup: 0.9,
        factorActive: 1.0,
        factorRecovery: 0.78,
        factorDano: 0.9,
        factorKnockback: 0.95,
      },
      fraseEntrada:
        "«Protocolo de asalto activado. Si dudas un segundo en mi rango, caes.»",
      queExige: "Bloquea [S/↓] su ráfaga y contraataca en su ventana de recuperación.",
      rasgos: {
        factorVelocidad: 1.22,
        factorRecovery: 0.78,
        factorVida: 1.0,
        intervaloDecision: 240,
        probAtaque: 0.72,
        agresividad: 0.94,
        probRetrocederCorto: 0.03,
        probBloqueoCorto: 0.06,
        probBloqueo: 0.08,
        probRetrocederLejos: 0.04,
      },
    },
    {
      id: "volt",
      capitulo: 2,
      etiqueta: "2-1",
      nombre: "VOLT-9",
      arquetipo: "CONTROLADOR",
      esJefe: false,
      roundsParaGanar: 1,
      colores: { primario: "#ff2a85", secundario: "#7c3aed" },
      proporciones: {
        escalaX: 0.93,
        escalaY: 1.05,
        anchoTorso: 29,
        altoTorso: 47,
        tamCabeza: 23,
        largoBrazo: 34,
        largoPierna: 43,
        grosorExtremidad: 12,
        antenaDorsal: false,
      },
      hp: 95,
      perfilIA: "normal",
      telegraphMs: 400,
      modificadoresFrameData: {
        factorStartup: 1.15,
        factorActive: 1.0,
        factorRecovery: 1.2,
        factorDano: 0.95,
        factorKnockback: 0.95,
      },
      fraseEntrada:
        "«Distancia óptima fijada. Ningún artista marcial supera a un pulso de fotones.»",
      queExige: "Salta sobre sus ondas o anúlalas con tu Onda Neón [L] para acortar distancia.",
      rasgos: {
        factorVelocidad: 1.05,
        factorRecovery: 1.2,
        factorVida: 0.95,
        esZoner: true,
        costoEnergiaEspecial: 40,
        regenEnergiaPorSeg: 6,
        cooldownEspecialMs: 2500,
        mantenerDistanciaMin: 210,
        probHuirCerca: 0.72,
        probEspecial: 0.9,
        factorDanoEspecial: 0.75,
        factorVelocidadProyectil: 0.9,
        agresividad: 0.45,
        probBloqueo: 0.3,
        probBloqueoCorto: 0.16,
        probRetrocederCorto: 0.45,
        probRetrocederLejos: 0.52,
      },
    },
    {
      id: "kron",
      capitulo: 2,
      etiqueta: "2-2",
      nombre: "KRON",
      arquetipo: "TANQUE",
      esJefe: false,
      roundsParaGanar: 1,
      colores: { primario: "#c084fc", secundario: "#7c3aed" },
      proporciones: {
        escalaX: 1.08,
        escalaY: 1.06,
        anchoTorso: 40,
        altoTorso: 50,
        tamCabeza: 25,
        largoBrazo: 30,
        largoPierna: 42,
        grosorExtremidad: 16,
        antenaDorsal: false,
      },
      hp: 130,
      perfilIA: "normal",
      telegraphMs: 380,
      modificadoresFrameData: {
        factorStartup: 1.15,
        factorActive: 1.0,
        factorRecovery: 1.2,
        factorDano: 1.2,
        factorKnockback: 1.25,
      },
      fraseEntrada:
        "«Mi blindaje absorbe tu técnica. Ningún golpe frontal quebrará esta muralla.»",
      queExige: "Cruza su guardia frontal con DASH o cross-up aéreo y evita su patada dorada.",
      rasgos: {
        factorVelocidad: 0.8,
        factorRecovery: 1.2,
        factorVida: 1.3,
        probBloqueoFrontal: 0.8,
        probBloqueoCortoFrontal: 0.46,
        retrasoGiroMs: 280,
        superArmorKickStartup: true,
      },
    },
    {
      id: "sera",
      capitulo: 3,
      etiqueta: "3-1",
      nombre: "SERA-7",
      arquetipo: "SOPORTE",
      esJefe: false,
      roundsParaGanar: 1,
      colores: { primario: "#00e676", secundario: "#e6fff5" },
      proporciones: {
        escalaX: 0.97,
        escalaY: 1.0,
        anchoTorso: 30,
        altoTorso: 46,
        tamCabeza: 23,
        largoBrazo: 28,
        largoPierna: 42,
        grosorExtremidad: 12,
        antenaDorsal: true,
      },
      hp: 105,
      perfilIA: "normal",
      telegraphMs: 360,
      modificadoresFrameData: {
        factorStartup: 1.0,
        factorActive: 1.0,
        factorRecovery: 1.08,
        factorDano: 0.9,
        factorKnockback: 0.95,
      },
      fraseEntrada:
        "«Unidad AEGIS desplegada. Mientras mi satélite orbite la arena, tu ofensiva es inútil.»",
      queExige: "Destruye primero al dron verde AEGIS para romper su escudo y aturdirla.",
      rasgos: {
        factorVelocidad: 0.96,
        factorRecovery: 1.08,
        factorVida: 1.05,
        agresividad: 0.52,
        probBloqueo: 0.42,
        probBloqueoCorto: 0.24,
        probRetrocederCorto: 0.24,
        probRetrocederLejos: 0.28,
        dronSoporte: {
          nombre: "AEGIS",
          hp: 20,
          anchoHurtbox: 38,
          altoHurtbox: 30,
          offsetX: 52,
          offsetY: -112,
          curacionPorPulso: 2,
          intervaloCuracionMs: 2000,
          topeCuracionRound: 25,
          pausaCuracionAlGolpeMs: 1500,
          factorDanoConEscudo: 0.75,
          aturdimientoAlRomperMs: 320,
          reaparicionesMaxRound: 1,
          tiempoReaparicionMs: 12000,
          telegraphReaparicionMs: 1000,
        },
      },
    },
    {
      id: "vex",
      capitulo: 3,
      etiqueta: "JEFE",
      nombre: "VEX",
      arquetipo: "JEFE FINAL",
      esJefe: true,
      roundsParaGanar: 2,
      colores: { primario: "#ff2a54", secundario: "#ff7b00" },
      proporciones: {
        escalaX: 1.02,
        escalaY: 1.03,
        anchoTorso: 32,
        altoTorso: 46,
        tamCabeza: 24,
        largoBrazo: 28,
        largoPierna: 42,
        grosorExtremidad: 13,
        antenaDorsal: false,
      },
      hp: 150,
      perfilIA: "dificil",
      telegraphMs: 320,
      modificadoresFrameData: {
        factorStartup: 1.0,
        factorActive: 1.0,
        factorRecovery: 1.0,
        factorDano: 1.0,
        factorKnockback: 1.0,
      },
      fraseEntrada:
        "«El instinto humano es un error de cálculo. Prepárate para ser purgado.»",
      queExige: "Combina todo: castiga recovery, salta ondas dobles y esquiva su dash carmesí.",
      rasgos: {
        factorVelocidad: 1.0,
        factorRecovery: 1.0,
        factorVida: 1.5,
        umbralFase2: 0.5,
        hitStopFase2Ms: 340,
        energiaAlRecibirFase2: 25,
        probEspecialFase2: 0.96,
        probCadenaPunoPatada: 0.72,
        textoFase2: "PROTOCOLO OMEGA",
        factorTelegraphFase2: 0.85,
        transicionFase2MaxMs: 1050,
        intervaloEspecialDobleMs: 650,
        probEspecialDobleFase2: 0.65,
        probDashFase2: 0.45,
        dashFase2Velocidad: 540,
        dashFase2DuracionMs: 180,
        dashFase2RecoveryMs: 240,
      },
    },
  ],
  capitulos: [
    {
      capitulo: 1,
      id: "cap_1_base",
      nombre: "BASE",
      subtitulo: "Fundamentos del Cyber-Dojo",
      mecanicaEnsena: "Movimiento, puño [J], patada [K], bloqueo [S/↓] y castigo en RECOVER",
      desbloqueaHabilidad: "dash",
      bonoCreditos: 30,
      encuentros: [
        { rivalId: "kibo", etiqueta: "1-1", rolRitmo: "VALLE", tiempoRoundSeg: 60 },
        { rivalId: "nyx", etiqueta: "1-2", rolRitmo: "PICO", tiempoRoundSeg: 60 },
      ],
    },
    {
      capitulo: 2,
      id: "cap_2_habilidad",
      nombre: "NUEVA HABILIDAD",
      subtitulo: "Dominio de Distancia y Blindaje",
      mecanicaEnsena:
        "Uso del DASH (doble toque A/D o SHIFT + dirección), salto sobre proyectiles y cross-up ante Super Armor",
      desbloqueaHabilidad: "",
      bonoCreditos: 45,
      encuentros: [
        { rivalId: "kibo", etiqueta: "2-V", rolRitmo: "VALLE", hpOverride: 55, tiempoRoundSeg: 60 },
        { rivalId: "volt", etiqueta: "2-1", rolRitmo: "ASCENSO", tiempoRoundSeg: 60 },
        { rivalId: "kron", etiqueta: "2-2", rolRitmo: "PICO", tiempoRoundSeg: 60 },
      ],
    },
    {
      capitulo: 3,
      id: "cap_3_maestria",
      nombre: "MAESTRIA",
      subtitulo: "Juicio Final de Aethelgard",
      mecanicaEnsena: "Cambio de objetivo (destruir Dron AEGIS) y prueba total ante VEX en 2 Fases",
      desbloqueaHabilidad: "",
      bonoCreditos: 60,
      encuentros: [
        { rivalId: "sera", etiqueta: "3-1", rolRitmo: "ASCENSO", tiempoRoundSeg: 75 },
        { rivalId: "vex", etiqueta: "JEFE", rolRitmo: "CLIMAX", tiempoRoundSeg: 99 },
      ],
    },
  ],
};

// Configuración estructural y visual fija (lo que NO es balance vive aquí;
// los campos de balance se fusionan mediante aplicarBalance())
const CONFIG_JUEGO = {
  ANCHO: 960,
  ALTO: 540,
  SUELO_Y: 456,
  LIMITE_IZQ: 65,
  LIMITE_DER: 895,
  SEPARACION_MIN: 56,

  // Dimensiones físicas del cuerpo (hurtbox)
  ANCHO_CUERPO: 46,
  ALTO_CUERPO: 110,

  // Modo de depuración visual de cajas de colisión (alternable con tecla H)
  DEBUG_HITBOXES: false,

  // Identificadores y nombres de ataques
  ATAQUES: {
    punch: { tipo: "punch", nombre: "PUÑETAZO" },
    kick: { tipo: "kick", nombre: "PATADA" },
    special: { tipo: "special", nombre: "ONDA NEÓN" },
  },

  // Metadatos visuales y de interfaz por dificultad
  DIFICULTADES: {
    facil: {
      id: "facil",
      nombre: "FÁCIL",
      colorHex: "#00e676",
      colorNum: 0x00e676,
      descripcion: "CPU paciente y predecible. Ideal para practicar.",
    },
    normal: {
      id: "normal",
      nombre: "NORMAL",
      colorHex: "#00f0ff",
      colorNum: 0x00f0ff,
      descripcion: "Duelo equilibrado con buenos reflejos.",
    },
    dificil: {
      id: "dificil",
      nombre: "DIFÍCIL",
      colorHex: "#ff2a54",
      colorNum: 0xff2a54,
      descripcion: "IA intensa y táctica. ¡Un verdadero reto!",
    },
  },

  // Lista de rivales y capítulos poblados dinámicamente desde balance.json ("rivales" y "CAPITULOS")
  RIVALES: [],
  CAPITULOS: [],
};

// Rangos permitidos por nombre de propiedad numérica para validarBalance()
const RANGOS_CAMPO_BALANCE = {
  VIDA_MAX: [1, 10000],
  ENERGIA_MAX: [1, 10000],
  TIEMPO_ROUND: [5, 600],
  ROUNDS_PARA_GANAR: [1, 10],
  MAX_ROUNDS: [1, 19],
  GRAVEDAD: [100, 10000],
  VELOCIDAD_CAMINAR: [20, 2000],
  FUERZA_SALTO: [-3000, -50],
  FACTOR_DANIO_BLOQUEO: [0, 1],
  BLOCKSTUN_MS: [0, 2000],
  FACTOR_KNOCKBACK_BLOQUEO: [0, 2],
  UMBRAL_KNOCKBACK_AEREO: [0, 5000],
  IMPULSO_Y_IMPACTO_FUERTE: [-2000, 0],
  FACTOR_FRICCION_ATURDIDO: [0.1, 0.999],
  HIT_STOP_MS: [0, 1000],
  HIT_STOP_ESPECIAL_MS: [0, 1000],
  VENTANA_COMBO_MS: [100, 10000],
  VELOCIDAD_VIDA_FANTASMA: [1, 500],
  ENERGIA_AL_GOLPEAR: [0, 1000],
  ENERGIA_AL_BLOQUEAR: [0, 1000],
  ENERGIA_AL_RECIBIR: [0, 1000],
  dano: [1, 1000],
  startup: [1, 5000],
  active: [1, 5000],
  recovery: [1, 5000],
  alcanceX: [1, 500],
  offsetY: [-300, 100],
  anchoHitbox: [1, 500],
  altoHitbox: [1, 500],
  velocidadProyectil: [50, 4000],
  anchoProyectil: [1, 500],
  altoProyectil: [1, 500],
  knockback: [0, 3000],
  hitstun: [0, 5000],
  intervaloDecision: [30, 5000],
  probBloqueo: [0, 1],
  agresividad: [0, 1],
  probAtaque: [0, 1],
  probBloqueoCorto: [0, 1],
  probRetrocederCorto: [0, 1],
  probEspecial: [0, 1],
  factorVelocidad: [0.1, 3],
  probRetrocederLejos: [0, 1],
  rangoDeteccionProyectil: [20, 960],
  rangoReaccionAtaque: [20, 960],
  probSaltoProyectil: [0, 1],
  distMinEspecial: [0, 960],
  distMinEspecialFase2: [0, 960],
  rangoCombateCorto: [20, 500],
  rangoCadenaPatada: [20, 500],
  rangoPunoCorto: [10, 400],
  probPunoCorto: [0, 1],
  distMinSaltoAcercarse: [40, 960],
  probSaltoAcercarse: [0, 1],
  telegraphMs: [300, 600],
  telegraphMinMs: [300, 600],
  telegraphEspecialMinMs: [300, 1500],
  capitulo: [1, 10],
  roundsParaGanar: [1, 5],
  tiempoRoundSeg: [30, 120],
  hp: [1, 10000],
  hpOverride: [1, 10000],
  escalaX: [0.9, 1.1],
  escalaY: [0.9, 1.1],
  anchoTorso: [18, 56],
  altoTorso: [30, 64],
  tamCabeza: [16, 34],
  largoBrazo: [18, 44],
  largoPierna: [30, 56],
  grosorExtremidad: [8, 22],
  factorStartup: [0.4, 2.5],
  factorActive: [0.4, 2.5],
  factorRecovery: [0.2, 3],
  factorDano: [0.2, 3],
  factorKnockback: [0.2, 3],
  factorVida: [0.2, 10],
  costoEnergiaEspecial: [10, 100],
  regenEnergiaPorSeg: [0, 50],
  cooldownEspecialMs: [0, 15000],
  mantenerDistanciaMin: [50, 600],
  probHuirCerca: [0, 1],
  factorDanoEspecial: [0.2, 3],
  factorVelocidadProyectil: [0.3, 2.5],
  anchoHurtbox: [12, 120],
  altoHurtbox: [12, 120],
  offsetX: [-150, 150],
  curacionPorPulso: [0, 50],
  intervaloCuracionMs: [250, 10000],
  topeCuracionRound: [0, 200],
  pausaCuracionAlGolpeMs: [0, 10000],
  factorDanoConEscudo: [0.1, 1],
  aturdimientoAlRomperMs: [0, 2000],
  reaparicionesMaxRound: [0, 5],
  tiempoReaparicionMs: [1000, 60000],
  telegraphReaparicionMs: [200, 5000],
  bonoCreditos: [0, 10000],
  probBloqueoFrontal: [0, 1],
  probBloqueoCortoFrontal: [0, 1],
  retrasoGiroMs: [0, 2000],
  umbralFase2: [0.05, 0.95],
  hitStopFase2Ms: [0, 2000],
  energiaAlRecibirFase2: [0, 1000],
  probEspecialFase2: [0, 1],
  probCadenaPunoPatada: [0, 1],
  factorTelegraphFase2: [0.5, 1],
  transicionFase2MaxMs: [400, 1200],
  intervaloEspecialDobleMs: [600, 3000],
  probEspecialDobleFase2: [0, 1],
  probDashFase2: [0, 1],
  dashFase2Velocidad: [250, 1000],
  dashFase2DuracionMs: [80, 500],
  dashFase2RecoveryMs: [120, 600],
  distanciaPx: [40, 500],
  duracionMs: [50, 600],
  recoveryMs: [50, 800],
  iframesMs: [0, 300],
  cooldownMs: [0, 5000],
  ventanaDobleToqueMs: [80, 600],
  distanciaMaxAtravesarPx: [40, 400],
  victoriaPorCapitulo: [1, 10000],
  bonoPerfect: [0, 10000],
  nivelMax: [1, 10],
  costes: [1, 100000],
  vidaPorNivel: [1, 200],
  danoPctPorNivel: [0.01, 1],
  energiaPctPorNivel: [0.01, 1],
  coste: [1, 100000],
  energiaInicialPct: [0.05, 1],
  probLetreroObservacion: [0.05, 1],
  premioCreditos: [0, 10000],
};

function esObjetoPlano(valor) {
  return Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);
}

function clonarProfundo(origen) {
  if (Array.isArray(origen)) {
    return origen.map((item) => clonarProfundo(item));
  }
  if (esObjetoPlano(origen)) {
    const copia = {};
    Object.keys(origen).forEach((clave) => {
      copia[clave] = clonarProfundo(origen[clave]);
    });
    return copia;
  }
  return origen;
}

function fusionarProfundo(destino, origen) {
  if (!esObjetoPlano(destino) || !esObjetoPlano(origen)) return destino;
  Object.keys(origen).forEach((clave) => {
    const valOrigen = origen[clave];
    if (esObjetoPlano(valOrigen)) {
      if (!esObjetoPlano(destino[clave])) {
        destino[clave] = {};
      }
      fusionarProfundo(destino[clave], valOrigen);
    } else {
      destino[clave] = valOrigen;
    }
  });
  return destino;
}

function validarNodoBalance(datosNodo, defectoNodo, rutaBase) {
  const resultado = {};
  Object.keys(defectoNodo).forEach((clave) => {
    const defVal = defectoNodo[clave];
    const ruta = rutaBase ? `${rutaBase}.${clave}` : clave;
    const tieneClave = esObjetoPlano(datosNodo) && Object.prototype.hasOwnProperty.call(datosNodo, clave);
    const val = tieneClave ? datosNodo[clave] : undefined;

    if (Array.isArray(defVal)) {
      if (!tieneClave || !Array.isArray(val) || val.length === 0) {
        console.warn(`[Balance] Lista faltante o vacía "${ruta}": usando valores por defecto.`);
        resultado[clave] = clonarProfundo(defVal);
      } else {
        resultado[clave] = defVal.map((itemDef, idx) => {
          if (typeof itemDef === "number") {
            const subRutaNum = `${ruta}[${idx}]`;
            const itemNum = val[idx];
            const rangoElem = RANGOS_CAMPO_BALANCE[clave];
            const numValido =
              typeof itemNum === "number" &&
              Number.isFinite(itemNum) &&
              Number.isInteger(itemNum) &&
              (!rangoElem || (itemNum >= rangoElem[0] && itemNum <= rangoElem[1]));
            if (!numValido) {
              console.warn(
                `[Balance] Valor inválido o fuera de rango en "${subRutaNum}" (${JSON.stringify(itemNum)}): usando valor por defecto (${itemDef}).`
              );
              return itemDef;
            }
            return itemNum;
          }
          const itemDatos =
            (itemDef && itemDef.id && val.find((x) => esObjetoPlano(x) && x.id === itemDef.id)) ||
            val[idx];
          const subRuta = `${ruta}[${(itemDef && itemDef.id) || idx}]`;
          if (!esObjetoPlano(itemDatos)) {
            console.warn(`[Balance] Entrada faltante "${subRuta}": usando valores por defecto.`);
            return clonarProfundo(itemDef);
          }
          return validarNodoBalance(itemDatos, itemDef, subRuta);
        });
      }
      return;
    }

    if (esObjetoPlano(defVal)) {
      if (!tieneClave || val === undefined) {
        console.warn(`[Balance] Clave faltante "${ruta}": usando valores por defecto.`);
        resultado[clave] = clonarProfundo(defVal);
      } else if (!esObjetoPlano(val)) {
        console.warn(`[Balance] Tipo inválido en "${ruta}": se esperaba un objeto; usando valores por defecto.`);
        resultado[clave] = clonarProfundo(defVal);
      } else {
        resultado[clave] = validarNodoBalance(val, defVal, ruta);
      }
      return;
    }

    if (!tieneClave || val === undefined) {
      console.warn(`[Balance] Clave faltante "${ruta}": usando valor por defecto (${JSON.stringify(defVal)}).`);
      resultado[clave] = defVal;
      return;
    }

    if (typeof defVal === "number") {
      const rango = RANGOS_CAMPO_BALANCE[clave];
      const requiereEntero =
        clave === "ROUNDS_PARA_GANAR" ||
        clave === "MAX_ROUNDS" ||
        clave === "capitulo" ||
        clave === "roundsParaGanar" ||
        clave === "reaparicionesMaxRound" ||
        clave === "nivelMax" ||
        clave === "bonoPerfect" ||
        clave === "coste" ||
        clave === "premioCreditos";
      const tipoValido = typeof val === "number" && Number.isFinite(val);
      const enteroValido = !requiereEntero || Number.isInteger(val);
      const enRango = !rango || (val >= rango[0] && val <= rango[1]);

      if (!tipoValido || !enteroValido || !enRango) {
        const descRango = rango ? ` [rango: ${rango[0]}..${rango[1]}]` : "";
        console.warn(
          `[Balance] Valor fuera de rango o inválido en "${ruta}" (${JSON.stringify(val)})${descRango}: usando valor por defecto (${defVal}).`
        );
        resultado[clave] = defVal;
      } else {
        resultado[clave] = val;
      }
      return;
    }

    if (typeof defVal === "boolean") {
      if (typeof val !== "boolean") {
        console.warn(
          `[Balance] Valor inválido en "${ruta}" (${JSON.stringify(val)}): se esperaba booleano; usando valor por defecto (${defVal}).`
        );
        resultado[clave] = defVal;
      } else {
        resultado[clave] = val;
      }
      return;
    }

    if (typeof defVal === "string") {
      const dificultadesValidas = ["facil", "normal", "dificil"];
      const esCampoDificultad = clave === "dificultad" || clave === "perfilIA";
      const esColorHex = clave === "primario" || clave === "secundario";
      const permiteVacio = clave === "desbloqueaHabilidad" || clave === "subtitulo";
      const maxLargo =
        clave === "fraseEntrada" ||
        clave === "mecanicaEnsena" ||
        clave === "queExige" ||
        clave === "pista" ||
        clave === "condicion" ||
        clave === "archivoTitulo" ||
        clave === "archivoTexto" ||
        clave === "archivoTip"
          ? 320
          : 64;
      const valorTexto = val === null && permiteVacio ? "" : val;
      const cadenaValida =
        typeof valorTexto === "string" &&
        (permiteVacio || valorTexto.trim().length > 0) &&
        valorTexto.length <= maxLargo &&
        (!esCampoDificultad || dificultadesValidas.indexOf(valorTexto) !== -1) &&
        (!esColorHex || /^#[0-9a-fA-F]{6}$/.test(valorTexto.trim()));

      if (!cadenaValida) {
        console.warn(
          `[Balance] Valor inválido en "${ruta}" (${JSON.stringify(val)}): usando valor por defecto (${JSON.stringify(defVal)}).`
        );
        resultado[clave] = defVal;
      } else {
        resultado[clave] = esColorHex ? valorTexto.trim().toLowerCase() : valorTexto.trim();
      }
      return;
    }

    resultado[clave] = defVal;
  });

  return resultado;
}

function hexARGB(hex) {
  if (typeof hex !== "string" || !/^#[0-9a-fA-F]{6}$/.test(hex.trim())) return null;
  const h = hex.trim().slice(1);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function distanciaRGBHex(hexA, hexB) {
  const a = hexARGB(hexA);
  const b = hexARGB(hexB);
  if (!a || !b) return 0;
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function invertirColorHex(hex) {
  const rgb = hexARGB(hex);
  if (!rgb) return "#ff0f00";
  const aHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${aHex(255 - rgb.r)}${aHex(255 - rgb.g)}${aHex(255 - rgb.b)}`;
}

function luminanciaRelativaHex(hex) {
  const rgb = hexARGB(hex);
  if (!rgb) return 0;
  const canal = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(rgb.r) + 0.7152 * canal(rgb.g) + 0.0722 * canal(rgb.b);
}

function ratioContrasteWCAG(hexA, hexB) {
  const l1 = luminanciaRelativaHex(hexA);
  const l2 = luminanciaRelativaHex(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function validarBalance(datos) {
  if (!esObjetoPlano(datos)) {
    console.warn("[Balance] Datos de balance ausentes o inválidos. Usando BALANCE_POR_DEFECTO completo.");
    return clonarProfundo(BALANCE_POR_DEFECTO);
  }

  const validado = validarNodoBalance(datos, BALANCE_POR_DEFECTO, "");

  if (validado.ROUNDS_PARA_GANAR > validado.MAX_ROUNDS) {
    console.warn(
      `[Balance] Inconsistencia entre "ROUNDS_PARA_GANAR" (${validado.ROUNDS_PARA_GANAR}) y "MAX_ROUNDS" (${validado.MAX_ROUNDS}): restaurando valores por defecto.`
    );
    validado.ROUNDS_PARA_GANAR = BALANCE_POR_DEFECTO.ROUNDS_PARA_GANAR;
    validado.MAX_ROUNDS = BALANCE_POR_DEFECTO.MAX_ROUNDS;
  }

  // Verificar contraste WCAG (>= 4.5 contra fondo #090514) y distancia RGB mínima (>= 90)
  // de TODAS las paletas de KAI (incluida la base CIAN-RYU) frente a TODOS los rivales,
  // el dorado reservado (#ffd600), su propia inversa (SOMBRA-KAI) y entre las propias paletas de KAI.
  if (Array.isArray(validado.paletasKAI)) {
    const minDist = 90;
    const minContrasteWCAG = 4.5;
    const fondoArenaHex = "#090514";
    const coloresBloqueados = [{ nombre: "DORADO_ENERGIA", hex: "#ffd600" }];
    if (Array.isArray(validado.rivales)) {
      validado.rivales.forEach((r) => {
        if (r && r.colores && r.colores.primario) {
          coloresBloqueados.push({ nombre: r.nombre || r.id, hex: r.colores.primario });
        }
      });
    }

    const paletasAceptadas = [];
    validado.paletasKAI = validado.paletasKAI.map((pal, idx) => {
      const defPal =
        BALANCE_POR_DEFECTO.paletasKAI.find((p) => p.id === pal.id) ||
        BALANCE_POR_DEFECTO.paletasKAI[idx] ||
        BALANCE_POR_DEFECTO.paletasKAI[0];
      const inversa = invertirColorHex(pal.primario);
      const ratioFondo = ratioContrasteWCAG(pal.primario, fondoArenaHex);
      let conflicto = null;

      if (ratioFondo < minContrasteWCAG) {
        conflicto = `fondo ${fondoArenaHex} (contraste WCAG ${ratioFondo.toFixed(2)} < ${minContrasteWCAG})`;
      } else if (distanciaRGBHex(pal.primario, inversa) < minDist) {
        conflicto = "SOMBRA-KAI (inversa)";
      } else {
        for (let i = 0; i < coloresBloqueados.length; i++) {
          const ref = coloresBloqueados[i];
          if (distanciaRGBHex(pal.primario, ref.hex) < minDist) {
            conflicto = `${ref.nombre} (${ref.hex})`;
            break;
          }
        }
      }

      if (!conflicto) {
        for (let i = 0; i < paletasAceptadas.length; i++) {
          const otra = paletasAceptadas[i];
          if (distanciaRGBHex(pal.primario, otra.primario) < minDist) {
            conflicto = `paleta KAI "${otra.id}" (${otra.primario})`;
            break;
          }
        }
      }

      if (conflicto) {
        console.warn(
          `[Balance] Paleta KAI "${pal.id}" (${pal.primario}) inválida frente a ${conflicto}: restaurando valor por defecto (${defPal.primario}).`
        );
        const respaldo = clonarProfundo(defPal);
        paletasAceptadas.push(respaldo);
        return respaldo;
      }
      paletasAceptadas.push(pal);
      return pal;
    });
  }

  return validado;
}

function hexANumero(hex, respaldo) {
  if (typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex)) {
    return parseInt(hex.slice(1), 16);
  }
  return respaldo;
}

function aplicarBalance(datos) {
  const fuente = esObjetoPlano(datos) ? datos : BALANCE_POR_DEFECTO;

  Object.keys(fuente).forEach((clave) => {
    if (clave === "rivales" || clave === "capitulos" || clave === "CAPITULOS") return;
    const valor = fuente[clave];
    if (esObjetoPlano(valor)) {
      if (!esObjetoPlano(CONFIG_JUEGO[clave])) {
        CONFIG_JUEGO[clave] = {};
      }
      fusionarProfundo(CONFIG_JUEGO[clave], clonarProfundo(valor));
    } else {
      CONFIG_JUEGO[clave] = valor;
    }
  });

  if (Array.isArray(fuente.rivales)) {
    CONFIG_JUEGO.RIVALES = fuente.rivales.map((r) => {
      const copia = clonarProfundo(r);
      const hexPrim = (copia.colores && copia.colores.primario) || "#ff2a54";
      const hexSec = (copia.colores && copia.colores.secundario) || "#ff7b00";
      const prop = copia.proporciones || {};
      const rasgos = copia.rasgos || {};
      rasgos.factorVida = Number((copia.hp / CONFIG_JUEGO.VIDA_MAX).toFixed(4));
      return {
        ...copia,
        dificultad: copia.perfilIA || "normal",
        colorHex: hexPrim,
        colorPrimario: hexANumero(hexPrim, 0xff2a54),
        colorSecundario: hexANumero(hexSec, 0xff7b00),
        escalaX: Math.min(1.1, Math.max(0.9, prop.escalaX || 1)),
        escalaY: Math.min(1.1, Math.max(0.9, prop.escalaY || 1)),
        rasgos,
      };
    });
  }

  const listaCaps = Array.isArray(fuente.capitulos)
    ? fuente.capitulos
    : Array.isArray(fuente.CAPITULOS)
    ? fuente.CAPITULOS
    : null;
  if (listaCaps) {
    CONFIG_JUEGO.CAPITULOS = clonarProfundo(listaCaps);
  }
}

function obtenerEncuentroArcade(capituloNum, indiceEncuentro) {
  const cap =
    CONFIG_JUEGO.CAPITULOS.find((c) => c.capitulo === capituloNum) ||
    CONFIG_JUEGO.CAPITULOS[0];
  if (!cap || !Array.isArray(cap.encuentros) || cap.encuentros.length === 0) {
    return null;
  }
  const idx = Math.min(Math.max(0, indiceEncuentro || 0), cap.encuentros.length - 1);
  const enc = cap.encuentros[idx];
  const rivalBase =
    CONFIG_JUEGO.RIVALES.find((r) => r.id === enc.rivalId) || CONFIG_JUEGO.RIVALES[0];
  const rival = clonarProfundo(rivalBase);
  rival.etiqueta = enc.etiqueta || rival.etiqueta;
  rival.rolRitmo = enc.rolRitmo || "COMBATE";
  rival.tiempoRoundSeg =
    typeof enc.tiempoRoundSeg === "number" ? enc.tiempoRoundSeg : CONFIG_JUEGO.TIEMPO_ROUND;
  if (typeof enc.hpOverride === "number" && enc.hpOverride > 0) {
    rival.hp = enc.hpOverride;
    rival.rasgos.factorVida = Number((enc.hpOverride / CONFIG_JUEGO.VIDA_MAX).toFixed(4));
  }

  const esUltimoDelCapitulo = idx >= cap.encuentros.length - 1;
  const maxCap = CONFIG_JUEGO.CAPITULOS[CONFIG_JUEGO.CAPITULOS.length - 1].capitulo;
  const esUltimoDelArcade = esUltimoDelCapitulo && cap.capitulo >= maxCap;

  return {
    capitulo: cap,
    encuentro: enc,
    indiceEncuentro: idx,
    totalEncuentrosCap: cap.encuentros.length,
    rival,
    esUltimoDelCapitulo,
    esUltimoDelArcade,
  };
}

// Inicializar CONFIG_JUEGO con los valores por defecto antes de arrancar Phaser
aplicarBalance(BALANCE_POR_DEFECTO);

// ============================================================================
// 1B. PERSISTENCIA DE PROGRESO EN localStorage ("neonKombat.progreso.v1")
// Solo progreso de juego; sin datos personales ni telemetría. Con respaldo RAM.
// ============================================================================
const CLAVE_PROGRESO_STORAGE = "neonKombat.progreso.v1";
const CLAVE_PROGRESO_DEBUG_V3 = "neonKombat.progreso.debug.v3";
const CLAVE_PROGRESO_DEBUG_STORAGE = "neonKombat.progreso.debug.v4";
const ORDEN_RANGO_ARCADE = { S: 5, A: 4, B: 3, C: 2, D: 1 };

function obtenerClaveProgresoStorage() {
  return esModoDebug() ? CLAVE_PROGRESO_DEBUG_STORAGE : CLAVE_PROGRESO_STORAGE;
}

function crearRecordVacio() {
  return { rango: null, tiempoSeg: null };
}

function crearProgresoLimpio() {
  return {
    version: 4,
    // Macro bucle permanente (se conserva al hacer NUEVO ARCADE)
    creditos: 0,
    habilidades: {
      dash: false,
    },
    mejoras: {
      vida: 0,
      dano: 0,
      energia: 0,
    },
    records: {
      sinMejoras: crearRecordVacio(),
      conMejoras: crearRecordVacio(),
    },
    secretosEncontrados: [],
    paletaKAI: "cian",
    // Estado de la corrida actual de la escalera (se reinicia en NUEVO ARCADE)
    enCurso: false,
    corrida: {
      iniciada: false,
      usaMejoras: true,
      recargaTactica: false,
      letreroMostradoCap2: false,
    },
    capituloActual: 1,
    indiceEncuentro: 0,
    capitulosCompletados: [],
    estadisticasArcade: {
      golpesJugador: 0,
      golpesCPU: 0,
      golpesBloqueadosJugador: 0,
      especialesJugador: 0,
      danoJugador: 0,
      danoCPU: 0,
      comboMaxJugador: 0,
    },
    historialArcade: [],
  };
}

class GestorProgreso {
  constructor() {
    this.datos = crearProgresoLimpio();
    this.usandoMemoria = false;
    this.cargar();
  }

  normalizarRecord(nodo) {
    const rangosValidos = ["S", "A", "B", "C", "D"];
    if (!esObjetoPlano(nodo)) return crearRecordVacio();
    const rango =
      typeof nodo.rango === "string" && rangosValidos.indexOf(nodo.rango) !== -1
        ? nodo.rango
        : null;
    const tiempoSeg =
      typeof nodo.tiempoSeg === "number" && Number.isFinite(nodo.tiempoSeg) && nodo.tiempoSeg > 0
        ? Math.round(nodo.tiempoSeg)
        : null;
    if (!rango || !tiempoSeg) return crearRecordVacio();
    return { rango, tiempoSeg };
  }

  validarEsquema(crudo) {
    if (
      !esObjetoPlano(crudo) ||
      (crudo.version !== 1 && crudo.version !== 2 && crudo.version !== 3 && crudo.version !== 4)
    ) {
      return null;
    }
    const base = crearProgresoLimpio();
    if (
      typeof crudo.creditos !== "number" ||
      !Number.isFinite(crudo.creditos) ||
      crudo.creditos < 0 ||
      typeof crudo.capituloActual !== "number" ||
      !Number.isInteger(crudo.capituloActual) ||
      crudo.capituloActual < 1 ||
      typeof crudo.indiceEncuentro !== "number" ||
      !Number.isInteger(crudo.indiceEncuentro) ||
      crudo.indiceEncuentro < 0
    ) {
      return null;
    }

    const nivelMax =
      (CONFIG_JUEGO.economia &&
        CONFIG_JUEGO.economia.mejoras &&
        CONFIG_JUEGO.economia.mejoras.nivelMax) ||
      3;
    const clampNivel = (v) =>
      Number.isInteger(v) && v >= 0 ? Math.min(nivelMax, v) : 0;

    // Mejoras permanentes por rama (v3/v4) o migradas desde v1/v2
    const mejorasRaw = esObjetoPlano(crudo.mejoras) ? crudo.mejoras : {};
    const mejoras = {
      vida: clampNivel(mejorasRaw.vida),
      dano: clampNivel(mejorasRaw.dano),
      energia: clampNivel(mejorasRaw.energia),
    };

    // Récords separados sinMejoras / conMejoras (con migración desde v2 mejorRango/mejorTiempoSeg)
    let recSin = crearRecordVacio();
    let recCon = crearRecordVacio();
    if ((crudo.version === 3 || crudo.version === 4) && esObjetoPlano(crudo.records)) {
      recSin = this.normalizarRecord(crudo.records.sinMejoras);
      recCon = this.normalizarRecord(crudo.records.conMejoras);
    } else if (crudo.version === 2 && crudo.arcadeCompletado) {
      recSin = this.normalizarRecord({
        rango: crudo.mejorRango,
        tiempoSeg: crudo.mejorTiempoSeg,
      });
    }

    const historial = Array.isArray(crudo.historialArcade) ? crudo.historialArcade : [];
    const yaAvanzoEscalera =
      Boolean(crudo.enCurso) &&
      (crudo.capituloActual > 1 || crudo.indiceEncuentro > 0 || historial.length > 0);
    const corridaRaw = esObjetoPlano(crudo.corrida) ? crudo.corrida : {};
    const usaMejoras =
      typeof corridaRaw.usaMejoras === "boolean" ? corridaRaw.usaMejoras : true;

    // Migración de secretosDescubiertos (v1..v3) -> secretosEncontrados (v4)
    const listaSecretosRaw = Array.isArray(crudo.secretosEncontrados)
      ? crudo.secretosEncontrados
      : Array.isArray(crudo.secretosDescubiertos)
      ? crudo.secretosDescubiertos
      : [];
    const secretosUnicos = [];
    listaSecretosRaw.forEach((s) => {
      if (typeof s === "string" && s.trim() && secretosUnicos.indexOf(s.trim()) === -1) {
        secretosUnicos.push(s.trim());
      }
    });

    const paletasValidas = (CONFIG_JUEGO.paletasKAI || BALANCE_POR_DEFECTO.paletasKAI).map(
      (p) => p.id
    );
    const paletaKAI =
      typeof crudo.paletaKAI === "string" && paletasValidas.indexOf(crudo.paletaKAI) !== -1
        ? crudo.paletaKAI
        : "cian";

    // Migración automática v1 -> v2 -> v3 -> v4 sin descartar el progreso del jugador
    return {
      ...base,
      version: 4,
      creditos: Math.floor(crudo.creditos),
      habilidades: {
        dash: Boolean(crudo.habilidades && crudo.habilidades.dash),
      },
      mejoras,
      records: {
        sinMejoras: recSin,
        conMejoras: recCon,
      },
      secretosEncontrados: secretosUnicos,
      paletaKAI,
      enCurso: Boolean(crudo.enCurso),
      corrida: {
        iniciada:
          typeof corridaRaw.iniciada === "boolean" ? corridaRaw.iniciada : yaAvanzoEscalera,
        usaMejoras,
        recargaTactica: usaMejoras ? Boolean(corridaRaw.recargaTactica) : false,
        letreroMostradoCap2: Boolean(corridaRaw.letreroMostradoCap2),
      },
      capituloActual: crudo.capituloActual,
      indiceEncuentro: crudo.indiceEncuentro,
      capitulosCompletados: Array.isArray(crudo.capitulosCompletados)
        ? crudo.capitulosCompletados.filter((n) => Number.isInteger(n) && n >= 1)
        : [],
      estadisticasArcade: {
        ...base.estadisticasArcade,
        ...(esObjetoPlano(crudo.estadisticasArcade) ? crudo.estadisticasArcade : {}),
      },
      historialArcade: historial,
    };
  }

  cargar() {
    try {
      if (typeof window === "undefined" || !window.localStorage) {
        this.usandoMemoria = true;
        this.datos = crearProgresoLimpio();
        return this.datos;
      }
      const claveStorage = obtenerClaveProgresoStorage();
      let texto = window.localStorage.getItem(claveStorage);
      let migradoDesdeDebugV3 = false;
      // En modo debug, migrar automáticamente desde la clave aislada v3 -> v4 si existe
      if (!texto && esModoDebug()) {
        const textoDebugV3 = window.localStorage.getItem(CLAVE_PROGRESO_DEBUG_V3);
        if (textoDebugV3) {
          texto = textoDebugV3;
          migradoDesdeDebugV3 = true;
        }
      }
      if (!texto) {
        this.datos = crearProgresoLimpio();
        return this.datos;
      }
      const parsed = JSON.parse(texto);
      const requiereMigracion =
        migradoDesdeDebugV3 ||
        (esObjetoPlano(parsed) &&
          (parsed.version === 1 || parsed.version === 2 || parsed.version === 3));
      const validado = this.validarEsquema(parsed);
      if (!validado) {
        console.warn(
          `[Progreso] Datos corruptos o versión incompatible en ${claveStorage}. Se descartan y se inicia limpio.`
        );
        this.datos = crearProgresoLimpio();
        this.guardar();
        return this.datos;
      }
      this.datos = validado;
      if (requiereMigracion) {
        this.guardar();
        if (migradoDesdeDebugV3) {
          try {
            window.localStorage.removeItem(CLAVE_PROGRESO_DEBUG_V3);
          } catch (e) {
            // Ignorar error de limpieza de clave antigua
          }
        }
      }
      return this.datos;
    } catch (e) {
      console.warn(
        "[Progreso] Error leyendo neonKombat.progreso.v1 (corrupto o localStorage bloqueado). Usando respaldo en memoria limpio."
      );
      this.usandoMemoria = true;
      this.datos = crearProgresoLimpio();
      return this.datos;
    }
  }

  guardar() {
    if (this.usandoMemoria) return false;
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(obtenerClaveProgresoStorage(), JSON.stringify(this.datos));
        return true;
      }
    } catch (e) {
      this.usandoMemoria = true;
      console.warn("[Progreso] No se pudo escribir en localStorage; continuando con respaldo en memoria.");
    }
    return false;
  }

  tieneProgresoGuardado() {
    return Boolean(this.datos.enCurso);
  }

  tieneAlgunRecord() {
    const r = this.datos.records;
    return Boolean(
      (r && r.sinMejoras && r.sinMejoras.rango) || (r && r.conMejoras && r.conMejoras.rango)
    );
  }

  tieneDatosPermanentes() {
    const m = this.datos.mejoras || { vida: 0, dano: 0, energia: 0 };
    return Boolean(
      this.datos.enCurso ||
        this.datos.creditos > 0 ||
        (this.datos.habilidades && this.datos.habilidades.dash) ||
        m.vida > 0 ||
        m.dano > 0 ||
        m.energia > 0 ||
        (this.datos.secretosEncontrados && this.datos.secretosEncontrados.length > 0) ||
        this.tieneAlgunRecord()
    );
  }

  configurarModoCorrida(usaMejoras) {
    const permitir = Boolean(usaMejoras);
    this.datos.corrida.usaMejoras = permitir;
    this.datos.corrida.iniciada = true;
    if (!permitir) {
      this.datos.corrida.recargaTactica = false;
    }
    this.guardar();
    return this.datos;
  }

  reiniciarArcade(usaMejoras = true) {
    // Macro bucle permanente: conservar créditos, Dash, mejoras, récords, secretos y paleta
    const creditosPrev = this.datos.creditos || 0;
    const habilidadesPrev = clonarProfundo(this.datos.habilidades || { dash: false });
    const mejorasPrev = clonarProfundo(this.datos.mejoras || { vida: 0, dano: 0, energia: 0 });
    const recordsPrev = clonarProfundo(
      this.datos.records || {
        sinMejoras: crearRecordVacio(),
        conMejoras: crearRecordVacio(),
      }
    );
    const secretosPrev = clonarProfundo(this.datos.secretosEncontrados || []);
    const paletaPrev = this.datos.paletaKAI || "cian";
    const permitir = Boolean(usaMejoras);

    this.datos = crearProgresoLimpio();
    this.datos.creditos = creditosPrev;
    this.datos.habilidades = habilidadesPrev;
    this.datos.mejoras = mejorasPrev;
    this.datos.records = recordsPrev;
    this.datos.secretosEncontrados = secretosPrev;
    this.datos.paletaKAI = paletaPrev;
    this.datos.enCurso = true;
    this.datos.corrida = {
      iniciada: true,
      usaMejoras: permitir,
      recargaTactica: false,
      letreroMostradoCap2: false,
    };
    this.guardar();
    return this.datos;
  }

  obtenerListaSecretos() {
    return Array.isArray(CONFIG_JUEGO.secretos) && CONFIG_JUEGO.secretos.length > 0
      ? CONFIG_JUEGO.secretos
      : BALANCE_POR_DEFECTO.secretos;
  }

  tieneSecreto(idSecreto) {
    return (
      Array.isArray(this.datos.secretosEncontrados) &&
      this.datos.secretosEncontrados.indexOf(idSecreto) !== -1
    );
  }

  registrarSecreto(idSecreto) {
    const lista = this.obtenerListaSecretos();
    const secreto = lista.find((s) => s.id === idSecreto);
    if (!secreto) {
      return { nuevo: false, motivo: "inexistente" };
    }
    if (this.tieneSecreto(idSecreto)) {
      return {
        nuevo: false,
        motivo: "ya_encontrado",
        secreto,
        totalEncontrados: this.datos.secretosEncontrados.length,
        totalSecretos: lista.length,
      };
    }

    this.datos.secretosEncontrados.push(idSecreto);
    this.datos.creditos += secreto.premioCreditos || 0;
    this.guardar();

    return {
      nuevo: true,
      secreto,
      creditosGanados: secreto.premioCreditos || 0,
      totalEncontrados: this.datos.secretosEncontrados.length,
      totalSecretos: lista.length,
    };
  }

  obtenerPaletasDesbloqueadas() {
    const todas =
      Array.isArray(CONFIG_JUEGO.paletasKAI) && CONFIG_JUEGO.paletasKAI.length > 0
        ? CONFIG_JUEGO.paletasKAI
        : BALANCE_POR_DEFECTO.paletasKAI;
    const listaSecretos = this.obtenerListaSecretos();
    const paletasGanadas = new Set();
    listaSecretos.forEach((s) => {
      if (this.tieneSecreto(s.id) && s.premioPaleta) {
        paletasGanadas.add(s.premioPaleta);
      }
    });
    return todas.filter((p) => p.esBase || paletasGanadas.has(p.id));
  }

  seleccionarPaletaKAI(paletaId) {
    const desbloqueadas = this.obtenerPaletasDesbloqueadas();
    const encontrada = desbloqueadas.find((p) => p.id === paletaId);
    if (!encontrada) return false;
    this.datos.paletaKAI = encontrada.id;
    this.guardar();
    return true;
  }

  obtenerPaletaKAIActual() {
    const desbloqueadas = this.obtenerPaletasDesbloqueadas();
    const actual =
      desbloqueadas.find((p) => p.id === this.datos.paletaKAI) || desbloqueadas[0];
    return {
      ...actual,
      primarioNum: hexANumero(actual.primario, 0x00f0ff),
      secundarioNum: hexANumero(actual.secundario, 0x0066ff),
    };
  }

  borrarTodoElProgreso() {
    this.datos = crearProgresoLimpio();
    this.guardar();
    return this.datos;
  }

  sumarCreditosDebug(cantidad = 100) {
    if (!esModoDebug()) return this.datos.creditos;
    const extra = Math.max(0, Math.floor(cantidad));
    this.datos.creditos += extra;
    this.guardar();
    return this.datos.creditos;
  }

  registrarRecordArcade(rangoGlobal, tiempoTotalSeg) {
    const categoria =
      this.datos.corrida && this.datos.corrida.usaMejoras === false
        ? "sinMejoras"
        : "conMejoras";
    const bucketActual = this.datos.records[categoria] || crearRecordVacio();

    // Con ?debug=1 activo NUNCA se guardan récords ni se anuncia nuevo récord
    if (esModoDebug()) {
      return {
        esNuevoRecord: false,
        modoDebug: true,
        categoria,
        mejorRango: bucketActual.rango,
        mejorTiempoSeg: bucketActual.tiempoSeg,
      };
    }

    const tiempo = Math.max(1, Math.round(tiempoTotalSeg || 1));
    const ordenNuevo = ORDEN_RANGO_ARCADE[rangoGlobal] || 1;
    const ordenPrevio = bucketActual.rango ? ORDEN_RANGO_ARCADE[bucketActual.rango] || 0 : 0;
    const tiempoPrevio = bucketActual.tiempoSeg;

    const esNuevoRecord =
      !bucketActual.rango ||
      ordenNuevo > ordenPrevio ||
      (ordenNuevo === ordenPrevio && (tiempoPrevio === null || tiempo < tiempoPrevio));

    if (ordenNuevo > ordenPrevio || !bucketActual.rango) {
      bucketActual.rango = rangoGlobal;
    }
    if (tiempoPrevio === null || tiempo < tiempoPrevio) {
      bucketActual.tiempoSeg = tiempo;
    }

    this.datos.records[categoria] = bucketActual;
    this.guardar();
    return {
      esNuevoRecord,
      modoDebug: false,
      categoria,
      mejorRango: bucketActual.rango,
      mejorTiempoSeg: bucketActual.tiempoSeg,
    };
  }

  obtenerCosteMejora(nivelActual) {
    const conf =
      (CONFIG_JUEGO.economia && CONFIG_JUEGO.economia.mejoras) ||
      BALANCE_POR_DEFECTO.economia.mejoras;
    const nivelMax = conf.nivelMax || 3;
    if (nivelActual >= nivelMax) return null;
    const costes = Array.isArray(conf.costes) ? conf.costes : [100, 283, 520];
    return typeof costes[nivelActual] === "number"
      ? costes[nivelActual]
      : Math.round(100 * Math.pow(nivelActual + 1, 1.5));
  }

  comprarMejora(rama) {
    const ramasValidas = ["vida", "dano", "energia"];
    if (ramasValidas.indexOf(rama) === -1) {
      return { ok: false, motivo: "rama_invalida" };
    }
    if (!this.datos.corrida || this.datos.corrida.usaMejoras === false) {
      return { ok: false, motivo: "corrida_pura" };
    }
    const conf =
      (CONFIG_JUEGO.economia && CONFIG_JUEGO.economia.mejoras) ||
      BALANCE_POR_DEFECTO.economia.mejoras;
    const nivelMax = conf.nivelMax || 3;
    const nivelActual = (this.datos.mejoras && this.datos.mejoras[rama]) || 0;
    if (nivelActual >= nivelMax) {
      return { ok: false, motivo: "nivel_max", nivelActual };
    }
    const coste = this.obtenerCosteMejora(nivelActual);
    if (this.datos.creditos < coste) {
      return { ok: false, motivo: "sin_creditos", coste, creditos: this.datos.creditos };
    }

    this.datos.creditos -= coste;
    this.datos.mejoras[rama] = nivelActual + 1;
    this.guardar();
    return {
      ok: true,
      rama,
      nuevoNivel: this.datos.mejoras[rama],
      coste,
      creditosRestantes: this.datos.creditos,
    };
  }

  comprarRecargaTactica() {
    if (!this.datos.corrida || this.datos.corrida.usaMejoras === false) {
      return { ok: false, motivo: "corrida_pura" };
    }
    if (this.datos.corrida.recargaTactica) {
      return { ok: false, motivo: "ya_activa" };
    }
    const conf =
      (CONFIG_JUEGO.economia &&
        CONFIG_JUEGO.economia.consumibles &&
        CONFIG_JUEGO.economia.consumibles.recargaTactica) ||
      BALANCE_POR_DEFECTO.economia.consumibles.recargaTactica;
    const coste = conf.coste || 60;
    if (this.datos.creditos < coste) {
      return { ok: false, motivo: "sin_creditos", coste, creditos: this.datos.creditos };
    }

    this.datos.creditos -= coste;
    this.datos.corrida.recargaTactica = true;
    this.guardar();
    return {
      ok: true,
      coste,
      creditosRestantes: this.datos.creditos,
    };
  }

  obtenerModificadoresJugador(modo) {
    const base = {
      vidaMax: CONFIG_JUEGO.VIDA_MAX,
      factorDano: 1,
      factorEnergia: 1,
      energiaInicial: 0,
    };
    if (modo !== "arcade" || !this.datos.corrida || this.datos.corrida.usaMejoras === false) {
      return base;
    }

    const confMej =
      (CONFIG_JUEGO.economia && CONFIG_JUEGO.economia.mejoras) ||
      BALANCE_POR_DEFECTO.economia.mejoras;
    const confRec =
      (CONFIG_JUEGO.economia &&
        CONFIG_JUEGO.economia.consumibles &&
        CONFIG_JUEGO.economia.consumibles.recargaTactica) ||
      BALANCE_POR_DEFECTO.economia.consumibles.recargaTactica;
    const m = this.datos.mejoras || { vida: 0, dano: 0, energia: 0 };

    return {
      vidaMax: CONFIG_JUEGO.VIDA_MAX + (m.vida || 0) * (confMej.vidaPorNivel || 10),
      factorDano: Number((1 + (m.dano || 0) * (confMej.danoPctPorNivel || 0.08)).toFixed(4)),
      factorEnergia: Number(
        (1 + (m.energia || 0) * (confMej.energiaPctPorNivel || 0.1)).toFixed(4)
      ),
      energiaInicial: this.datos.corrida.recargaTactica
        ? Math.round(CONFIG_JUEGO.ENERGIA_MAX * (confRec.energiaInicialPct || 0.5))
        : 0,
    };
  }

  obtenerCreditosVictoriaCapitulo(capituloNum) {
    const lista =
      CONFIG_JUEGO.economia &&
      CONFIG_JUEGO.economia.grifos &&
      Array.isArray(CONFIG_JUEGO.economia.grifos.victoriaPorCapitulo)
        ? CONFIG_JUEGO.economia.grifos.victoriaPorCapitulo
        : [25, 40, 60];
    const idx = Math.min(Math.max(0, (capituloNum || 1) - 1), lista.length - 1);
    return lista[idx] || 25;
  }

  registrarVictoriaEncuentro(capituloNum, indiceEnc, registroHistorial, estadisticasDuelo, fuePerfect) {
    // Los créditos escalan por capítulo desde balance.json y solo se ganan al vencer
    const creditosVictoria = this.obtenerCreditosVictoriaCapitulo(capituloNum);
    const bonoPerfConf =
      CONFIG_JUEGO.economia &&
      CONFIG_JUEGO.economia.grifos &&
      typeof CONFIG_JUEGO.economia.grifos.bonoPerfect === "number"
        ? CONFIG_JUEGO.economia.grifos.bonoPerfect
        : 15;
    const creditosPerfect = fuePerfect ? bonoPerfConf : 0;
    const ganados = creditosVictoria + creditosPerfect;

    this.datos.enCurso = true;
    this.datos.corrida.iniciada = true;
    // La recarga táctica se consume SOLO al ganar ese combate (si pierdes, se conserva para el reintento)
    if (this.datos.corrida.recargaTactica) {
      this.datos.corrida.recargaTactica = false;
    }
    this.datos.creditos += ganados;

    const ac = this.datos.estadisticasArcade;
    ac.golpesJugador += estadisticasDuelo.golpesJugador || 0;
    ac.golpesCPU += estadisticasDuelo.golpesCPU || 0;
    ac.golpesBloqueadosJugador += estadisticasDuelo.golpesBloqueadosJugador || 0;
    ac.especialesJugador += estadisticasDuelo.especialesJugador || 0;
    ac.danoJugador += estadisticasDuelo.danoJugador || 0;
    ac.danoCPU += estadisticasDuelo.danoCPU || 0;
    ac.comboMaxJugador = Math.max(ac.comboMaxJugador, estadisticasDuelo.comboMaxJugador || 0);

    this.datos.historialArcade.push(registroHistorial);

    const info = obtenerEncuentroArcade(capituloNum, indiceEnc);
    if (info && !info.esUltimoDelCapitulo) {
      this.datos.capituloActual = capituloNum;
      this.datos.indiceEncuentro = indiceEnc + 1;
    }

    this.guardar();
    return { creditosVictoria, creditosPerfect, ganados };
  }

  registrarCapituloCompletado(capituloConfig) {
    const capNum = capituloConfig.capitulo;
    const bono = capituloConfig.bonoCreditos || 0;
    const yaCompletado = this.datos.capitulosCompletados.indexOf(capNum) !== -1;

    if (!yaCompletado) {
      this.datos.capitulosCompletados.push(capNum);
    }
    this.datos.creditos += bono;

    let habilidadNueva = null;
    if (capituloConfig.desbloqueaHabilidad) {
      this.datos.habilidades[capituloConfig.desbloqueaHabilidad] = true;
      habilidadNueva = capituloConfig.desbloqueaHabilidad;
    }

    const siguienteCap = CONFIG_JUEGO.CAPITULOS.find((c) => c.capitulo === capNum + 1);
    if (siguienteCap) {
      this.datos.capituloActual = siguienteCap.capitulo;
      this.datos.indiceEncuentro = 0;
      this.datos.enCurso = true;
    } else {
      // Torneo Arcade completado
      this.datos.enCurso = false;
      this.datos.capituloActual = 1;
      this.datos.indiceEncuentro = 0;
    }

    this.guardar();
    return { bono, habilidadNueva, haySiguienteCapitulo: Boolean(siguienteCap) };
  }
}

const PROGRESO = new GestorProgreso();

// ============================================================================
// 2. SINTETIZADOR DE SONIDO Y BGM SYNTHWAVE (Web Audio API - Cero assets)
// ============================================================================
const TEMAS_MUSICA = {
  // Menú tranquilo (~90 BPM, 4 compases = 64 pasos de semicorchea, La menor)
  menu: {
    bpm: 90,
    // Bajo en sierra (corcheas: pasos pares, null = silencio)
    bajo: [
      33, null, 33, null, 45, null, 33, null, 33, null, 33, null, 45, null, 40, null,
      29, null, 29, null, 41, null, 29, null, 29, null, 29, null, 41, null, 36, null,
      36, null, 36, null, 48, null, 36, null, 36, null, 36, null, 48, null, 43, null,
      31, null, 31, null, 43, null, 31, null, 31, null, 31, null, 43, null, 38, null,
    ],
    // Arpegio synthwave suave
    arpegio: [
      57, null, 60, null, 64, null, 69, null, 64, null, 60, null, 64, null, 60, null,
      53, null, 57, null, 60, null, 65, null, 60, null, 57, null, 60, null, 57, null,
      60, null, 64, null, 67, null, 72, null, 67, null, 64, null, 67, null, 64, null,
      55, null, 59, null, 62, null, 67, null, 62, null, 59, null, 62, null, 59, null,
    ],
    // Acordes pad (1 acorde por compás: paso 0, 16, 32, 48)
    pad: {
      0: [45, 52, 60],
      16: [41, 48, 57],
      32: [48, 55, 64],
      48: [43, 50, 59],
    },
    // Percusión (1 = activo, 0 = silencio; patrón de 16 pasos por compás)
    bombo: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    caja: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hihat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    gananciaBombo: 0.28,
    gananciaCaja: 0.12,
    gananciaBajo: 0.16,
    gananciaArp: 0.09,
    gananciaPad: 0.07,
  },

  // Combate intenso (~128 BPM, 4 compases = 64 pasos de semicorchea, Re menor)
  combate: {
    bpm: 128,
    // Bajo en sierra estilo outrun en semicorcheas
    bajo: [
      38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 50, 38, 41, 38, 45, 38,
      34, 34, 46, 34, 34, 34, 46, 34, 34, 34, 46, 34, 38, 34, 41, 34,
      36, 36, 48, 36, 36, 36, 48, 36, 36, 36, 48, 36, 40, 36, 43, 36,
      33, 33, 45, 33, 33, 33, 45, 33, 33, 33, 45, 33, 37, 33, 40, 37,
    ],
    // Arpegio lead eléctrico
    arpegio: [
      62, null, 65, 69, 74, null, 69, 65, 62, null, 65, 69, 72, null, 69, 65,
      58, null, 62, 65, 70, null, 65, 62, 58, null, 62, 65, 69, null, 65, 62,
      60, null, 64, 67, 72, null, 67, 64, 60, null, 64, 67, 70, null, 67, 64,
      57, null, 61, 64, 69, null, 64, 61, 57, 61, 64, 69, 73, null, 69, 64,
    ],
    // Acordes pad (1 acorde por compás)
    pad: {
      0: [50, 57, 62],
      16: [46, 53, 58],
      32: [48, 55, 60],
      48: [45, 52, 57],
    },
    // Percusión arcade 4-on-the-floor
    bombo: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    caja: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hihat: [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1],
    gananciaBombo: 0.42,
    gananciaCaja: 0.22,
    gananciaBajo: 0.2,
    gananciaArp: 0.11,
    gananciaPad: 0.06,
  },

  // Jefe Fase 2 — PROTOCOLO OMEGA (~146 BPM, Mi menor / Frigio urgente)
  jefe_fase2: {
    bpm: 146,
    bajo: [
      40, 40, 52, 40, 41, 40, 52, 40, 40, 40, 52, 40, 43, 40, 47, 40,
      36, 36, 48, 36, 38, 36, 48, 36, 36, 36, 48, 36, 40, 36, 43, 36,
      38, 38, 50, 38, 40, 38, 50, 38, 38, 38, 50, 38, 41, 38, 45, 38,
      35, 35, 47, 35, 36, 35, 47, 35, 35, 39, 43, 47, 45, 43, 41, 39,
    ],
    arpegio: [
      64, 67, 71, 76, 71, 67, 65, 71, 64, 67, 71, 76, 77, 76, 71, 67,
      60, 64, 67, 72, 67, 64, 62, 67, 60, 64, 67, 72, 74, 72, 67, 64,
      62, 65, 69, 74, 69, 65, 64, 69, 62, 65, 69, 74, 76, 74, 69, 65,
      59, 63, 67, 71, 74, 71, 67, 63, 59, 64, 67, 71, 75, 71, 67, 63,
    ],
    pad: {
      0: [52, 59, 64],
      16: [48, 55, 60],
      32: [50, 57, 62],
      48: [47, 54, 59],
    },
    bombo: [1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1],
    caja: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
    hihat: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    gananciaBombo: 0.46,
    gananciaCaja: 0.25,
    gananciaBajo: 0.23,
    gananciaArp: 0.13,
    gananciaPad: 0.05,
  },
};

class GestorSonido {
  constructor() {
    this.ctx = null;
    this.silenciado = false;

    // Bus de audio: [SFX] -> nodoMaster -> destination
    //               [BGM] -> filtroMusica -> nodoMusica -> nodoMaster -> destination
    this.nodoMaster = null;
    this.nodoMusica = null;
    this.filtroMusica = null;
    this.bufferRuidoMusica = null;

    // Estado del secuenciador BGM con lookahead
    this.volumenMusicaBase = 0.25;
    this.temaActual = null;
    this.temaPendiente = null;
    this.timerMusica = null;
    this.timerFadeMusica = null;
    this.timerCamaraLenta = null;
    this.pasoActual = 0;
    this.proximoTiempoPaso = 0;
    this.lookaheadSeg = 0.12;
    this.intervaloSchedulerMs = 25;
    this.nodosActivosMusica = new Set();
    this.sesionMusicaId = 0;
    this.musicaEnPausa = false;
    this.factorPitchMusica = 1.0;
  }

  midiAFrec(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  asegurarNodosBase() {
    if (!this.ctx || this.nodoMaster) return;

    this.nodoMaster = this.ctx.createGain();
    this.nodoMaster.gain.value = this.silenciado ? 0 : 1;
    this.nodoMaster.connect(this.ctx.destination);

    this.nodoMusica = this.ctx.createGain();
    this.nodoMusica.gain.value = this.volumenMusicaBase;
    this.nodoMusica.connect(this.nodoMaster);

    this.filtroMusica = this.ctx.createBiquadFilter();
    this.filtroMusica.type = "lowpass";
    this.filtroMusica.frequency.value = 18000;
    this.filtroMusica.Q.value = 0.7;
    this.filtroMusica.connect(this.nodoMusica);

    // Buffer de ruido blanco reutilizable para caja y hi-hat (sin asignaciones por paso)
    const muestras = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, muestras, this.ctx.sampleRate);
    const canal = buffer.getChannelData(0);
    for (let i = 0; i < muestras; i++) {
      canal[i] = Math.random() * 2 - 1;
    }
    this.bufferRuidoMusica = buffer;
  }

  iniciar() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.asegurarNodosBase();
        }
      }
      if (!this.ctx) return;

      const arrancarPendiente = () => {
        if (this.temaPendiente && !this.timerMusica) {
          this.iniciarMusica(this.temaPendiente, 350);
        }
      };

      if (this.ctx.state === "suspended") {
        const promesa = this.ctx.resume();
        if (promesa && typeof promesa.then === "function") {
          promesa.then(arrancarPendiente).catch(() => {});
        }
      } else {
        arrancarPendiente();
      }
    } catch (e) {
      // Ignorar si el navegador restringe Web Audio
    }
  }

  alternarSilencio() {
    this.silenciado = !this.silenciado;
    if (this.ctx && this.nodoMaster) {
      const ahora = this.ctx.currentTime;
      this.nodoMaster.gain.cancelScheduledValues(ahora);
      this.nodoMaster.gain.setTargetAtTime(this.silenciado ? 0 : 1, ahora, 0.02);
    }
    if (!this.silenciado) {
      this.iniciar();
    }
    return this.silenciado;
  }

  // --------------------------------------------------------------------------
  // MOTOR DE MÚSICA DE FONDO (BGM SYNTHWAVE PROCEDURAL)
  // --------------------------------------------------------------------------
  limpiarTimersMusica() {
    if (this.timerMusica !== null) {
      clearInterval(this.timerMusica);
      this.timerMusica = null;
    }
    if (this.timerFadeMusica !== null) {
      clearTimeout(this.timerFadeMusica);
      this.timerFadeMusica = null;
    }
  }

  detenerNodosMusica() {
    this.nodosActivosMusica.forEach((nodo) => {
      try {
        nodo.stop();
      } catch (e) {
        // El nodo ya pudo haber terminado
      }
      try {
        nodo.disconnect();
      } catch (e) {
        // Ignorar si ya estaba desconectado
      }
    });
    this.nodosActivosMusica.clear();
  }

  registrarNodoMusica(nodo) {
    this.nodosActivosMusica.add(nodo);
    nodo.onended = () => {
      this.nodosActivosMusica.delete(nodo);
      try {
        nodo.disconnect();
      } catch (e) {
        // Ignorar
      }
    };
  }

  iniciarMusica(tema, fadeMs = 350) {
    if (!TEMAS_MUSICA[tema]) return;

    this.temaPendiente = tema;

    // Respetar autoplay: no crear AudioContext antes de una interacción del usuario
    if (!this.ctx || this.ctx.state !== "running") {
      return;
    }

    this.asegurarNodosBase();

    // Si el mismo tema ya está activo, solo asegurar volumen y filtros normales
    if (this.temaActual === tema && this.timerMusica !== null) {
      if (this.timerFadeMusica !== null) {
        clearTimeout(this.timerFadeMusica);
        this.timerFadeMusica = null;
      }
      const ahora = this.ctx.currentTime;
      const destino = this.musicaEnPausa ? this.volumenMusicaBase * 0.4 : this.volumenMusicaBase;
      this.nodoMusica.gain.cancelScheduledValues(ahora);
      this.nodoMusica.gain.setValueAtTime(this.nodoMusica.gain.value, ahora);
      this.nodoMusica.gain.linearRampToValueAtTime(destino, ahora + fadeMs / 1000);
      return;
    }

    // Cancelar cualquier pista o fade previo para evitar superposiciones
    this.sesionMusicaId++;
    const sesion = this.sesionMusicaId;
    this.limpiarTimersMusica();
    this.detenerNodosMusica();

    this.temaActual = tema;
    this.pasoActual = 0;
    this.proximoTiempoPaso = this.ctx.currentTime + 0.05;

    // Fade-in suave en el nodo de música
    const ahora = this.ctx.currentTime;
    const volumenObjetivo = this.musicaEnPausa
      ? this.volumenMusicaBase * 0.4
      : this.volumenMusicaBase;
    this.nodoMusica.gain.cancelScheduledValues(ahora);
    this.nodoMusica.gain.setValueAtTime(0.0001, ahora);
    this.nodoMusica.gain.linearRampToValueAtTime(
      volumenObjetivo,
      ahora + Math.max(0.04, fadeMs / 1000)
    );

    this.timerMusica = setInterval(() => {
      if (sesion !== this.sesionMusicaId || !this.ctx || this.ctx.state !== "running") {
        return;
      }
      this.programarPasosPendientes();
    }, this.intervaloSchedulerMs);
  }

  detenerMusica(fadeMs = 250) {
    this.temaPendiente = null;
    this.sesionMusicaId++;
    const sesion = this.sesionMusicaId;
    this.limpiarTimersMusica();

    if (this.timerCamaraLenta !== null) {
      clearTimeout(this.timerCamaraLenta);
      this.timerCamaraLenta = null;
    }
    this.factorPitchMusica = 1.0;

    if (!this.ctx || !this.nodoMusica || fadeMs <= 0) {
      this.detenerNodosMusica();
      this.temaActual = null;
      return;
    }

    try {
      const ahora = this.ctx.currentTime;
      this.nodoMusica.gain.cancelScheduledValues(ahora);
      this.nodoMusica.gain.setValueAtTime(this.nodoMusica.gain.value, ahora);
      this.nodoMusica.gain.linearRampToValueAtTime(0.0001, ahora + fadeMs / 1000);
    } catch (e) {
      // Ignorar si el contexto no está disponible
    }

    this.timerFadeMusica = setTimeout(() => {
      if (sesion !== this.sesionMusicaId) return;
      this.timerFadeMusica = null;
      this.detenerNodosMusica();
      this.temaActual = null;
    }, fadeMs + 30);
  }

  establecerPausaMusica(enPausa) {
    this.musicaEnPausa = Boolean(enPausa);
    if (!this.ctx || !this.nodoMusica || !this.filtroMusica) return;

    const ahora = this.ctx.currentTime;
    const volumenObjetivo = this.musicaEnPausa
      ? this.volumenMusicaBase * 0.4
      : this.volumenMusicaBase;
    const freqObjetivo = this.musicaEnPausa ? 520 : 18000;

    this.nodoMusica.gain.cancelScheduledValues(ahora);
    this.nodoMusica.gain.setValueAtTime(this.nodoMusica.gain.value, ahora);
    this.nodoMusica.gain.linearRampToValueAtTime(volumenObjetivo, ahora + 0.16);

    this.filtroMusica.frequency.cancelScheduledValues(ahora);
    this.filtroMusica.frequency.setValueAtTime(this.filtroMusica.frequency.value, ahora);
    this.filtroMusica.frequency.exponentialRampToValueAtTime(freqObjetivo, ahora + 0.16);
  }

  activarEfectoCamaraLenta(duracionMs = 700) {
    if (!this.ctx || !this.filtroMusica) return;

    if (this.timerCamaraLenta !== null) {
      clearTimeout(this.timerCamaraLenta);
      this.timerCamaraLenta = null;
    }

    this.factorPitchMusica = 0.85;
    const ahora = this.ctx.currentTime;
    this.filtroMusica.frequency.cancelScheduledValues(ahora);
    this.filtroMusica.frequency.setValueAtTime(this.filtroMusica.frequency.value, ahora);
    this.filtroMusica.frequency.exponentialRampToValueAtTime(460, ahora + 0.12);

    this.timerCamaraLenta = setTimeout(() => {
      this.timerCamaraLenta = null;
      this.factorPitchMusica = 1.0;
      if (this.ctx && this.filtroMusica && !this.musicaEnPausa) {
        const t = this.ctx.currentTime;
        this.filtroMusica.frequency.cancelScheduledValues(t);
        this.filtroMusica.frequency.setValueAtTime(this.filtroMusica.frequency.value, t);
        this.filtroMusica.frequency.exponentialRampToValueAtTime(18000, t + 0.25);
      }
    }, duracionMs);
  }

  restaurarEfectosMusica() {
    this.musicaEnPausa = false;
    this.factorPitchMusica = 1.0;
    if (this.timerCamaraLenta !== null) {
      clearTimeout(this.timerCamaraLenta);
      this.timerCamaraLenta = null;
    }
    if (this.ctx && this.nodoMusica && this.filtroMusica) {
      const ahora = this.ctx.currentTime;
      this.filtroMusica.frequency.cancelScheduledValues(ahora);
      this.filtroMusica.frequency.setValueAtTime(18000, ahora);
      if (this.timerMusica !== null) {
        this.nodoMusica.gain.cancelScheduledValues(ahora);
        this.nodoMusica.gain.setTargetAtTime(this.volumenMusicaBase, ahora, 0.05);
      }
    }
  }

  programarPasosPendientes() {
    const conf = TEMAS_MUSICA[this.temaActual];
    if (!conf || !this.ctx) return;

    const durPaso = 60 / conf.bpm / 4; // semicorchea en segundos
    const ahora = this.ctx.currentTime;

    // Si la pestaña estuvo inactiva, resincronizar para no disparar ráfagas acumuladas
    if (this.proximoTiempoPaso < ahora - 0.2) {
      this.proximoTiempoPaso = ahora + 0.04;
    }

    while (this.proximoTiempoPaso < ahora + this.lookaheadSeg) {
      this.programarPaso(conf, this.pasoActual, this.proximoTiempoPaso, durPaso);
      this.proximoTiempoPaso += durPaso;
      this.pasoActual = (this.pasoActual + 1) % conf.bajo.length;
    }
  }

  programarPaso(conf, paso, tiempo, durPaso) {
    const pitch = this.factorPitchMusica;
    const pasoCompas = paso % 16;

    // 1. Bajo en sierra con filtro pasa-bajo envolvente
    const notaBajo = conf.bajo[paso];
    if (notaBajo !== null && notaBajo !== undefined) {
      this.tocarSintetizador(
        this.midiAFrec(notaBajo) * pitch,
        tiempo,
        durPaso * 1.45,
        "sawtooth",
        conf.gananciaBajo,
        920
      );
    }

    // 2. Arpegio synthwave
    const notaArp = conf.arpegio[paso];
    if (notaArp !== null && notaArp !== undefined) {
      this.tocarSintetizador(
        this.midiAFrec(notaArp) * pitch,
        tiempo,
        durPaso * 1.35,
        this.temaActual === "combate" || this.temaActual === "jefe_fase2" ? "square" : "triangle",
        conf.gananciaArp,
        2400
      );
    }

    // 3. Pad armónico al inicio de cada compás
    const acordePad = conf.pad[paso];
    if (acordePad) {
      const durCompas = durPaso * 16;
      acordePad.forEach((nota) => {
        this.tocarPad(
          this.midiAFrec(nota) * pitch,
          tiempo,
          durCompas,
          conf.gananciaPad / acordePad.length
        );
      });
    }

    // 4. Percusión (bombo, caja y hi-hat)
    if (conf.bombo[pasoCompas]) {
      this.tocarBombo(tiempo, conf.gananciaBombo);
    }
    if (conf.caja[pasoCompas]) {
      this.tocarCaja(tiempo, conf.gananciaCaja);
    }
    if (conf.hihat[pasoCompas]) {
      this.tocarHiHat(tiempo, 0.055);
    }
  }

  tocarSintetizador(freq, tiempo, duracion, tipo, volumen, corteHz) {
    const osc = this.ctx.createOscillator();
    const filtro = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, tiempo);

    filtro.type = "lowpass";
    filtro.frequency.setValueAtTime(corteHz, tiempo);
    filtro.frequency.exponentialRampToValueAtTime(Math.max(180, corteHz * 0.35), tiempo + duracion);

    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime(volumen, tiempo + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + duracion);

    osc.connect(filtro);
    filtro.connect(gain);
    gain.connect(this.filtroMusica);

    this.registrarNodoMusica(osc);
    osc.start(tiempo);
    osc.stop(tiempo + duracion + 0.02);
  }

  tocarPad(freq, tiempo, duracion, volumen) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, tiempo);

    const ataque = Math.min(0.35, duracion * 0.25);
    const caida = Math.min(0.45, duracion * 0.3);
    gain.gain.setValueAtTime(0.0001, tiempo);
    gain.gain.linearRampToValueAtTime(volumen, tiempo + ataque);
    gain.gain.setValueAtTime(volumen, Math.max(tiempo + ataque, tiempo + duracion - caida));
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + duracion);

    osc.connect(gain);
    gain.connect(this.filtroMusica);

    this.registrarNodoMusica(osc);
    osc.start(tiempo);
    osc.stop(tiempo + duracion + 0.03);
  }

  tocarBombo(tiempo, volumen) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(145 * this.factorPitchMusica, tiempo);
    osc.frequency.exponentialRampToValueAtTime(36, tiempo + 0.12);

    gain.gain.setValueAtTime(volumen, tiempo);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.15);

    osc.connect(gain);
    gain.connect(this.filtroMusica);

    this.registrarNodoMusica(osc);
    osc.start(tiempo);
    osc.stop(tiempo + 0.17);
  }

  tocarCaja(tiempo, volumen) {
    if (!this.bufferRuidoMusica) return;

    const ruido = this.ctx.createBufferSource();
    ruido.buffer = this.bufferRuidoMusica;

    const filtro = this.ctx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.setValueAtTime(1400, tiempo);
    filtro.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volumen, tiempo);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.14);

    ruido.connect(filtro);
    filtro.connect(gain);
    gain.connect(this.filtroMusica);

    this.registrarNodoMusica(ruido);
    ruido.start(tiempo);
    ruido.stop(tiempo + 0.16);
  }

  tocarHiHat(tiempo, volumen) {
    if (!this.bufferRuidoMusica) return;

    const ruido = this.ctx.createBufferSource();
    ruido.buffer = this.bufferRuidoMusica;

    const filtro = this.ctx.createBiquadFilter();
    filtro.type = "highpass";
    filtro.frequency.setValueAtTime(6500, tiempo);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volumen, tiempo);
    gain.gain.exponentialRampToValueAtTime(0.0001, tiempo + 0.045);

    ruido.connect(filtro);
    filtro.connect(gain);
    gain.connect(this.filtroMusica);

    this.registrarNodoMusica(ruido);
    ruido.start(tiempo);
    ruido.stop(tiempo + 0.06);
  }

  // --------------------------------------------------------------------------
  // EFECTOS DE SONIDO (SFX)
  // --------------------------------------------------------------------------
  reproducirTono(frecuenciaIni, frecuenciaFin, duracion, tipo = "sine", volumen = 0.12) {
    if (this.silenciado) return;
    this.iniciar();
    if (!this.ctx || !this.nodoMaster) return;

    try {
      const ahora = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = tipo;
      osc.frequency.setValueAtTime(frecuenciaIni, ahora);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, frecuenciaFin), ahora + duracion);

      gain.gain.setValueAtTime(volumen, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + duracion);

      osc.connect(gain);
      gain.connect(this.nodoMaster);

      osc.start(ahora);
      osc.stop(ahora + duracion);
    } catch (e) {
      // Silenciar errores de contexto de audio
    }
  }

  reproducirRuido(duracion = 0.08, volumen = 0.14, frecuenciaFiltro = 900) {
    if (this.silenciado) return;
    this.iniciar();
    if (!this.ctx || !this.nodoMaster) return;

    try {
      const ahora = this.ctx.currentTime;
      const tamanoBuffer = Math.floor(this.ctx.sampleRate * duracion);
      const buffer = this.ctx.createBuffer(1, tamanoBuffer, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < tamanoBuffer; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const ruido = this.ctx.createBufferSource();
      ruido.buffer = buffer;

      const filtro = this.ctx.createBiquadFilter();
      filtro.type = "bandpass";
      filtro.frequency.setValueAtTime(frecuenciaFiltro, ahora);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volumen, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + duracion);

      ruido.connect(filtro);
      filtro.connect(gain);
      gain.connect(this.nodoMaster);

      ruido.start(ahora);
      ruido.stop(ahora + duracion);
    } catch (e) {
      // Silenciar errores
    }
  }

  uiMover() {
    this.reproducirTono(420, 580, 0.05, "triangle", 0.08);
  }

  uiConfirmar() {
    this.reproducirTono(520, 880, 0.14, "square", 0.1);
  }

  uiError() {
    this.reproducirTono(190, 120, 0.09, "sawtooth", 0.12);
    this.reproducirTono(150, 95, 0.11, "square", 0.09);
  }

  comprarMejora() {
    this.reproducirTono(523, 784, 0.1, "triangle", 0.13);
    this.reproducirTono(784, 1175, 0.16, "sine", 0.12);
  }

  secretoEncontrado() {
    this.reproducirTono(587.33, 880, 0.12, "triangle", 0.14);
    this.reproducirTono(880, 1318.5, 0.22, "sine", 0.13);
    this.reproducirTono(1174.66, 1760, 0.28, "triangle", 0.1);
  }

  salto() {
    this.reproducirTono(180, 420, 0.12, "sine", 0.08);
  }

  dash() {
    this.reproducirTono(340, 920, 0.09, "triangle", 0.12);
    this.reproducirRuido(0.08, 0.1, 1350);
  }

  ataqueAire(esPatada = false) {
    this.reproducirRuido(esPatada ? 0.11 : 0.07, 0.08, esPatada ? 500 : 850);
  }

  impacto(tipo = "punch") {
    if (tipo === "block") {
      this.reproducirTono(780, 320, 0.08, "square", 0.11);
      return;
    }
    if (tipo === "punch") {
      this.reproducirTono(170, 55, 0.1, "triangle", 0.18);
      this.reproducirRuido(0.07, 0.15, 950);
    } else if (tipo === "kick") {
      this.reproducirTono(130, 40, 0.15, "sawtooth", 0.2);
      this.reproducirRuido(0.11, 0.2, 650);
    } else if (tipo === "special") {
      this.reproducirTono(240, 35, 0.24, "sawtooth", 0.24);
      this.reproducirRuido(0.18, 0.24, 480);
    }
  }

  lanzarEspecial() {
    this.reproducirTono(320, 960, 0.18, "sawtooth", 0.14);
    this.reproducirTono(640, 220, 0.22, "sine", 0.12);
  }

  anuncioRound() {
    this.reproducirTono(330, 440, 0.16, "triangle", 0.12);
  }

  anuncioFight() {
    this.reproducirTono(440, 880, 0.24, "sawtooth", 0.15);
  }

  anuncioKO() {
    this.reproducirTono(190, 32, 0.45, "sawtooth", 0.25);
    this.reproducirRuido(0.32, 0.22, 320);
  }

  transicionJefe() {
    this.reproducirTono(110, 660, 0.34, "sawtooth", 0.22);
    this.reproducirTono(220, 55, 0.42, "square", 0.18);
    this.reproducirRuido(0.24, 0.18, 420);
  }

  avisoTelegraph(tipo = "punch") {
    if (tipo === "special") {
      // Carga doble de plasma (inconfundible frente a golpes normales)
      this.reproducirTono(420, 1280, 0.17, "sine", 0.12);
      this.reproducirTono(840, 1580, 0.14, "triangle", 0.1);
    } else if (tipo === "dash") {
      // Pulso corto ascendente para impulso/dash de VEX Fase 2
      this.reproducirTono(220, 640, 0.09, "sawtooth", 0.12);
      this.reproducirRuido(0.08, 0.1, 1100);
    } else if (tipo === "kick") {
      // Barrido grave y pesado para patada
      this.reproducirTono(270, 510, 0.11, "sawtooth", 0.12);
    } else {
      // Pulso agudo y corto para puñetazo
      this.reproducirTono(760, 1120, 0.07, "square", 0.1);
    }
  }

  fanfarriaVictoria() {
    if (this.silenciado) return;
    this.iniciar();
    if (!this.ctx || !this.nodoMaster) return;

    // Arpegio ascendente neón (Do5 - Mi5 - Sol5 - Do6)
    const notas = [523.25, 659.25, 783.99, 1046.5];
    const ahora = this.ctx.currentTime;
    notas.forEach((freq, idx) => {
      try {
        const t = ahora + idx * 0.11;
        const dur = idx === notas.length - 1 ? 0.36 : 0.14;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(this.nodoMaster);
        osc.start(t);
        osc.stop(t + dur);
      } catch (e) {
        // Ignorar errores de contexto
      }
    });
  }
}

const SONIDO = new GestorSonido();

// ============================================================================
// 3. GENERADOR DE TEXTURAS PROCEDIMENTALES COMPARTIDAS
// ============================================================================
function asegurarTexturasBase(scene) {
  if (!scene.textures.exists("tex_pixel")) {
    const g = scene.make.graphics({ add: false });
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture("tex_pixel", 4, 4);
    g.destroy();
  }

  // Textura del tamaño exacto del cuerpo (46x110) para que physBox, body y pies coincidan
  if (!scene.textures.exists("tex_cuerpo")) {
    const g = scene.make.graphics({ add: false });
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, CONFIG_JUEGO.ANCHO_CUERPO, CONFIG_JUEGO.ALTO_CUERPO);
    g.generateTexture("tex_cuerpo", CONFIG_JUEGO.ANCHO_CUERPO, CONFIG_JUEGO.ALTO_CUERPO);
    g.destroy();
  }

  if (!scene.textures.exists("tex_particula")) {
    const g = scene.make.graphics({ add: false });
    g.fillStyle(0xffffff, 0.25);
    g.fillCircle(8, 8, 8);
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(8, 8, 5);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 2.5);
    g.generateTexture("tex_particula", 16, 16);
    g.destroy();
  }
}

function transicionarAEscena(scene, destino, datos = {}, duracionMs = 320) {
  let ejecutado = false;
  const cambiar = () => {
    if (ejecutado) return;
    ejecutado = true;
    if (scene && scene.scene) {
      scene.scene.start(destino, datos);
    }
  };

  const cam = scene && scene.cameras ? scene.cameras.main : null;
  if (!cam) {
    cambiar();
    return;
  }

  if (cam.fadeEffect) {
    cam.fadeEffect.reset();
  }

  cam.once("camerafadeoutcomplete", cambiar);
  cam.fadeOut(duracionMs, 0, 0, 0);

  // Respaldo de seguridad por si el evento de cámara no se dispara
  setTimeout(cambiar, duracionMs + 100);
}

/**
 * Overlay neón con fade al descubrir un secreto.
 * - compacto: true  -> aviso discreto en la parte superior (no tapa el combate en FightScene).
 * - compacto: false -> banner completo con partículas y SFX (en Menú, Valle o fin de round).
 */
function mostrarOverlaySecreto(scene, secreto, totalEnc, totalSec, opciones = {}) {
  if (!scene || !scene.add || !secreto) return null;
  const { ANCHO } = CONFIG_JUEGO;
  const compacto = Boolean(opciones.compacto);
  const cont = scene.add.container(ANCHO / 2, compacto ? 94 : 138).setDepth(82).setAlpha(0);

  if (compacto) {
    const fondo = scene.add
      .rectangle(0, 0, 390, 42, 0x0e0a1a, 0.92)
      .setStrokeStyle(2, 0x00f0ff, 0.95);
    const txt = scene.add
      .text(0, 0, `★ SECRETO ENCONTRADO ${totalEnc}/${totalSec}: ${secreto.nombre} ★`, {
        fontFamily: "sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd600",
      })
      .setOrigin(0.5);
    cont.add([fondo, txt]);
  } else {
    const fondo = scene.add
      .rectangle(0, 0, 560, 92, 0x110a24, 0.96)
      .setStrokeStyle(2.5, 0xffd600, 0.98);
    const tit = scene.add
      .text(0, -24, `★ SECRETO ENCONTRADO ${totalEnc}/${totalSec} ★`, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "24px",
        color: "#ffd600",
      })
      .setOrigin(0.5);
    const sub = scene.add
      .text(0, 4, `${secreto.nombre.toUpperCase()}  ·  +${secreto.premioCreditos || 0} CR`, {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#00f0ff",
      })
      .setOrigin(0.5);
    const extra = scene.add
      .text(0, 27, `${secreto.archivoTitulo || "Archivo desbloqueado"} · Nueva paleta KAI`, {
        fontFamily: "sans-serif",
        fontSize: "11px",
        color: "#e2e8f0",
      })
      .setOrigin(0.5);
    cont.add([fondo, tit, sub, extra]);

    if (scene.textures && scene.textures.exists("tex_particula")) {
      const chispas = scene.add
        .particles(0, 0, "tex_particula", {
          speed: { min: 70, max: 210 },
          angle: { min: 0, max: 360 },
          scale: { start: 0.85, end: 0 },
          alpha: { start: 1, end: 0 },
          tint: [0x00f0ff, 0xffd600, 0x00e676],
          lifespan: 650,
          blendMode: "ADD",
          emitting: false,
        })
        .setDepth(83);
      chispas.explode(30, ANCHO / 2, 138);
      scene.time.delayedCall(750, () => {
        if (chispas && chispas.destroy) chispas.destroy();
      });
    }
  }

  SONIDO.secretoEncontrado();

  if (scene.tweens) {
    scene.tweens.add({
      targets: cont,
      alpha: 1,
      duration: 240,
      ease: "Quad.easeOut",
      onComplete: () => {
        if (scene.time) {
          scene.time.delayedCall(compacto ? 1900 : 2800, () => {
            if (!cont || !cont.scene) return;
            scene.tweens.add({
              targets: cont,
              alpha: 0,
              duration: 320,
              ease: "Quad.easeIn",
              onComplete: () => {
                if (cont && cont.destroy) cont.destroy();
              },
            });
          });
        }
      },
    });
  }
  return cont;
}

// ============================================================================
// 4. CLASE REUTILIZABLE DE LUCHADOR (JUGADOR Y CPU)
// ============================================================================
class Fighter {
  constructor(scene, config) {
    this.scene = scene;
    this.nombre = config.nombre;
    this.esCPU = Boolean(config.esCPU);
    this.colorPrimario = config.colorPrimario;
    this.colorSecundario = config.colorSecundario;
    this.direccion = config.direccionInicial || 1; // 1 = derecha, -1 = izquierda
    // El tamaño de la hurtbox (physBox) escala en la misma proporción que escalaX/escalaY
    // dentro de [0.90, 1.10]: forma parte del balance de cada rival (compacto vs. blindado).
    this.escalaVisualX = Phaser.Math.Clamp(config.escalaX || 1, 0.9, 1.1);
    this.escalaVisualY = Phaser.Math.Clamp(config.escalaY || 1, 0.9, 1.1);
    this.anchoHurtbox = Math.round(CONFIG_JUEGO.ANCHO_CUERPO * this.escalaVisualX);
    this.altoHurtbox = Math.round(CONFIG_JUEGO.ALTO_CUERPO * this.escalaVisualY);
    this.proporciones = config.proporciones || null;
    this.modificadoresFrameData = config.modificadoresFrameData || null;
    this.rasgos = config.rasgos || null;
    this.telegraphMs = config.telegraphMs || 0;

    // Estadísticas de combate
    this.vidaMax = config.vidaMax || CONFIG_JUEGO.VIDA_MAX;
    this.vida = this.vidaMax;
    this.energia = 0;
    this.factorDanoJugador =
      typeof config.factorDanoJugador === "number" && config.factorDanoJugador > 0
        ? config.factorDanoJugador
        : 1;
    this.factorEnergiaJugador =
      typeof config.factorEnergiaJugador === "number" && config.factorEnergiaJugador > 0
        ? config.factorEnergiaJugador
        : 1;

    // Estados del luchador
    this.bloqueando = false;
    this.atacando = false;
    this.tipoAtaque = null;
    this.faseAtaque = null; // 'startup' | 'active' | 'recovery'
    this.tiempoFaseMs = 0;
    this.ataqueYaGolpeo = false;
    this.proyectilDisparado = false;
    this.aturdidoMs = 0;
    this.derrotado = false;
    this.tiempoCaminata = 0;
    this.timerGiroMs = 0;
    this.cooldownEspecialMs = 0;
    this.invulnerableMs = 0;
    this.faseJefe = 1;
    this.energiaAlRecibirActual = CONFIG_JUEGO.ENERGIA_AL_RECIBIR;

    // Estado del Dash horizontal (solo jugador en Modo Arcade cuando está desbloqueado)
    this.estadoDash = null; // 'active' | 'recovery' | null
    this.tiempoDashMs = 0;
    this.dirDash = 0;
    this.ultimoDirDash = 0;
    this.velDashActual = 0;
    this.cooldownDashMs = 0;
    this.dashAtraviesaRival = false;
    this.timerEstelaDashMs = 0;

    // 1. Sombra proyectada exactamente debajo de los pies en el suelo
    this.sombra = scene.add.ellipse(
      config.x,
      CONFIG_JUEGO.SUELO_Y + 3,
      62 * this.escalaVisualX,
      14,
      0x000000,
      0.55
    );
    this.sombra.setDepth(5);

    // 2. Caja física invisible escalada en proporción exacta a escalaX/escalaY (parte del balance)
    this.physBox = scene.physics.add.sprite(config.x, config.y, "tex_cuerpo");
    this.physBox.setOrigin(0.5, 1);
    this.physBox.setScale(this.escalaVisualX, this.escalaVisualY);
    this.physBox.setVisible(false);
    this.physBox.body.setSize(CONFIG_JUEGO.ANCHO_CUERPO, CONFIG_JUEGO.ALTO_CUERPO, false);
    this.physBox.body.setOffset(0, 0);
    this.physBox.setCollideWorldBounds(true);
    this.maxVelBaseX = 700;
    this.maxVelBaseY = 950;
    this.physBox.body.setMaxVelocity(this.maxVelBaseX, this.maxVelBaseY);

    // 3. Hitbox geométrica de ataque separada del cuerpo (sin cuerpo físico innecesario)
    this.attackHitbox = new Phaser.Geom.Rectangle(0, 0, 0, 0);
    this.hitboxAtaqueActiva = false;

    // 4. Contenedor visual del personaje y sus extremidades
    this.visual = scene.add.container(config.x, config.y);
    this.visual.setDepth(10);
    this.construirCuerpoVisual();
    this.iniciarTweenRespiracion();
  }

  get x() {
    return this.physBox.x;
  }

  set x(valor) {
    this.physBox.x = valor;
    this.visual.x = valor;
  }

  get y() {
    return this.physBox.y;
  }

  enElSuelo() {
    return this.physBox.body.blocked.down || this.physBox.body.touching.down;
  }

  // Hurtbox exacta basada en las coordenadas reales del body físico
  obtenerHurtbox() {
    const b = this.physBox.body;
    return new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height);
  }

  obtenerHitboxAtaque() {
    return this.attackHitbox;
  }

  actualizarPosicionHitboxAtaque() {
    if (!this.atacando || this.faseAtaque !== "active" || !this.tipoAtaque) {
      this.hitboxAtaqueActiva = false;
      return;
    }

    const datos = CONFIG_JUEGO.ATAQUES[this.tipoAtaque];
    if (!datos || !datos.alcanceX) {
      this.hitboxAtaqueActiva = false;
      return;
    }

    const centroX = this.physBox.x + this.direccion * datos.alcanceX;
    const centroY = this.physBox.y + datos.offsetY;
    this.attackHitbox.setTo(
      centroX - datos.anchoHitbox / 2,
      centroY - datos.altoHitbox / 2,
      datos.anchoHitbox,
      datos.altoHitbox
    );
    this.hitboxAtaqueActiva = true;
  }

  construirCuerpoVisual() {
    const c1 = this.colorPrimario;
    const c2 = this.colorSecundario;
    const p = this.proporciones || {};
    const anchoTorso = p.anchoTorso || 32;
    const altoTorso = p.altoTorso || 46;
    const tamCabeza = p.tamCabeza || 24;
    const largoBrazo = p.largoBrazo || 28;
    const largoPierna = p.largoPierna || 42;
    const grosorExt = p.grosorExtremidad || 12;
    const grosorPierna = grosorExt + 1;

    // Aura de energía cuando la barra especial está al 100%
    this.auraEspecial = this.scene.add.graphics();
    this.auraEspecial.lineStyle(2.5, 0xffd600, 0.78);
    this.auraEspecial.strokeEllipse(0, -56, anchoTorso + 36, 122);
    this.auraEspecial.fillStyle(0xffd600, 0.12);
    this.auraEspecial.fillEllipse(0, -56, anchoTorso + 32, 118);
    this.auraEspecial.setVisible(false);

    // Brazo trasero
    this.brazoTrasero = this.scene.add.graphics();
    this.brazoTrasero.setPosition(-Math.round(anchoTorso * 0.25), -82);
    this.brazoTrasero.fillStyle(0x141824, 1);
    this.brazoTrasero.lineStyle(2, c2, 0.8);
    this.brazoTrasero.fillRoundedRect(-Math.round(grosorExt / 2), 0, grosorExt, largoBrazo, 4);
    this.brazoTrasero.strokeRoundedRect(-Math.round(grosorExt / 2), 0, grosorExt, largoBrazo, 4);
    this.brazoTrasero.fillStyle(c2, 1);
    this.brazoTrasero.fillCircle(1, largoBrazo, Math.round(grosorExt * 0.5));

    // Pierna trasera
    this.piernaTrasera = this.scene.add.graphics();
    this.piernaTrasera.setPosition(-7, -44);
    this.piernaTrasera.fillStyle(0x121521, 1);
    this.piernaTrasera.lineStyle(2, c2, 0.85);
    this.piernaTrasera.fillRoundedRect(-Math.round(grosorPierna / 2), 0, grosorPierna, largoPierna, 4);
    this.piernaTrasera.strokeRoundedRect(-Math.round(grosorPierna / 2), 0, grosorPierna, largoPierna, 4);
    this.piernaTrasera.fillStyle(c2, 1);
    this.piernaTrasera.fillRoundedRect(-4, largoPierna - 6, grosorPierna + 3, 8, 3);

    // Torso (Gi / Armadura cibernética con proporciones por arquetipo)
    this.torso = this.scene.add.graphics();
    this.torso.setPosition(0, -68);
    this.torso.fillStyle(0x16192b, 1);
    this.torso.lineStyle(2.5, c1, 1);
    this.torso.fillRoundedRect(-anchoTorso / 2, -altoTorso / 2 - 1, anchoTorso, altoTorso, 6);
    this.torso.strokeRoundedRect(-anchoTorso / 2, -altoTorso / 2 - 1, anchoTorso, altoTorso, 6);
    // Pechera y cinturón neón
    this.torso.fillStyle(c1, 0.25);
    this.torso.fillTriangle(-anchoTorso * 0.36, -altoTorso * 0.43, anchoTorso * 0.36, -altoTorso * 0.43, 0, 6);
    this.torso.fillStyle(c1, 1);
    this.torso.fillCircle(0, -8, 4.5);
    this.torso.fillStyle(c2, 1);
    this.torso.fillRect(-anchoTorso / 2 - 1, 12, anchoTorso + 2, 6);
    if (p.antenaDorsal) {
      this.torso.lineStyle(2.5, c1, 0.95);
      this.torso.lineBetween(-anchoTorso / 2 + 2, -altoTorso / 2, -anchoTorso / 2 - 8, -altoTorso / 2 - 18);
      this.torso.fillStyle(c2, 1);
      this.torso.fillCircle(-anchoTorso / 2 - 8, -altoTorso / 2 - 18, 3.5);
    }

    // Cabeza con visor neón y cinta de combate
    this.cabeza = this.scene.add.graphics();
    this.cabeza.setPosition(0, -102);
    // Cinta ondeando detrás
    this.cabeza.fillStyle(c1, 0.9);
    this.cabeza.fillTriangle(-tamCabeza * 0.42, -4, -30, -10, -26, 2);
    this.cabeza.fillTriangle(-tamCabeza * 0.42, -2, -28, 4, -22, 10);
    // Casco / Cabeza
    this.cabeza.fillStyle(0x181c30, 1);
    this.cabeza.lineStyle(2.5, c1, 1);
    this.cabeza.fillRoundedRect(-tamCabeza / 2, -tamCabeza / 2 - 1, tamCabeza, tamCabeza, 7);
    this.cabeza.strokeRoundedRect(-tamCabeza / 2, -tamCabeza / 2 - 1, tamCabeza, tamCabeza, 7);
    // Visor brillante mirando al frente (+X)
    this.cabeza.fillStyle(c1, 1);
    this.cabeza.fillRoundedRect(0, -6, Math.max(9, Math.round(tamCabeza * 0.45)), 6, 2);
    this.cabeza.fillStyle(0xffffff, 0.9);
    this.cabeza.fillRect(3, -5, 6, 2);

    // Pierna delantera
    this.piernaDelantera = this.scene.add.graphics();
    this.piernaDelantera.setPosition(7, -44);
    this.piernaDelantera.fillStyle(0x181c30, 1);
    this.piernaDelantera.lineStyle(2.5, c1, 1);
    this.piernaDelantera.fillRoundedRect(-Math.round(grosorPierna / 2), 0, grosorPierna, largoPierna, 4);
    this.piernaDelantera.strokeRoundedRect(-Math.round(grosorPierna / 2), 0, grosorPierna, largoPierna, 4);
    this.piernaDelantera.fillStyle(c1, 1);
    this.piernaDelantera.fillRoundedRect(-4, largoPierna - 6, grosorPierna + 4, 8, 3);

    // Brazo delantero
    this.brazoDelantero = this.scene.add.graphics();
    this.brazoDelantero.setPosition(Math.round(anchoTorso * 0.25), -82);
    this.brazoDelantero.fillStyle(0x1b2038, 1);
    this.brazoDelantero.lineStyle(2.5, c1, 1);
    this.brazoDelantero.fillRoundedRect(-Math.round(grosorExt / 2), 0, grosorExt, largoBrazo, 4);
    this.brazoDelantero.strokeRoundedRect(-Math.round(grosorExt / 2), 0, grosorExt, largoBrazo, 4);
    // Guantelete brillante
    this.brazoDelantero.fillStyle(c1, 1);
    this.brazoDelantero.fillCircle(1, largoBrazo, Math.round(grosorExt * 0.56));
    this.brazoDelantero.fillStyle(0xffffff, 0.8);
    this.brazoDelantero.fillCircle(2, largoBrazo, 3);

    // Efecto visual de estela de ataque (activo durante el golpe)
    this.estelaAtaque = this.scene.add.graphics();
    this.estelaAtaque.setVisible(false);

    // Brillo de telegraph sobre la extremidad antes del ataque (solo rivales Arcade)
    this.brilloTelegraph = this.scene.add.graphics();
    this.brilloTelegraph.setVisible(false);

    // Escudo energético al bloquear
    this.escudoVisual = this.scene.add.graphics();
    this.escudoVisual.lineStyle(3.5, c1, 0.95);
    this.escudoVisual.fillStyle(c1, 0.22);
    this.escudoVisual.fillRoundedRect(12, -104, 16, 86, 8);
    this.escudoVisual.strokeRoundedRect(12, -104, 16, 86, 8);
    this.escudoVisual.setVisible(false);

    // Contorno dorado de Super Armor (p. ej. startup de patada de KRON)
    this.auraSuperArmor = this.scene.add.graphics();
    this.auraSuperArmor.lineStyle(4, 0xffd600, 0.95);
    this.auraSuperArmor.strokeRoundedRect(-23, -118, 46, 120, 12);
    this.auraSuperArmor.fillStyle(0xffd600, 0.14);
    this.auraSuperArmor.fillRoundedRect(-23, -118, 46, 120, 12);
    this.auraSuperArmor.setVisible(false);

    // Silueta blanca para parpadeo al recibir daño
    this.flashBlanco = this.scene.add.graphics();
    this.flashBlanco.fillStyle(0xffffff, 0.95);
    this.flashBlanco.fillRoundedRect(-16, -115, 34, 112, 10);
    this.flashBlanco.setAlpha(0);

    this.visual.add([
      this.auraEspecial,
      this.auraSuperArmor,
      this.brazoTrasero,
      this.piernaTrasera,
      this.torso,
      this.cabeza,
      this.piernaDelantera,
      this.brazoDelantero,
      this.estelaAtaque,
      this.brilloTelegraph,
      this.escudoVisual,
      this.flashBlanco,
    ]);
  }

  iniciarTweenRespiracion() {
    if (this.tweenRespiracion) {
      this.tweenRespiracion.stop();
      this.tweenRespiracion = null;
    }
    this.torso.setPosition(0, -68);
    this.cabeza.setPosition(0, -102);

    this.tweenRespiracion = this.scene.tweens.add({
      targets: [this.torso, this.cabeza],
      y: "+=2.5",
      duration: 550,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  detenerTweensExtremidades() {
    this.scene.tweens.killTweensOf([
      this.brazoDelantero,
      this.brazoTrasero,
      this.piernaDelantera,
      this.piernaTrasera,
      this.visual,
    ]);
  }

  restaurarPosturaBase() {
    this.torso.setRotation(0);
    this.cabeza.setRotation(0);
    this.brazoDelantero.setPosition(8, -82).setRotation(-0.35);
    this.brazoTrasero.setPosition(-8, -82).setRotation(0.25);
    this.piernaDelantera.setPosition(7, -44).setRotation(0);
    this.piernaTrasera.setPosition(-7, -44).setRotation(0);
    this.estelaAtaque.clear().setVisible(false);
    if (this.brilloTelegraph) {
      this.brilloTelegraph.clear().setVisible(false);
    }

    if (!this.tweenRespiracion || !this.tweenRespiracion.isPlaying()) {
      this.iniciarTweenRespiracion();
    }
  }

  obtenerCostoEspecial() {
    if (this.rasgos && typeof this.rasgos.costoEnergiaEspecial === "number") {
      return this.rasgos.costoEnergiaEspecial;
    }
    return CONFIG_JUEGO.ENERGIA_MAX;
  }

  iniciarAtaque(tipo, opciones = {}) {
    if (
      this.atacando ||
      this.estadoDash !== null ||
      this.aturdidoMs > 0 ||
      this.bloqueando ||
      this.derrotado
    ) {
      return false;
    }
    const sinCosto = Boolean(opciones && opciones.sinCostoEnergia);
    const costoEspecial = this.obtenerCostoEspecial();
    if (
      tipo === "special" &&
      !sinCosto &&
      (this.energia < costoEspecial || this.cooldownEspecialMs > 0)
    ) {
      return false;
    }

    const datos = tipo === "dash" ? { tipo: "dash" } : CONFIG_JUEGO.ATAQUES[tipo];
    if (!datos) return false;

    if (tipo === "special" && !sinCosto) {
      this.energia = Math.max(0, this.energia - costoEspecial);
      if (this.rasgos && this.rasgos.cooldownEspecialMs > 0) {
        this.cooldownEspecialMs = this.rasgos.cooldownEspecialMs;
      }
    }

    this.atacando = true;
    this.tipoAtaque = tipo;
    this.ataqueYaGolpeo = false;
    this.proyectilDisparado = false;
    this.hitboxAtaqueActiva = false;
    this.bloqueando = false;
    this.escudoVisual.setVisible(false);

    // Si está en el suelo, frena el desplazamiento para dar peso al golpe
    if (this.enElSuelo()) {
      this.physBox.setVelocityX(0);
    }

    // Solo la CPU telegrafía sus ataques antes del startup (tiempos del jugador intactos)
    if (this.esCPU && this.telegraphMs > 0) {
      this.entrarFaseTelegraph(tipo);
    } else {
      this.entrarFaseStartup();
    }

    return true;
  }

  entrarFaseTelegraph(tipo) {
    const minGlobal = (CONFIG_JUEGO.IA_GLOBAL && CONFIG_JUEGO.IA_GLOBAL.telegraphMinMs) || 300;
    const minEspecial =
      (CONFIG_JUEGO.IA_GLOBAL && CONFIG_JUEGO.IA_GLOBAL.telegraphEspecialMinMs) || 450;
    let baseTelegraph = this.telegraphMs;
    if (this.faseJefe >= 2 && this.rasgos && this.rasgos.factorTelegraphFase2) {
      baseTelegraph = Math.max(
        minGlobal,
        Math.round(this.telegraphMs * this.rasgos.factorTelegraphFase2)
      );
    } else {
      baseTelegraph = Math.max(minGlobal, baseTelegraph);
    }
    const duracion =
      tipo === "special" ? Math.max(baseTelegraph, minEspecial) : baseTelegraph;

    this.faseAtaque = "telegraph";
    this.tiempoFaseMs = duracion;
    this.hitboxAtaqueActiva = false;

    SONIDO.avisoTelegraph(tipo);

    // Postura de anticipación en la extremidad que va a golpear
    this.scene.tweens.killTweensOf([this.brazoDelantero, this.brazoTrasero, this.piernaDelantera]);
    const durPose = Math.min(150, duracion);
    if (tipo === "punch") {
      this.scene.tweens.add({
        targets: this.brazoDelantero,
        x: 2,
        y: -84,
        rotation: -0.62,
        duration: durPose,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "kick") {
      this.scene.tweens.add({
        targets: this.piernaDelantera,
        x: 4,
        y: -49,
        rotation: -0.36,
        duration: durPose,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "special") {
      this.scene.tweens.add({
        targets: [this.brazoDelantero, this.brazoTrasero],
        x: -2,
        rotation: -0.85,
        duration: durPose,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "dash") {
      this.torso.setRotation(0.22);
    }

    const px = tipo === "kick" ? 15 : tipo === "special" ? 14 : tipo === "dash" ? 4 : 13;
    const py = tipo === "kick" ? -18 : tipo === "special" ? -74 : tipo === "dash" ? -8 : -58;
    const radio = tipo === "special" ? 19 : tipo === "kick" ? 15 : tipo === "dash" ? 18 : 14;

    if (this.brilloTelegraph) {
      this.brilloTelegraph.clear();

      // 1. Brillo del color del rival en la extremidad (o estela carmesí en los pies para dash)
      if (tipo === "dash") {
        this.brilloTelegraph.fillStyle(this.colorPrimario, 0.45);
        this.brilloTelegraph.fillEllipse(0, -6, 52, 16);
        this.brilloTelegraph.lineStyle(3, this.colorPrimario, 0.98);
        this.brilloTelegraph.strokeEllipse(0, -6, 56, 18);
        this.brilloTelegraph.lineStyle(2.5, 0xffffff, 0.9);
        this.brilloTelegraph.lineBetween(-26, -6, 22, -6);
      } else {
        if (tipo === "special") {
          this.brilloTelegraph.lineStyle(2.5, this.colorSecundario, 0.85);
          this.brilloTelegraph.strokeCircle(px, py, radio + 5);
        }
        this.brilloTelegraph.lineStyle(3.2, this.colorPrimario, 0.98);
        this.brilloTelegraph.strokeCircle(px, py, radio);
        this.brilloTelegraph.fillStyle(this.colorPrimario, 0.42);
        this.brilloTelegraph.fillCircle(px, py, radio - 3);
        this.brilloTelegraph.fillStyle(0xffffff, 0.95);
        this.brilloTelegraph.fillCircle(px, py, 5.5);
      }

      // 2. Destello intenso en los ojos (visor del casco)
      const ojoX = 6;
      const ojoY = -106;
      this.brilloTelegraph.fillStyle(this.colorPrimario, 0.55);
      this.brilloTelegraph.fillCircle(ojoX, ojoY, 8.5);
      this.brilloTelegraph.lineStyle(2.2, 0xffffff, 0.98);
      this.brilloTelegraph.lineBetween(ojoX - 10, ojoY, ojoX + 10, ojoY);
      this.brilloTelegraph.lineBetween(ojoX, ojoY - 7, ojoX, ojoY + 7);
      this.brilloTelegraph.fillStyle(0xffffff, 1);
      this.brilloTelegraph.fillCircle(ojoX, ojoY, 3);

      this.brilloTelegraph.setVisible(true);
    }

    // 3. Chispa luminosa en la extremidad activa (o en los pies para dash)
    if (this.scene && typeof this.scene.emitirChispaTelegraph === "function") {
      this.scene.emitirChispaTelegraph(
        this.x + this.direccion * px,
        this.y + py,
        tipo === "special" ? 10 : tipo === "dash" ? 9 : 6
      );
    }
  }

  entrarFaseStartup() {
    const tipo = this.tipoAtaque;
    if (this.brilloTelegraph) {
      this.brilloTelegraph.clear().setVisible(false);
    }

    if (tipo === "dash") {
      this.faseAtaque = "startup";
      this.tiempoFaseMs = 40;
      this.torso.setRotation(0.28);
      return;
    }

    const datos = CONFIG_JUEGO.ATAQUES[tipo];
    if (!datos) return;

    const factorStartup =
      (this.modificadoresFrameData && this.modificadoresFrameData.factorStartup) || 1;
    const durStartup = Math.max(25, Math.round(datos.startup * factorStartup));

    this.faseAtaque = "startup";
    this.tiempoFaseMs = durStartup;

    SONIDO.ataqueAire(tipo === "kick");

    // Animaciones de preparación (startup) con Tweens solo en extremidades (sin matar la respiración)
    this.scene.tweens.killTweensOf([this.brazoDelantero, this.brazoTrasero, this.piernaDelantera]);
    if (tipo === "punch") {
      this.scene.tweens.add({
        targets: this.brazoDelantero,
        x: -4,
        y: -80,
        rotation: -0.9,
        duration: durStartup,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "kick") {
      this.scene.tweens.add({
        targets: this.piernaDelantera,
        x: 4,
        y: -52,
        rotation: -0.7,
        duration: durStartup,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "special") {
      this.scene.tweens.add({
        targets: [this.brazoDelantero, this.brazoTrasero],
        x: -6,
        rotation: -1.1,
        duration: durStartup,
        ease: "Back.easeOut",
      });
    }
  }

  entrarFaseActiva() {
    if (this.tipoAtaque === "dash") {
      const rasgos = this.rasgos || {};
      const durDash = rasgos.dashFase2DuracionMs || 180;
      const velDash = rasgos.dashFase2Velocidad || 540;
      this.faseAtaque = "active";
      this.tiempoFaseMs = durDash;
      this.hitboxAtaqueActiva = false;
      this.physBox.setVelocityX(this.direccion * velDash);

      this.estelaAtaque.clear();
      this.estelaAtaque.fillStyle(this.colorPrimario, 0.45);
      this.estelaAtaque.fillRoundedRect(-52, -96, 46, 92, 10);
      this.estelaAtaque.fillStyle(0xffffff, 0.65);
      this.estelaAtaque.fillRect(-44, -12, 38, 6);
      this.estelaAtaque.setVisible(true);
      if (this.scene && typeof this.scene.emitirChispaTelegraph === "function") {
        this.scene.emitirChispaTelegraph(this.x, this.y - 8, 8);
      }
      return;
    }

    const datos = CONFIG_JUEGO.ATAQUES[this.tipoAtaque];
    const factorActive =
      (this.modificadoresFrameData && this.modificadoresFrameData.factorActive) || 1;
    const durActive = Math.max(30, Math.round(datos.active * factorActive));
    this.faseAtaque = "active";
    this.tiempoFaseMs = durActive;

    this.estelaAtaque.clear();
    this.estelaAtaque.setVisible(true);

    if (this.tipoAtaque === "punch") {
      // Posicionar hitbox en el mismo instante en que entra en fase activa
      this.actualizarPosicionHitboxAtaque();

      this.scene.tweens.add({
        targets: this.brazoDelantero,
        x: 28,
        y: -78,
        rotation: -1.55,
        duration: Math.min(55, datos.active),
        ease: "Expo.easeOut",
      });
      this.torso.setRotation(0.14);

      this.estelaAtaque.fillStyle(this.colorPrimario, 0.55);
      this.estelaAtaque.fillRoundedRect(16, -84, 38, 14, 6);
      this.estelaAtaque.fillStyle(0xffffff, 0.85);
      this.estelaAtaque.fillCircle(50, -77, 8);
    } else if (this.tipoAtaque === "kick") {
      // Posicionar hitbox en el mismo instante en que entra en fase activa
      this.actualizarPosicionHitboxAtaque();

      this.scene.tweens.add({
        targets: this.piernaDelantera,
        x: 24,
        y: -52,
        rotation: -1.48,
        duration: Math.min(65, datos.active),
        ease: "Expo.easeOut",
      });
      this.torso.setRotation(-0.18);

      this.estelaAtaque.lineStyle(5, this.colorPrimario, 0.8);
      this.estelaAtaque.strokeRect(20, -64, 48, 16);
      this.estelaAtaque.fillStyle(0xffffff, 0.75);
      this.estelaAtaque.fillRoundedRect(24, -62, 44, 12, 5);
    } else if (this.tipoAtaque === "special") {
      this.hitboxAtaqueActiva = false;

      this.scene.tweens.add({
        targets: [this.brazoDelantero, this.brazoTrasero],
        x: 22,
        y: -76,
        rotation: -1.55,
        duration: 60,
        ease: "Expo.easeOut",
      });
      this.torso.setRotation(0.2);

      this.estelaAtaque.fillStyle(this.colorPrimario, 0.85);
      this.estelaAtaque.fillCircle(36, -72, 16);
      this.estelaAtaque.fillStyle(0xffffff, 0.95);
      this.estelaAtaque.fillCircle(36, -72, 9);

      if (!this.proyectilDisparado) {
        this.proyectilDisparado = true;
        this.scene.dispararProyectilEspecial(this);
      }
    }
  }

  tieneSuperArmor() {
    return Boolean(
      this.rasgos &&
        this.rasgos.superArmorKickStartup &&
        this.atacando &&
        this.tipoAtaque === "kick" &&
        this.faseAtaque === "startup"
    );
  }

  entrarFaseRecuperacion() {
    if (this.tipoAtaque === "dash") {
      const durRecDash = (this.rasgos && this.rasgos.dashFase2RecoveryMs) || 240;
      this.faseAtaque = "recovery";
      this.tiempoFaseMs = durRecDash;
      this.hitboxAtaqueActiva = false;
      this.estelaAtaque.clear().setVisible(false);
      this.physBox.setVelocityX(0);
      this.torso.setRotation(0);
      return;
    }

    const datos = CONFIG_JUEGO.ATAQUES[this.tipoAtaque];
    const factorRec =
      (this.modificadoresFrameData && this.modificadoresFrameData.factorRecovery) ||
      (this.rasgos && this.rasgos.factorRecovery) ||
      1;
    const durRecovery = Math.max(40, Math.round(datos.recovery * factorRec));
    this.faseAtaque = "recovery";
    this.tiempoFaseMs = durRecovery;
    this.hitboxAtaqueActiva = false;
    this.estelaAtaque.clear().setVisible(false);

    // Regreso suave de las extremidades a la postura de guardia
    this.scene.tweens.add({
      targets: this.brazoDelantero,
      x: 8,
      y: -82,
      rotation: -0.35,
      duration: durRecovery,
      ease: "Sine.easeInOut",
    });
    this.scene.tweens.add({
      targets: this.brazoTrasero,
      x: -8,
      y: -82,
      rotation: 0.25,
      duration: durRecovery,
      ease: "Sine.easeInOut",
    });
    this.scene.tweens.add({
      targets: this.piernaDelantera,
      x: 7,
      y: -44,
      rotation: 0,
      duration: durRecovery,
      ease: "Sine.easeInOut",
    });
    this.torso.setRotation(0);
  }

  atraviesaEnDash() {
    return this.estadoDash === "active" && this.dashAtraviesaRival;
  }

  enDashRecovery() {
    return this.estadoDash === "recovery";
  }

  cancelarDash() {
    this.estadoDash = null;
    this.tiempoDashMs = 0;
    this.dirDash = 0;
    this.velDashActual = 0;
    this.dashAtraviesaRival = false;
    this.timerEstelaDashMs = 0;
    if (this.physBox && this.physBox.body && this.physBox.body.setMaxVelocity) {
      this.physBox.body.setMaxVelocity(this.maxVelBaseX || 700, this.maxVelBaseY || 950);
    }
    if (this.estelaAtaque) {
      this.estelaAtaque.clear().setVisible(false);
    }
    this.torso.setRotation(0);
  }

  intentarDashJugador(dirDash, rivalX) {
    if (
      this.esCPU ||
      (dirDash !== -1 && dirDash !== 1) ||
      this.atacando ||
      this.estadoDash !== null ||
      this.aturdidoMs > 0 ||
      this.bloqueando ||
      this.derrotado ||
      this.cooldownDashMs > 0
    ) {
      return false;
    }

    // No se puede usar en el aire
    if (!this.enElSuelo()) {
      return false;
    }

    // En la esquina, el dash hacia la pared no se ejecuta y NO gasta cooldown
    const margenPared = 8;
    if (dirDash < 0 && this.x <= CONFIG_JUEGO.LIMITE_IZQ + margenPared) {
      return false;
    }
    if (dirDash > 0 && this.x >= CONFIG_JUEGO.LIMITE_DER - margenPared) {
      return false;
    }

    const conf =
      (CONFIG_JUEGO.habilidades && CONFIG_JUEGO.habilidades.dash) ||
      BALANCE_POR_DEFECTO.habilidades.dash;
    const distPx = conf.distanciaPx || 180;
    const durMs = conf.duracionMs || 150;
    const maxCrucePx = conf.distanciaMaxAtravesarPx || 140;

    // Solo atraviesa al rival si empieza a <= 140 px y avanza hacia él
    const tieneRival = typeof rivalX === "number" && Number.isFinite(rivalX);
    const distRival = tieneRival ? Math.abs(rivalX - this.x) : Infinity;
    const haciaRival = tieneRival && (rivalX - this.x) * dirDash >= 0;

    this.estadoDash = "active";
    this.tiempoDashMs = durMs;
    this.dirDash = dirDash;
    this.ultimoDirDash = dirDash;
    this.velDashActual = (distPx / durMs) * 1000;
    this.dashAtraviesaRival = Boolean(haciaRival && distRival <= maxCrucePx);
    // I-frames solo en los primeros 60 ms (no durante todo el dash)
    this.invulnerableMs = Math.max(this.invulnerableMs, conf.iframesMs || 60);
    this.cooldownDashMs = conf.cooldownMs || 450;
    this.timerEstelaDashMs = 0;

    this.bloqueando = false;
    this.escudoVisual.setVisible(false);
    // Elevar maxVelocity solo en este luchador y solo durante la fase activa del dash
    this.physBox.body.setMaxVelocity(
      Math.max(this.maxVelBaseX || 700, Math.ceil(this.velDashActual + 50)),
      this.maxVelBaseY || 950
    );
    this.physBox.setVelocityX(this.dirDash * this.velDashActual);

    // Inclinación aerodinámica y estela cian procedural
    const signoLocal = this.dirDash * this.direccion;
    this.torso.setRotation(0.28 * signoLocal);
    this.estelaAtaque.clear();
    this.estelaAtaque.fillStyle(this.colorPrimario, 0.42);
    this.estelaAtaque.fillRoundedRect(signoLocal > 0 ? -50 : 4, -98, 46, 92, 10);
    this.estelaAtaque.fillStyle(0xffffff, 0.75);
    this.estelaAtaque.fillRect(signoLocal > 0 ? -44 : 6, -12, 38, 5);
    this.estelaAtaque.setVisible(true);

    SONIDO.dash();
    if (this.scene && typeof this.scene.emitirFantasmaDash === "function") {
      this.scene.emitirFantasmaDash(this.x, this.y, this.direccion, this.colorPrimario);
    }
    return true;
  }

  cancelarAtaque() {
    this.atacando = false;
    this.tipoAtaque = null;
    this.faseAtaque = null;
    this.tiempoFaseMs = 0;
    this.hitboxAtaqueActiva = false;
    this.estelaAtaque.clear().setVisible(false);
    if (this.brilloTelegraph) {
      this.brilloTelegraph.clear().setVisible(false);
    }
    this.detenerTweensExtremidades();
    this.restaurarPosturaBase();
  }

  recibirImpacto(danoBase, knockbackX, hitstunMs, direccionImpacto) {
    if (this.derrotado || this.invulnerableMs > 0) {
      return { danoReal: 0, bloqueado: false, superArmor: false, invulnerable: this.invulnerableMs > 0 };
    }

    // Si tiene retraso de giro (KRON), un golpe por la espalda (cross-up) atraviesa la guardia;
    // durante recovery de ataque o de dash nunca puede bloquear (ventana de castigo real).
    const golpePorEspalda = direccionImpacto === this.direccion;
    const bloqueaDesdeAtras = !(this.rasgos && this.rasgos.retrasoGiroMs && golpePorEspalda);
    const enRecuperacion =
      (this.atacando && this.faseAtaque === "recovery") || this.estadoDash !== null;
    const bloqueado =
      !enRecuperacion && this.bloqueando && this.enElSuelo() && bloqueaDesdeAtras;
    const superArmor = !bloqueado && this.tieneSuperArmor();

    const danoReal = bloqueado
      ? Math.max(1, Math.round(danoBase * CONFIG_JUEGO.FACTOR_DANIO_BLOQUEO))
      : danoBase;

    this.vida = Math.max(0, this.vida - danoReal);

    // Ganancia de energía al recibir golpe
    const energiaRecibir =
      this.energiaAlRecibirActual || CONFIG_JUEGO.ENERGIA_AL_RECIBIR;
    const ganancia = bloqueado ? CONFIG_JUEGO.ENERGIA_AL_BLOQUEAR : energiaRecibir;
    this.agregarEnergia(ganancia);

    if (bloqueado) {
      // Retroceso menor al bloquear
      this.physBox.setVelocityX(
        direccionImpacto * (knockbackX * CONFIG_JUEGO.FACTOR_KNOCKBACK_BLOQUEO)
      );
      this.aturdidoMs = CONFIG_JUEGO.BLOCKSTUN_MS;
    } else if (superArmor && this.vida > 0) {
      // Super armor: recibe el daño pero NO se aturde ni cancela su ataque
      this.flashBlanco.setAlpha(0.75);
      this.scene.tweens.killTweensOf(this.flashBlanco);
      this.scene.tweens.add({
        targets: this.flashBlanco,
        alpha: 0,
        duration: 130,
        ease: "Quad.easeOut",
      });
    } else {
      // Limpiar bloqueo e interrumpir cualquier ataque o dash en curso
      this.bloqueando = false;
      this.escudoVisual.setVisible(false);
      this.cancelarDash();
      this.cancelarAtaque();

      this.aturdidoMs = hitstunMs;
      this.physBox.setVelocityX(direccionImpacto * knockbackX);
      if (this.enElSuelo() && knockbackX > CONFIG_JUEGO.UMBRAL_KNOCKBACK_AEREO) {
        this.physBox.setVelocityY(CONFIG_JUEGO.IMPULSO_Y_IMPACTO_FUERTE);
      }

      // Inclinación hacia atrás por impacto
      this.torso.setRotation(-0.28);
      this.cabeza.setRotation(-0.25);

      // Parpadeo blanco del personaje con Tween
      this.flashBlanco.setAlpha(0.95);
      this.scene.tweens.killTweensOf(this.flashBlanco);
      this.scene.tweens.add({
        targets: this.flashBlanco,
        alpha: 0,
        duration: 150,
        ease: "Quad.easeOut",
      });
    }

    if (this.vida <= 0) {
      this.caerDerrotado(direccionImpacto);
    }

    return { danoReal, bloqueado, superArmor };
  }

  caerDerrotado(direccionImpacto) {
    this.derrotado = true;
    this.bloqueando = false;
    this.escudoVisual.setVisible(false);
    this.auraEspecial.setVisible(false);
    this.cancelarDash();
    this.cancelarAtaque();

    if (this.tweenRespiracion) {
      this.tweenRespiracion.stop();
      this.tweenRespiracion = null;
    }

    this.physBox.setVelocityX(direccionImpacto * 260);
    this.physBox.setVelocityY(-280);

    // Animación de caída al K.O. con Tween
    this.scene.tweens.add({
      targets: this.visual,
      rotation: -Math.PI / 2,
      duration: 420,
      ease: "Bounce.easeOut",
    });
  }

  agregarEnergia(cantidad) {
    if (this.derrotado) return;
    const gananciaReal = this.esCPU ? cantidad : cantidad * (this.factorEnergiaJugador || 1);
    this.energia = Phaser.Math.Clamp(this.energia + gananciaReal, 0, CONFIG_JUEGO.ENERGIA_MAX);
  }

  reiniciarParaRound(x, direccion) {
    this.detenerTweensExtremidades();

    this.vida = this.vidaMax;
    this.energia = 0;
    this.direccion = direccion;
    this.bloqueando = false;
    this.atacando = false;
    this.tipoAtaque = null;
    this.faseAtaque = null;
    this.tiempoFaseMs = 0;
    this.ataqueYaGolpeo = false;
    this.proyectilDisparado = false;
    this.hitboxAtaqueActiva = false;
    this.aturdidoMs = 0;
    this.derrotado = false;
    this.timerGiroMs = 0;
    this.cooldownEspecialMs = 0;
    this.cooldownDashMs = 0;
    this.invulnerableMs = 0;
    this.faseJefe = 1;
    this.energiaAlRecibirActual = CONFIG_JUEGO.ENERGIA_AL_RECIBIR;
    this.cancelarDash();
    if (this.auraSuperArmor) {
      this.auraSuperArmor.setVisible(false);
    }

    this.physBox.setPosition(x, CONFIG_JUEGO.SUELO_Y);
    this.physBox.setVelocity(0, 0);

    this.visual.setPosition(x, CONFIG_JUEGO.SUELO_Y);
    this.visual.setRotation(0);
    this.visual.scaleX = direccion * this.escalaVisualX;
    this.visual.scaleY = this.escalaVisualY;
    this.flashBlanco.setAlpha(0);
    this.escudoVisual.setVisible(false);

    this.iniciarTweenRespiracion();
    this.restaurarPosturaBase();
  }

  actualizar(delta, entrada, factorVelocidad = 1) {
    // 1. Sincronizar contenedor visual y sombra con la caja física
    this.visual.setPosition(this.physBox.x, this.physBox.y);
    if (!this.derrotado) {
      this.visual.scaleX = this.direccion * this.escalaVisualX;
      this.visual.scaleY = this.escalaVisualY;
    }

    const alturaVuelo = Math.max(0, CONFIG_JUEGO.SUELO_Y - this.physBox.y);
    const escalaSombra = Phaser.Math.Clamp(1 - alturaVuelo / 260, 0.35, 1);
    this.sombra.setPosition(this.physBox.x, CONFIG_JUEGO.SUELO_Y + 3);
    this.sombra.setScale(escalaSombra, escalaSombra);
    this.sombra.setAlpha(0.55 * escalaSombra);

    // Regeneración pasiva de energía (Zoner VOLT-9), enfriamiento de especial e invulnerabilidad
    if (this.cooldownEspecialMs > 0) {
      this.cooldownEspecialMs = Math.max(0, this.cooldownEspecialMs - delta);
    }
    if (this.cooldownDashMs > 0) {
      this.cooldownDashMs = Math.max(0, this.cooldownDashMs - delta);
    }
    if (this.invulnerableMs > 0) {
      this.invulnerableMs = Math.max(0, this.invulnerableMs - delta);
    }
    if (
      !this.derrotado &&
      this.rasgos &&
      this.rasgos.regenEnergiaPorSeg > 0 &&
      this.scene &&
      this.scene.estadoRound === "fighting"
    ) {
      this.agregarEnergia((this.rasgos.regenEnergiaPorSeg * delta) / 1000);
    }

    // Aura de energía especial llena (o suficiente para disparar)
    if (this.energia >= this.obtenerCostoEspecial() && !this.derrotado) {
      this.auraEspecial.setVisible(true);
      this.auraEspecial.setAlpha(0.6 + Math.sin(this.scene.time.now * 0.012) * 0.35);
    } else {
      this.auraEspecial.setVisible(false);
    }

    // Contorno dorado visible durante el startup con super armor (KRON)
    if (this.auraSuperArmor) {
      if (this.tieneSuperArmor() && !this.derrotado) {
        this.auraSuperArmor.setVisible(true);
        this.auraSuperArmor.setAlpha(0.72 + Math.sin(this.scene.time.now * 0.03) * 0.25);
      } else {
        this.auraSuperArmor.setVisible(false);
      }
    }

    if (this.derrotado) {
      this.hitboxAtaqueActiva = false;
      if (this.enElSuelo()) {
        this.physBox.setVelocityX(this.physBox.body.velocity.x * 0.88);
      }
      return;
    }

    // 2. Actualizar estado de aturdimiento (hitstun)
    if (this.aturdidoMs > 0) {
      this.aturdidoMs -= delta;
      this.physBox.setVelocityX(
        this.physBox.body.velocity.x * CONFIG_JUEGO.FACTOR_FRICCION_ATURDIDO
      );
      if (this.aturdidoMs <= 0) {
        this.aturdidoMs = 0;
        this.bloqueando = false;
        this.escudoVisual.setVisible(false);
        this.restaurarPosturaBase();
      }
      return;
    }

    // 2B. Actualizar Dash horizontal del jugador (active 150 ms -> recovery 200 ms sin atacar/bloquear)
    if (this.estadoDash !== null) {
      this.tiempoDashMs -= delta;
      this.bloqueando = false;
      this.escudoVisual.setVisible(false);

      if (this.estadoDash === "active") {
        this.physBox.setVelocityX(this.dirDash * this.velDashActual);
        this.physBox.x = Phaser.Math.Clamp(
          this.physBox.x,
          CONFIG_JUEGO.LIMITE_IZQ,
          CONFIG_JUEGO.LIMITE_DER
        );
        this.visual.x = this.physBox.x;

        this.timerEstelaDashMs += delta;
        if (
          this.timerEstelaDashMs >= 38 &&
          this.scene &&
          typeof this.scene.emitirFantasmaDash === "function"
        ) {
          this.timerEstelaDashMs = 0;
          this.scene.emitirFantasmaDash(this.x, this.y, this.direccion, this.colorPrimario);
        }

        if (this.tiempoDashMs <= 0) {
          const conf =
            (CONFIG_JUEGO.habilidades && CONFIG_JUEGO.habilidades.dash) ||
            BALANCE_POR_DEFECTO.habilidades.dash;
          this.estadoDash = "recovery";
          this.tiempoDashMs = conf.recoveryMs || 200;
          this.dashAtraviesaRival = false;
          this.physBox.body.setMaxVelocity(this.maxVelBaseX || 700, this.maxVelBaseY || 950);
          this.physBox.setVelocityX(0);
          this.estelaAtaque.clear().setVisible(false);
          this.torso.setRotation(0);
        }
      } else {
        // Recovery del dash (200 ms): quieto, sin poder atacar ni bloquear
        this.physBox.setVelocityX(0);
        if (this.tiempoDashMs <= 0) {
          this.cancelarDash();
          this.restaurarPosturaBase();
        }
      }
      return;
    }

    // 3. Actualizar fases de ataque (telegraph -> startup -> active -> recovery)
    if (this.atacando) {
      this.tiempoFaseMs -= delta;
      if (this.faseAtaque === "telegraph" && this.brilloTelegraph) {
        this.brilloTelegraph.setAlpha(0.65 + Math.sin(this.scene.time.now * 0.045) * 0.35);
      }
      if (this.tiempoFaseMs <= 0) {
        if (this.faseAtaque === "telegraph") {
          this.entrarFaseStartup();
        } else if (this.faseAtaque === "startup") {
          this.entrarFaseActiva();
        } else if (this.faseAtaque === "active") {
          this.entrarFaseRecuperacion();
        } else {
          this.atacando = false;
          this.tipoAtaque = null;
          this.faseAtaque = null;
          this.hitboxAtaqueActiva = false;
          this.restaurarPosturaBase();
        }
      }

      if (this.atacando && this.faseAtaque === "active") {
        this.actualizarPosicionHitboxAtaque();
      }
      return;
    }

    // 4. Procesar bloqueo (solo en el suelo, impide atacar y moverse)
    if (entrada.bloquear && this.enElSuelo()) {
      this.bloqueando = true;
      this.physBox.setVelocityX(0);
      this.escudoVisual.setVisible(true);
      this.brazoDelantero.setPosition(12, -86).setRotation(-1.1);
      this.brazoTrasero.setPosition(6, -84).setRotation(-0.95);
      return;
    } else if (this.bloqueando) {
      this.bloqueando = false;
      this.escudoVisual.setVisible(false);
      this.restaurarPosturaBase();
    }

    // 5. Iniciar dash del jugador (Arcade + desbloqueado) o ataques
    if (entrada.dashJugador && !this.esCPU) {
      const rivalX = this.scene && this.scene.cpu ? this.scene.cpu.x : undefined;
      if (this.intentarDashJugador(entrada.dashJugador, rivalX)) {
        return;
      }
    }
    if (entrada.dash && this.esCPU) {
      this.iniciarAtaque("dash");
      return;
    }
    if (entrada.especialGratis && this.esCPU) {
      this.iniciarAtaque("special", { sinCostoEnergia: true });
      return;
    }
    if (
      entrada.especial &&
      this.energia >= this.obtenerCostoEspecial() &&
      this.cooldownEspecialMs <= 0
    ) {
      this.iniciarAtaque("special");
      return;
    }
    if (entrada.puno) {
      this.iniciarAtaque("punch");
      return;
    }
    if (entrada.patada) {
      this.iniciarAtaque("kick");
      return;
    }

    // 6. Movimiento horizontal y salto
    const velMax = CONFIG_JUEGO.VELOCIDAD_CAMINAR * factorVelocidad;
    if (entrada.izq) {
      this.physBox.setVelocityX(-velMax);
    } else if (entrada.der) {
      this.physBox.setVelocityX(velMax);
    } else {
      this.physBox.setVelocityX(0);
    }

    if (entrada.saltar && this.enElSuelo()) {
      this.physBox.setVelocityY(CONFIG_JUEGO.FUERZA_SALTO);
      SONIDO.salto();
    }

    // 7. Animación procedimental de caminar y saltar
    if (!this.enElSuelo()) {
      this.piernaDelantera.setRotation(-0.45);
      this.piernaTrasera.setRotation(0.35);
      this.brazoDelantero.setRotation(-0.65);
    } else if (Math.abs(this.physBox.body.velocity.x) > 10) {
      this.tiempoCaminata += delta * 0.014;
      const onda = Math.sin(this.tiempoCaminata);
      this.piernaDelantera.setRotation(onda * 0.45);
      this.piernaTrasera.setRotation(-onda * 0.45);
      this.brazoDelantero.setRotation(-0.35 - onda * 0.25);
      this.brazoTrasero.setRotation(0.25 + onda * 0.25);
    } else {
      this.piernaDelantera.setRotation(0);
      this.piernaTrasera.setRotation(0);
      this.brazoDelantero.setRotation(-0.35);
      this.brazoTrasero.setRotation(0.25);
    }
  }
}

// ============================================================================
// 4B. ESCENA DE ARRANQUE Y CARGA DE DATOS (BootScene)
// ============================================================================
class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
    this.errorCargaBalance = false;
    this.barraRelleno = null;
  }

  init() {
    this.errorCargaBalance = false;
  }

  preload() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const centroX = ANCHO / 2;
    const centroY = ALTO / 2;
    const anchoBarra = 360;
    const altoBarra = 14;

    const fondo = this.add.graphics();
    fondo.fillStyle(0x090514, 1);
    fondo.fillRect(0, 0, ANCHO, ALTO);

    this.add
      .text(centroX, centroY - 38, "SINCRONIZANDO CYBER-DOJO...", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#00f0ff",
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    this.add
      .rectangle(centroX, centroY, anchoBarra + 6, altoBarra + 6, 0x110c1f, 0.95)
      .setStrokeStyle(2, 0x00f0ff, 0.85);

    this.barraRelleno = this.add
      .rectangle(centroX - anchoBarra / 2, centroY, anchoBarra, altoBarra, 0x00f0ff, 1)
      .setOrigin(0, 0.5)
      .setScale(0, 1);

    const alProgresar = (valor) => {
      if (this.barraRelleno) {
        this.barraRelleno.setScale(Phaser.Math.Clamp(valor, 0, 1), 1);
      }
    };

    const alFallarCarga = (archivo) => {
      if (archivo && archivo.key === "balance") {
        this.errorCargaBalance = true;
      }
    };

    this.load.on("progress", alProgresar);
    this.load.on("loaderror", alFallarCarga);

    this.events.once("shutdown", () => {
      this.load.off("progress", alProgresar);
      this.load.off("loaderror", alFallarCarga);
      if (this.time) {
        this.time.removeAllEvents();
      }
      if (this.tweens) {
        this.tweens.killAll();
      }
    });

    this.load.json("balance", "data/balance.json?v=" + VERSION_DATOS);
  }

  create() {
    if (this.barraRelleno) {
      this.barraRelleno.setScale(1, 1);
    }

    const datosCrudos = this.errorCargaBalance ? null : this.cache.json.get("balance");
    if (!datosCrudos || !esObjetoPlano(datosCrudos)) {
      console.warn(
        "[Balance] No se pudo cargar data/balance.json (404 o protocolo file://). Usando BALANCE_POR_DEFECTO completo."
      );
      aplicarBalance(BALANCE_POR_DEFECTO);
    } else {
      const datosValidados = validarBalance(datosCrudos);
      aplicarBalance(datosValidados);
    }

    this.scene.start("IntroScene");
  }
}

// ============================================================================
// 5. ESCENA 0: INTRODUCCIÓN NARRATIVA (IntroScene)
// ============================================================================
let introYaMostrada = false;

class IntroScene extends Phaser.Scene {
  constructor() {
    super("IntroScene");
  }

  init() {
    this.indicePantalla = 0;
    this.indiceCaracter = 0;
    this.escribiendo = false;
    this.eventoEscritura = null;
    this.enTransicion = false;
  }

  create() {
    if (introYaMostrada) {
      this.scene.start("MenuScene");
      return;
    }
    introYaMostrada = true;

    window.focus();

    this.events.once("shutdown", () => {
      if (this.eventoEscritura) {
        this.eventoEscritura.remove(false);
        this.eventoEscritura = null;
      }
      if (this.input && this.input.keyboard) {
        this.input.keyboard.removeAllListeners();
      }
      if (this.time) {
        this.time.removeAllEvents();
      }
      if (this.tweens) {
        this.tweens.killAll();
      }
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(400, 0, 0, 0);

    // Prepara el tema del menú para arrancar al primer gesto del usuario
    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("menu", 450);

    this.pantallasLore = [
      {
        titulo: "NEO-KYOTO // AÑO 2096",
        colorHex: "#ffd600",
        texto:
          "Sobre los megabloques holográficos de Neo-Kyoto flota la Cyber Arena: el último santuario marcial suspendido bajo un sol synthwave que nunca se pone.",
        foco: "ambos_tenue",
      },
      {
        titulo: "AETHELGARD Y VEX",
        colorHex: "#ff2a54",
        texto:
          "La megacorporación Aethelgard organiza el Torneo Cyber-Dojo para demostrar la supremacía del algoritmo. Su campeona invicta es VEX, un androide táctico capaz de leer cada movimiento en milisegundos.",
        foco: "vex",
      },
      {
        titulo: "KAI // ESTILO CIAN-RYU",
        colorHex: "#00f0ff",
        texto:
          "KAI, último heredero del estilo Cian-Ryu, sincronizó su exoesqueleto resonante a sus reflejos humanos para defender el dojo y demostrar que la disciplina humana puede quebrar a la máquina.",
        foco: "kai",
      },
      {
        titulo: "EL TORNEO CYBER-DOJO",
        colorHex: "#ffd600",
        texto:
          "Al mejor de tres rounds de 60 segundos. Domina cada instante de impacto, resiste con el escudo fotónico y sobrecarga tu núcleo al 100 % para desatar la Onda Neón.",
        foco: "ambos_brillo",
      },
    ];

    this.dibujarFondoIntro();
    this.siluetaKai = this.crearSiluetaLuchador(190, 352, 1, 0x00f0ff, 0x0066ff);
    this.siluetaVex = this.crearSiluetaLuchador(770, 352, -1, 0xff2a54, 0xff7b00);
    this.crearCajaNarrativa();
    this.dibujarScanlines();
    this.configurarControlesIntro();

    this.mostrarPantalla(0);
  }

  dibujarFondoIntro() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const g = this.add.graphics().setDepth(1);

    // Cielo nocturno degradado
    g.fillGradientStyle(0x090514, 0x090514, 0x260d36, 0x160926, 1);
    g.fillRect(0, 0, ANCHO, ALTO);

    // Sol synthwave segmentado con franjas horizontales
    const solX = ANCHO / 2;
    const solY = 205;
    g.fillStyle(0xff2a54, 0.2);
    g.fillCircle(solX, solY, 138);
    g.fillStyle(0xff7b00, 0.38);
    g.fillCircle(solX, solY, 102);
    g.fillStyle(0xffd600, 0.55);
    g.fillCircle(solX, solY, 72);

    // Cortes horizontales estilo Outrun sobre la mitad inferior del sol
    g.fillStyle(0x1b0a2c, 1);
    [212, 226, 242, 260, 279].forEach((yFranja, idx) => {
      g.fillRect(solX - 145, yFranja, 290, 4 + idx * 2.2);
    });

    // Horizonte y rejilla en perspectiva
    const horizonteY = 335;
    g.fillStyle(0x0d071a, 1);
    g.fillRect(0, horizonteY, ANCHO, ALTO - horizonteY);
    g.lineStyle(2.5, 0x00f0ff, 0.65);
    g.lineBetween(0, horizonteY, ANCHO, horizonteY);

    // Líneas verticales fugadas
    g.lineStyle(1.2, 0xff2a54, 0.28);
    for (let i = -8; i <= 8; i++) {
      g.lineBetween(ANCHO / 2 + i * 48, horizonteY, ANCHO / 2 + i * 165, ALTO);
    }
    // Líneas horizontales de profundidad
    [352, 374, 404, 444, 495].forEach((yLinea) => {
      g.lineBetween(0, yLinea, ANCHO, yLinea);
    });

    // Partículas ambientales neón
    this.add
      .particles(0, 0, "tex_particula", {
        x: { min: 20, max: ANCHO - 20 },
        y: { min: 40, max: horizonteY },
        speedY: { min: -28, max: -10 },
        scale: { start: 0.42, end: 0 },
        alpha: { start: 0.6, end: 0 },
        tint: [0x00f0ff, 0xff2a54, 0xffd600],
        lifespan: 3000,
        frequency: 120,
        blendMode: "ADD",
      })
      .setDepth(2);
  }

  crearSiluetaLuchador(x, y, direccion, c1, c2) {
    const contenedor = this.add.container(x, y).setDepth(10);
    contenedor.scaleX = direccion * 1.35;
    contenedor.scaleY = 1.35;

    const g = this.add.graphics();
    // Aura sutil trasera
    g.fillStyle(c1, 0.14);
    g.fillEllipse(0, -56, 76, 126);

    // Piernas
    g.fillStyle(0x0e1120, 1);
    g.lineStyle(2, c2, 0.9);
    g.fillRoundedRect(-14, -44, 13, 42, 4);
    g.strokeRoundedRect(-14, -44, 13, 42, 4);
    g.lineStyle(2.5, c1, 1);
    g.fillRoundedRect(2, -44, 13, 42, 4);
    g.strokeRoundedRect(2, -44, 13, 42, 4);

    // Torso con núcleo neón
    g.fillStyle(0x111528, 1);
    g.lineStyle(2.5, c1, 1);
    g.fillRoundedRect(-16, -92, 32, 48, 6);
    g.strokeRoundedRect(-16, -92, 32, 48, 6);
    g.fillStyle(c1, 1);
    g.fillCircle(0, -76, 4.5);
    g.fillStyle(c2, 1);
    g.fillRect(-16, -56, 32, 5);

    // Brazos en postura de guardia
    g.fillStyle(0x14182b, 1);
    g.lineStyle(2.5, c1, 1);
    g.fillRoundedRect(10, -84, 12, 28, 4);
    g.strokeRoundedRect(10, -84, 12, 28, 4);
    g.fillStyle(c1, 1);
    g.fillCircle(16, -56, 6);

    // Cabeza, cinta y visor brillante
    g.fillStyle(c1, 0.9);
    g.fillTriangle(-10, -106, -32, -112, -26, -100);
    g.fillStyle(0x14182b, 1);
    g.lineStyle(2.5, c1, 1);
    g.fillRoundedRect(-12, -115, 24, 24, 7);
    g.strokeRoundedRect(-12, -115, 24, 24, 7);
    g.fillStyle(c1, 1);
    g.fillRoundedRect(1, -108, 10, 6, 2);
    g.fillStyle(0xffffff, 0.9);
    g.fillRect(3, -107, 6, 2);

    contenedor.add(g);

    this.tweens.add({
      targets: contenedor,
      y: y - 5,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    return contenedor;
  }

  crearCajaNarrativa() {
    const { ANCHO } = CONFIG_JUEGO;
    const cajaY = 442;

    this.marcoLore = this.add
      .rectangle(ANCHO / 2, cajaY, 820, 148, 0x090514, 0.92)
      .setStrokeStyle(2.5, 0x00f0ff, 0.9)
      .setDepth(20);

    this.textoTituloLore = this.add
      .text(ANCHO / 2 - 380, cajaY - 54, "", {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "22px",
        color: "#ffd600",
        letterSpacing: 2,
      })
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.textoCuerpoLore = this.add
      .text(ANCHO / 2 - 380, cajaY - 26, "", {
        fontFamily: "sans-serif",
        fontSize: "17px",
        color: "#f1f5f9",
        lineSpacing: 6,
        wordWrap: { width: 760 },
      })
      .setOrigin(0, 0)
      .setDepth(21);

    // Pista sutil pero legible del secreto narrativo (visible en la 2.ª pantalla: AETHELGARD Y VEX)
    this.textoPistaK08 = this.add
      .text(ANCHO / 2 + 380, cajaY - 54, "EXPEDIENTE CLASIFICADO // SERIE K-08", {
        fontFamily: "monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#00f0ff",
      })
      .setOrigin(1, 0.5)
      .setDepth(21)
      .setAlpha(0.8)
      .setVisible(false);

    // Indicadores de progreso de las 4 pantallas
    this.puntosProgreso = [];
    for (let i = 0; i < this.pantallasLore.length; i++) {
      const punto = this.add
        .circle(ANCHO / 2 - 36 + i * 24, cajaY + 54, 5, 0x334155, 1)
        .setDepth(21);
      this.puntosProgreso.push(punto);
    }

    this.textoAyudaIntro = this.add
      .text(
        ANCHO / 2 + 380,
        cajaY + 54,
        "[ CUALQUIER TECLA ] Continuar   |   [ ENTER / ESC ] Saltar",
        {
          fontFamily: "sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#94a3b8",
        }
      )
      .setOrigin(1, 0.5)
      .setDepth(21);
  }

  dibujarScanlines() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const g = this.add.graphics().setDepth(30);
    g.fillStyle(0x000000, 0.14);
    for (let y = 0; y < ALTO; y += 4) {
      g.fillRect(0, y, ANCHO, 2);
    }
  }

  actualizarSiluetas(foco) {
    let alphaKai = 0.3;
    let alphaVex = 0.3;
    if (foco === "kai") {
      alphaKai = 1;
      alphaVex = 0.22;
    } else if (foco === "vex") {
      alphaKai = 0.22;
      alphaVex = 1;
    } else if (foco === "ambos_brillo") {
      alphaKai = 1;
      alphaVex = 1;
    }

    this.tweens.add({
      targets: this.siluetaKai,
      alpha: alphaKai,
      duration: 320,
      ease: "Quad.easeOut",
    });
    this.tweens.add({
      targets: this.siluetaVex,
      alpha: alphaVex,
      duration: 320,
      ease: "Quad.easeOut",
    });
  }

  mostrarPantalla(indice) {
    if (this.eventoEscritura) {
      this.eventoEscritura.remove(false);
      this.eventoEscritura = null;
    }

    const pantalla = this.pantallasLore[indice];
    if (!pantalla) {
      this.irAlMenu();
      return;
    }

    this.indicePantalla = indice;
    this.indiceCaracter = 0;
    this.escribiendo = true;

    const colorNum = Phaser.Display.Color.HexStringToColor(pantalla.colorHex).color;
    this.marcoLore.setStrokeStyle(2.5, colorNum, 0.9);
    this.textoTituloLore.setText(pantalla.titulo).setColor(pantalla.colorHex);
    this.textoCuerpoLore.setText("");
    if (this.textoPistaK08) {
      this.textoPistaK08.setVisible(indice === 1);
    }

    this.puntosProgreso.forEach((punto, idx) => {
      punto.setFillStyle(idx === indice ? colorNum : idx < indice ? 0x94a3b8 : 0x334155, 1);
    });

    this.actualizarSiluetas(pantalla.foco);

    const textoCompleto = pantalla.texto;
    this.eventoEscritura = this.time.addEvent({
      delay: 26,
      loop: true,
      callback: () => {
        this.indiceCaracter++;
        this.textoCuerpoLore.setText(textoCompleto.slice(0, this.indiceCaracter));

        if (this.indiceCaracter >= textoCompleto.length) {
          this.escribiendo = false;
          if (this.eventoEscritura) {
            this.eventoEscritura.remove(false);
            this.eventoEscritura = null;
          }
        }
      },
    });
  }

  avanzarPantalla() {
    if (this.enTransicion) return;
    const pantalla = this.pantallasLore[this.indicePantalla];

    if (this.escribiendo && pantalla) {
      if (this.eventoEscritura) {
        this.eventoEscritura.remove(false);
        this.eventoEscritura = null;
      }
      this.textoCuerpoLore.setText(pantalla.texto);
      this.escribiendo = false;
      SONIDO.uiMover();
      return;
    }

    if (this.indicePantalla + 1 < this.pantallasLore.length) {
      SONIDO.uiMover();
      this.mostrarPantalla(this.indicePantalla + 1);
    } else {
      SONIDO.uiConfirmar();
      this.irAlMenu();
    }
  }

  configurarControlesIntro() {
    this.input.on("pointerdown", () => {
      window.focus();
      SONIDO.iniciar();
      this.avanzarPantalla();
    });

    this.input.keyboard.on("keydown", (evento) => {
      if (this.enTransicion) return;
      SONIDO.iniciar();

      const codigo = evento.keyCode;
      if (codigo === Phaser.Input.Keyboard.KeyCodes.M) {
        SONIDO.alternarSilencio();
        return;
      }
      if (
        codigo === Phaser.Input.Keyboard.KeyCodes.ESC ||
        codigo === Phaser.Input.Keyboard.KeyCodes.ENTER
      ) {
        SONIDO.uiConfirmar();
        this.irAlMenu();
        return;
      }

      this.avanzarPantalla();
    });
  }

  irAlMenu() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    if (this.eventoEscritura) {
      this.eventoEscritura.remove(false);
      this.eventoEscritura = null;
    }

    transicionarAEscena(this, "MenuScene", {}, 320);
  }
}

// ============================================================================
// 5B. ESCENA 1: MENÚ PRINCIPAL (MenuScene)
// ============================================================================
class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  init(data) {
    this.dificultadSeleccionada = (data && data.dificultad) || "normal";
    this.abrirSelectorAlEntrar = Boolean(data && data.abrirSelectorModoArcade);
    this.enTransicion = false;
  }

  create() {
    window.focus();
    this.input.on("pointerdown", () => {
      window.focus();
      SONIDO.iniciar();
    });

    this.tipoModalMenu = null;
    this.esReinicioModal = false;
    this.elementosConfirmacion = [];

    this.events.once("shutdown", () => {
      this.cerrarModalMenu();
      if (this.input && this.input.keyboard) {
        this.input.keyboard.removeAllListeners();
      }
      if (this.time) {
        this.time.removeAllEvents();
      }
      if (this.tweens) {
        this.tweens.killAll();
      }
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(350, 0, 0, 0);

    this.dibujarFondoMenu();
    this.crearTituloAnimado();
    this.crearBarraSecretosYPaleta();
    this.crearSelectorDificultad();
    this.crearPanelControles();
    this.crearBotonInicio();
    this.crearIndicadorVersionBalance();
    this.configurarTecladoMenu();

    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("menu", 400);

    if (this.abrirSelectorAlEntrar) {
      this.abrirSelectorAlEntrar = false;
      this.abrirModalElegirMejoras(true);
    }
  }

  dibujarFondoMenu() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const g = this.add.graphics();

    // Cielo nocturno degradado cyberpunk
    g.fillGradientStyle(0x090514, 0x090514, 0x2b0f3a, 0x1a0b2e, 1);
    g.fillRect(0, 0, ANCHO, ALTO);

    // Sol sintético al horizonte
    g.fillStyle(0xff2a54, 0.22);
    g.fillCircle(ANCHO / 2, 260, 145);
    g.fillStyle(0xff7b00, 0.35);
    g.fillCircle(ANCHO / 2, 260, 105);

    // Silueta de rascacielos al fondo
    g.fillStyle(0x0d0818, 1);
    const edificios = [
      [0, 220, 90, 220],
      [85, 180, 75, 260],
      [155, 240, 80, 200],
      [230, 195, 65, 245],
      [660, 200, 75, 240],
      [730, 170, 85, 270],
      [810, 225, 70, 215],
      [875, 190, 90, 250],
    ];
    edificios.forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));

    // Suelo con cuadrícula en perspectiva
    g.fillStyle(0x110920, 1);
    g.fillRect(0, 410, ANCHO, ALTO - 410);
    g.lineStyle(2, 0x00f0ff, 0.35);
    g.lineBetween(0, 410, ANCHO, 410);

    g.lineStyle(1, 0xff2a54, 0.22);
    for (let i = -6; i <= 6; i++) {
      g.lineBetween(ANCHO / 2 + i * 55, 410, ANCHO / 2 + i * 160, ALTO);
    }

    // Partículas ambientales flotantes
    this.add.particles(0, 0, "tex_particula", {
      x: { min: 0, max: ANCHO },
      y: { min: 60, max: ALTO - 40 },
      speedY: { min: -35, max: -12 },
      speedX: { min: -10, max: 10 },
      scale: { start: 0.45, end: 0 },
      alpha: { start: 0.65, end: 0 },
      tint: [0x00f0ff, 0xff2a54, 0xffd600],
      lifespan: 3200,
      frequency: 110,
      blendMode: "ADD",
    });
  }

  crearTituloAnimado() {
    const { ANCHO } = CONFIG_JUEGO;

    const subtituloSup = this.add
      .text(ANCHO / 2, 42, "⚡ TORNEO CYBER-DOJO 1 VS 1 ⚡", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#00f0ff",
        letterSpacing: 4,
      })
      .setOrigin(0.5);

    const titulo = this.add
      .text(ANCHO / 2, 88, "NEON KOMBAT", {
        fontFamily: "Impact, Haettenschweiler, 'Arial Black', sans-serif",
        fontSize: "64px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#ff2a54",
        strokeThickness: 8,
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00f0ff",
          blur: 18,
          stroke: true,
          fill: true,
        },
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: titulo,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.tweens.add({
      targets: subtituloSup,
      alpha: 0.45,
      duration: 900,
      yoyo: true,
      repeat: -1,
    });
  }

  crearBarraSecretosYPaleta() {
    const { ANCHO } = CONFIG_JUEGO;
    const totalSec = PROGRESO.obtenerListaSecretos().length;
    const enc = (PROGRESO.datos.secretosEncontrados || []).length;

    // Esquina superior izquierda: contador SECRETOS X/4 + botón ARCHIVOS [G]
    const btnArchivos = this.add
      .rectangle(116, 36, 204, 34, 0x160d29, 0.94)
      .setStrokeStyle(1.8, 0x00f0ff, 0.85)
      .setInteractive({ useHandCursor: true });

    this.textoContadorSecretos = this.add
      .text(116, 36, `ARCHIVOS [G] · SECRETOS ${enc}/${totalSec}`, {
        fontFamily: "monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#00f0ff",
      })
      .setOrigin(0.5);

    btnArchivos.on("pointerdown", () => {
      if (!this.tipoModalMenu) this.abrirModalArchivos();
    });

    // Esquina superior derecha: selector de Paleta KAI [T] (solo cosmético)
    const palActual = PROGRESO.obtenerPaletaKAIActual();
    const btnPaleta = this.add
      .rectangle(ANCHO - 118, 36, 208, 34, 0x160d29, 0.94)
      .setStrokeStyle(1.8, palActual.primarioNum, 0.9)
      .setInteractive({ useHandCursor: true });
    this.marcoBtnPaleta = btnPaleta;

    this.muestraPaleta = this.add
      .rectangle(ANCHO - 204, 36, 14, 14, palActual.primarioNum, 1)
      .setStrokeStyle(1.5, 0xffffff, 0.9);

    this.textoPaletaMenu = this.add
      .text(ANCHO - 188, 36, `KAI [T]: ${palActual.nombre}`, {
        fontFamily: "monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: palActual.primario,
      })
      .setOrigin(0, 0.5);

    btnPaleta.on("pointerdown", () => {
      if (!this.tipoModalMenu) this.ciclarPaletaKAI();
    });
  }

  refrescarBarraSecretosYPaleta() {
    const totalSec = PROGRESO.obtenerListaSecretos().length;
    const enc = (PROGRESO.datos.secretosEncontrados || []).length;
    if (this.textoContadorSecretos) {
      this.textoContadorSecretos.setText(`ARCHIVOS [G] · SECRETOS ${enc}/${totalSec}`);
    }
    const pal = PROGRESO.obtenerPaletaKAIActual();
    if (this.marcoBtnPaleta) {
      this.marcoBtnPaleta.setStrokeStyle(1.8, pal.primarioNum, 0.9);
    }
    if (this.muestraPaleta) {
      this.muestraPaleta.setFillStyle(pal.primarioNum, 1);
    }
    if (this.textoPaletaMenu) {
      this.textoPaletaMenu.setText(`KAI [T]: ${pal.nombre}`).setColor(pal.primario);
    }
  }

  ciclarPaletaKAI() {
    const desbloqueadas = PROGRESO.obtenerPaletasDesbloqueadas();
    if (desbloqueadas.length <= 1) {
      SONIDO.uiError();
      return;
    }
    const idx = desbloqueadas.findIndex((p) => p.id === PROGRESO.datos.paletaKAI);
    const sig = desbloqueadas[(idx + 1) % desbloqueadas.length];
    PROGRESO.seleccionarPaletaKAI(sig.id);
    SONIDO.uiMover();
    this.refrescarBarraSecretosYPaleta();
  }

  // Modal 4: Galería ARCHIVOS DE AETHELGARD (4 expedientes + entrada código K08 + re-ver Intro)
  abrirModalArchivos() {
    if (this.enTransicion) return;
    this.cerrarModalMenu();
    this.tipoModalMenu = "archivos";
    this.codigoNarrativoBuffer = "";
    this.textoInputCodigoK08 = null;
    SONIDO.uiMover();

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const reg = (o) => this.registrarElementoModal(o);
    const lista = PROGRESO.obtenerListaSecretos();
    const enc = (PROGRESO.datos.secretosEncontrados || []).length;

    reg(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x05020d, 0.86).setDepth(40).setInteractive());
    reg(
      this.add
        .rectangle(ANCHO / 2, ALTO / 2, 860, 466, 0x0f0a1f, 0.98)
        .setStrokeStyle(2.5, 0x00f0ff, 0.95)
        .setDepth(41)
    );
    reg(
      this.add
        .text(ANCHO / 2, 68, `ARCHIVOS DE AETHELGARD  (${enc}/${lista.length})`, {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "28px",
          color: "#00f0ff",
        })
        .setOrigin(0.5)
        .setDepth(42)
    );

    const inicioY = 132;
    const pasoY = 82;
    lista.forEach((sec, idx) => {
      const y = inicioY + idx * pasoY;
      const desbloqueado = PROGRESO.tieneSecreto(sec.id);

      reg(
        this.add
          .rectangle(ANCHO / 2, y, 804, 72, desbloqueado ? 0x14122b : 0x0b0816, 0.95)
          .setStrokeStyle(1.5, desbloqueado ? 0x00e676 : 0x334155, 0.9)
          .setDepth(42)
      );

      const tituloLinea = desbloqueado
        ? `✓ ${sec.archivoTitulo}  (+${sec.premioCreditos} CR)`
        : `🔒 [${sec.tipo.toUpperCase()}] ${sec.nombre}  ·  BLOQUEADO`;

      reg(
        this.add
          .text(ANCHO / 2 - 386, y - 22, tituloLinea, {
            fontFamily: "sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: desbloqueado ? "#4ade80" : "#ffd600",
          })
          .setOrigin(0, 0.5)
          .setDepth(43)
      );

      if (desbloqueado) {
        reg(
          this.add
            .text(ANCHO / 2 - 386, y - 1, sec.archivoTexto, {
              fontFamily: "sans-serif",
              fontSize: "11px",
              color: "#e2e8f0",
              wordWrap: { width: 770 },
            })
            .setOrigin(0, 0.5)
            .setDepth(43)
        );
        reg(
          this.add
            .text(ANCHO / 2 - 386, y + 23, sec.archivoTip, {
              fontFamily: "monospace",
              fontSize: "10px",
              fontStyle: "bold",
              color: "#00f0ff",
            })
            .setOrigin(0, 0.5)
            .setDepth(43)
        );
      } else if (sec.tipo === "narrativo") {
        reg(
          this.add
            .text(ANCHO / 2 - 386, y - 1, `PISTA: ${sec.pista}`, {
              fontFamily: "sans-serif",
              fontSize: "11px",
              color: "#cbd5e1",
              wordWrap: { width: 520 },
            })
            .setOrigin(0, 0.5)
            .setDepth(43)
        );
        this.textoInputCodigoK08 = reg(
          this.add
            .text(ANCHO / 2 + 382, y + 8, "INTRODUCE CÓDIGO DE SERIE: ___", {
              fontFamily: "monospace",
              fontSize: "12px",
              fontStyle: "bold",
              color: "#00f0ff",
              backgroundColor: "#1a1230",
              padding: { x: 8, y: 4 },
            })
            .setOrigin(1, 0.5)
            .setDepth(43)
        );
      } else {
        reg(
          this.add
            .text(ANCHO / 2 - 386, y + 4, `PISTA: ${sec.pista}`, {
              fontFamily: "sans-serif",
              fontSize: "11px",
              color: "#94a3b8",
              wordWrap: { width: 770 },
            })
            .setOrigin(0, 0.5)
            .setDepth(43)
        );
      }
    });

    // Botones inferiores del modal ARCHIVOS: Re-ver Intro y Cerrar [ESC]
    const btnIntro = reg(
      this.add
        .rectangle(ANCHO / 2 - 140, 470, 230, 38, 0x1a122e, 0.96)
        .setStrokeStyle(2, 0xffd600, 0.9)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 - 140, 470, "RE-VER INTRO (PISTA K-08)", {
          fontFamily: "sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    const btnCerrar = reg(
      this.add
        .rectangle(ANCHO / 2 + 140, 470, 200, 38, 0x00f0ff, 0.94)
        .setStrokeStyle(2, 0xffffff, 0.95)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 + 140, 470, "CERRAR [ESC]", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#090514",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    btnIntro.on("pointerdown", () => {
      if (this.enTransicion) return;
      this.enTransicion = true;
      this.cerrarModalMenu();
      SONIDO.uiConfirmar();
      introYaMostrada = false;
      transicionarAEscena(this, "IntroScene", {}, 260);
    });
    btnCerrar.on("pointerdown", () => {
      SONIDO.uiMover();
      this.cerrarModalMenu();
    });
  }

  procesarTeclaCodigoNarrativo(evento) {
    if (this.tipoModalMenu !== "archivos" || PROGRESO.tieneSecreto("sec_archivo_k08")) return;
    const key = String(evento.key || "");
    if (key === "Backspace") {
      this.codigoNarrativoBuffer = this.codigoNarrativoBuffer.slice(0, -1);
    } else if (/^[a-zA-Z0-9]$/.test(key)) {
      if (this.codigoNarrativoBuffer.length >= 3) {
        this.codigoNarrativoBuffer = "";
      }
      this.codigoNarrativoBuffer += key.toUpperCase();
    } else {
      return;
    }

    const visual = this.codigoNarrativoBuffer.padEnd(3, "_");
    if (this.textoInputCodigoK08) {
      this.textoInputCodigoK08.setText(`INTRODUCE CÓDIGO DE SERIE: ${visual}`);
    }

    const esperado =
      (CONFIG_JUEGO.configSecretos && CONFIG_JUEGO.configSecretos.codigoNarrativo) || "K08";
    if (this.codigoNarrativoBuffer === String(esperado).toUpperCase()) {
      const res = PROGRESO.registrarSecreto("sec_archivo_k08");
      if (res.nuevo) {
        this.refrescarBarraSecretosYPaleta();
        this.abrirModalArchivos();
        mostrarOverlaySecreto(this, res.secreto, res.totalEncontrados, res.totalSecretos, {
          compacto: false,
        });
      }
    }
  }

  crearSelectorDificultad() {
    const { ANCHO } = CONFIG_JUEGO;

    this.add
      .text(ANCHO / 2, 152, "SELECCIONA DIFICULTAD DE LA CPU (← / → o CLIC)", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#cbd5e1",
      })
      .setOrigin(0.5);

    this.botonesDificultad = {};
    const claves = ["facil", "normal", "dificil"];
    const espaciado = 210;

    claves.forEach((clave, idx) => {
      const conf = CONFIG_JUEGO.DIFICULTADES[clave];
      const x = ANCHO / 2 + (idx - 1) * espaciado;
      const y = 196;

      const caja = this.add
        .rectangle(x, y, 188, 46, 0x161224, 0.92)
        .setStrokeStyle(2.5, conf.colorNum, 0.8)
        .setInteractive({ useHandCursor: true });

      const texto = this.add
        .text(x, y, conf.nombre, {
          fontFamily: "sans-serif",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5);

      caja.on("pointerdown", () => {
        SONIDO.uiMover();
        this.seleccionarDificultad(clave);
      });

      this.botonesDificultad[clave] = { caja, texto, conf };
    });

    this.textoDescDificultad = this.add
      .text(ANCHO / 2, 232, "", {
        fontFamily: "sans-serif",
        fontSize: "13px",
        color: "#94a3b8",
      })
      .setOrigin(0.5);

    this.textoNotaArcade = this.add
      .text(ANCHO / 2, 250, "Arcade: dificultad por rival", {
        fontFamily: "sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd600",
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.seleccionarDificultad(this.dificultadSeleccionada);
  }

  mostrarNotaArcade(visible) {
    if (this.textoNotaArcade) {
      this.textoNotaArcade.setVisible(Boolean(visible));
    }
  }

  seleccionarDificultad(clave) {
    this.dificultadSeleccionada = clave;
    Object.keys(this.botonesDificultad).forEach((k) => {
      const item = this.botonesDificultad[k];
      const activo = k === clave;
      item.caja.setFillStyle(activo ? item.conf.colorNum : 0x161224, activo ? 0.28 : 0.9);
      item.caja.setStrokeStyle(activo ? 3.5 : 1.5, item.conf.colorNum, activo ? 1 : 0.45);
      item.caja.setScale(activo ? 1.06 : 1.0);
      item.texto.setColor(activo ? item.conf.colorHex : "#94a3b8");
    });

    const actual = CONFIG_JUEGO.DIFICULTADES[clave];
    this.textoDescDificultad.setText(actual.descripcion);
    this.textoDescDificultad.setColor(actual.colorHex);
  }

  crearPanelControles() {
    const { ANCHO } = CONFIG_JUEGO;
    const panelY = 334;

    const fondo = this.add.rectangle(ANCHO / 2, panelY, 760, 144, 0x0e0b18, 0.88);
    fondo.setStrokeStyle(2, 0x334155, 0.9);

    this.add
      .text(ANCHO / 2, panelY - 54, "CONTROLES DEL JUGADOR", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#00f0ff",
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const colIzqX = ANCHO / 2 - 340;
    const colDerX = ANCHO / 2 + 30;
    const estiloTexto = {
      fontFamily: "sans-serif",
      fontSize: "14px",
      color: "#f1f5f9",
      lineSpacing: 7,
    };

    const reduccionBloqueoPct = Math.round((1 - CONFIG_JUEGO.FACTOR_DANIO_BLOQUEO) * 100);
    const danoPuno = CONFIG_JUEGO.ATAQUES.punch.dano;
    const danoPatada = CONFIG_JUEGO.ATAQUES.kick.dano;
    const danoEspecial = CONFIG_JUEGO.ATAQUES.special.dano;

    const textoIzq = [
      "🏃  A / D  o  ← / →   :  Moverse",
      "🦘  W  o  ↑            :  Saltar",
      `🛡️  S  o  ↓            :  Bloquear (-${reduccionBloqueoPct}% daño)`,
      "⏸️  P  o  ESC          :  Pausa  |  🔊 M : Sonido",
    ].join("\n");

    const textoDer = [
      `👊  Tecla J   :  Puñetazo rápido (${danoPuno} daño)`,
      `🦵  Tecla K   :  Patada larga (${danoPatada} daño)`,
      `☄️  Tecla L   :  Proyectil Especial (${danoEspecial} daño)`,
      "⚡  Nota      :  Especial requiere barra al 100%",
    ].join("\n");

    this.add.text(colIzqX, panelY - 32, textoIzq, estiloTexto);
    this.add.text(colDerX, panelY - 32, textoDer, estiloTexto);
  }

  crearIndicadorVersionBalance() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const ver = CONFIG_JUEGO.version || BALANCE_POR_DEFECTO.version;
    const etiquetaDebug = esModoDebug() ? "[DEBUG · guardado aislado] · " : "";
    this.add
      .text(ANCHO - 14, ALTO - 8, `${etiquetaDebug}balance v${ver}`, {
        fontFamily: "monospace",
        fontSize: "11px",
        color: esModoDebug() ? "#ffd600" : "#64748b",
      })
      .setOrigin(1, 1);

    // Botón discreto de BORRAR TODO EL PROGRESO (esquina inferior izquierda, doble confirmación)
    if (PROGRESO.tieneDatosPermanentes()) {
      const btnBorrar = this.add
        .rectangle(108, ALTO - 15, 192, 20, 0x1a0b16, 0.88)
        .setStrokeStyle(1, 0xff2a54, 0.65)
        .setInteractive({ useHandCursor: true });
      const txtBorrar = this.add
        .text(108, ALTO - 15, "BORRAR TODO EL PROGRESO", {
          fontFamily: "monospace",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#94a3b8",
        })
        .setOrigin(0.5);

      btnBorrar.on("pointerover", () => txtBorrar.setColor("#ff6b8b"));
      btnBorrar.on("pointerout", () => txtBorrar.setColor("#94a3b8"));
      btnBorrar.on("pointerdown", () => {
        if (!this.tipoModalMenu) this.abrirModalBorrarProgreso(1);
      });
    }
  }

  formatearResumenRecords() {
    const r = PROGRESO.datos.records || {};
    const partes = [];
    if (r.sinMejoras && r.sinMejoras.rango) {
      partes.push(`PURO: ${r.sinMejoras.rango} (${r.sinMejoras.tiempoSeg}s)`);
    }
    if (r.conMejoras && r.conMejoras.rango) {
      partes.push(`MEJ.: ${r.conMejoras.rango} (${r.conMejoras.tiempoSeg}s)`);
    }
    return partes.join("  |  ");
  }

  crearBotonInicio() {
    const { ANCHO } = CONFIG_JUEGO;
    const btnY = 472;

    // Botón izquierdo: Combate libre (sin cambios en su flujo)
    const botonLibre = this.add
      .rectangle(ANCHO / 2 - 225, btnY, 330, 52, 0xff2a54, 0.95)
      .setStrokeStyle(3, 0xffffff, 0.9)
      .setInteractive({ useHandCursor: true });

    const etiquetaLibre = this.add
      .text(ANCHO / 2 - 225, btnY, "¡PELEAR AHORA!  [ ENTER ]", {
        fontFamily: "sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: [botonLibre, etiquetaLibre],
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 650,
      yoyo: true,
      repeat: -1,
    });

    botonLibre.on("pointerdown", () => {
      if (!this.tipoModalMenu) this.iniciarCombate();
    });

    // Zona derecha: Modo Arcade (Continuar + Nuevo / Completado + Récords / Nuevo)
    const arcX = ANCHO / 2 + 195;
    const hayProgreso = PROGRESO.tieneProgresoGuardado();
    const resumenRec = this.formatearResumenRecords();

    if (hayProgreso) {
      const cap = PROGRESO.datos.capituloActual;
      const idxEnc = PROGRESO.datos.indiceEncuentro;
      const encInfo = obtenerEncuentroArcade(cap, idxEnc);
      const nombreRival =
        encInfo && encInfo.rival
          ? encInfo.rival.esJefe && cap < 3
            ? "???"
            : encInfo.rival.nombre
          : "???";
      const tagModo =
        PROGRESO.datos.corrida && PROGRESO.datos.corrida.iniciada
          ? PROGRESO.datos.corrida.usaMejoras
            ? " · MEJ."
            : " · PURO"
          : "";

      const botonContinuar = this.add
        .rectangle(arcX, 456, 430, 42, 0x1a122e, 0.96)
        .setStrokeStyle(2.5, 0xffd600, 0.95)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(arcX, 456, `⚡ CONTINUAR ARCADE · Cap. ${cap} · ${nombreRival}${tagModo} [F]`, {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5);

      const botonNuevo = this.add
        .rectangle(arcX, 502, 230, 32, 0x160e26, 0.95)
        .setStrokeStyle(1.5, 0x00f0ff, 0.85)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(arcX, 502, "NUEVO ARCADE  [ N ]", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#00f0ff",
        })
        .setOrigin(0.5);

      botonContinuar.on("pointerover", () => this.mostrarNotaArcade(true));
      botonContinuar.on("pointerout", () => this.mostrarNotaArcade(false));
      botonNuevo.on("pointerover", () => this.mostrarNotaArcade(true));
      botonNuevo.on("pointerout", () => this.mostrarNotaArcade(false));

      botonContinuar.on("pointerdown", () => {
        if (!this.tipoModalMenu) this.solicitarContinuarArcade();
      });
      botonNuevo.on("pointerdown", () => {
        if (!this.tipoModalMenu) this.abrirModalReinicioEscalera();
      });
    } else if (resumenRec) {
      this.add
        .rectangle(arcX, 436, 430, 26, 0x0a1f16, 0.92)
        .setStrokeStyle(1.5, 0x00e676, 0.9);
      this.add
        .text(arcX, 436, `ARCADE COMPLETADO ✓ · ${resumenRec}`, {
          fontFamily: "sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#4ade80",
        })
        .setOrigin(0.5);

      const botonArcade = this.add
        .rectangle(arcX, 480, 420, 48, 0x1a122e, 0.96)
        .setStrokeStyle(3, 0xffd600, 0.95)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(arcX, 480, "⚡ NUEVO ARCADE  [ F ]", {
          fontFamily: "sans-serif",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5);

      botonArcade.on("pointerover", () => this.mostrarNotaArcade(true));
      botonArcade.on("pointerout", () => this.mostrarNotaArcade(false));
      botonArcade.on("pointerdown", () => {
        if (!this.tipoModalMenu) this.abrirModalElegirMejoras(true);
      });
    } else {
      const botonArcade = this.add
        .rectangle(arcX, btnY, 400, 52, 0x1a122e, 0.96)
        .setStrokeStyle(3, 0xffd600, 0.95)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(arcX, btnY, "⚡ MODO ARCADE  [ F ]", {
          fontFamily: "sans-serif",
          fontSize: "19px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5);

      botonArcade.on("pointerover", () => this.mostrarNotaArcade(true));
      botonArcade.on("pointerout", () => this.mostrarNotaArcade(false));
      botonArcade.on("pointerdown", () => {
        if (!this.tipoModalMenu) this.abrirModalElegirMejoras(true);
      });
    }
  }

  registrarElementoModal(obj) {
    this.elementosConfirmacion.push(obj);
    return obj;
  }

  cerrarModalMenu() {
    this.tipoModalMenu = null;
    if (Array.isArray(this.elementosConfirmacion)) {
      for (let i = this.elementosConfirmacion.length - 1; i >= 0; i--) {
        const obj = this.elementosConfirmacion[i];
        if (obj && typeof obj.destroy === "function") {
          obj.destroy();
        }
      }
      this.elementosConfirmacion = [];
    }
  }

  // Modal 1: Reiniciar solo la escalera (conserva Dash, mejoras permanentes y créditos)
  abrirModalReinicioEscalera() {
    if (this.enTransicion) return;
    this.cerrarModalMenu();
    this.tipoModalMenu = "confirmar_reinicio";
    SONIDO.uiMover();

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const reg = (o) => this.registrarElementoModal(o);

    reg(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x05020d, 0.8).setDepth(40).setInteractive());
    reg(
      this.add
        .rectangle(ANCHO / 2, ALTO / 2, 540, 220, 0x110b22, 0.98)
        .setStrokeStyle(2.5, 0xffd600, 0.95)
        .setDepth(41)
    );
    reg(
      this.add
        .text(ANCHO / 2, ALTO / 2 - 66, "⚠ NUEVO ARCADE", {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "30px",
          color: "#ffd600",
        })
        .setOrigin(0.5)
        .setDepth(42)
    );
    reg(
      this.add
        .text(ANCHO / 2, ALTO / 2 - 18, "¿Reiniciar la escalera? [S] Sí / [N] No", {
          fontFamily: "sans-serif",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5)
        .setDepth(42)
    );
    reg(
      this.add
        .text(
          ANCHO / 2,
          ALTO / 2 + 16,
          "Conservas tu Dash, mejoras permanentes, créditos y récords.",
          {
            fontFamily: "sans-serif",
            fontSize: "13px",
            color: "#4ade80",
          }
        )
        .setOrigin(0.5)
        .setDepth(42)
    );

    const btnSi = reg(
      this.add
        .rectangle(ANCHO / 2 - 110, ALTO / 2 + 68, 185, 42, 0x26101c, 0.96)
        .setStrokeStyle(2, 0xffd600, 0.9)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 - 110, ALTO / 2 + 68, "[S] SÍ, REINICIAR", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    const btnNo = reg(
      this.add
        .rectangle(ANCHO / 2 + 110, ALTO / 2 + 68, 185, 42, 0x00f0ff, 0.94)
        .setStrokeStyle(2.5, 0xffffff, 0.95)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 + 110, ALTO / 2 + 68, "[N] NO (POR DEFECTO)", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#090514",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    btnSi.on("pointerdown", () => this.abrirModalElegirMejoras(true));
    btnNo.on("pointerdown", () => {
      SONIDO.uiMover();
      this.cerrarModalMenu();
    });
  }

  // Modal 2: Elegir USAR MEJORAS [SÍ] vs [NO] (CORRIDA PURA)
  abrirModalElegirMejoras(esReinicio) {
    if (this.enTransicion) return;
    this.cerrarModalMenu();
    this.tipoModalMenu = "elegir_mejoras";
    this.esReinicioModal = Boolean(esReinicio);
    SONIDO.uiMover();

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const reg = (o) => this.registrarElementoModal(o);

    reg(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x05020d, 0.82).setDepth(40).setInteractive());
    reg(
      this.add
        .rectangle(ANCHO / 2, ALTO / 2, 600, 246, 0x110b22, 0.98)
        .setStrokeStyle(2.5, 0x00f0ff, 0.95)
        .setDepth(41)
    );
    reg(
      this.add
        .text(ANCHO / 2, ALTO / 2 - 80, "⚡ REGLAS DE LA CORRIDA ARCADE", {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "28px",
          color: "#00f0ff",
        })
        .setOrigin(0.5)
        .setDepth(42)
    );
    reg(
      this.add
        .text(ANCHO / 2, ALTO / 2 - 36, "USAR MEJORAS:  [S] SÍ   /   [N] NO (CORRIDA PURA)", {
          fontFamily: "sans-serif",
          fontSize: "17px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5)
        .setDepth(42)
    );
    reg(
      this.add
        .text(
          ANCHO / 2,
          ALTO / 2 + 10,
          "• [S] SÍ: Aplica tus mejoras permanentes y habilita la tienda (Récord CON MEJORAS).\n• [N] NO: Valores base (Dash permitido), tienda bloqueada (Récord SIN MEJORAS).",
          {
            fontFamily: "sans-serif",
            fontSize: "13px",
            color: "#cbd5e1",
            align: "left",
            lineSpacing: 6,
          }
        )
        .setOrigin(0.5)
        .setDepth(42)
    );

    const btnSi = reg(
      this.add
        .rectangle(ANCHO / 2 - 130, ALTO / 2 + 78, 220, 44, 0xffd600, 0.94)
        .setStrokeStyle(2.5, 0xffffff, 0.95)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 - 130, ALTO / 2 + 78, "[S] SÍ · CON MEJORAS", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#090514",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    const btnNo = reg(
      this.add
        .rectangle(ANCHO / 2 + 130, ALTO / 2 + 78, 220, 44, 0x162238, 0.96)
        .setStrokeStyle(2.5, 0x00e676, 0.95)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 + 130, ALTO / 2 + 78, "[N] NO · CORRIDA PURA", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#4ade80",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    btnSi.on("pointerdown", () => this.confirmarModoCorrida(true));
    btnNo.on("pointerdown", () => this.confirmarModoCorrida(false));
  }

  // Modal 3: Doble confirmación para BORRAR TODO EL PROGRESO
  abrirModalBorrarProgreso(paso) {
    if (this.enTransicion) return;
    this.cerrarModalMenu();
    this.tipoModalMenu = paso === 2 ? "borrar_paso2" : "borrar_paso1";
    SONIDO.uiMover();

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const reg = (o) => this.registrarElementoModal(o);
    const esPaso2 = paso === 2;

    reg(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x05020d, 0.84).setDepth(40).setInteractive());
    reg(
      this.add
        .rectangle(ANCHO / 2, ALTO / 2, 560, 226, 0x1a0914, 0.98)
        .setStrokeStyle(2.5, 0xff2a54, 0.98)
        .setDepth(41)
    );
    reg(
      this.add
        .text(
          ANCHO / 2,
          ALTO / 2 - 68,
          esPaso2 ? "🚨 CONFIRMACIÓN FINAL (2/2)" : "⚠ BORRAR TODO EL PROGRESO (1/2)",
          {
            fontFamily: "Impact, 'Arial Black', sans-serif",
            fontSize: "28px",
            color: "#ff2a54",
          }
        )
        .setOrigin(0.5)
        .setDepth(42)
    );
    reg(
      this.add
        .text(
          ANCHO / 2,
          ALTO / 2 - 18,
          esPaso2
            ? "¡Acción irreversible! ¿Confirmar borrado total? [S] Sí / [N] No"
            : "¿Borrar TODO el progreso permanente? [S] Sí / [N] No",
          {
            fontFamily: "sans-serif",
            fontSize: "16px",
            fontStyle: "bold",
            color: "#ffffff",
          }
        )
        .setOrigin(0.5)
        .setDepth(42)
    );
    reg(
      this.add
        .text(
          ANCHO / 2,
          ALTO / 2 + 16,
          "Se eliminarán créditos, habilidad Dash, mejoras compradas y récords.",
          {
            fontFamily: "sans-serif",
            fontSize: "13px",
            color: "#fca5a5",
          }
        )
        .setOrigin(0.5)
        .setDepth(42)
    );

    const btnSi = reg(
      this.add
        .rectangle(ANCHO / 2 - 115, ALTO / 2 + 68, 195, 42, 0x3b0a1e, 0.96)
        .setStrokeStyle(2, 0xff2a54, 0.95)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(
          ANCHO / 2 - 115,
          ALTO / 2 + 68,
          esPaso2 ? "[S] BORRAR TODO" : "[S] SÍ, CONTINUAR",
          {
            fontFamily: "sans-serif",
            fontSize: "13px",
            fontStyle: "bold",
            color: "#ff6b8b",
          }
        )
        .setOrigin(0.5)
        .setDepth(43)
    );

    const btnNo = reg(
      this.add
        .rectangle(ANCHO / 2 + 115, ALTO / 2 + 68, 195, 42, 0x00f0ff, 0.94)
        .setStrokeStyle(2.5, 0xffffff, 0.95)
        .setDepth(42)
        .setInteractive({ useHandCursor: true })
    );
    reg(
      this.add
        .text(ANCHO / 2 + 115, ALTO / 2 + 68, "[N] NO (POR DEFECTO)", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#090514",
        })
        .setOrigin(0.5)
        .setDepth(43)
    );

    btnSi.on("pointerdown", () => {
      if (esPaso2) {
        this.ejecutarBorradoTotal();
      } else {
        this.abrirModalBorrarProgreso(2);
      }
    });
    btnNo.on("pointerdown", () => {
      SONIDO.uiMover();
      this.cerrarModalMenu();
    });
  }

  ejecutarBorradoTotal() {
    this.cerrarModalMenu();
    PROGRESO.borrarTodoElProgreso();
    SONIDO.uiConfirmar();
    this.scene.restart({ dificultad: this.dificultadSeleccionada });
  }

  solicitarContinuarArcade() {
    if (this.enTransicion) return;
    // Si la corrida aún no empezó, preguntar USAR MEJORAS: [SÍ] / [NO]
    if (!PROGRESO.datos.corrida || !PROGRESO.datos.corrida.iniciada) {
      this.abrirModalElegirMejoras(false);
      return;
    }
    this.continuarModoArcade();
  }

  confirmarModoCorrida(usaMejoras) {
    const modoReinicio = this.esReinicioModal;
    this.cerrarModalMenu();
    if (modoReinicio) {
      this.iniciarNuevoArcade(usaMejoras);
    } else {
      PROGRESO.configurarModoCorrida(usaMejoras);
      this.continuarModoArcade();
    }
  }

  mostrarAvisoDebugCreditos() {
    const { ANCHO } = CONFIG_JUEGO;
    const txt = this.add
      .text(ANCHO - 18, 24, `+100 CR [DEBUG] (Total: ${PROGRESO.datos.creditos} CR)`, {
        fontFamily: "monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#00e676",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5)
      .setDepth(50);
    this.tweens.add({
      targets: txt,
      y: 12,
      alpha: 0,
      duration: 900,
      onComplete: () => txt.destroy(),
    });
  }

  configurarTecladoMenu() {
    const orden = ["facil", "normal", "dificil"];

    this.input.keyboard.on("keydown-LEFT", () => {
      if (this.tipoModalMenu) return;
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx - 1 + orden.length) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-RIGHT", () => {
      if (this.tipoModalMenu) return;
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx + 1) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-A", () => {
      if (this.tipoModalMenu) return;
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx - 1 + orden.length) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-D", () => {
      if (this.tipoModalMenu) return;
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx + 1) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-ENTER", () => {
      if (this.tipoModalMenu === "archivos") return;
      if (this.tipoModalMenu) {
        if (this.tipoModalMenu !== "elegir_mejoras") {
          // En confirmaciones de borrado/reinicio, por defecto queda en No
          SONIDO.uiMover();
          this.cerrarModalMenu();
        }
        return;
      }
      this.iniciarCombate();
    });
    this.input.keyboard.on("keydown-SPACE", () => {
      if (this.tipoModalMenu) return;
      this.iniciarCombate();
    });
    this.input.keyboard.on("keydown-G", () => {
      if (this.tipoModalMenu) return;
      this.abrirModalArchivos();
    });
    this.input.keyboard.on("keydown-T", () => {
      if (this.tipoModalMenu) return;
      this.ciclarPaletaKAI();
    });
    this.input.keyboard.on("keydown-F", () => {
      if (this.tipoModalMenu) return;
      if (PROGRESO.tieneProgresoGuardado()) {
        this.solicitarContinuarArcade();
      } else {
        this.abrirModalElegirMejoras(true);
      }
    });
    this.input.keyboard.on("keydown-N", () => {
      if (this.tipoModalMenu === "archivos") return;
      if (this.tipoModalMenu === "elegir_mejoras") {
        this.confirmarModoCorrida(false);
        return;
      }
      if (this.tipoModalMenu) {
        SONIDO.uiMover();
        this.cerrarModalMenu();
        return;
      }
      if (PROGRESO.tieneProgresoGuardado()) {
        this.abrirModalReinicioEscalera();
      }
    });
    this.input.keyboard.on("keydown-S", () => {
      if (this.tipoModalMenu === "archivos") return;
      if (this.tipoModalMenu === "confirmar_reinicio") {
        this.abrirModalElegirMejoras(true);
      } else if (this.tipoModalMenu === "elegir_mejoras") {
        this.confirmarModoCorrida(true);
      } else if (this.tipoModalMenu === "borrar_paso1") {
        this.abrirModalBorrarProgreso(2);
      } else if (this.tipoModalMenu === "borrar_paso2") {
        this.ejecutarBorradoTotal();
      }
    });
    this.input.keyboard.on("keydown-ESC", () => {
      if (this.tipoModalMenu) {
        SONIDO.uiMover();
        this.cerrarModalMenu();
      }
    });
    this.input.keyboard.on("keydown-NINE", () => {
      if (this.tipoModalMenu === "archivos") return;
      if (esModoDebug()) {
        PROGRESO.sumarCreditosDebug(100);
        SONIDO.uiConfirmar();
        this.mostrarAvisoDebugCreditos();
      }
    });
    this.input.keyboard.on("keydown-M", () => {
      if (this.tipoModalMenu === "archivos") return;
      SONIDO.alternarSilencio();
    });
    this.input.keyboard.on("keydown", (evento) => {
      if (this.tipoModalMenu === "archivos") {
        this.procesarTeclaCodigoNarrativo(evento);
      }
    });
  }

  iniciarCombate() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();
    SONIDO.detenerMusica(260);

    transicionarAEscena(this, "FightScene", { dificultad: this.dificultadSeleccionada }, 320);
  }

  continuarModoArcade() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();

    transicionarAEscena(
      this,
      "NextRivalScene",
      {
        vista: "valle",
        capituloActual: PROGRESO.datos.capituloActual,
        indiceEncuentro: PROGRESO.datos.indiceEncuentro,
      },
      320
    );
  }

  iniciarNuevoArcade(usaMejoras = true) {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();
    PROGRESO.reiniciarArcade(usaMejoras);

    transicionarAEscena(
      this,
      "NextRivalScene",
      {
        vista: "capitulo",
        capituloActual: 1,
        indiceEncuentro: 0,
      },
      320
    );
  }
}

// ============================================================================
// 5C. ESCENA HUB ARCADE: CAPÍTULO / VALLE / CELEBRACIÓN (NextRivalScene)
// Reutiliza una sola escena con 3 vistas y limpieza total al cambiar de vista.
// ============================================================================
class NextRivalScene extends Phaser.Scene {
  constructor() {
    super("NextRivalScene");
  }

  init(data) {
    const d = data || {};
    this.vistaActual = d.vista || "valle";
    this.capituloActual =
      typeof d.capituloActual === "number" ? d.capituloActual : PROGRESO.datos.capituloActual || 1;
    this.indiceEncuentro =
      typeof d.indiceEncuentro === "number"
        ? d.indiceEncuentro
        : PROGRESO.datos.indiceEncuentro || 0;
    this.capituloCompletado = d.capituloCompletado || null;
    this.resultadoCapitulo = d.resultadoCapitulo || null;
    this.creditosEncuentro = d.creditosEncuentro || null;
    this.secretoRecienGanado = d.secretoRecienGanado || null;
    this.puedeContinuarCelebracion = false;
    this.objetosVista = [];
    this.enTransicion = false;
  }

  create() {
    window.focus();
    this.onPointerFocus = () => {
      window.focus();
      SONIDO.iniciar();
    };
    this.input.on("pointerdown", this.onPointerFocus);

    this.events.once("shutdown", () => {
      this.limpiarVistaActual();
      if (this.input && this.onPointerFocus) {
        this.input.off("pointerdown", this.onPointerFocus);
      }
      if (this.fondoEstatico && this.fondoEstatico.destroy) {
        this.fondoEstatico.destroy();
        this.fondoEstatico = null;
      }
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(300, 0, 0, 0);

    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("menu", 350);

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    // Fondo synthwave oscuro persistente (único elemento fuera de objetosVista)
    this.fondoEstatico = this.add.graphics();
    this.fondoEstatico.fillGradientStyle(0x090514, 0x090514, 0x220c33, 0x10081f, 1);
    this.fondoEstatico.fillRect(0, 0, ANCHO, ALTO);

    this.mostrarVista(this.vistaActual);

    if (this.secretoRecienGanado && this.secretoRecienGanado.secreto) {
      const s = this.secretoRecienGanado;
      this.secretoRecienGanado = null;
      mostrarOverlaySecreto(this, s.secreto, s.totalEncontrados, s.totalSecretos, {
        compacto: false,
      });
    }
  }

  // Registra un objeto de la vista actual para destruirlo al cambiar de vista o salir
  agregarVista(obj) {
    if (obj) {
      this.objetosVista.push(obj);
    }
    return obj;
  }

  // Destruye objetos, partículas, tweens, timers y listeners de la vista actual
  limpiarVistaActual() {
    if (this.tweens) {
      this.tweens.killAll();
    }
    if (this.time) {
      this.time.removeAllEvents();
    }
    if (this.input && this.input.keyboard) {
      this.input.keyboard.removeAllListeners();
    }
    if (Array.isArray(this.objetosVista)) {
      for (let i = this.objetosVista.length - 1; i >= 0; i--) {
        const obj = this.objetosVista[i];
        if (obj && typeof obj.destroy === "function") {
          obj.destroy();
        }
      }
      this.objetosVista = [];
    }
  }

  mostrarVista(tipoVista) {
    this.limpiarVistaActual();
    this.vistaActual = tipoVista;
    this.enTransicion = false;

    if (tipoVista === "capitulo") {
      this.construirVistaCapitulo();
    } else if (tipoVista === "celebracion") {
      this.construirVistaCelebracion();
    } else {
      this.construirVistaValle();
    }

    if (this.input && this.input.keyboard) {
      this.input.keyboard.on("keydown-M", () => SONIDO.alternarSilencio());
      this.input.keyboard.on("keydown-NINE", () => {
        if (esModoDebug()) {
          PROGRESO.sumarCreditosDebug(100);
          SONIDO.uiConfirmar();
          if (this.vistaActual !== "celebracion") {
            this.mostrarVista(this.vistaActual);
          }
        }
      });
    }
  }

  obtenerCapituloPorNumero(num) {
    return (
      CONFIG_JUEGO.CAPITULOS.find((c) => c.capitulo === num) || CONFIG_JUEGO.CAPITULOS[0]
    );
  }

  // Escalera agrupada por capítulos: vencidos en verde apagado con ✓, actual parpadeando,
  // futuros en gris con "???" y jefe como "JEFE ???" hasta llegar al Capítulo 3.
  dibujarEscaleraAgrupada(yBase) {
    const { ANCHO } = CONFIG_JUEGO;
    const caps = CONFIG_JUEGO.CAPITULOS;
    const anchoBloque = 286;
    const espacioBloques = 18;
    const anchoTotal = caps.length * anchoBloque + (caps.length - 1) * espacioBloques;
    const inicioX = (ANCHO - anchoTotal) / 2;

    caps.forEach((cap, idxCap) => {
      const bx = inicioX + idxCap * (anchoBloque + espacioBloques) + anchoBloque / 2;
      const esCapActual = cap.capitulo === this.capituloActual;
      const esCapCompletado = cap.capitulo < this.capituloActual;

      // Marco de capítulo
      this.agregarVista(
        this.add
          .rectangle(bx, yBase, anchoBloque, 68, 0x0e0a1a, esCapActual ? 0.94 : 0.72)
          .setStrokeStyle(
            esCapActual ? 2 : 1,
            esCapActual ? 0x00f0ff : esCapCompletado ? 0x00e676 : 0x334155,
            esCapActual ? 0.95 : 0.55
          )
      );

      this.agregarVista(
        this.add
          .text(bx, yBase - 21, `CAP. ${cap.capitulo} · ${cap.nombre}`, {
            fontFamily: "sans-serif",
            fontSize: "11px",
            fontStyle: "bold",
            color: esCapActual ? "#00f0ff" : esCapCompletado ? "#4ade80" : "#64748b",
            letterSpacing: 1,
          })
          .setOrigin(0.5)
      );

      const encs = cap.encuentros || [];
      const anchoNodo = Math.floor((anchoBloque - 20 - (encs.length - 1) * 6) / encs.length);
      const inicioNodoX = bx - (anchoBloque - 20) / 2 + anchoNodo / 2;

      encs.forEach((enc, idxEnc) => {
        const nx = inicioNodoX + idxEnc * (anchoNodo + 6);
        const ny = yBase + 10;
        const vencido =
          cap.capitulo < this.capituloActual ||
          (cap.capitulo === this.capituloActual && idxEnc < this.indiceEncuentro);
        const actual =
          cap.capitulo === this.capituloActual && idxEnc === this.indiceEncuentro;
        const rivalBase =
          CONFIG_JUEGO.RIVALES.find((r) => r.id === enc.rivalId) || CONFIG_JUEGO.RIVALES[0];

        let textoNodo = "";
        let colorTexto = "#64748b";
        let colorBorde = 0x334155;
        let colorFondo = 0x110c1f;

        if (vencido) {
          textoNodo = `${enc.etiqueta} ${rivalBase.nombre} ✓`;
          colorTexto = "#4ade80";
          colorBorde = 0x166534;
          colorFondo = 0x0a1f16;
        } else if (actual) {
          textoNodo = `${enc.etiqueta} ${rivalBase.nombre}`;
          colorTexto = rivalBase.colorHex || "#ffd600";
          colorBorde = rivalBase.colorPrimario || 0xffd600;
          colorFondo = 0x1b1230;
        } else {
          // Futuros en gris con "???"; el jefe se muestra como "JEFE ???" hasta Cap. 3
          if (rivalBase.esJefe) {
            textoNodo = this.capituloActual >= 3 ? `JEFE ${rivalBase.nombre}` : "JEFE ???";
          } else {
            textoNodo = `${enc.etiqueta} ???`;
          }
          colorTexto = "#64748b";
          colorBorde = 0x1e293b;
          colorFondo = 0x0d0917;
        }

        const caja = this.agregarVista(
          this.add
            .rectangle(nx, ny, anchoNodo, 28, colorFondo, vencido ? 0.65 : actual ? 0.96 : 0.6)
            .setStrokeStyle(actual ? 2 : 1, colorBorde, actual ? 1 : 0.7)
        );
        const txt = this.agregarVista(
          this.add
            .text(nx, ny, textoNodo, {
              fontFamily: "sans-serif",
              fontSize: encs.length >= 3 ? "10px" : "11px",
              fontStyle: "bold",
              color: colorTexto,
            })
            .setOrigin(0.5)
        );

        if (actual) {
          this.tweens.add({
            targets: [caja, txt],
            alpha: 0.48,
            duration: 550,
            yoyo: true,
            repeat: -1,
          });
        }
      });
    });
  }

  // ==========================================================================
  // VISTA 1: PRESENTACIÓN DE CAPÍTULO ("capitulo")
  // ==========================================================================
  construirVistaCapitulo() {
    const { ANCHO } = CONFIG_JUEGO;
    const cap = this.obtenerCapituloPorNumero(this.capituloActual);

    this.agregarVista(
      this.add
        .text(ANCHO / 2, 40, `CAPÍTULO ${cap.capitulo} · ${cap.nombre}`, {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "40px",
          color: "#ffffff",
          stroke: "#00f0ff",
          strokeThickness: 7,
        })
        .setOrigin(0.5)
    );

    this.agregarVista(
      this.add
        .text(ANCHO / 2, 76, cap.subtitulo || "Sector Cyber-Arena de Neo-Kyoto", {
          fontFamily: "sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffd600",
          letterSpacing: 1.5,
        })
        .setOrigin(0.5)
    );

    this.dibujarEscaleraAgrupada(132);

    // Panel de mecánica que enseña el capítulo
    const esCap2 = cap.capitulo === 2;
    const panelY = esCap2 ? 242 : 272;
    const panelH = esCap2 ? 104 : 146;

    this.agregarVista(
      this.add
        .rectangle(ANCHO / 2, panelY, 820, panelH, 0x0e0a1a, 0.94)
        .setStrokeStyle(2, 0x00f0ff, 0.85)
    );

    this.agregarVista(
      this.add
        .text(ANCHO / 2, panelY - panelH / 2 + 24, "OBJETIVO DE ENTRENAMIENTO DEL CAPÍTULO", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#00f0ff",
          letterSpacing: 1.5,
        })
        .setOrigin(0.5)
    );

    this.agregarVista(
      this.add
        .text(ANCHO / 2, panelY + 8, cap.mecanicaEnsena, {
          fontFamily: "sans-serif",
          fontSize: "18px",
          fontStyle: "bold",
          color: "#f8fafc",
          align: "center",
          wordWrap: { width: 760 },
          lineSpacing: 6,
        })
        .setOrigin(0.5)
    );

    // En Cap. 2: tarjeta destacada de NUEVA HABILIDAD: DASH (ya activa en Modo Arcade)
    if (esCap2) {
      const dashY = 366;
      this.agregarVista(
        this.add
          .rectangle(ANCHO / 2, dashY, 820, 114, 0x160d29, 0.96)
          .setStrokeStyle(2.5, 0xffd600, 0.95)
      );

      this.agregarVista(
        this.add
          .text(ANCHO / 2 - 380, dashY - 34, "⚡ NUEVA HABILIDAD: DASH", {
            fontFamily: "Impact, 'Arial Black', sans-serif",
            fontSize: "24px",
            color: "#ffd600",
          })
          .setOrigin(0, 0.5)
      );

      // Etiqueta de habilidad activa en Modo Arcade
      this.agregarVista(
        this.add
          .rectangle(ANCHO / 2 + 305, dashY - 34, 158, 26, 0x00e676, 0.2)
          .setStrokeStyle(1.5, 0x00e676, 0.95)
      );
      this.agregarVista(
        this.add
          .text(ANCHO / 2 + 305, dashY - 34, "ACTIVO EN ARCADE", {
            fontFamily: "sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#4ade80",
            letterSpacing: 1,
          })
          .setOrigin(0.5)
      );

      this.agregarVista(
        this.add
          .text(
            ANCHO / 2 - 380,
            dashY + 12,
            "Controles: doble toque rápido [A]/[D] (←/→) o [SHIFT] + dirección en el suelo.\nCruza al rival a corta distancia (≤140 px), con 60 ms de i-frames y 200 ms de recovery.",
            {
              fontFamily: "sans-serif",
              fontSize: "14px",
              color: "#e2e8f0",
              wordWrap: { width: 760 },
              lineSpacing: 5,
            }
          )
          .setOrigin(0, 0.5)
      );
    }

    // Botones inferiores
    const btnY = 478;
    const btnContinuar = this.agregarVista(
      this.add
        .rectangle(ANCHO / 2 - 145, btnY, 290, 48, 0x00f0ff, 0.94)
        .setStrokeStyle(2.5, 0xffffff, 0.9)
        .setInteractive({ useHandCursor: true })
    );
    this.agregarVista(
      this.add
        .text(ANCHO / 2 - 145, btnY, "IR AL VALLE DE COMBATE [ENTER]", {
          fontFamily: "sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#090514",
        })
        .setOrigin(0.5)
    );

    const btnMenu = this.agregarVista(
      this.add
        .rectangle(ANCHO / 2 + 165, btnY, 230, 48, 0x1e1b2e, 0.95)
        .setStrokeStyle(2, 0xff2a54, 0.9)
        .setInteractive({ useHandCursor: true })
    );
    this.agregarVista(
      this.add
        .text(ANCHO / 2 + 165, btnY, "MENÚ PRINCIPAL [ESC]", {
          fontFamily: "sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5)
    );

    const irAlValle = () => {
      SONIDO.uiConfirmar();
      this.mostrarVista("valle");
    };
    btnContinuar.on("pointerdown", irAlValle);
    btnMenu.on("pointerdown", () => this.volverAlMenu());

    this.input.keyboard.on("keydown-ENTER", irAlValle);
    this.input.keyboard.on("keydown-SPACE", irAlValle);
    this.input.keyboard.on("keydown-ESC", () => this.volverAlMenu());
  }

  // ==========================================================================
  // VISTA 2: VALLE ENTRE COMBATES ("valle")
  // ==========================================================================
  construirVistaValle() {
    const { ANCHO } = CONFIG_JUEGO;
    const info = obtenerEncuentroArcade(this.capituloActual, this.indiceEncuentro);
    const cap = info.capitulo;
    const rival = info.rival;

    // Encabezado + saldo de créditos
    const tituloSup = rival.esJefe
      ? "⚡ COMBATE FINAL — PROTOCOLO OMEGA ⚡"
      : `⚡ CAPÍTULO ${cap.capitulo}: ${cap.nombre} — SIGUIENTE RIVAL ⚡`;

    this.agregarVista(
      this.add
        .text(ANCHO / 2 - 75, 36, tituloSup, {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "28px",
          color: "#ffffff",
          stroke: rival.colorHex,
          strokeThickness: 5,
        })
        .setOrigin(0.5)
    );

    // Pill de créditos acumulados (arriba a la derecha)
    this.agregarVista(
      this.add
        .rectangle(ANCHO - 108, 36, 174, 34, 0x160d29, 0.95)
        .setStrokeStyle(2, 0xffd600, 0.95)
    );
    this.textoCreditosValle = this.agregarVista(
      this.add
        .text(ANCHO - 108, 36, `CRÉDITOS: ${PROGRESO.datos.creditos} CR`, {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5)
    );

    // Escalera agrupada de 3 capítulos
    this.dibujarEscaleraAgrupada(106);

    // Tarjeta del SIGUIENTE rival (izquierda/centro)
    const cardX = 342;
    const cardY = 294;
    const cardW = 620;
    const cardH = 248;

    this.agregarVista(
      this.add
        .rectangle(cardX, cardY, cardW, cardH, 0x0e0a1a, 0.95)
        .setStrokeStyle(2.5, rival.colorPrimario, 0.92)
    );

    // Silueta procedural del rival
    const silueta = this.agregarVista(this.crearSiluetaRival(cardX - 210, cardY + 86, rival));
    this.tweens.add({
      targets: silueta,
      y: cardY + 80,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    const infoX = cardX - 115;
    const etiquetaRitmo =
      rival.rolRitmo === "VALLE" && cap.capitulo === 2 ? " · VALLE DE PRÁCTICA" : "";
    this.agregarVista(
      this.add
        .text(infoX, cardY - 94, `${rival.nombre}  [${rival.etiqueta}]`, {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "34px",
          color: "#ffffff",
          stroke: rival.colorHex,
          strokeThickness: 5,
        })
        .setOrigin(0, 0.5)
    );

    const confDif = CONFIG_JUEGO.DIFICULTADES[rival.dificultad] || CONFIG_JUEGO.DIFICULTADES.normal;
    this.agregarVista(
      this.add
        .text(
          infoX,
          cardY - 56,
          `ARQUETIPO: ${rival.arquetipo}  |  HP: ${rival.hp}  |  IA: ${confDif.nombre}${etiquetaRitmo}`,
          {
            fontFamily: "sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ffd600",
          }
        )
        .setOrigin(0, 0.5)
    );

    // Frase de entrada del rival
    this.agregarVista(
      this.add
        .text(infoX, cardY - 34, rival.fraseEntrada, {
          fontFamily: "sans-serif",
          fontSize: "14px",
          fontStyle: "italic",
          color: "#cbd5e1",
          wordWrap: { width: 405 },
          lineSpacing: 4,
        })
        .setOrigin(0, 0)
    );

    // Caja de "QUÉ EXIGE" en una línea (pista justa desde balance.json)
    this.agregarVista(
      this.add
        .rectangle(infoX + 202, cardY + 64, 404, 64, 0x161029, 0.96)
        .setStrokeStyle(1.5, 0x00f0ff, 0.85)
    );
    this.agregarVista(
      this.add
        .text(infoX + 12, cardY + 42, "QUÉ EXIGE:", {
          fontFamily: "sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#00f0ff",
          letterSpacing: 1,
        })
        .setOrigin(0, 0.5)
    );
    this.agregarVista(
      this.add
        .text(infoX + 12, cardY + 62, rival.queExige || "Lee sus ataques y castiga su recovery.", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#f8fafc",
          wordWrap: { width: 382 },
          lineSpacing: 3,
        })
        .setOrigin(0, 0.5)
    );

    // Panel derecho: Tienda interactiva [1–4] del Cyber-Dojo (bloqueada en CORRIDA PURA)
    this.construirTiendaValle(796, cardY, 264, cardH);

    // Botones inferiores (+ botón opcional SOMBRA-KAI en Cap. 1 cuando ya tienes DASH permanente)
    const mostrarSombra = puedeDesafiarSombraKai(
      this.capituloActual,
      Boolean(PROGRESO.datos.habilidades && PROGRESO.datos.habilidades.dash)
    );
    const btnY = 478;
    const btnPelear = this.agregarVista(
      this.add
        .rectangle(mostrarSombra ? 148 : ANCHO / 2 - 210, btnY, mostrarSombra ? 236 : 270, 48, rival.colorPrimario, 0.94)
        .setStrokeStyle(2.5, 0xffffff, 0.9)
        .setInteractive({ useHandCursor: true })
    );
    this.agregarVista(
      this.add
        .text(mostrarSombra ? 148 : ANCHO / 2 - 210, btnY, "¡COMENZAR DUELO! [ENTER]", {
          fontFamily: "sans-serif",
          fontSize: mostrarSombra ? "13px" : "15px",
          fontStyle: "bold",
          color: "#090514",
        })
        .setOrigin(0.5)
    );

    if (mostrarSombra) {
      const yaEncontradoSombra = PROGRESO.tieneSecreto("sec_sombra_kai");
      const palInv = invertirColorHex(PROGRESO.obtenerPaletaKAIActual().primario);
      const colInvNum = hexANumero(palInv, 0xff2a85);
      const btnSombra = this.agregarVista(
        this.add
          .rectangle(402, btnY, 246, 48, 0x1a0c2e, 0.96)
          .setStrokeStyle(2.5, colInvNum, 0.98)
          .setInteractive({ useHandCursor: true })
      );
      this.agregarVista(
        this.add
          .text(
            402,
            btnY,
            yaEncontradoSombra ? "⚡ REVANCHA: SOMBRA-KAI [X]" : "⚡ DUELO SECRETO: ??? [X]",
            {
              fontFamily: "sans-serif",
              fontSize: "12px",
              fontStyle: "bold",
              color: palInv,
            }
          )
          .setOrigin(0.5)
      );
      btnSombra.on("pointerdown", () => this.lanzarDueloSombraKai());
      this.input.keyboard.on("keydown-X", () => this.lanzarDueloSombraKai());
    }

    const btnCap = this.agregarVista(
      this.add
        .rectangle(mostrarSombra ? 634 : ANCHO / 2 + 52, btnY, mostrarSombra ? 190 : 210, 48, 0x161029, 0.95)
        .setStrokeStyle(2, 0x00f0ff, 0.85)
        .setInteractive({ useHandCursor: true })
    );
    this.agregarVista(
      this.add
        .text(mostrarSombra ? 634 : ANCHO / 2 + 52, btnY, "VER CAPÍTULO [C]", {
          fontFamily: "sans-serif",
          fontSize: mostrarSombra ? "13px" : "14px",
          fontStyle: "bold",
          color: "#00f0ff",
        })
        .setOrigin(0.5)
    );

    const btnMenu = this.agregarVista(
      this.add
        .rectangle(mostrarSombra ? 828 : ANCHO / 2 + 275, btnY, mostrarSombra ? 168 : 195, 48, 0x1e1b2e, 0.95)
        .setStrokeStyle(2, 0xff2a54, 0.9)
        .setInteractive({ useHandCursor: true })
    );
    this.agregarVista(
      this.add
        .text(mostrarSombra ? 828 : ANCHO / 2 + 275, btnY, "MENÚ [ESC]", {
          fontFamily: "sans-serif",
          fontSize: mostrarSombra ? "13px" : "14px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5)
    );

    const verCapitulo = () => {
      SONIDO.uiMover();
      this.mostrarVista("capitulo");
    };

    btnPelear.on("pointerdown", () => this.lanzarDuelo());
    btnCap.on("pointerdown", verCapitulo);
    btnMenu.on("pointerdown", () => this.volverAlMenu());

    this.input.keyboard.on("keydown-ENTER", () => this.lanzarDuelo());
    this.input.keyboard.on("keydown-SPACE", () => this.lanzarDuelo());
    this.input.keyboard.on("keydown-C", verCapitulo);
    this.input.keyboard.on("keydown-ESC", () => this.volverAlMenu());
    this.input.keyboard.on("keydown-ONE", () => this.intentarCompraTienda(0));
    this.input.keyboard.on("keydown-TWO", () => this.intentarCompraTienda(1));
    this.input.keyboard.on("keydown-THREE", () => this.intentarCompraTienda(2));
    this.input.keyboard.on("keydown-FOUR", () => this.intentarCompraTienda(3));
  }

  construirTiendaValle(shopX, cardY, shopW, shopH) {
    const usaMejoras = !PROGRESO.datos.corrida || PROGRESO.datos.corrida.usaMejoras !== false;
    const confMej =
      (CONFIG_JUEGO.economia && CONFIG_JUEGO.economia.mejoras) ||
      BALANCE_POR_DEFECTO.economia.mejoras;
    const confRec =
      (CONFIG_JUEGO.economia &&
        CONFIG_JUEGO.economia.consumibles &&
        CONFIG_JUEGO.economia.consumibles.recargaTactica) ||
      BALANCE_POR_DEFECTO.economia.consumibles.recargaTactica;

    this.agregarVista(
      this.add
        .rectangle(shopX, cardY, shopW, shopH, 0x110c1f, 0.94)
        .setStrokeStyle(1.8, usaMejoras ? 0xffd600 : 0x00e676, usaMejoras ? 0.8 : 0.7)
    );

    this.agregarVista(
      this.add
        .text(
          shopX,
          cardY - 107,
          usaMejoras ? "TIENDA CYBER-DOJO [1–4]" : "TIENDA · CORRIDA PURA",
          {
            fontFamily: "Impact, 'Arial Black', sans-serif",
            fontSize: "17px",
            color: usaMejoras ? "#ffd600" : "#4ade80",
          }
        )
        .setOrigin(0.5)
    );

    // Emisor ligero para celebración al comprar (registrado en objetosVista -> destruido al salir)
    this.emisorCompraTienda = this.agregarVista(
      this.add
        .particles(0, 0, "tex_particula", {
          speed: { min: 45, max: 145 },
          angle: { min: 0, max: 360 },
          scale: { start: 0.75, end: 0 },
          alpha: { start: 1, end: 0 },
          tint: [0xffd600, 0x00e676, 0x00f0ff],
          lifespan: 420,
          blendMode: "ADD",
          emitting: false,
        })
        .setDepth(15)
    );

    const definiciones = [
      {
        tecla: "1",
        tipo: "mejora",
        rama: "vida",
        nombre: "Blindaje Cian",
        efecto: `+${confMej.vidaPorNivel || 10} HP máx.`,
      },
      {
        tecla: "2",
        tipo: "mejora",
        rama: "dano",
        nombre: "Servos de Pulso",
        efecto: `+${Math.round((confMej.danoPctPorNivel || 0.08) * 100)}% daño`,
      },
      {
        tecla: "3",
        tipo: "mejora",
        rama: "energia",
        nombre: "Núcleo Fotónico",
        efecto: `+${Math.round((confMej.energiaPctPorNivel || 0.1) * 100)}% energía`,
      },
      {
        tecla: "4",
        tipo: "consumible",
        rama: "recarga",
        nombre: "Recarga Táctica",
        efecto: `${Math.round((confRec.energiaInicialPct || 0.5) * 100)}% energ. inicio`,
      },
    ];

    this.tarjetasTienda = [];
    const baseY = cardY - 64;
    const pasoY = 47;

    definiciones.forEach((def, idx) => {
      const y = baseY + idx * pasoY;
      const cont = this.agregarVista(this.add.container(shopX, y));
      const caja = this.add
        .rectangle(0, 0, shopW - 18, 41, usaMejoras ? 0x18112b : 0x0e141a, usaMejoras ? 0.96 : 0.7)
        .setStrokeStyle(1.5, usaMejoras ? 0x334155 : 0x1e293b, 0.95)
        .setInteractive({ useHandCursor: true });

      const txtTitulo = this.add
        .text(-shopW / 2 + 16, -9, `[${def.tecla}] ${def.nombre}`, {
          fontFamily: "sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: usaMejoras ? "#f8fafc" : "#64748b",
        })
        .setOrigin(0, 0.5);

      const txtSub = this.add
        .text(-shopW / 2 + 16, 9, "", {
          fontFamily: "sans-serif",
          fontSize: "10px",
          color: usaMejoras ? "#94a3b8" : "#475569",
        })
        .setOrigin(0, 0.5);

      const txtPrecio = this.add
        .text(shopW / 2 - 16, 0, "", {
          fontFamily: "monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(1, 0.5);

      cont.add([caja, txtTitulo, txtSub, txtPrecio]);
      caja.on("pointerdown", () => this.intentarCompraTienda(idx));

      this.tarjetasTienda.push({
        def,
        cont,
        caja,
        txtTitulo,
        txtSub,
        txtPrecio,
        baseX: shopX,
        baseY: y,
      });
    });

    // Pie del panel: bloqueo explícito en CORRIDA PURA o bono del último duelo
    if (!usaMejoras) {
      this.agregarVista(
        this.add
          .rectangle(shopX, cardY + 109, shopW - 22, 20, 0x0a1f16, 0.95)
          .setStrokeStyle(1, 0x00e676, 0.9)
      );
      this.agregarVista(
        this.add
          .text(shopX, cardY + 109, "CORRIDA PURA · TIENDA BLOQUEADA", {
            fontFamily: "monospace",
            fontSize: "10px",
            fontStyle: "bold",
            color: "#4ade80",
          })
          .setOrigin(0.5)
      );
    } else if (this.creditosEncuentro && this.creditosEncuentro.ganados > 0) {
      const textoBonus = this.creditosEncuentro.creditosPerfect
        ? `ÚLTIMO DUELO: +${this.creditosEncuentro.ganados} CR (¡PERFECT!)`
        : `ÚLTIMO DUELO: +${this.creditosEncuentro.ganados} CR`;
      this.agregarVista(
        this.add
          .text(shopX, cardY + 109, textoBonus, {
            fontFamily: "sans-serif",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#00e676",
          })
          .setOrigin(0.5)
      );
    }

    this.refrescarTarjetasTienda();
  }

  refrescarTarjetasTienda() {
    if (!Array.isArray(this.tarjetasTienda)) return;
    const usaMejoras = !PROGRESO.datos.corrida || PROGRESO.datos.corrida.usaMejoras !== false;
    const confMej =
      (CONFIG_JUEGO.economia && CONFIG_JUEGO.economia.mejoras) ||
      BALANCE_POR_DEFECTO.economia.mejoras;
    const confRec =
      (CONFIG_JUEGO.economia &&
        CONFIG_JUEGO.economia.consumibles &&
        CONFIG_JUEGO.economia.consumibles.recargaTactica) ||
      BALANCE_POR_DEFECTO.economia.consumibles.recargaTactica;
    const nivelMax = confMej.nivelMax || 3;
    const cr = PROGRESO.datos.creditos || 0;

    if (this.textoCreditosValle) {
      this.textoCreditosValle.setText(`CRÉDITOS: ${cr} CR`);
    }

    this.tarjetasTienda.forEach((item) => {
      const { def, caja, txtSub, txtPrecio } = item;
      if (def.tipo === "mejora") {
        const nv = (PROGRESO.datos.mejoras && PROGRESO.datos.mejoras[def.rama]) || 0;
        const coste = PROGRESO.obtenerCosteMejora(nv);
        txtSub.setText(nv >= nivelMax ? `Nv. ${nv}/${nivelMax} · MÁXIMO` : `Nv. ${nv}/${nivelMax} · ${def.efecto}`);
        if (!usaMejoras) {
          txtPrecio.setText("PURA").setColor("#4ade80");
          caja.setStrokeStyle(1.2, 0x1e293b, 0.8);
        } else if (coste === null) {
          txtPrecio.setText("MÁX ✓").setColor("#00e676");
          caja.setStrokeStyle(1.5, 0x00e676, 0.75);
        } else {
          const alcanza = cr >= coste;
          txtPrecio.setText(`${coste} CR`).setColor(alcanza ? "#ffd600" : "#94a3b8");
          caja.setStrokeStyle(1.5, alcanza ? 0x00f0ff : 0x334155, alcanza ? 0.9 : 0.7);
        }
      } else {
        const activa = Boolean(PROGRESO.datos.corrida && PROGRESO.datos.corrida.recargaTactica);
        const coste = confRec.coste || 60;
        txtSub.setText(activa ? "Lista para el próximo duelo" : `${def.efecto} (1 uso)`);
        if (!usaMejoras) {
          txtPrecio.setText("PURA").setColor("#4ade80");
          caja.setStrokeStyle(1.2, 0x1e293b, 0.8);
        } else if (activa) {
          txtPrecio.setText("ACTIVA ✓").setColor("#00e676");
          caja.setStrokeStyle(1.5, 0x00e676, 0.85);
        } else {
          const alcanza = cr >= coste;
          txtPrecio.setText(`${coste} CR`).setColor(alcanza ? "#ffd600" : "#94a3b8");
          caja.setStrokeStyle(1.5, alcanza ? 0x00f0ff : 0x334155, alcanza ? 0.9 : 0.7);
        }
      }
    });
  }

  intentarCompraTienda(idx) {
    if (this.enTransicion || this.vistaActual !== "valle" || !this.tarjetasTienda) return;
    const item = this.tarjetasTienda[idx];
    if (!item) return;

    const res =
      item.def.tipo === "mejora"
        ? PROGRESO.comprarMejora(item.def.rama)
        : PROGRESO.comprarRecargaTactica();

    if (res.ok) {
      SONIDO.comprarMejora();
      this.refrescarTarjetasTienda();
      item.caja.setStrokeStyle(2.5, 0x00e676, 1);
      if (this.emisorCompraTienda) {
        this.emisorCompraTienda.explode(16, item.baseX, item.baseY);
      }
      this.tweens.killTweensOf(item.cont);
      item.cont.setPosition(item.baseX, item.baseY).setScale(1);
      this.tweens.add({
        targets: item.cont,
        scaleX: 1.07,
        scaleY: 1.07,
        duration: 130,
        yoyo: true,
        ease: "Back.easeOut",
      });
    } else {
      SONIDO.uiError();
      item.txtPrecio.setColor("#ff2a54");
      item.caja.setStrokeStyle(2, 0xff2a54, 1);
      this.tweens.killTweensOf(item.cont);
      item.cont.setPosition(item.baseX, item.baseY);
      this.tweens.add({
        targets: item.cont,
        x: item.baseX + 6,
        duration: 45,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          item.cont.x = item.baseX;
        },
      });
      this.time.delayedCall(350, () => {
        if (this.vistaActual === "valle") {
          this.refrescarTarjetasTienda();
        }
      });
    }
  }

  // ==========================================================================
  // VISTA 3: CELEBRACIÓN DE CAPÍTULO ("celebracion")
  // Mínimo 1500 ms antes de aceptar ENTER; partículas destruidas al salir.
  // ==========================================================================
  construirVistaCelebracion() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const cap =
      this.capituloCompletado || this.obtenerCapituloPorNumero(Math.max(1, this.capituloActual));
    const res = this.resultadoCapitulo || {
      bono: cap.bonoCreditos || 0,
      habilidadNueva: cap.desbloqueaHabilidad || null,
      haySiguienteCapitulo: cap.capitulo < CONFIG_JUEGO.CAPITULOS.length,
    };

    this.puedeContinuarCelebracion = false;
    SONIDO.fanfarriaVictoria();

    // Partículas neón registradas en objetosVista para destruirse al salir
    const chispas = this.agregarVista(
      this.add
        .particles(0, 0, "tex_particula", {
          x: { min: 100, max: ANCHO - 100 },
          y: { min: 80, max: ALTO - 120 },
          speed: { min: 90, max: 260 },
          angle: { min: 0, max: 360 },
          scale: { start: 1.0, end: 0 },
          alpha: { start: 1, end: 0 },
          tint: [0x00f0ff, 0xffd600, 0x00e676, 0xff2a54],
          lifespan: 950,
          blendMode: "ADD",
          emitting: false,
        })
        .setDepth(5)
    );
    chispas.explode(56, ANCHO / 2, 160);

    const titulo = this.agregarVista(
      this.add
        .text(ANCHO / 2, 92, `¡CAPÍTULO ${cap.capitulo} COMPLETADO!`, {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "52px",
          color: "#ffffff",
          stroke: "#ffd600",
          strokeThickness: 8,
        })
        .setOrigin(0.5)
        .setScale(0.4)
    );

    this.tweens.add({
      targets: titulo,
      scaleX: 1,
      scaleY: 1,
      duration: 380,
      ease: "Back.easeOut",
    });

    this.agregarVista(
      this.add
        .text(ANCHO / 2, 146, `${cap.nombre} — ${cap.subtitulo || "Sector despejado"}`, {
          fontFamily: "sans-serif",
          fontSize: "17px",
          fontStyle: "bold",
          color: "#00f0ff",
          letterSpacing: 1.5,
        })
        .setOrigin(0.5)
    );

    // Panel de recompensas
    const panelY = res.habilidadNueva ? 240 : 276;
    this.agregarVista(
      this.add
        .rectangle(ANCHO / 2, panelY, 640, 120, 0x0e0a1a, 0.94)
        .setStrokeStyle(2.5, 0x00e676, 0.9)
    );

    const crDuelo = (this.creditosEncuentro && this.creditosEncuentro.ganados) || 0;
    const textoDesglose =
      crDuelo > 0
        ? `Victoria del duelo: +${crDuelo} CR   |   Bono de Capítulo: +${res.bono} CR`
        : `Bono de Capítulo completado: +${res.bono} CR`;

    this.agregarVista(
      this.add
        .text(ANCHO / 2, panelY - 24, textoDesglose, {
          fontFamily: "sans-serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#4ade80",
        })
        .setOrigin(0.5)
    );

    this.agregarVista(
      this.add
        .text(ANCHO / 2, panelY + 20, `SALDO TOTAL: ${PROGRESO.datos.creditos} CR`, {
          fontFamily: "Impact, 'Arial Black', sans-serif",
          fontSize: "30px",
          color: "#ffd600",
        })
        .setOrigin(0.5)
    );

    // Tarjeta de desbloqueo de habilidad (Cap. 1 -> DASH)
    if (res.habilidadNueva) {
      const habY = 368;
      this.agregarVista(
        this.add
          .rectangle(ANCHO / 2, habY, 640, 92, 0x1a1030, 0.96)
          .setStrokeStyle(2.5, 0xffd600, 0.95)
      );
      this.agregarVista(
        this.add
          .text(ANCHO / 2, habY - 18, `⚡ NUEVA HABILIDAD: ${String(res.habilidadNueva).toUpperCase()}`, {
            fontFamily: "Impact, 'Arial Black', sans-serif",
            fontSize: "26px",
            color: "#ffd600",
          })
          .setOrigin(0.5)
      );
      this.agregarVista(
        this.add
          .text(
            ANCHO / 2,
            habY + 18,
            "¡Activa en Modo Arcade! Doble toque [A]/[D] (←/→) o [SHIFT] + dirección",
            {
              fontFamily: "sans-serif",
              fontSize: "13px",
              fontStyle: "bold",
              color: "#e2e8f0",
            }
          )
          .setOrigin(0.5)
      );
    }

    // Botón bloqueado por mínimo 1500 ms para evitar saltos accidentales
    const btnY = 472;
    const btnContinuar = this.agregarVista(
      this.add
        .rectangle(ANCHO / 2, btnY, 360, 50, 0x334155, 0.7)
        .setStrokeStyle(2, 0x64748b, 0.8)
    );
    const textoBtn = this.agregarVista(
      this.add
        .text(ANCHO / 2, btnY, "REGISTRANDO PROGRESO...", {
          fontFamily: "sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#94a3b8",
        })
        .setOrigin(0.5)
    );

    const avanzar = () => {
      if (!this.puedeContinuarCelebracion || this.enTransicion) return;
      SONIDO.uiConfirmar();
      if (res.haySiguienteCapitulo) {
        this.capituloActual = PROGRESO.datos.capituloActual;
        this.indiceEncuentro = PROGRESO.datos.indiceEncuentro;
        this.capituloCompletado = null;
        this.resultadoCapitulo = null;
        this.mostrarVista("capitulo");
      } else {
        this.enTransicion = true;
        transicionarAEscena(
          this,
          "ResultScene",
          {
            modo: "arcade",
            victoria: true,
            victoriaArcade: true,
            capituloActual: cap.capitulo,
            indiceEncuentro: (cap.encuentros || []).length - 1,
            roundsJugador: 2,
            roundsCPU: 0,
            estadisticas: Object.assign({}, PROGRESO.datos.estadisticasArcade),
            historialArcade: PROGRESO.datos.historialArcade.slice(),
            dificultad: "dificil",
          },
          380
        );
      }
    };

    // Desbloqueo tras 1500 ms mínimos
    this.time.delayedCall(1500, () => {
      this.puedeContinuarCelebracion = true;
      btnContinuar
        .setFillStyle(0x00f0ff, 0.94)
        .setStrokeStyle(2.5, 0xffffff, 0.95)
        .setInteractive({ useHandCursor: true });
      textoBtn
        .setText(
          res.haySiguienteCapitulo
            ? `CONTINUAR AL CAPÍTULO ${PROGRESO.datos.capituloActual} [ENTER]`
            : "VER RESULTADOS FINALES [ENTER]"
        )
        .setColor("#090514");
      btnContinuar.on("pointerdown", avanzar);
    });

    this.input.keyboard.on("keydown-ENTER", avanzar);
    this.input.keyboard.on("keydown-SPACE", avanzar);
  }

  crearSiluetaRival(x, y, rival) {
    const c1 = rival.colorPrimario;
    const c2 = rival.colorSecundario;
    const cont = this.add.container(x, y);
    cont.scaleX = 1.25 * (rival.escalaX || 1);
    cont.scaleY = 1.25 * (rival.escalaY || 1);

    const g = this.add.graphics();
    g.fillStyle(c1, 0.16);
    g.fillEllipse(0, -56, 74, 124);
    g.fillStyle(0x121526, 1);
    g.lineStyle(2, c2, 0.9);
    g.fillRoundedRect(-14, -44, 13, 42, 4);
    g.strokeRoundedRect(-14, -44, 13, 42, 4);
    g.lineStyle(2.5, c1, 1);
    g.fillRoundedRect(2, -44, 13, 42, 4);
    g.strokeRoundedRect(2, -44, 13, 42, 4);
    g.fillRoundedRect(-16, -92, 32, 48, 6);
    g.strokeRoundedRect(-16, -92, 32, 48, 6);
    g.fillStyle(c1, 1);
    g.fillCircle(0, -76, 4.5);
    g.fillStyle(c2, 1);
    g.fillRect(-16, -56, 32, 5);
    g.fillStyle(0x161b30, 1);
    g.lineStyle(2.5, c1, 1);
    g.fillRoundedRect(10, -84, 12, 28, 4);
    g.strokeRoundedRect(10, -84, 12, 28, 4);
    g.fillStyle(c1, 0.9);
    g.fillTriangle(-10, -106, -30, -112, -25, -100);
    g.fillStyle(0x161b30, 1);
    g.fillRoundedRect(-12, -115, 24, 24, 7);
    g.strokeRoundedRect(-12, -115, 24, 24, 7);
    g.fillStyle(c1, 1);
    g.fillRoundedRect(1, -108, 10, 6, 2);
    g.fillStyle(0xffffff, 0.9);
    g.fillRect(3, -107, 6, 2);

    cont.add(g);
    return cont;
  }

  lanzarDuelo() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();
    SONIDO.detenerMusica(260);

    transicionarAEscena(
      this,
      "FightScene",
      {
        modo: "arcade",
        capituloActual: this.capituloActual,
        indiceEncuentro: this.indiceEncuentro,
      },
      320
    );
  }

  lanzarDueloSombraKai() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();
    SONIDO.detenerMusica(260);

    transicionarAEscena(
      this,
      "FightScene",
      {
        modo: "arcade",
        esDueloSecreto: true,
        capituloActual: this.capituloActual,
        indiceEncuentro: this.indiceEncuentro,
      },
      320
    );
  }

  volverAlMenu() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiMover();
    transicionarAEscena(this, "MenuScene", {}, 300);
  }
}

/**
 * Evalúa si el jugador pidió un Dash horizontal:
 * - Doble toque de la MISMA dirección (A/← o D/→) dentro de ventanaMs (220 ms).
 *   Alternar A y D con normalidad NUNCA dispara un dash accidental.
 * - Alternativa: Shift + dirección activa.
 */
function evaluarEntradaDashJugador(memoriaToque, ev, ventanaMs) {
  const { izqAbajo, derAbajo, shiftAbajo, toqueIzq, toqueDer, toqueShift, ahoraMs } = ev;

  if (izqAbajo !== derAbajo && ((shiftAbajo && (toqueIzq || toqueDer)) || toqueShift)) {
    memoriaToque.dir = 0;
    memoriaToque.tiempoMs = -99999;
    return izqAbajo ? -1 : 1;
  }

  if (toqueIzq && !toqueDer) {
    if (memoriaToque.dir === -1 && ahoraMs - memoriaToque.tiempoMs <= ventanaMs) {
      memoriaToque.dir = 0;
      memoriaToque.tiempoMs = -99999;
      return -1;
    }
    memoriaToque.dir = -1;
    memoriaToque.tiempoMs = ahoraMs;
    return 0;
  }

  if (toqueDer && !toqueIzq) {
    if (memoriaToque.dir === 1 && ahoraMs - memoriaToque.tiempoMs <= ventanaMs) {
      memoriaToque.dir = 0;
      memoriaToque.tiempoMs = -99999;
      return 1;
    }
    memoriaToque.dir = 1;
    memoriaToque.tiempoMs = ahoraMs;
    return 0;
  }

  return 0;
}

/**
 * Decide si aparece el letrero anómalo de observación en un round del Modo Arcade:
 * - Solo en Arcade y si aún no fue encontrado.
 * - Probabilidad configurable (35 % por round) y GARANTIZADO como muy tarde en el
 *   último round del último combate del Cap. 2 si todavía no salió en esta corrida.
 */
function debeAparecerLetreroObservacion(params) {
  const {
    modo,
    capituloActual,
    esUltimoDelCapitulo,
    roundActual,
    roundsParaGanar,
    letreroMostradoCap2,
    yaEncontrado,
    probabilidad,
    azar,
  } = params;

  if (modo !== "arcade" || yaEncontrado) return false;
  if (
    capituloActual === 2 &&
    !letreroMostradoCap2 &&
    esUltimoDelCapitulo &&
    roundActual >= roundsParaGanar
  ) {
    return true;
  }
  return azar < (typeof probabilidad === "number" ? probabilidad : 0.35);
}

function puedeDesafiarSombraKai(capituloActual, tieneDash) {
  return capituloActual === 1 && Boolean(tieneDash);
}

function construirRivalSombraKai(paletaKAI) {
  const base = clonarProfundo(CONFIG_JUEGO.rivalSecreto || BALANCE_POR_DEFECTO.rivalSecreto);
  const pal = paletaKAI || { primario: "#00f0ff", secundario: "#0066ff" };
  const hexPrimInv = invertirColorHex(pal.primario);
  const hexSecInv = invertirColorHex(pal.secundario);
  const prop = base.proporciones || {};
  return {
    ...base,
    esSecreto: true,
    dificultad: base.perfilIA || "normal",
    colores: { primario: hexPrimInv, secundario: hexSecInv },
    colorHex: hexPrimInv,
    colorPrimario: hexANumero(hexPrimInv, 0xff0f00),
    colorSecundario: hexANumero(hexSecInv, 0xff9900),
    escalaX: prop.escalaX || 1,
    escalaY: prop.escalaY || 1,
    rasgos: base.rasgos || { factorVelocidad: 1, factorRecovery: 1, factorVida: 1 },
  };
}

// ============================================================================
// 6. ESCENA 2: LA PELEA (FightScene)
// ============================================================================
class FightScene extends Phaser.Scene {
  constructor() {
    super("FightScene");
  }

  init(data) {
    this.modo = (data && data.modo) || "libre";
    this.esDueloSecreto = Boolean(data && data.esDueloSecreto);
    this.capituloActual =
      data && typeof data.capituloActual === "number"
        ? data.capituloActual
        : PROGRESO.datos.capituloActual || 1;
    this.indiceEncuentro =
      data && typeof data.indiceEncuentro === "number"
        ? data.indiceEncuentro
        : PROGRESO.datos.indiceEncuentro || 0;
    this.encuentroInfo =
      this.modo === "arcade" && !this.esDueloSecreto
        ? obtenerEncuentroArcade(this.capituloActual, this.indiceEncuentro)
        : null;
    this.rivalConfig = this.esDueloSecreto
      ? construirRivalSombraKai(PROGRESO.obtenerPaletaKAIActual())
      : this.encuentroInfo
      ? this.encuentroInfo.rival
      : null;
    this.estadisticasArcade =
      (data && data.estadisticasArcade) || Object.assign({}, PROGRESO.datos.estadisticasArcade);
    this.historialArcade =
      (data && data.historialArcade) || PROGRESO.datos.historialArcade.slice();

    const claveDif = this.rivalConfig
      ? this.rivalConfig.dificultad
      : (data && data.dificultad) || "normal";
    this.confDificultad = CONFIG_JUEGO.DIFICULTADES[claveDif] || CONFIG_JUEGO.DIFICULTADES.normal;
    this.tiempoCombateMs = 0;

    // Estado general de la partida (roundsParaGanar por rival en Arcade o global en Libre)
    this.roundsParaGanar =
      (this.rivalConfig && this.rivalConfig.roundsParaGanar) || CONFIG_JUEGO.ROUNDS_PARA_GANAR;
    this.roundActual = 1;
    this.roundsJugador = 0;
    this.roundsCPU = 0;

    // Estadísticas acumuladas para ResultScene
    this.estadisticas = {
      golpesJugador: 0,
      golpesCPU: 0,
      golpesBloqueadosJugador: 0,
      especialesJugador: 0,
      danoJugador: 0,
      danoCPU: 0,
      comboMaxJugador: 0,
    };

    // Control de estado del round (tiempoRoundSeg por encuentro o TIEMPO_ROUND global en Libre)
    this.tiempoRoundActual =
      (this.rivalConfig && this.rivalConfig.tiempoRoundSeg) || CONFIG_JUEGO.TIEMPO_ROUND;
    this.estadoRound = "intro"; // 'intro' | 'fighting' | 'round_over'
    this.tiempoRestante = this.tiempoRoundActual;
    this.acumuladorSegundo = 0;
    this.hitStopMs = 0;
    this.camaraLentaMs = 0;
    this.transicionFase2Ms = 0;
    this.pausado = false;
    this.debugHitboxes = Boolean(CONFIG_JUEGO.DEBUG_HITBOXES);

    // Vida fantasma para el HUD
    this.vidaFantasmaJugador = this.jugador ? this.jugador.vidaMax : CONFIG_JUEGO.VIDA_MAX;
    this.vidaFantasmaCPU = this.cpu ? this.cpu.vidaMax : CONFIG_JUEGO.VIDA_MAX;

    // Contadores de combo
    this.comboJugador = { conteo: 0, timerMs: 0 };
    this.comboCPU = { conteo: 0, timerMs: 0 };

    // Máquina de estados finitos (FSM) explícita de la IA:
    // IDLE -> APROXIMAR -> TELEGRAPH -> ATTACK -> RECOVER
    this.iaEstado = "IDLE";
    this.iaAccionIdle = "esperar";
    this.iaTimerDecision = 0;
    this.iaCadenaPendiente = null;
    this.iaEspecialDoblePendiente = false;
    this.iaTimerEspecialDobleMs = 0;
    this.memoriaDobleToqueDash = { dir: 0, tiempoMs: -99999 };
    this.fantasmasDash = [];
    this.letreroAnomalo = null;
    this.secretosPendientesFinRound = [];
  }

  create() {
    window.focus();
    this.input.on("pointerdown", () => {
      window.focus();
      SONIDO.iniciar();
    });

    this.events.once("shutdown", () => {
      if (this.input && this.input.keyboard) {
        this.input.keyboard.removeAllListeners();
      }
      if (this.time) {
        this.time.removeAllEvents();
      }
      if (this.tweens) {
        this.tweens.killAll();
      }
      if (this.physics && this.physics.world) {
        this.physics.world.timeScale = 1;
        this.physics.world.resume();
      }
      this.limpiarDronSoporte();
      this.limpiarFantasmasDash();
      this.limpiarLetreroAnomalo();
      SONIDO.restaurarEfectosMusica();
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(320, 0, 0, 0);

    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("combate", 350);

    // 1. Escenario multicapa con elementos animados
    this.crearEscenario();

    // Aplicar gravedad actual cargada desde balance.json
    this.physics.world.gravity.y = CONFIG_JUEGO.GRAVEDAD;

    // 2. Plataforma de suelo física estática (borde superior exactamente en SUELO_Y)
    this.sueloFisico = this.add.rectangle(
      CONFIG_JUEGO.ANCHO / 2,
      CONFIG_JUEGO.SUELO_Y + 24,
      CONFIG_JUEGO.ANCHO,
      48,
      0x000000,
      0
    );
    this.physics.add.existing(this.sueloFisico, true);

    // 3. Crear ambos luchadores (reutilizando la clase Fighter; mejoras solo en Arcade con usaMejoras)
    const modsJugador = PROGRESO.obtenerModificadoresJugador(this.modo);
    const paletaKAI = PROGRESO.obtenerPaletaKAIActual();
    this.energiaInicialJugador = modsJugador.energiaInicial || 0;
    this.jugador = new Fighter(this, {
      x: 250,
      y: CONFIG_JUEGO.SUELO_Y,
      nombre: "KAI (TÚ)",
      esCPU: false,
      colorPrimario: paletaKAI.primarioNum,
      colorSecundario: paletaKAI.secundarioNum,
      vidaMax: modsJugador.vidaMax,
      factorDanoJugador: modsJugador.factorDano,
      factorEnergiaJugador: modsJugador.factorEnergia,
      direccionInicial: 1,
    });
    this.vidaFantasmaJugador = this.jugador.vidaMax;

    const rival = this.rivalConfig;
    const vidaMaxCPU =
      rival && typeof rival.hp === "number"
        ? rival.hp
        : rival
        ? Math.round(CONFIG_JUEGO.VIDA_MAX * (rival.rasgos.factorVida || 1))
        : CONFIG_JUEGO.VIDA_MAX;

    const telegraphCPU =
      rival && typeof rival.telegraphMs === "number"
        ? rival.telegraphMs
        : this.confDificultad.telegraphMs;

    this.cpu = new Fighter(this, {
      x: 710,
      y: CONFIG_JUEGO.SUELO_Y,
      nombre: rival
        ? `${rival.nombre} (${rival.etiqueta} · ${rival.arquetipo})`
        : `VEX (CPU ${this.confDificultad.nombre})`,
      esCPU: true,
      colorPrimario: rival ? rival.colorPrimario : 0xff2a54,
      colorSecundario: rival ? rival.colorSecundario : 0xff7b00,
      escalaX: rival ? rival.escalaX : 1,
      escalaY: rival ? rival.escalaY : 1,
      proporciones: rival ? rival.proporciones : null,
      modificadoresFrameData: rival ? rival.modificadoresFrameData : null,
      vidaMax: vidaMaxCPU,
      rasgos: rival ? rival.rasgos : null,
      telegraphMs: telegraphCPU,
      direccionInicial: -1,
    });
    this.vidaFantasmaCPU = this.cpu.vidaMax;

    this.physics.add.collider(this.jugador.physBox, this.sueloFisico);
    this.physics.add.collider(this.cpu.physBox, this.sueloFisico);

    // 4. Emisores de chispas para los impactos (Jugador, CPU y Bloqueo)
    const crearEmisorChispas = (tintes) => {
      const emisor = this.add.particles(0, 0, "tex_particula", {
        speed: { min: 90, max: 340 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.95, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: tintes,
        lifespan: 340,
        blendMode: "ADD",
        emitting: false,
      });
      emisor.setDepth(25);
      return emisor;
    };

    this.emisorImpactoP1 = crearEmisorChispas([0x00f0ff, 0xffffff, 0x38bdf8]);
    this.emisorImpactoP2 = crearEmisorChispas([
      this.cpu.colorPrimario,
      this.cpu.colorSecundario,
      0xffffff,
    ]);
    this.emisorImpactoBloqueo = crearEmisorChispas([0x38bdf8, 0xffffff]);

    // Emisor de chispas de anticipación (telegraph) para la CPU
    this.emisorTelegraphCPU = this.add
      .particles(0, 0, "tex_particula", {
        speed: { min: 55, max: 185 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.72, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [this.cpu.colorPrimario, this.cpu.colorSecundario, 0xffffff],
        lifespan: 240,
        blendMode: "ADD",
        emitting: false,
      })
      .setDepth(26);

    // Lista de proyectiles especiales activos y dron de soporte (SERA-7)
    this.proyectiles = [];
    this.dronSoporte = null;

    // 5. Capa gráfica y etiquetas de estado para el modo de depuración (Tecla H)
    this.graficosDebug = this.add.graphics().setDepth(55);
    this.textoDebugJugador = this.add
      .text(0, 0, "", {
        fontFamily: "monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#00f0ff",
        backgroundColor: "#090514",
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(56)
      .setVisible(false);
    this.textoDebugFSM = this.add
      .text(0, 0, "", {
        fontFamily: "monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#00f0ff",
        backgroundColor: "#090514",
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(56)
      .setVisible(false);

    // 6. Construir el HUD Arcade, el menú de pausa y controles
    this.crearHUD();
    this.crearMenuPausa();
    this.configurarControles();

    // 7. Iniciar el Round 1
    this.iniciarRound();
  }

  crearEscenario() {
    const { ANCHO, ALTO, SUELO_Y } = CONFIG_JUEGO;
    const g = this.add.graphics();

    // Cielo nocturno / atardecer neón en degradado
    g.fillGradientStyle(0x070410, 0x070410, 0x2c113c, 0x1e0c30, 1);
    g.fillRect(0, 0, ANCHO, SUELO_Y);

    // Gran luna / sol synthwave con halo brillante
    g.fillStyle(0xff2a54, 0.16);
    g.fillCircle(ANCHO / 2, 215, 155);
    g.fillStyle(0xff6d00, 0.28);
    g.fillCircle(ANCHO / 2, 215, 115);
    g.fillStyle(0xffd600, 0.42);
    g.fillCircle(ANCHO / 2, 215, 82);

    // Montañas lejanas en silueta
    g.fillStyle(0x120824, 1);
    g.fillTriangle(0, SUELO_Y, 180, 250, 390, SUELO_Y);
    g.fillTriangle(260, SUELO_Y, 480, 235, 700, SUELO_Y);
    g.fillTriangle(570, SUELO_Y, 790, 245, ANCHO, SUELO_Y);

    // Siluetas de edificios y templos cyber-dojo con ventanas iluminadas
    g.fillStyle(0x0b0616, 1);
    const siluetas = [
      [25, 255, 75, 201],
      [110, 285, 65, 171],
      [185, 240, 82, 216],
      [695, 248, 80, 208],
      [785, 280, 68, 176],
      [862, 235, 75, 221],
    ];
    siluetas.forEach(([x, y, w, h]) => {
      g.fillRect(x, y, w, h);
      g.fillStyle(0x00f0ff, 0.25);
      for (let wy = y + 14; wy < SUELO_Y - 25; wy += 22) {
        g.fillRect(x + 12, wy, 10, 8);
        g.fillRect(x + w - 24, wy, 10, 8);
      }
      g.fillStyle(0x0b0616, 1);
    });

    // Suelo con perspectiva y líneas de neón
    g.fillGradientStyle(0x160c28, 0x160c28, 0x07040d, 0x07040d, 1);
    g.fillRect(0, SUELO_Y, ANCHO, ALTO - SUELO_Y);

    // Líneas de perspectiva en el suelo
    g.lineStyle(1.5, 0x00f0ff, 0.22);
    for (let i = -7; i <= 7; i++) {
      g.lineBetween(ANCHO / 2 + i * 58, SUELO_Y, ANCHO / 2 + i * 145, ALTO);
    }
    g.lineStyle(1, 0xff2a54, 0.22);
    g.lineBetween(0, SUELO_Y + 22, ANCHO, SUELO_Y + 22);
    g.lineBetween(0, SUELO_Y + 50, ANCHO, SUELO_Y + 50);

    // Borde principal de la arena
    g.lineStyle(3.5, 0x00f0ff, 0.75);
    g.lineBetween(0, SUELO_Y, ANCHO, SUELO_Y);

    // Faroles de neón animados a los lados de la arena
    [70, ANCHO - 70].forEach((xFarol) => {
      g.fillStyle(0x1e1b2e, 1);
      g.fillRect(xFarol - 4, SUELO_Y - 135, 8, 135);
      const luz = this.add.circle(xFarol, SUELO_Y - 140, 14, 0xff2a54, 0.85);
      const halo = this.add.circle(xFarol, SUELO_Y - 140, 28, 0xff2a54, 0.22);
      this.tweens.add({
        targets: [luz, halo],
        alpha: "+=0.25",
        scale: 1.15,
        duration: 950,
        yoyo: true,
        repeat: -1,
      });
    });

    // Partículas ambientales flotantes en el escenario
    this.add.particles(0, 0, "tex_particula", {
      x: { min: 20, max: ANCHO - 20 },
      y: { min: 100, max: SUELO_Y },
      speedY: { min: -28, max: -10 },
      scale: { start: 0.38, end: 0 },
      alpha: { start: 0.5, end: 0 },
      tint: [0x00f0ff, 0xff2a54, 0xffd600],
      lifespan: 3000,
      frequency: 140,
      blendMode: "ADD",
    });
  }

  crearHUD() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    this.anchoBarraVida = 350;
    this.altoBarraVida = 24;

    // --- Marco y Barras del Jugador (Izquierda) ---
    const p1X = 36;
    const barraY = 38;

    this.add
      .rectangle(p1X, barraY, this.anchoBarraVida + 6, this.altoBarraVida + 6, 0x090612, 0.9)
      .setOrigin(0, 0.5)
      .setStrokeStyle(2, 0x334155, 1)
      .setDepth(30);

    this.barraFantasmaP1 = this.add
      .rectangle(p1X + 3, barraY, this.anchoBarraVida, this.altoBarraVida, 0xffb703, 0.85)
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.barraVidaP1 = this.add
      .rectangle(p1X + 3, barraY, this.anchoBarraVida, this.altoBarraVida, 0x00f0ff, 1)
      .setOrigin(0, 0.5)
      .setDepth(32);

    this.add
      .text(p1X, 16, this.jugador.nombre, {
        fontFamily: "sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#00f0ff",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(33);

    this.textoVidaP1 = this.add
      .text(p1X + this.anchoBarraVida + 4, 16, `${this.jugador.vida}/${this.jugador.vidaMax} HP`, {
        fontFamily: "monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e2e8f0",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5)
      .setDepth(33);

    // --- Marco y Barras de la CPU (Derecha) ---
    const p2RightX = ANCHO - 36;

    this.add
      .rectangle(p2RightX, barraY, this.anchoBarraVida + 6, this.altoBarraVida + 6, 0x090612, 0.9)
      .setOrigin(1, 0.5)
      .setStrokeStyle(2, 0x334155, 1)
      .setDepth(30);

    this.barraFantasmaP2 = this.add
      .rectangle(p2RightX - 3, barraY, this.anchoBarraVida, this.altoBarraVida, 0xffb703, 0.85)
      .setOrigin(1, 0.5)
      .setDepth(31);

    this.barraVidaP2 = this.add
      .rectangle(p2RightX - 3, barraY, this.anchoBarraVida, this.altoBarraVida, this.cpu.colorPrimario, 1)
      .setOrigin(1, 0.5)
      .setDepth(32);

    const colorNombreCPU = this.rivalConfig ? this.rivalConfig.colorHex : "#ff2a54";
    this.add
      .text(p2RightX, 16, this.cpu.nombre, {
        fontFamily: "sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: colorNombreCPU,
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(1, 0.5)
      .setDepth(33);

    this.textoVidaP2 = this.add
      .text(p2RightX - this.anchoBarraVida - 4, 16, `${this.cpu.vida}/${this.cpu.vidaMax} HP`, {
        fontFamily: "monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e2e8f0",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5)
      .setDepth(33);

    // --- Temporizador Central ---
    this.add
      .rectangle(ANCHO / 2, 40, 86, 56, 0x0e0a1a, 0.95)
      .setStrokeStyle(3, 0xffd600, 0.9)
      .setDepth(32);

    this.textoTimer = this.add
      .text(ANCHO / 2, 40, "60", {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "36px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(33);

    this.textoRoundHUD = this.add
      .text(ANCHO / 2, 78, "ROUND 1", {
        fontFamily: "sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cbd5e1",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(33);

    // --- Indicadores de Rounds Ganados (dinámicos según roundsParaGanar del rival) ---
    this.iconosRoundP1 = [];
    this.iconosRoundP2 = [];
    for (let i = 0; i < this.roundsParaGanar; i++) {
      this.iconosRoundP1.push(
        this.add
          .circle(p1X + 12 + i * 24, 66, 8, 0x1e293b, 1)
          .setStrokeStyle(2, 0xffd600)
          .setDepth(33)
      );
      this.iconosRoundP2.push(
        this.add
          .circle(p2RightX - 12 - i * 24, 66, 8, 0x1e293b, 1)
          .setStrokeStyle(2, 0xffd600)
          .setDepth(33)
      );
    }

    // --- Barras de Energía Especial Abajo ---
    this.anchoBarraEnergia = 240;
    const energiaY = ALTO - 28;

    this.marcoEnergiaP1 = this.add
      .rectangle(p1X, energiaY, this.anchoBarraEnergia + 4, 16, 0x090612, 0.9)
      .setOrigin(0, 0.5)
      .setStrokeStyle(2, 0x00f0ff, 0.7)
      .setDepth(30);

    this.barraEnergiaP1 = this.add
      .rectangle(p1X + 2, energiaY, this.anchoBarraEnergia, 12, 0x00f0ff, 1)
      .setOrigin(0, 0.5)
      .setScale(0, 1)
      .setDepth(31);

    this.textoEnergiaP1 = this.add
      .text(p1X, energiaY - 17, "ENERGÍA ESPECIAL", {
        fontFamily: "sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5)
      .setDepth(32);

    this.marcoEnergiaP2 = this.add
      .rectangle(p2RightX, energiaY, this.anchoBarraEnergia + 4, 16, 0x090612, 0.9)
      .setOrigin(1, 0.5)
      .setStrokeStyle(2, 0xff2a54, 0.7)
      .setDepth(30);

    this.barraEnergiaP2 = this.add
      .rectangle(p2RightX - 2, energiaY, this.anchoBarraEnergia, 12, 0xff2a54, 1)
      .setOrigin(1, 0.5)
      .setScale(0, 1)
      .setDepth(31);

    this.textoEnergiaP2 = this.add
      .text(p2RightX, energiaY - 17, "ENERGÍA CPU", {
        fontFamily: "sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5)
      .setDepth(32);

    // Indicador de sonido, pausa y debug en el centro inferior
    this.textoEstadoAudio = this.add
      .text(ANCHO / 2, energiaY, this.obtenerTextoAudio(), {
        fontFamily: "sans-serif",
        fontSize: "12px",
        color: "#94a3b8",
      })
      .setOrigin(0.5)
      .setDepth(32);

    // --- Textos de Combo ---
    this.textoComboP1 = this.add
      .text(80, 120, "", {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "30px",
        color: "#00f0ff",
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(0, 0.5)
      .setDepth(35)
      .setAlpha(0);

    this.textoComboP2 = this.add
      .text(ANCHO - 80, 120, "", {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "30px",
        color: "#ff2a54",
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(1, 0.5)
      .setDepth(35)
      .setAlpha(0);

    // --- Anuncio Central ("ROUND 1", "FIGHT!", "K.O.") ---
    this.textoAnuncio = this.add
      .text(ANCHO / 2, ALTO / 2 - 35, "", {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "74px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#ff2a54",
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setDepth(45)
      .setAlpha(0);
  }

  obtenerTextoAudio() {
    const estadoSonido = SONIDO.silenciado ? "MUTE 🔇" : "ON 🔊";
    const estadoDebug = this.debugHitboxes ? "ON" : "OFF";
    return `[P/ESC] Pausa  |  [M] Audio: ${estadoSonido}  |  [H] Hitboxes: ${estadoDebug}`;
  }

  crearMenuPausa() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    this.contenedorPausa = this.add.container(0, 0).setDepth(60).setVisible(false);

    const velo = this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x05030a, 0.78);
    const panel = this.add
      .rectangle(ANCHO / 2, ALTO / 2, 420, 250, 0x130e24, 0.96)
      .setStrokeStyle(3, 0x00f0ff, 0.9);

    const titulo = this.add
      .text(ANCHO / 2, ALTO / 2 - 72, "JUEGO EN PAUSA", {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "38px",
        color: "#00f0ff",
        stroke: "#000000",
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const instrucciones = this.add
      .text(
        ANCHO / 2,
        ALTO / 2 + 12,
        "Pulsa  [ P ]  o  [ ESC ]  para continuar\n\nPulsa  [ ENTER ]  para reiniciar pelea\n\nPulsa  [ Q ]  para volver al menú",
        {
          fontFamily: "sans-serif",
          fontSize: "17px",
          color: "#f8fafc",
          align: "center",
        }
      )
      .setOrigin(0.5);

    this.contenedorPausa.add([velo, panel, titulo, instrucciones]);
  }

  configurarControles() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.teclas = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      J: Phaser.Input.Keyboard.KeyCodes.J,
      K: Phaser.Input.Keyboard.KeyCodes.K,
      L: Phaser.Input.Keyboard.KeyCodes.L,
      P: Phaser.Input.Keyboard.KeyCodes.P,
      ESC: Phaser.Input.Keyboard.KeyCodes.ESC,
      M: Phaser.Input.Keyboard.KeyCodes.M,
      H: Phaser.Input.Keyboard.KeyCodes.H,
      Q: Phaser.Input.Keyboard.KeyCodes.Q,
      ENTER: Phaser.Input.Keyboard.KeyCodes.ENTER,
      SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
    });

    this.input.keyboard.on("keydown-P", () => this.alternarPausa());
    this.input.keyboard.on("keydown-ESC", () => this.alternarPausa());

    this.input.keyboard.on("keydown-M", () => {
      SONIDO.alternarSilencio();
      this.textoEstadoAudio.setText(this.obtenerTextoAudio());
    });

    this.input.keyboard.on("keydown-H", () => {
      this.debugHitboxes = !this.debugHitboxes;
      this.textoEstadoAudio.setText(this.obtenerTextoAudio());
      this.dibujarDebugHitboxes();
    });

    this.input.keyboard.on("keydown-ZERO", () => {
      if (
        esModoDebug() &&
        this.estadoRound === "fighting" &&
        !this.pausado &&
        this.cpu &&
        !this.cpu.derrotado
      ) {
        this.cpu.vida = 0;
        this.cpu.derrotado = true;
        this.finalizarRound("KO");
      }
    });

    this.input.keyboard.on("keydown-Q", () => {
      if (this.pausado) {
        this.hitStopMs = 0;
        this.physics.world.timeScale = 1;
        this.physics.world.resume();
        this.tweens.resumeAll();
        SONIDO.restaurarEfectosMusica();
        SONIDO.detenerMusica(180);
        this.scene.start("MenuScene", { dificultad: this.confDificultad.id });
      }
    });

    this.input.keyboard.on("keydown-ENTER", () => {
      if (this.pausado) {
        this.hitStopMs = 0;
        this.physics.world.timeScale = 1;
        this.physics.world.resume();
        this.tweens.resumeAll();
        SONIDO.restaurarEfectosMusica();
        this.scene.restart(
          this.modo === "arcade"
            ? {
                modo: "arcade",
                esDueloSecreto: this.esDueloSecreto,
                capituloActual: this.capituloActual,
                indiceEncuentro: this.indiceEncuentro,
              }
            : { dificultad: this.confDificultad.id }
        );
      }
    });
  }

  alternarPausa() {
    if (this.estadoRound !== "fighting") return;

    this.pausado = !this.pausado;
    this.contenedorPausa.setVisible(this.pausado);
    SONIDO.uiMover();
    SONIDO.establecerPausaMusica(this.pausado);

    if (this.pausado) {
      this.physics.world.pause();
      this.tweens.pauseAll();
    } else {
      if (this.hitStopMs <= 0) {
        this.physics.world.resume();
      }
      this.tweens.resumeAll();
    }
  }

  limpiarProyectiles() {
    for (let i = this.proyectiles.length - 1; i >= 0; i--) {
      this.proyectiles[i].destruir();
    }
    this.proyectiles = [];
  }

  consumirJustDownJugador() {
    Phaser.Input.Keyboard.JustDown(this.cursors.left);
    Phaser.Input.Keyboard.JustDown(this.cursors.right);
    Phaser.Input.Keyboard.JustDown(this.cursors.up);
    Phaser.Input.Keyboard.JustDown(this.teclas.A);
    Phaser.Input.Keyboard.JustDown(this.teclas.D);
    Phaser.Input.Keyboard.JustDown(this.teclas.W);
    Phaser.Input.Keyboard.JustDown(this.teclas.J);
    Phaser.Input.Keyboard.JustDown(this.teclas.K);
    Phaser.Input.Keyboard.JustDown(this.teclas.L);
    if (this.teclas.SHIFT) {
      Phaser.Input.Keyboard.JustDown(this.teclas.SHIFT);
    }
    if (this.memoriaDobleToqueDash) {
      this.memoriaDobleToqueDash.dir = 0;
      this.memoriaDobleToqueDash.tiempoMs = -99999;
    }
  }

  emitirFantasmaDash(x, y, direccion, colorNum) {
    const fantasma = this.add.graphics().setPosition(x, y).setDepth(9);
    fantasma.scaleX = direccion;
    fantasma.fillStyle(colorNum || 0x00f0ff, 0.34);
    fantasma.fillRoundedRect(-15, -108, 30, 104, 8);
    fantasma.lineStyle(2, 0xffffff, 0.65);
    fantasma.strokeRoundedRect(-15, -108, 30, 104, 8);
    this.fantasmasDash.push(fantasma);

    this.tweens.add({
      targets: fantasma,
      alpha: 0,
      scaleY: 0.94,
      duration: 170,
      ease: "Quad.easeOut",
      onComplete: () => {
        const idx = this.fantasmasDash.indexOf(fantasma);
        if (idx !== -1) this.fantasmasDash.splice(idx, 1);
        fantasma.destroy();
      },
    });
  }

  limpiarFantasmasDash() {
    if (!Array.isArray(this.fantasmasDash)) return;
    for (let i = this.fantasmasDash.length - 1; i >= 0; i--) {
      if (this.fantasmasDash[i] && this.fantasmasDash[i].destroy) {
        this.fantasmasDash[i].destroy();
      }
    }
    this.fantasmasDash = [];
  }

  // ==========================================================================
  // FLUJO DE ROUNDS Y ANUNCIOS
  // ==========================================================================
  iniciarRound() {
    this.estadoRound = "intro";
    this.tiempoRestante = this.tiempoRoundActual;
    this.acumuladorSegundo = 0;
    this.hitStopMs = 0;
    this.camaraLentaMs = 0;
    this.transicionFase2Ms = 0;
    this.physics.world.timeScale = 1;
    this.physics.world.resume();

    // Restaurar BGM de combate base al empezar un round nuevo (p. ej. tras Fase 2 de VEX)
    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("combate", 250);

    // Limpiar proyectiles, dron de soporte, estelas de dash, letrero anómalo y combos previos
    this.limpiarProyectiles();
    this.limpiarDronSoporte();
    this.limpiarFantasmasDash();
    this.limpiarLetreroAnomalo();
    this.secretosPendientesFinRound = [];
    this.reiniciarCombo(this.comboJugador, this.textoComboP1);
    this.reiniciarCombo(this.comboCPU, this.textoComboP2);

    // Secreto de Observación: letrero anómalo en Arcade (35 %/round, garantizado en Cap. 2)
    const probLetrero =
      (CONFIG_JUEGO.configSecretos && CONFIG_JUEGO.configSecretos.probLetreroObservacion) || 0.35;
    const debeSalirLetrero = debeAparecerLetreroObservacion({
      modo: this.modo,
      capituloActual: this.capituloActual,
      esUltimoDelCapitulo: Boolean(this.encuentroInfo && this.encuentroInfo.esUltimoDelCapitulo),
      roundActual: this.roundActual,
      roundsParaGanar: this.roundsParaGanar,
      letreroMostradoCap2: Boolean(
        PROGRESO.datos.corrida && PROGRESO.datos.corrida.letreroMostradoCap2
      ),
      yaEncontrado: PROGRESO.tieneSecreto("sec_letrero_glitch"),
      probabilidad: probLetrero,
      azar: Math.random(),
    });
    if (debeSalirLetrero) {
      this.crearLetreroAnomalo();
      if (this.capituloActual === 2 && PROGRESO.datos.corrida) {
        PROGRESO.datos.corrida.letreroMostradoCap2 = true;
      }
    }

    // Reiniciar luchadores y FSM de la CPU a sus posiciones iniciales (VEX vuelve a Fase 1)
    this.jugador.reiniciarParaRound(250, 1);
    if (this.roundActual === 1 && this.energiaInicialJugador > 0) {
      this.jugador.energia = this.energiaInicialJugador;
    }
    this.cpu.reiniciarParaRound(710, -1);
    if (this.cpu.rasgos && this.cpu.rasgos.dronSoporte) {
      this.crearDronSoporte(this.cpu.rasgos.dronSoporte);
    }
    this.iaEstado = "IDLE";
    this.iaAccionIdle = "esperar";
    this.iaTimerDecision = 0;
    this.iaCadenaPendiente = null;
    this.iaEspecialDoblePendiente = false;
    this.iaTimerEspecialDobleMs = 0;

    this.vidaFantasmaJugador = this.jugador.vidaMax;
    this.vidaFantasmaCPU = this.cpu.vidaMax;
    this.textoTimer.setText(String(this.tiempoRestante)).setColor("#ffffff");

    // Etiqueta del round actual ("ROUND X" o "ROUND FINAL" en MAX_ROUNDS)
    const esRoundFinal = this.roundActual >= CONFIG_JUEGO.MAX_ROUNDS;
    const etiquetaRound = esRoundFinal ? "ROUND FINAL" : `ROUND ${this.roundActual}`;
    if (this.textoRoundHUD) {
      this.textoRoundHUD
        .setText(etiquetaRound)
        .setColor(esRoundFinal ? "#ffd600" : "#cbd5e1");
    }

    // Secuencia animada: "ROUND X" / "ROUND FINAL" -> "¡FIGHT!"
    this.mostrarTextoAnuncio(etiquetaRound, esRoundFinal ? "#ffd600" : "#00f0ff", 900);
    SONIDO.anuncioRound();

    this.time.delayedCall(1050, () => {
      this.consumirJustDownJugador();
      this.mostrarTextoAnuncio("¡FIGHT!", "#ffd600", 650);
      SONIDO.anuncioFight();
      this.estadoRound = "fighting";
    });
  }

  mostrarTextoAnuncio(texto, colorBorde, duracionMs) {
    this.tweens.killTweensOf(this.textoAnuncio);
    this.textoAnuncio.setText(texto);
    this.textoAnuncio.setStroke(colorBorde, 10);
    this.textoAnuncio.setScale(0.35);
    this.textoAnuncio.setAlpha(1);

    this.tweens.add({
      targets: this.textoAnuncio,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: "Back.easeOut",
      onComplete: () => {
        this.tweens.add({
          targets: this.textoAnuncio,
          alpha: 0,
          scaleX: 1.25,
          scaleY: 1.25,
          delay: Math.max(150, duracionMs - 380),
          duration: 200,
        });
      },
    });
  }

  finalizarRound(motivo) {
    if (this.estadoRound === "round_over") return;
    this.estadoRound = "round_over";

    // Cancelar hit-stop si estaba activo para no congelar la caída del K.O.
    this.hitStopMs = 0;
    this.physics.world.resume();

    // Destruir proyectiles y dron restantes para que no queden activos tras el round
    this.limpiarProyectiles();
    this.limpiarDronSoporte();

    // Cámara lenta breve y dramática
    this.camaraLentaMs = 700;
    this.physics.world.timeScale = 3.2;
    SONIDO.activarEfectoCamaraLenta(700);

    if (motivo === "KO") {
      this.mostrarTextoAnuncio("¡K.O.!", "#ff2a54", 1500);
      this.cameras.main.shake(360, 0.018);
      SONIDO.anuncioKO();
    } else {
      this.mostrarTextoAnuncio("¡TIME!", "#ffd600", 1500);
      SONIDO.anuncioKO();
    }

    // Determinar ganador del round
    if (this.jugador.vida > this.cpu.vida) {
      this.roundsJugador++;
    } else if (this.cpu.vida > this.jugador.vida) {
      this.roundsCPU++;
    } else if (this.roundActual < CONFIG_JUEGO.MAX_ROUNDS) {
      // Empate exacto de vida antes del último round: ambos suman punto
      // salvo que alguno esté en punto de partido, en cuyo caso se juega otro round.
      if (
        this.roundsJugador < this.roundsParaGanar - 1 &&
        this.roundsCPU < this.roundsParaGanar - 1
      ) {
        this.roundsJugador++;
        this.roundsCPU++;
      }
    }

    // Regla de desempate en el último round (MAX_ROUNDS):
    // 1) Gana quien acumuló más daño total en la partida (danoJugador vs danoCPU).
    // 2) Si el daño total también empata, gana la CPU ("decisión de los jueces").
    let huboDesempate = false;
    if (
      this.roundActual >= CONFIG_JUEGO.MAX_ROUNDS &&
      this.roundsJugador === this.roundsCPU
    ) {
      huboDesempate = true;
      if (this.estadisticas.danoJugador > this.estadisticas.danoCPU) {
        this.roundsJugador++;
      } else {
        this.roundsCPU++;
      }

      this.time.delayedCall(900, () => {
        this.mostrarTextoAnuncio("¡DESEMPATE!", "#ffd600", 1300);
        SONIDO.anuncioKO();
      });
    }

    this.actualizarIconosRounds();

    // Mostrar overlay completo de los secretos descubiertos durante este round (sin tapar el combate)
    if (Array.isArray(this.secretosPendientesFinRound) && this.secretosPendientesFinRound.length > 0) {
      const pendientes = this.secretosPendientesFinRound.slice();
      this.secretosPendientesFinRound = [];
      pendientes.forEach((infoSec, idx) => {
        this.time.delayedCall(220 + idx * 350, () => {
          mostrarOverlaySecreto(
            this,
            infoSec.secreto,
            infoSec.totalEncontrados,
            infoSec.totalSecretos,
            { compacto: false }
          );
        });
      });
    }

    const esperaFinRound = huboDesempate ? 2450 : 2100;
    this.time.delayedCall(esperaFinRound, () => {
      this.physics.world.timeScale = 1;

      const finPartida =
        this.roundsJugador >= this.roundsParaGanar ||
        this.roundsCPU >= this.roundsParaGanar ||
        this.roundActual >= CONFIG_JUEGO.MAX_ROUNDS;

      if (finPartida) {
        const ganoJugador = this.roundsJugador > this.roundsCPU;
        this.finalizarPartida(ganoJugador);
      } else {
        // Incrementar siempre el número de round cuando se juega un round nuevo
        this.roundActual++;
        this.iniciarRound();
      }
    });
  }

  actualizarIconosRounds() {
    for (let i = 0; i < this.iconosRoundP1.length; i++) {
      this.iconosRoundP1[i].setFillStyle(
        i < this.roundsJugador ? 0xffd600 : 0x1e293b,
        1
      );
    }
    for (let i = 0; i < this.iconosRoundP2.length; i++) {
      this.iconosRoundP2[i].setFillStyle(
        i < this.roundsCPU ? 0xffd600 : 0x1e293b,
        1
      );
    }
  }

  finalizarPartida(ganoJugador) {
    // Duelo secreto opcional SOMBRA-KAI: NO da créditos de victoria normales, NO entra al
    // historial de 7 encuentros, NO altera rango/tiempo del Arcade y se puede reintentar en Cap. 1.
    if (this.modo === "arcade" && this.esDueloSecreto && this.rivalConfig) {
      SONIDO.detenerMusica(360);
      if (ganoJugador) {
        const resSec = PROGRESO.registrarSecreto("sec_sombra_kai");
        transicionarAEscena(
          this,
          "NextRivalScene",
          {
            vista: "valle",
            capituloActual: this.capituloActual,
            indiceEncuentro: this.indiceEncuentro,
            secretoRecienGanado: resSec.nuevo ? resSec : null,
          },
          380
        );
      } else {
        transicionarAEscena(
          this,
          "ResultScene",
          {
            modo: "arcade",
            esDueloSecreto: true,
            victoria: false,
            victoriaArcade: false,
            capituloActual: this.capituloActual,
            indiceEncuentro: this.indiceEncuentro,
            rivalDerrotador: this.rivalConfig,
            roundsJugador: this.roundsJugador,
            roundsCPU: this.roundsCPU,
            estadisticas: this.estadisticas,
            dificultad: this.confDificultad.id,
          },
          420
        );
      }
      return;
    }

    if (this.modo === "arcade" && this.rivalConfig && this.encuentroInfo) {
      if (ganoJugador) {
        const fuePerfect =
          this.jugador.vida >= this.jugador.vidaMax && this.roundsCPU === 0;
        const registroHistorial = {
          nombre: this.rivalConfig.nombre,
          etiqueta: this.rivalConfig.etiqueta,
          capitulo: this.capituloActual,
          tiempoSeg: Math.max(1, Math.round(this.tiempoCombateMs / 1000)),
          danoRecibido: this.estadisticas.danoCPU,
          danoInfligido: this.estadisticas.danoJugador,
          roundsJugador: this.roundsJugador,
          roundsCPU: this.roundsCPU,
          dificultad: this.confDificultad.id,
          estadisticas: Object.assign({}, this.estadisticas),
        };

        // Guardar progreso solo al ganar el encuentro (nunca al perder ni a mitad del combate)
        const resEnc = PROGRESO.registrarVictoriaEncuentro(
          this.capituloActual,
          this.indiceEncuentro,
          registroHistorial,
          this.estadisticas,
          fuePerfect
        );

        SONIDO.detenerMusica(360);

        if (this.encuentroInfo.esUltimoDelCapitulo) {
          const capCerrado = this.encuentroInfo.capitulo;
          const resCap = PROGRESO.registrarCapituloCompletado(capCerrado);
          transicionarAEscena(
            this,
            "NextRivalScene",
            {
              vista: "celebracion",
              capituloActual: capCerrado.capitulo,
              indiceEncuentro: this.indiceEncuentro,
              capituloCompletado: capCerrado,
              resultadoCapitulo: resCap,
              creditosEncuentro: resEnc,
            },
            380
          );
        } else {
          transicionarAEscena(
            this,
            "NextRivalScene",
            {
              vista: "valle",
              capituloActual: PROGRESO.datos.capituloActual,
              indiceEncuentro: PROGRESO.datos.indiceEncuentro,
              creditosEncuentro: resEnc,
            },
            380
          );
        }
        return;
      }

      // Derrota en Arcade: permite reintentar el mismo encuentro sin ganar créditos extra
      SONIDO.detenerMusica(360);
      transicionarAEscena(
        this,
        "ResultScene",
        {
          modo: "arcade",
          victoria: false,
          victoriaArcade: false,
          capituloActual: this.capituloActual,
          indiceEncuentro: this.indiceEncuentro,
          rivalDerrotador: this.rivalConfig,
          estadisticasArcade: Object.assign({}, PROGRESO.datos.estadisticasArcade),
          historialArcade: PROGRESO.datos.historialArcade.slice(),
          roundsJugador: this.roundsJugador,
          roundsCPU: this.roundsCPU,
          estadisticas: this.estadisticas,
          dificultad: this.confDificultad.id,
        },
        420
      );
      return;
    }

    // Combate libre
    SONIDO.detenerMusica(360);
    transicionarAEscena(
      this,
      "ResultScene",
      {
        modo: "libre",
        victoria: ganoJugador,
        roundsJugador: this.roundsJugador,
        roundsCPU: this.roundsCPU,
        estadisticas: this.estadisticas,
        dificultad: this.confDificultad.id,
      },
      420
    );
  }

  mostrarCelebracionRival(alTerminar) {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const cont = this.add.container(0, 0).setDepth(70);

    // Velo semitransparente
    const velo = this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x070410, 0.72);
    cont.add(velo);

    // Partículas de celebración neón
    const chispas = this.add
      .particles(0, 0, "tex_particula", {
        x: { min: 140, max: ANCHO - 140 },
        y: { min: 120, max: ALTO - 140 },
        speed: { min: 80, max: 240 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0x00f0ff, 0xffd600, 0x00ffc8],
        lifespan: 700,
        blendMode: "ADD",
        emitting: false,
      })
      .setDepth(72);
    chispas.explode(42, ANCHO / 2, ALTO / 2 - 40);

    const textoBanner = this.rivalConfig && this.rivalConfig.esJefe
      ? "¡JEFE DERROTADO!"
      : "¡RIVAL DERROTADO!";
    const titulo = this.add
      .text(ANCHO / 2, ALTO / 2 - 58, textoBanner, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "62px",
        color: "#ffffff",
        stroke: "#ffd600",
        strokeThickness: 9,
      })
      .setOrigin(0.5)
      .setScale(0.4);
    cont.add(titulo);

    this.tweens.add({
      targets: titulo,
      scaleX: 1,
      scaleY: 1,
      duration: 320,
      ease: "Back.easeOut",
    });

    // Mini escalera de 3 peldaños iluminando el peldaño recién superado
    const ladderY = ALTO / 2 + 46;
    const espaciado = 225;
    CONFIG_JUEGO.RIVALES.forEach((r, idx) => {
      const x = ANCHO / 2 + (idx - 1) * espaciado;
      const yaSuperado = idx < this.indiceRival;
      const recienSuperado = idx === this.indiceRival;

      const caja = this.add
        .rectangle(
          x,
          ladderY,
          195,
          44,
          recienSuperado ? 0x00e676 : 0x110c1f,
          recienSuperado ? 0.25 : 0.85
        )
        .setStrokeStyle(
          recienSuperado ? 3 : 1.5,
          recienSuperado ? 0xffd600 : yaSuperado ? 0x00e676 : 0x334155,
          1
        );

      const etiqueta = this.add
        .text(
          x,
          ladderY,
          `${r.etiqueta} ${r.nombre}${yaSuperado || recienSuperado ? " ✓" : ""}`,
          {
            fontFamily: "sans-serif",
            fontSize: "15px",
            fontStyle: "bold",
            color: recienSuperado ? "#ffd600" : yaSuperado ? "#00e676" : "#64748b",
          }
        )
        .setOrigin(0.5);

      cont.add([caja, etiqueta]);

      if (recienSuperado) {
        caja.setScale(0.8);
        etiqueta.setScale(0.8);
        this.tweens.add({
          targets: [caja, etiqueta],
          scaleX: 1.1,
          scaleY: 1.1,
          duration: 320,
          delay: 240,
          yoyo: true,
          repeat: 1,
          ease: "Back.easeOut",
        });
      }
    });

    SONIDO.fanfarriaVictoria();

    this.time.delayedCall(1850, () => {
      alTerminar();
    });
  }

  // ==========================================================================
  // ENTRADAS DEL JUGADOR Y MÁQUINA DE ESTADOS DE LA CPU
  // ==========================================================================
  obtenerEntradaJugador() {
    if (this.estadoRound !== "fighting" || this.transicionFase2Ms > 0) {
      // Consumir pulsaciones durante la intro, fin de round o transición PROTOCOLO OMEGA
      this.consumirJustDownJugador();
      return {
        izq: false,
        der: false,
        saltar: false,
        bloquear: false,
        puno: false,
        patada: false,
        especial: false,
        dashJugador: 0,
      };
    }

    const izqAbajo = this.cursors.left.isDown || this.teclas.A.isDown;
    const derAbajo = this.cursors.right.isDown || this.teclas.D.isDown;
    const toqueIzq =
      Phaser.Input.Keyboard.JustDown(this.cursors.left) ||
      Phaser.Input.Keyboard.JustDown(this.teclas.A);
    const toqueDer =
      Phaser.Input.Keyboard.JustDown(this.cursors.right) ||
      Phaser.Input.Keyboard.JustDown(this.teclas.D);
    const shiftAbajo = Boolean(this.teclas.SHIFT && this.teclas.SHIFT.isDown);
    const toqueShift = Boolean(this.teclas.SHIFT && Phaser.Input.Keyboard.JustDown(this.teclas.SHIFT));

    let dashJugador = 0;
    const dashHabilitado =
      this.modo === "arcade" &&
      Boolean(PROGRESO.datos.habilidades && PROGRESO.datos.habilidades.dash);
    if (dashHabilitado) {
      const ventanaMs =
        (CONFIG_JUEGO.habilidades &&
          CONFIG_JUEGO.habilidades.dash &&
          CONFIG_JUEGO.habilidades.dash.ventanaDobleToqueMs) ||
        220;
      dashJugador = evaluarEntradaDashJugador(
        this.memoriaDobleToqueDash,
        {
          izqAbajo,
          derAbajo,
          shiftAbajo,
          toqueIzq,
          toqueDer,
          toqueShift,
          ahoraMs: this.time.now,
        },
        ventanaMs
      );
    }

    return {
      izq: izqAbajo,
      der: derAbajo,
      saltar:
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.teclas.W),
      bloquear: this.cursors.down.isDown || this.teclas.S.isDown,
      puno: Phaser.Input.Keyboard.JustDown(this.teclas.J),
      patada: Phaser.Input.Keyboard.JustDown(this.teclas.K),
      especial: Phaser.Input.Keyboard.JustDown(this.teclas.L),
      dashJugador,
    };
  }

  emitirChispaTelegraph(x, y, cantidad = 6) {
    if (this.emisorTelegraphCPU) {
      this.emisorTelegraphCPU.explode(cantidad, x, y);
    }
  }

  decidirTransicionNeutralCPU(contexto, entrada) {
    const {
      distancia,
      proyectilPeligroso,
      probBloqueoEf,
      probBloqueoCortoEf,
      probRetrocederCortoEf,
      probRetrocederLejosEf,
      agresividadEf,
    } = contexto;
    const dif = this.confDificultad;
    const rasgos = this.cpu.rasgos || {};
    const iaGlobal = CONFIG_JUEGO.IA_GLOBAL;

    const intervaloBase =
      rasgos.intervaloDecision !== undefined ? rasgos.intervaloDecision : dif.intervaloDecision;
    this.iaTimerDecision = intervaloBase * Phaser.Math.FloatBetween(0.75, 1.3);

    const esFase2Jefe = this.cpu.faseJefe >= 2;
    const distMinEspecial = esFase2Jefe
      ? iaGlobal.distMinEspecialFase2
      : rasgos.esZoner
      ? 110
      : iaGlobal.distMinEspecial;
    const probEspecialEf =
      esFase2Jefe && rasgos.probEspecialFase2 !== undefined
        ? rasgos.probEspecialFase2
        : rasgos.probEspecial !== undefined
        ? rasgos.probEspecial
        : dif.probEspecial;
    const probAtaqueEf =
      rasgos.probAtaque !== undefined ? rasgos.probAtaque : dif.probAtaque;

    // 1. Reaccionar a ataque cercano o proyectil
    if ((this.jugador.atacando && distancia < iaGlobal.rangoReaccionAtaque) || proyectilPeligroso) {
      if (Math.random() < probBloqueoEf) {
        this.iaEstado = "IDLE";
        this.iaAccionIdle = "bloquear";
      } else if (proyectilPeligroso && Math.random() < iaGlobal.probSaltoProyectil) {
        this.iaEstado = "APROXIMAR";
        this.iaAccionIdle = "esperar";
        entrada.saltar = true;
      }
      return;
    }

    // 2. Lanzar ataque especial si tiene energía suficiente, sin cooldown y con línea de tiro
    if (
      this.cpu.energia >= this.cpu.obtenerCostoEspecial() &&
      this.cpu.cooldownEspecialMs <= 0 &&
      distancia > distMinEspecial &&
      Math.random() < probEspecialEf
    ) {
      this.iaEstado = "TELEGRAPH";
      this.iaAccionIdle = "esperar";
      entrada.especial = true;
      // Especial doble de VEX en Fase 2 (mín. 600 ms entre disparos, el 2.º también telegrafía)
      if (
        esFase2Jefe &&
        rasgos.probEspecialDobleFase2 &&
        Math.random() < rasgos.probEspecialDobleFase2
      ) {
        this.iaEspecialDoblePendiente = true;
        this.iaTimerEspecialDobleMs = Math.max(600, rasgos.intervaloEspecialDobleMs || 650);
      }
      return;
    }

    // 2A. Impulso/Dash de VEX en Fase 2 a media distancia (con telegraph >= 300 ms y recovery vulnerable)
    if (
      esFase2Jefe &&
      rasgos.probDashFase2 &&
      distancia > 135 &&
      distancia < 380 &&
      Math.random() < rasgos.probDashFase2
    ) {
      this.iaEstado = "TELEGRAPH";
      this.iaAccionIdle = "esperar";
      entrada.dash = true;
      return;
    }

    // 2B. Comportamiento Zoner (VOLT-9): si el jugador se acerca demasiado, busca espacio
    if (
      rasgos.esZoner &&
      distancia < (rasgos.mantenerDistanciaMin || 210) &&
      distancia > iaGlobal.rangoCombateCorto * 0.7 &&
      Math.random() < (rasgos.probHuirCerca || 0.72)
    ) {
      this.iaEstado = "IDLE";
      this.iaAccionIdle = "retroceder";
      return;
    }

    // 3. A corta distancia: atacar (-> TELEGRAPH), bloquear, retroceder o esperar (en IDLE)
    // Tabla corta distancia (Atacar / Bloquear / Retroceder / Esperar):
    //   Fácil:   34% / 10% / 22% / 34%
    //   Normal:  56% / 22% / 14% /  8%
    //   Difícil: 60% / 32% /  8% /  0%
    if (distancia <= iaGlobal.rangoCombateCorto) {
      const r = Math.random();
      const umbralBloqueo = Math.min(1, probBloqueoCortoEf);
      const umbralAtaque = Math.min(1, umbralBloqueo + probAtaqueEf);
      const umbralRetroceso = Math.min(1, umbralAtaque + probRetrocederCortoEf);

      if (r < umbralBloqueo) {
        this.iaEstado = "IDLE";
        this.iaAccionIdle = "bloquear";
      } else if (r < umbralAtaque) {
        this.iaEstado = "TELEGRAPH";
        this.iaAccionIdle = "esperar";
        if (distancia < iaGlobal.rangoPunoCorto && Math.random() < iaGlobal.probPunoCorto) {
          entrada.puno = true;
          if (
            esFase2Jefe &&
            rasgos.probCadenaPunoPatada &&
            Math.random() < rasgos.probCadenaPunoPatada
          ) {
            this.iaCadenaPendiente = "kick";
          }
        } else {
          entrada.patada = true;
        }
      } else if (r < umbralRetroceso) {
        this.iaEstado = "IDLE";
        this.iaAccionIdle = "retroceder";
      } else {
        this.iaEstado = "IDLE";
        this.iaAccionIdle = "esperar";
      }
      return;
    }

    // 4. A media o larga distancia: APROXIMAR (PATROL), o quedarse en IDLE (retroceder / esperar)
    const r = Math.random();
    if (r < agresividadEf) {
      this.iaEstado = "APROXIMAR";
      this.iaAccionIdle = "esperar";
      if (
        distancia > iaGlobal.distMinSaltoAcercarse &&
        Math.random() < iaGlobal.probSaltoAcercarse
      ) {
        entrada.saltar = true;
      }
    } else if (r < agresividadEf + probRetrocederLejosEf) {
      this.iaEstado = "IDLE";
      this.iaAccionIdle = "retroceder";
    } else {
      this.iaEstado = "IDLE";
      this.iaAccionIdle = "esperar";
    }
  }

  sincronizarEstadoFSMCPU() {
    if (!this.cpu) return;

    if (this.cpu.derrotado || this.cpu.aturdidoMs > 0) {
      if (
        this.iaEstado === "TELEGRAPH" ||
        this.iaEstado === "ATTACK" ||
        this.iaEstado === "RECOVER"
      ) {
        this.iaEstado = "IDLE";
        this.iaAccionIdle = "esperar";
      }
      return;
    }

    if (this.cpu.atacando) {
      if (this.cpu.faseAtaque === "telegraph") {
        this.iaEstado = "TELEGRAPH";
      } else if (this.cpu.faseAtaque === "startup" || this.cpu.faseAtaque === "active") {
        this.iaEstado = "ATTACK";
      } else if (this.cpu.faseAtaque === "recovery") {
        this.iaEstado = "RECOVER";
        this.cpu.bloqueando = false;
      }
      return;
    }

    // Si acaba de terminar la fase de recuperación, vuelve a IDLE sin pre-activar bloqueo
    if (
      this.iaEstado === "TELEGRAPH" ||
      this.iaEstado === "ATTACK" ||
      this.iaEstado === "RECOVER"
    ) {
      this.iaEstado = "IDLE";
      this.iaAccionIdle = "esperar";
      this.iaTimerDecision = Math.max(
        this.iaTimerDecision,
        this.confDificultad.intervaloDecision * 0.45
      );
    }
  }

  obtenerEntradaCPU(delta) {
    const entrada = {
      izq: false,
      der: false,
      saltar: false,
      bloquear: false,
      puno: false,
      patada: false,
      especial: false,
      especialGratis: false,
      dash: false,
    };

    if (
      this.estadoRound !== "fighting" ||
      this.cpu.derrotado ||
      this.jugador.derrotado ||
      this.transicionFase2Ms > 0
    ) {
      return entrada;
    }

    if (this.iaTimerEspecialDobleMs > 0) {
      this.iaTimerEspecialDobleMs = Math.max(0, this.iaTimerEspecialDobleMs - delta);
    }

    // Si la CPU está aturdida, cancelar cualquier estado ofensivo pendiente
    if (this.cpu.aturdidoMs > 0) {
      this.iaEspecialDoblePendiente = false;
      this.sincronizarEstadoFSMCPU();
      return entrada;
    }

    const dx = this.jugador.x - this.cpu.x;
    const distancia = Math.abs(dx);
    const dirHaciaJugador = dx >= 0 ? 1 : -1;
    const dif = this.confDificultad;
    const rasgos = this.cpu.rasgos || {};
    const iaGlobal = CONFIG_JUEGO.IA_GLOBAL;
    const jugadorDelante = dx * this.cpu.direccion >= 0;

    let probBloqueoEf =
      rasgos.probBloqueo !== undefined ? rasgos.probBloqueo : dif.probBloqueo;
    let probBloqueoCortoEf =
      rasgos.probBloqueoCorto !== undefined ? rasgos.probBloqueoCorto : dif.probBloqueoCorto;
    const probRetrocederCortoEf =
      rasgos.probRetrocederCorto !== undefined
        ? rasgos.probRetrocederCorto
        : dif.probRetrocederCorto;
    const agresividadEf =
      rasgos.agresividad !== undefined ? rasgos.agresividad : dif.agresividad;
    const probRetrocederLejosEf =
      rasgos.probRetrocederLejos !== undefined
        ? rasgos.probRetrocederLejos
        : iaGlobal.probRetrocederLejos;

    if (rasgos.probBloqueoFrontal !== undefined) {
      probBloqueoEf = jugadorDelante ? rasgos.probBloqueoFrontal : 0;
      probBloqueoCortoEf = jugadorDelante
        ? rasgos.probBloqueoCortoFrontal || dif.probBloqueoCorto
        : 0;
    }

    const proyectilPeligroso = this.proyectiles.some((p) => {
      if (!p.activo || p.atacante !== this.jugador || !p.hitbox || !p.hitbox.body) {
        return false;
      }
      const difX = p.x - this.cpu.x;
      const velX = p.hitbox.body.velocity.x;
      const enRango = Math.abs(difX) < iaGlobal.rangoDeteccionProyectil;
      const delanteDeCPU = difX * this.cpu.direccion > 0;
      const seAcerca = -difX * velX > 0;
      return enRango && delanteDeCPU && seAcerca;
    });

    const contextoNeutral = {
      distancia,
      proyectilPeligroso,
      probBloqueoEf,
      probBloqueoCortoEf,
      probRetrocederCortoEf,
      probRetrocederLejosEf,
      agresividadEf,
    };

    // Sincronizar con la fase real del luchador antes de evaluar el switch de la FSM
    this.sincronizarEstadoFSMCPU();

    switch (this.iaEstado) {
      case "TELEGRAPH":
        // Estado 1 (Anticipación): aviso activo, sin movimiento ni bloqueo
        entrada.bloquear = false;
        break;

      case "ATTACK":
        // Estado 2 (Acción): startup + active del ataque, sin bloqueo
        entrada.bloquear = false;
        break;

      case "RECOVER":
        // Estado 3 (Recuperación): vulnerable de verdad, prohibido bloquear (castigo justo)
        this.cpu.bloqueando = false;
        entrada.bloquear = false;
        break;

      case "APROXIMAR":
        // Patrulla / acercamiento activo hacia el jugador
        if (
          this.iaCadenaPendiente === "kick" &&
          !this.cpu.atacando &&
          distancia <= iaGlobal.rangoCadenaPatada
        ) {
          this.iaCadenaPendiente = null;
          this.iaEstado = "TELEGRAPH";
          this.iaAccionIdle = "esperar";
          entrada.patada = true;
          break;
        }

        this.iaTimerDecision -= delta;
        if (this.iaTimerDecision <= 0) {
          this.decidirTransicionNeutralCPU(contextoNeutral, entrada);
        }

        if (this.iaEstado === "APROXIMAR") {
          if (dirHaciaJugador > 0) entrada.der = true;
          else entrada.izq = true;
        } else if (this.iaEstado === "IDLE") {
          if (this.iaAccionIdle === "bloquear") {
            entrada.bloquear = true;
          } else if (this.iaAccionIdle === "retroceder") {
            if (dirHaciaJugador > 0) entrada.izq = true;
            else entrada.der = true;
          }
        }
        break;

      case "IDLE":
      default:
        this.iaEstado = "IDLE";

        // Si el jugador cruzó por detrás de KRON, suelta la guardia mientras gira
        if (rasgos.retrasoGiroMs && !jugadorDelante && this.iaAccionIdle === "bloquear") {
          this.iaAccionIdle = "esperar";
        }

        // Segundo disparo del Especial Doble de VEX Fase 2 (tras >= 600 ms, con su propio telegraph)
        if (
          this.iaEspecialDoblePendiente &&
          this.iaTimerEspecialDobleMs <= 0 &&
          !this.cpu.atacando
        ) {
          this.iaEspecialDoblePendiente = false;
          this.iaEstado = "TELEGRAPH";
          this.iaAccionIdle = "esperar";
          entrada.especialGratis = true;
          break;
        }

        // Cadena puño -> patada del Jefe VEX en Fase 2
        if (
          this.iaCadenaPendiente === "kick" &&
          !this.cpu.atacando &&
          distancia <= iaGlobal.rangoCadenaPatada
        ) {
          this.iaCadenaPendiente = null;
          this.iaEstado = "TELEGRAPH";
          this.iaAccionIdle = "esperar";
          entrada.patada = true;
          break;
        }

        this.iaTimerDecision -= delta;
        if (this.iaTimerDecision <= 0) {
          this.decidirTransicionNeutralCPU(contextoNeutral, entrada);
        }

        if (this.iaEstado === "APROXIMAR") {
          if (dirHaciaJugador > 0) entrada.der = true;
          else entrada.izq = true;
        } else if (this.iaEstado === "IDLE") {
          if (this.iaAccionIdle === "bloquear") {
            entrada.bloquear = true;
          } else if (this.iaAccionIdle === "retroceder") {
            if (dirHaciaJugador > 0) entrada.izq = true;
            else entrada.der = true;
          }
        }
        break;
    }

    return entrada;
  }

  // ==========================================================================
  // PROYECTILES, COLISIONES, HIT-STOP Y EFECTOS DE COMBATE
  // ==========================================================================
  dispararProyectilEspecial(atacante) {
    if (this.estadoRound !== "fighting") return;

    if (atacante === this.jugador) {
      this.estadisticas.especialesJugador++;
    }

    SONIDO.lanzarEspecial();

    const dir = atacante.direccion;
    const startX = atacante.x + dir * 48;
    const startY = atacante.y - 72;
    const color = atacante.colorPrimario;
    const anchoP = CONFIG_JUEGO.ATAQUES.special.anchoProyectil;
    const altoP = CONFIG_JUEGO.ATAQUES.special.altoProyectil;

    const contenedor = this.add.container(startX, startY).setDepth(20);
    const g = this.add.graphics();
    // Estela y núcleo del proyectil de plasma
    g.fillStyle(color, 0.35);
    g.fillEllipse(-dir * 12, 0, 54, 28);
    g.fillStyle(color, 0.9);
    g.fillCircle(0, 0, 14);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(dir * 3, 0, 7);
    contenedor.add(g);

    const hitbox = this.add.rectangle(startX, startY, anchoP, altoP, 0xffffff, 0);
    this.physics.add.existing(hitbox);
    hitbox.body.allowGravity = false;
    hitbox.body.setSize(anchoP, altoP);
    const factorVelP =
      (atacante.rasgos && atacante.rasgos.factorVelocidadProyectil) || 1;
    hitbox.body.setVelocityX(
      dir * CONFIG_JUEGO.ATAQUES.special.velocidadProyectil * factorVelP
    );

    const objProyectil = {
      atacante,
      contenedor,
      hitbox,
      color,
      activo: true,
      disparadoEnFase2: Boolean(this.cpu && this.cpu.faseJefe >= 2),
      get x() {
        return hitbox.x;
      },
      get y() {
        return hitbox.y;
      },
      obtenerHitbox: () => {
        const b = hitbox.body;
        return new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height);
      },
      destruir: () => {
        if (!objProyectil.activo) return;
        objProyectil.activo = false;
        contenedor.destroy();
        hitbox.destroy();
      },
    };

    this.proyectiles.push(objProyectil);
  }

  // ==========================================================================
  // SECRETO DE OBSERVACIÓN: LETRERO HOLOGRÁFICO ANÓMALO (SIN COLISIÓN FÍSICA)
  // ==========================================================================
  crearLetreroAnomalo() {
    this.limpiarLetreroAnomalo();
    const x = 815;
    const y = 318; // Alcanzable con patada aérea [K] y haz vertical cruzable con DASH

    const cont = this.add.container(x, y).setDepth(7);
    const haz = this.add.graphics();
    haz.fillStyle(0x00f0ff, 0.08);
    haz.fillRect(-26, 20, 52, CONFIG_JUEGO.SUELO_Y - y - 20);
    haz.lineStyle(1.5, 0x00f0ff, 0.35);
    haz.lineBetween(-26, 20, -26, CONFIG_JUEGO.SUELO_Y - y);
    haz.lineBetween(26, 20, 26, CONFIG_JUEGO.SUELO_Y - y);

    const marco = this.add
      .rectangle(0, 0, 108, 40, 0x0e0a1e, 0.85)
      .setStrokeStyle(2, 0x00f0ff, 0.92);
    const texto = this.add
      .text(0, 0, "AETHELGARD\n// ERR-96", {
        fontFamily: "monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#00f0ff",
        align: "center",
      })
      .setOrigin(0.5);

    cont.add([haz, marco, texto]);

    this.letreroAnomalo = {
      activo: true,
      reparado: false,
      x,
      y,
      cont,
      haz,
      marco,
      texto,
      timerGlitchMs: 0,
      obtenerZona() {
        return new Phaser.Geom.Rectangle(x - 54, y - 22, 108, 44);
      },
    };
  }

  limpiarLetreroAnomalo() {
    if (!this.letreroAnomalo) return;
    if (this.letreroAnomalo.cont && this.letreroAnomalo.cont.destroy) {
      this.letreroAnomalo.cont.destroy();
    }
    this.letreroAnomalo = null;
  }

  actualizarLetreroAnomalo(delta) {
    const l = this.letreroAnomalo;
    if (!l || !l.activo || l.reparado) return;

    l.timerGlitchMs += delta;
    if (l.timerGlitchMs >= 160) {
      l.timerGlitchMs = 0;
      const parpadeo = Math.random() < 0.45;
      l.marco.setStrokeStyle(2, parpadeo ? 0xff2a54 : 0x00f0ff, parpadeo ? 0.95 : 0.75);
      l.texto.setColor(parpadeo ? "#ffd600" : "#00f0ff");
      l.cont.setAlpha(parpadeo ? 0.55 : 0.96);
      if (Math.random() < 0.25 && this.emisorImpactoP1) {
        this.emisorImpactoP1.explode(3, l.x + Phaser.Math.Between(-30, 30), l.y);
      }
    }

    if (this.estadoRound !== "fighting") return;

    // 1. Patada aérea [K] sin consumir ataqueYaGolpeo ni dar energía/combo/hit-stop
    const golpePatadaAerea =
      this.jugador.atacando &&
      this.jugador.tipoAtaque === "kick" &&
      this.jugador.faseAtaque === "active" &&
      !this.jugador.enElSuelo() &&
      this.jugador.hitboxAtaqueActiva &&
      Phaser.Geom.Intersects.RectangleToRectangle(
        this.jugador.obtenerHitboxAtaque(),
        l.obtenerZona()
      );

    // 2. Atravesar el haz del letrero con el DASH
    const cruceConDash =
      this.jugador.estadoDash === "active" && Math.abs(this.jugador.x - l.x) <= 46;

    if (golpePatadaAerea || cruceConDash) {
      this.revelarSecretoObservacion();
    }
  }

  revelarSecretoObservacion() {
    const l = this.letreroAnomalo;
    if (!l || l.reparado) return;
    l.reparado = true;
    l.activo = false;

    // Efecto de reparación con fade (sin hit-stop, sin energía, sin combo)
    l.marco.setStrokeStyle(2.5, 0x00e676, 1);
    l.texto.setText("AETHELGARD\n// REPARADO").setColor("#4ade80");
    l.haz.clear();
    if (this.emisorImpactoP1) {
      this.emisorImpactoP1.explode(18, l.x, l.y);
    }
    this.tweens.add({
      targets: l.cont,
      alpha: 0,
      duration: 900,
      delay: 320,
      ease: "Quad.easeOut",
      onComplete: () => this.limpiarLetreroAnomalo(),
    });

    const res = PROGRESO.registrarSecreto("sec_letrero_glitch");
    if (res.nuevo) {
      // Aviso compacto arriba durante el combate + overlay completo al terminar el round
      mostrarOverlaySecreto(this, res.secreto, res.totalEncontrados, res.totalSecretos, {
        compacto: true,
      });
      this.secretosPendientesFinRound.push(res);
    }
  }

  // ==========================================================================
  // DRON PROCEDURAL DE SOPORTE (SERA-7 · AEGIS)
  // ==========================================================================
  crearDronSoporte(conf) {
    this.limpiarDronSoporte();
    const xIni = Phaser.Math.Clamp(
      this.cpu.x + this.cpu.direccion * (conf.offsetX || 52),
      CONFIG_JUEGO.LIMITE_IZQ,
      CONFIG_JUEGO.LIMITE_DER
    );
    const yIni = this.cpu.y + (conf.offsetY || -112);

    const contenedor = this.add.container(xIni, yIni).setDepth(22);
    const cuerpo = this.add.graphics();
    cuerpo.fillStyle(0x00e676, 0.2);
    cuerpo.fillCircle(0, 0, 22);
    cuerpo.fillStyle(0x0e1a18, 1);
    cuerpo.lineStyle(2.5, 0x00e676, 1);
    cuerpo.fillRoundedRect(-17, -12, 34, 24, 8);
    cuerpo.strokeRoundedRect(-17, -12, 34, 24, 8);
    // Núcleo y aletas orbitales
    cuerpo.fillStyle(0xe6fff5, 1);
    cuerpo.fillCircle(0, 0, 5.5);
    cuerpo.lineStyle(2, 0xe6fff5, 0.85);
    cuerpo.lineBetween(-22, 0, -17, 0);
    cuerpo.lineBetween(17, 0, 22, 0);

    const barraFondo = this.add.rectangle(0, -20, 36, 5, 0x090514, 0.9).setStrokeStyle(1, 0x00e676, 0.8);
    const barraVida = this.add.rectangle(-17, -20, 34, 3, 0x00e676, 1).setOrigin(0, 0.5);
    contenedor.add([cuerpo, barraFondo, barraVida]);

    const enlace = this.add.graphics().setDepth(19);
    const anilloReaparicion = this.add.graphics().setDepth(23).setVisible(false);

    this.dronSoporte = {
      conf,
      activo: true,
      estado: "activo", // 'activo' | 'esperando_respawn' | 'telegraph_respawn' | 'destruido'
      x: xIni,
      y: yIni,
      hpMax: conf.hp || 24,
      hp: conf.hp || 24,
      curacionAcumuladaRound: 0,
      timerCuracionMs: conf.intervaloCuracionMs || 2000,
      pausaCuracionMs: 0,
      reaparicionesRestantes:
        conf.reaparicionesMaxRound !== undefined ? conf.reaparicionesMaxRound : 1,
      timerReaparicionMs: 0,
      timerTelegraphReapMs: 0,
      contenedor,
      barraVida,
      enlace,
      anilloReaparicion,
      obtenerHurtbox() {
        const w = conf.anchoHurtbox || 38;
        const h = conf.altoHurtbox || 30;
        return new Phaser.Geom.Rectangle(this.x - w / 2, this.y - h / 2, w, h);
      },
    };
  }

  limpiarDronSoporte() {
    if (!this.dronSoporte) return;
    if (this.dronSoporte.contenedor) this.dronSoporte.contenedor.destroy();
    if (this.dronSoporte.enlace) this.dronSoporte.enlace.destroy();
    if (this.dronSoporte.anilloReaparicion) this.dronSoporte.anilloReaparicion.destroy();
    this.dronSoporte = null;
  }

  actualizarDronSoporte(delta) {
    const d = this.dronSoporte;
    if (!d || !this.cpu || this.cpu.derrotado) {
      if (d && d.enlace) d.enlace.clear();
      return;
    }

    const objetivoX = Phaser.Math.Clamp(
      this.cpu.x + this.cpu.direccion * (d.conf.offsetX || 52),
      CONFIG_JUEGO.LIMITE_IZQ + 10,
      CONFIG_JUEGO.LIMITE_DER - 10
    );
    const flotacion = Math.sin(this.time.now * 0.0055) * 9;
    const objetivoY = this.cpu.y + (d.conf.offsetY || -112) + flotacion;

    if (d.estado === "activo") {
      d.x = Phaser.Math.Linear(d.x, objetivoX, Math.min(1, delta * 0.009));
      d.y = Phaser.Math.Linear(d.y, objetivoY, Math.min(1, delta * 0.009));
      d.contenedor.setPosition(d.x, d.y).setVisible(true);
      d.barraVida.setScale(Phaser.Math.Clamp(d.hp / d.hpMax, 0, 1), 1);

      // Dibujar rayo de escudo/soporte hacia SERA-7
      d.enlace.clear();
      const pausaActiva = d.pausaCuracionMs > 0;
      d.enlace.lineStyle(2, pausaActiva ? 0x64748b : 0x00e676, pausaActiva ? 0.3 : 0.55);
      d.enlace.lineBetween(d.x, d.y + 8, this.cpu.x, this.cpu.y - 68);
      d.enlace.lineStyle(2, 0x00e676, 0.35);
      d.enlace.strokeEllipse(this.cpu.x, this.cpu.y - 58, 56, 114);

      if (this.estadoRound !== "fighting") return;

      if (d.pausaCuracionMs > 0) {
        d.pausaCuracionMs = Math.max(0, d.pausaCuracionMs - delta);
      } else if (
        d.curacionAcumuladaRound < (d.conf.topeCuracionRound || 25) &&
        this.cpu.vida < this.cpu.vidaMax
      ) {
        d.timerCuracionMs -= delta;
        if (d.timerCuracionMs <= 0) {
          d.timerCuracionMs = d.conf.intervaloCuracionMs || 2000;
          const restanteTope = (d.conf.topeCuracionRound || 25) - d.curacionAcumuladaRound;
          const cura = Math.min(d.conf.curacionPorPulso || 2, restanteTope, this.cpu.vidaMax - this.cpu.vida);
          if (cura > 0) {
            this.cpu.vida += cura;
            d.curacionAcumuladaRound += cura;
            this.mostrarTextoCuracion(this.cpu.x, this.cpu.y - 118, `+${cura} HP`);
            SONIDO.reproducirTono(520, 780, 0.08, "sine", 0.07);
          }
        }
      }
      return;
    }

    d.enlace.clear();
    d.contenedor.setVisible(false);

    if (this.estadoRound !== "fighting") return;

    if (d.estado === "esperando_respawn") {
      d.timerReaparicionMs -= delta;
      if (d.timerReaparicionMs <= 0) {
        d.estado = "telegraph_respawn";
        d.timerTelegraphReapMs = d.conf.telegraphReaparicionMs || 1000;
        d.x = objetivoX;
        d.y = objetivoY;
        d.anilloReaparicion.setVisible(true);
        SONIDO.reproducirTono(360, 880, 0.16, "triangle", 0.09);
      }
    } else if (d.estado === "telegraph_respawn") {
      d.x = objetivoX;
      d.y = objetivoY;
      d.timerTelegraphReapMs -= delta;
      const durTotal = d.conf.telegraphReaparicionMs || 1000;
      const progreso = Phaser.Math.Clamp(1 - d.timerTelegraphReapMs / durTotal, 0, 1);

      d.anilloReaparicion.clear();
      d.anilloReaparicion.lineStyle(3, 0x00e676, 0.85);
      d.anilloReaparicion.strokeCircle(d.x, d.y, 26 - progreso * 8);
      d.anilloReaparicion.fillStyle(0xe6fff5, 0.25 + progreso * 0.5);
      d.anilloReaparicion.fillCircle(d.x, d.y, 6 + progreso * 10);

      if (d.timerTelegraphReapMs <= 0) {
        d.anilloReaparicion.clear().setVisible(false);
        d.hp = d.hpMax;
        d.activo = true;
        d.estado = "activo";
        d.timerCuracionMs = d.conf.intervaloCuracionMs || 2000;
        d.pausaCuracionMs = 0;
        d.contenedor.setPosition(d.x, d.y).setVisible(true);
        this.emisorImpactoP2.explode(14, d.x, d.y);
      }
    }
  }

  mostrarTextoCuracion(x, y, texto) {
    const txt = this.add
      .text(x, y, texto, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "17px",
        color: "#00e676",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(40);
    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 580,
      ease: "Cubic.easeOut",
      onComplete: () => txt.destroy(),
    });
  }

  danarDronSoporte(dano, hitX, hitY) {
    const d = this.dronSoporte;
    if (!d || !d.activo || d.estado !== "activo") return;

    d.hp = Math.max(0, d.hp - dano);
    this.emisorImpactoP1.explode(12, hitX, hitY);
    SONIDO.impacto("punch");
    this.mostrarNumeroDano(hitX, hitY - 14, dano, false, 0x00e676);

    if (d.hp <= 0) {
      d.activo = false;
      d.contenedor.setVisible(false);
      d.enlace.clear();
      this.emisorImpactoP2.explode(26, d.x, d.y);
      this.cameras.main.shake(150, 0.009);
      SONIDO.impacto("special");

      // Recompensa al jugador: breve aturdimiento por sobrecarga a SERA-7
      const stunMs = d.conf.aturdimientoAlRomperMs || 320;
      if (stunMs > 0 && !this.cpu.derrotado) {
        this.cpu.cancelarAtaque();
        this.cpu.bloqueando = false;
        this.cpu.escudoVisual.setVisible(false);
        this.cpu.aturdidoMs = Math.max(this.cpu.aturdidoMs, stunMs);
      }

      this.mostrarTextoCuracion(d.x, d.y - 16, "¡DRON ROTO!");

      if (d.reaparicionesRestantes > 0) {
        d.reaparicionesRestantes--;
        d.estado = "esperando_respawn";
        d.timerReaparicionMs = d.conf.tiempoReaparicionMs || 12000;
      } else {
        d.estado = "destruido";
      }
    }
  }

  verificarImpactos() {
    if (this.estadoRound !== "fighting") return;

    // 0. Ataque cuerpo a cuerpo de KAI contra el Dron AEGIS (prioridad si conecta en salto)
    if (
      this.dronSoporte &&
      this.dronSoporte.activo &&
      this.jugador.atacando &&
      this.jugador.faseAtaque === "active" &&
      !this.jugador.ataqueYaGolpeo &&
      this.jugador.hitboxAtaqueActiva
    ) {
      const rectP1 = this.jugador.obtenerHitboxAtaque();
      const rectDron = this.dronSoporte.obtenerHurtbox();
      if (Phaser.Geom.Intersects.RectangleToRectangle(rectP1, rectDron)) {
        this.jugador.ataqueYaGolpeo = true;
        const datos = CONFIG_JUEGO.ATAQUES[this.jugador.tipoAtaque];
        const danoDron = Math.max(
          1,
          Math.round(datos.dano * (this.jugador.factorDanoJugador || 1))
        );
        this.jugador.agregarEnergia(CONFIG_JUEGO.ENERGIA_AL_GOLPEAR);
        this.danarDronSoporte(danoDron, this.dronSoporte.x, this.dronSoporte.y);
      }
    }

    // 1. Ataques cuerpo a cuerpo del Jugador hacia la CPU
    this.procesarChequeoMelee(this.jugador, this.cpu);
    if (this.estadoRound !== "fighting") return;

    // 2. Ataques cuerpo a cuerpo de la CPU hacia el Jugador
    this.procesarChequeoMelee(this.cpu, this.jugador);
    if (this.estadoRound !== "fighting") return;

    // 2B. Choque entre proyectiles opuestos: se anulan con chispas (anti-spam contra VOLT-9)
    for (let i = this.proyectiles.length - 1; i >= 0; i--) {
      const p1 = this.proyectiles[i];
      if (!p1 || !p1.activo) continue;
      for (let j = i - 1; j >= 0; j--) {
        const p2 = this.proyectiles[j];
        if (!p2 || !p2.activo || p1.atacante === p2.atacante) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(p1.obtenerHitbox(), p2.obtenerHitbox())) {
          const cx = (p1.x + p2.x) / 2;
          const cy = (p1.y + p2.y) / 2;
          p1.destruir();
          p2.destruir();
          this.emisorImpactoBloqueo.explode(22, cx, cy);
          SONIDO.impacto("block");
          const anillo = this.add
            .circle(cx, cy, 10, 0xffffff, 0)
            .setStrokeStyle(3, 0xffd600, 0.95)
            .setDepth(27);
          this.tweens.add({
            targets: anillo,
            scaleX: 3.4,
            scaleY: 3.4,
            alpha: 0,
            duration: 200,
            onComplete: () => anillo.destroy(),
          });
          break;
        }
      }
    }

    // 3. Actualizar y verificar colisión de proyectiles especiales
    for (let i = this.proyectiles.length - 1; i >= 0; i--) {
      if (this.estadoRound !== "fighting") break;

      const p = this.proyectiles[i];
      if (!p.activo) {
        this.proyectiles.splice(i, 1);
        continue;
      }

      p.contenedor.setPosition(p.hitbox.x, p.hitbox.y);

      // Si sale de la pantalla, destruir
      if (p.x < -40 || p.x > CONFIG_JUEGO.ANCHO + 40) {
        p.destruir();
        this.proyectiles.splice(i, 1);
        continue;
      }

      // Colisión de proyectil del jugador contra el Dron AEGIS
      if (
        p.atacante === this.jugador &&
        this.dronSoporte &&
        this.dronSoporte.activo &&
        Phaser.Geom.Intersects.RectangleToRectangle(
          p.obtenerHitbox(),
          this.dronSoporte.obtenerHurtbox()
        )
      ) {
        const hitX = p.x;
        const hitY = p.y;
        p.destruir();
        this.proyectiles.splice(i, 1);
        const danoEspDron = Math.max(
          1,
          Math.round(CONFIG_JUEGO.ATAQUES.special.dano * (this.jugador.factorDanoJugador || 1))
        );
        this.danarDronSoporte(danoEspDron, hitX, hitY);
        continue;
      }

      const defensor = p.atacante === this.jugador ? this.cpu : this.jugador;
      if (
        !defensor.derrotado &&
        Phaser.Geom.Intersects.RectangleToRectangle(
          p.obtenerHitbox(),
          defensor.obtenerHurtbox()
        )
      ) {
        const datos = CONFIG_JUEGO.ATAQUES.special;
        const dirImpacto = p.atacante.x <= defensor.x ? 1 : -1;
        const hitX = p.x;
        const hitY = p.y;
        const fueDisparadoEnFase2 = Boolean(p.disparadoEnFase2);
        p.destruir();
        this.proyectiles.splice(i, 1);

        this.aplicarImpactoConfirmado(
          p.atacante,
          defensor,
          datos,
          hitX,
          hitY,
          dirImpacto,
          true,
          fueDisparadoEnFase2
        );
      }
    }
  }

  procesarChequeoMelee(atacante, defensor) {
    if (
      this.estadoRound !== "fighting" ||
      !atacante.atacando ||
      atacante.faseAtaque !== "active" ||
      atacante.ataqueYaGolpeo ||
      !atacante.hitboxAtaqueActiva ||
      defensor.derrotado
    ) {
      return;
    }

    const rectAtaque = atacante.obtenerHitboxAtaque();
    const rectDefensor = defensor.obtenerHurtbox();

    if (Phaser.Geom.Intersects.RectangleToRectangle(rectAtaque, rectDefensor)) {
      atacante.ataqueYaGolpeo = true;
      const datos = CONFIG_JUEGO.ATAQUES[atacante.tipoAtaque];
      const dirImpacto = atacante.x <= defensor.x ? 1 : -1;
      const impactoX = (rectAtaque.centerX + rectDefensor.centerX) / 2;
      const impactoY = rectAtaque.centerY;

      this.aplicarImpactoConfirmado(
        atacante,
        defensor,
        datos,
        impactoX,
        impactoY,
        dirImpacto,
        false
      );
    }
  }

  aplicarImpactoConfirmado(
    atacante,
    defensor,
    datosAtaque,
    x,
    y,
    dirImpacto,
    esEspecial,
    disparadoEnFase2 = false
  ) {
    if (this.estadoRound !== "fighting") return;
    if (defensor.invulnerableMs > 0) return;

    // Aplicar modificadores de daño/knockback (mejoras de KAI, rivales y escudo del dron AEGIS)
    const mod = atacante.modificadoresFrameData || {};
    let factorDano = (mod.factorDano || 1) * (atacante.factorDanoJugador || 1);
    if (esEspecial && atacante.rasgos && atacante.rasgos.factorDanoEspecial) {
      factorDano *= atacante.rasgos.factorDanoEspecial;
    }
    if (defensor === this.cpu && this.dronSoporte && this.dronSoporte.activo) {
      factorDano *= this.dronSoporte.conf.factorDanoConEscudo || 0.75;
    }
    const factorKb = mod.factorKnockback || 1;
    const danoFinal = Math.max(1, Math.round(datosAtaque.dano * factorDano));
    const kbFinal = Math.round(datosAtaque.knockback * factorKb);

    const resultado = defensor.recibirImpacto(
      danoFinal,
      kbFinal,
      datosAtaque.hitstun,
      dirImpacto
    );

    // Pausar la curación del dron AEGIS cuando SERA-7 recibe un golpe (premia la presión)
    if (
      defensor === this.cpu &&
      this.dronSoporte &&
      this.dronSoporte.activo &&
      !resultado.bloqueado
    ) {
      this.dronSoporte.pausaCuracionMs = this.dronSoporte.conf.pausaCuracionAlGolpeMs || 1500;
    }

    // Si es un golpe normal, llena la barra de energía del atacante
    if (!esEspecial) {
      atacante.agregarEnergia(
        resultado.bloqueado
          ? CONFIG_JUEGO.ENERGIA_AL_BLOQUEAR
          : CONFIG_JUEGO.ENERGIA_AL_GOLPEAR
      );
    }

    // Registrar estadísticas (daño real en limpios y bloqueados, bloqueos y combos)
    const esJugadorAtacante = atacante === this.jugador;
    if (esJugadorAtacante) {
      this.estadisticas.danoJugador += resultado.danoReal;
    } else {
      this.estadisticas.danoCPU += resultado.danoReal;
    }

    if (resultado.bloqueado) {
      if (!esJugadorAtacante) {
        this.estadisticas.golpesBloqueadosJugador++;
      }
    } else if (esJugadorAtacante) {
      this.estadisticas.golpesJugador++;
      this.registrarGolpeCombo(this.comboJugador, this.textoComboP1, true);
      this.reiniciarCombo(this.comboCPU, this.textoComboP2);
    } else {
      this.estadisticas.golpesCPU++;
      this.registrarGolpeCombo(this.comboCPU, this.textoComboP2, false);
      this.reiniciarCombo(this.comboJugador, this.textoComboP1);
    }

    // Sonido del impacto
    SONIDO.impacto(resultado.bloqueado ? "block" : datosAtaque.tipo);

    // Sacudida de cámara
    if (resultado.bloqueado) {
      this.cameras.main.shake(70, 0.003);
    } else if (esEspecial) {
      this.cameras.main.shake(210, 0.013);
    } else {
      this.cameras.main.shake(110, datosAtaque.tipo === "kick" ? 0.007 : 0.0045);
    }

    // Chispas y partículas en el punto de impacto
    const colorChispa = resultado.bloqueado ? 0x38bdf8 : atacante.colorPrimario;
    const emisorElegido = resultado.bloqueado
      ? this.emisorImpactoBloqueo
      : esJugadorAtacante
      ? this.emisorImpactoP1
      : this.emisorImpactoP2;
    emisorElegido.explode(esEspecial ? 26 : 15, x, y);

    // Onda expansiva circular en el punto de impacto
    const onda = this.add
      .circle(x, y, 12, colorChispa, 0)
      .setStrokeStyle(3, 0xffffff, 0.9)
      .setDepth(26);
    const escalaFinal = esEspecial ? 4.2 : 2.6;
    this.tweens.add({
      targets: onda,
      scaleX: escalaFinal,
      scaleY: escalaFinal,
      alpha: 0,
      duration: 210,
      onComplete: () => onda.destroy(),
    });

    // Número de daño flotante
    this.mostrarNumeroDano(x, y - 18, resultado.danoReal, resultado.bloqueado, atacante.colorPrimario);

    // Verificar K.O. inmediato (sin activar hit-stop si el round termina)
    if (defensor.vida <= 0 && this.estadoRound === "fighting") {
      // Secreto de Habilidad: K.O. a VEX en Fase 2 con Onda Neón disparada DURANTE Fase 2
      // (funciona tanto en corrida con mejoras como en CORRIDA PURA)
      if (
        this.modo === "arcade" &&
        this.rivalConfig &&
        this.rivalConfig.esJefe &&
        defensor === this.cpu &&
        atacante === this.jugador &&
        esEspecial &&
        disparadoEnFase2 &&
        this.cpu.faseJefe >= 2
      ) {
        const resHab = PROGRESO.registrarSecreto("sec_ejecucion_neon");
        if (resHab.nuevo) {
          this.secretosPendientesFinRound.push(resHab);
        }
      }
      this.finalizarRound("KO");
      return;
    }

    // Transición a Fase 2 del Jefe VEX al bajar del 50 % de vida (SOLO en Modo Arcade, 1 vez/round)
    if (
      this.modo === "arcade" &&
      this.rivalConfig &&
      this.rivalConfig.esJefe &&
      defensor === this.cpu &&
      this.cpu.rasgos &&
      this.cpu.rasgos.umbralFase2 &&
      this.cpu.faseJefe === 1 &&
      this.cpu.vida > 0 &&
      this.cpu.vida <= this.cpu.vidaMax * this.cpu.rasgos.umbralFase2
    ) {
      this.activarFase2Jefe();
      return;
    }

    // Hit-stop (~60 ms congelando la acción para dar peso al golpe)
    const duracionHitStop = esEspecial
      ? CONFIG_JUEGO.HIT_STOP_ESPECIAL_MS
      : CONFIG_JUEGO.HIT_STOP_MS;
    this.activarHitStop(duracionHitStop);
  }

  activarHitStop(ms) {
    this.hitStopMs = Math.max(this.hitStopMs, ms);
    this.physics.world.pause();
  }

  desvanecerProyectilesConChispas() {
    for (let i = this.proyectiles.length - 1; i >= 0; i--) {
      const p = this.proyectiles[i];
      if (p && p.activo) {
        const px = p.x;
        const py = p.y;
        if (this.emisorImpactoBloqueo) {
          this.emisorImpactoBloqueo.explode(14, px, py);
        }
        const anillo = this.add
          .circle(px, py, 8, 0xffffff, 0)
          .setStrokeStyle(2.5, 0xff2a54, 0.9)
          .setDepth(27);
        this.tweens.add({
          targets: anillo,
          scaleX: 2.6,
          scaleY: 2.6,
          alpha: 0,
          duration: 200,
          onComplete: () => anillo.destroy(),
        });
        p.destruir();
      }
    }
    this.proyectiles = [];
  }

  activarFase2Jefe() {
    const rasgos = this.cpu.rasgos;
    const durTransicion = Math.min(1200, rasgos.transicionFase2MaxMs || 1050);

    this.cpu.faseJefe = 2;
    this.cpu.cancelarAtaque();
    this.cpu.bloqueando = false;
    this.cpu.escudoVisual.setVisible(false);
    this.cpu.invulnerableMs = durTransicion;
    this.cpu.energiaAlRecibirActual =
      rasgos.energiaAlRecibirFase2 || CONFIG_JUEGO.ENERGIA_AL_RECIBIR;
    this.transicionFase2Ms = durTransicion;
    this.iaEstado = "IDLE";
    this.iaAccionIdle = "esperar";
    this.iaCadenaPendiente = null;
    this.iaEspecialDoblePendiente = false;
    this.iaTimerEspecialDobleMs = 0;

    // Congelación justa para ambos lados: desvanecer proyectiles en vuelo con chispas
    this.desvanecerProyectilesConChispas();

    // Hit-stop largo, flash carmesí, onda de choque, "PROTOCOLO OMEGA", SFX y cambio a BGM jefe_fase2
    this.activarHitStop(rasgos.hitStopFase2Ms || 340);
    this.cameras.main.flash(320, 255, 42, 84);
    this.cameras.main.shake(320, 0.015);
    SONIDO.transicionJefe();
    SONIDO.iniciarMusica("jefe_fase2", 180);
    this.mostrarTextoAnuncio(rasgos.textoFase2 || "PROTOCOLO OMEGA", "#ff2a54", 1150);

    const pulso = this.add
      .circle(this.cpu.x, this.cpu.y - 60, 22, 0xff2a54, 0.25)
      .setStrokeStyle(4, 0xff2a54, 1)
      .setDepth(28);
    this.tweens.add({
      targets: pulso,
      scaleX: 7,
      scaleY: 7,
      alpha: 0,
      duration: 420,
      ease: "Cubic.easeOut",
      onComplete: () => pulso.destroy(),
    });
  }

  mostrarNumeroDano(x, y, dano, bloqueado, colorNum) {
    const textoStr = bloqueado ? `-${dano} BLOQUEO` : `-${dano}`;
    const colorHex = bloqueado ? "#7dd3fc" : colorNum === 0x00f0ff ? "#00f0ff" : "#ff6b8b";

    const txt = this.add
      .text(x, y, textoStr, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: bloqueado ? "18px" : "26px",
        color: colorHex,
        stroke: "#000000",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(40);

    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      scaleX: 1.18,
      scaleY: 1.18,
      duration: 620,
      ease: "Cubic.easeOut",
      onComplete: () => txt.destroy(),
    });
  }

  registrarGolpeCombo(datosCombo, objetoTexto, esJugador) {
    datosCombo.conteo++;
    datosCombo.timerMs = CONFIG_JUEGO.VENTANA_COMBO_MS;

    if (esJugador && datosCombo.conteo > this.estadisticas.comboMaxJugador) {
      this.estadisticas.comboMaxJugador = datosCombo.conteo;
    }

    if (datosCombo.conteo >= 2) {
      objetoTexto.setText(`¡${datosCombo.conteo} HITS!`);
      objetoTexto.setAlpha(1);
      objetoTexto.setScale(1.35);
      this.tweens.killTweensOf(objetoTexto);
      this.tweens.add({
        targets: objetoTexto,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Back.easeOut",
      });
    }
  }

  reiniciarCombo(datosCombo, objetoTexto) {
    datosCombo.conteo = 0;
    datosCombo.timerMs = 0;
    this.tweens.killTweensOf(objetoTexto);
    objetoTexto.setAlpha(0);
  }

  actualizarCombos(delta) {
    [
      [this.comboJugador, this.textoComboP1],
      [this.comboCPU, this.textoComboP2],
    ].forEach(([combo, texto]) => {
      if (combo.conteo > 0) {
        combo.timerMs -= delta;
        if (combo.timerMs <= 0) {
          this.reiniciarCombo(combo, texto);
        }
      }
    });
  }

  // ==========================================================================
  // MODO DE DEPURACIÓN DE CAJAS DE COLISIÓN (TECLA H)
  // ==========================================================================
  dibujarDebugHitboxes() {
    this.graficosDebug.clear();
    if (!this.debugHitboxes) {
      if (this.textoDebugFSM) {
        this.textoDebugFSM.setVisible(false);
      }
      if (this.textoDebugJugador) {
        this.textoDebugJugador.setVisible(false);
      }
      return;
    }

    // 1. Hurtboxes de ambos luchadores (VERDE normal; parpadeo CIAN/BLANCO claro durante i-frames)
    const pulsoIframe = Math.floor(this.time.now / 42) % 2 === 0;
    [this.jugador, this.cpu].forEach((luchador) => {
      const hurt = luchador.obtenerHurtbox();
      if (luchador.invulnerableMs > 0) {
        const colorIf = pulsoIframe ? 0xffffff : 0x00f0ff;
        this.graficosDebug.lineStyle(3, colorIf, pulsoIframe ? 1 : 0.45);
        this.graficosDebug.fillStyle(0x00f0ff, pulsoIframe ? 0.34 : 0.06);
      } else {
        this.graficosDebug.lineStyle(2, 0x00ff66, 0.95);
        this.graficosDebug.fillStyle(0x00ff66, 0.15);
      }
      this.graficosDebug.fillRectShape(hurt);
      this.graficosDebug.strokeRectShape(hurt);
    });

    // 2. Hitboxes de ataque activas en ROJO
    this.graficosDebug.lineStyle(2.5, 0xff1744, 1);
    this.graficosDebug.fillStyle(0xff1744, 0.3);
    [this.jugador, this.cpu].forEach((luchador) => {
      if (luchador.atacando && luchador.faseAtaque === "active" && luchador.hitboxAtaqueActiva) {
        const hit = luchador.obtenerHitboxAtaque();
        this.graficosDebug.fillRectShape(hit);
        this.graficosDebug.strokeRectShape(hit);
      }
    });

    // 3. Hitboxes de proyectiles en AMARILLO
    this.graficosDebug.lineStyle(2, 0xffea00, 1);
    this.graficosDebug.fillStyle(0xffea00, 0.28);
    this.proyectiles.forEach((p) => {
      if (p.activo) {
        const rectP = p.obtenerHitbox();
        this.graficosDebug.fillRectShape(rectP);
        this.graficosDebug.strokeRectShape(rectP);
      }
    });

    // 3B. Hurtbox propio del Dron AEGIS en el verde de SERA-7 (#00e676, cian reservado a KAI)
    if (this.dronSoporte && this.dronSoporte.activo) {
      this.graficosDebug.lineStyle(2, 0x00e676, 1);
      this.graficosDebug.fillStyle(0x00e676, 0.22);
      const hurtDron = this.dronSoporte.obtenerHurtbox();
      this.graficosDebug.fillRectShape(hurtDron);
      this.graficosDebug.strokeRectShape(hurtDron);
    }

    // 4. Estado actual de KAI (DASH / DASH-REC / I-FRAMES) y de la FSM de la CPU
    if (this.textoDebugJugador && this.jugador) {
      let etqP1 = "IDLE";
      let colP1 = "#cbd5e1";
      if (this.jugador.estadoDash === "active") {
        etqP1 = this.jugador.invulnerableMs > 0 ? "DASH [I-FRAMES]" : "DASH";
        colP1 = this.jugador.invulnerableMs > 0 ? "#ffffff" : "#00f0ff";
      } else if (this.jugador.estadoDash === "recovery") {
        etqP1 = "DASH-REC";
        colP1 = "#ff7b00";
      } else if (this.jugador.aturdidoMs > 0) {
        etqP1 = "STUN";
        colP1 = "#ff2a54";
      } else if (this.jugador.atacando) {
        etqP1 = `ATK:${String(this.jugador.faseAtaque || "").toUpperCase()}`;
        colP1 = "#ffd600";
      } else if (this.jugador.bloqueando) {
        etqP1 = "BLOCK";
        colP1 = "#38bdf8";
      }
      const etqP1Y = Math.max(24, this.jugador.y - this.jugador.altoHurtbox - 14);
      this.textoDebugJugador
        .setPosition(this.jugador.x, etqP1Y)
        .setText(etqP1)
        .setColor(colP1)
        .setVisible(true);
    }

    if (this.textoDebugFSM && this.cpu) {
      const coloresEstado = {
        IDLE: "#cbd5e1",
        APROXIMAR: "#00f0ff",
        TELEGRAPH: "#ffd600",
        ATTACK: "#ff2a54",
        RECOVER: "#00e676",
      };
      const colorHex = coloresEstado[this.iaEstado] || "#00f0ff";
      const hurtCPU = this.cpu.obtenerHurtbox();
      const etqY = Math.max(24, this.cpu.y - this.cpu.altoHurtbox - 14);
      this.textoDebugFSM
        .setPosition(this.cpu.x, etqY)
        .setText(`FSM: ${this.iaEstado} [${Math.round(hurtCPU.width)}x${Math.round(hurtCPU.height)}]`)
        .setColor(colorHex)
        .setVisible(true);
    }
  }

  // ==========================================================================
  // ORIENTACIÓN AUTOMÁTICA Y SEPARACIÓN DE CUERPOS (PUSHBOX)
  // ==========================================================================
  resolverPosicionYDirecciones(delta = 16) {
    // 1. Siempre se miran el uno al otro (excepto si alguno cayó derrotado;
    //    rivales con retrasoGiroMs como KRON tardan en girarse al recibir cross-up)
    if (!this.jugador.derrotado && !this.cpu.derrotado) {
      const dirDeseadaP1 = this.jugador.x < this.cpu.x ? 1 : -1;
      const dirDeseadaCPU = -dirDeseadaP1;
      this.jugador.direccion = dirDeseadaP1;

      const retrasoGiro = (this.cpu.rasgos && this.cpu.rasgos.retrasoGiroMs) || 0;
      if (retrasoGiro > 0 && this.cpu.direccion !== dirDeseadaCPU) {
        if (this.cpu.timerGiroMs <= 0) {
          this.cpu.timerGiroMs = retrasoGiro;
        } else {
          this.cpu.timerGiroMs -= delta;
          if (this.cpu.timerGiroMs <= 0) {
            this.cpu.timerGiroMs = 0;
            this.cpu.direccion = dirDeseadaCPU;
          }
        }
      } else {
        this.cpu.timerGiroMs = 0;
        this.cpu.direccion = dirDeseadaCPU;
      }
    }

    // 2. Evitar que los luchadores se atraviesen (salvo durante un Dash con cruce <= 140 px)
    const atravesandoEnDash = this.jugador.atraviesaEnDash();
    const diffY = Math.abs(this.jugador.y - this.cpu.y);
    const diffX = this.jugador.x - this.cpu.x;
    const distH = Math.abs(diffX);

    if (!atravesandoEnDash && diffY < 92 && distH < CONFIG_JUEGO.SEPARACION_MIN) {
      const empuje = (CONFIG_JUEGO.SEPARACION_MIN - distH) / 2;
      const p1AIzquierda =
        diffX < 0 ||
        (diffX === 0 &&
          (this.jugador.ultimoDirDash !== 0
            ? this.jugador.ultimoDirDash > 0
              ? false
              : true
            : this.jugador.direccion === 1));
      if (p1AIzquierda) {
        this.jugador.x -= empuje;
        this.cpu.x += empuje;
      } else {
        this.jugador.x += empuje;
        this.cpu.x -= empuje;
      }
    }

    // 3. Mantener siempre dentro de los límites de la arena y resolver solape junto a la pared
    this.jugador.x = Phaser.Math.Clamp(
      this.jugador.x,
      CONFIG_JUEGO.LIMITE_IZQ,
      CONFIG_JUEGO.LIMITE_DER
    );
    this.cpu.x = Phaser.Math.Clamp(
      this.cpu.x,
      CONFIG_JUEGO.LIMITE_IZQ,
      CONFIG_JUEGO.LIMITE_DER
    );

    if (!atravesandoEnDash && diffY < 92) {
      const distPostClamp = Math.abs(this.jugador.x - this.cpu.x);
      if (distPostClamp < CONFIG_JUEGO.SEPARACION_MIN) {
        if (this.jugador.x <= this.cpu.x) {
          if (this.jugador.x <= CONFIG_JUEGO.LIMITE_IZQ + 1) {
            this.cpu.x = Math.min(
              CONFIG_JUEGO.LIMITE_DER,
              this.jugador.x + CONFIG_JUEGO.SEPARACION_MIN
            );
          } else {
            this.jugador.x = Math.max(
              CONFIG_JUEGO.LIMITE_IZQ,
              this.cpu.x - CONFIG_JUEGO.SEPARACION_MIN
            );
          }
        } else if (this.jugador.x >= CONFIG_JUEGO.LIMITE_DER - 1) {
          this.cpu.x = Math.max(
            CONFIG_JUEGO.LIMITE_IZQ,
            this.jugador.x - CONFIG_JUEGO.SEPARACION_MIN
          );
        } else {
          this.jugador.x = Math.min(
            CONFIG_JUEGO.LIMITE_DER,
            this.cpu.x + CONFIG_JUEGO.SEPARACION_MIN
          );
        }
      }
    }
  }

  // ==========================================================================
  // ACTUALIZACIÓN DEL HUD (VIDA REAL, VIDA FANTASMA Y ENERGÍA)
  // ==========================================================================
  actualizarHUD(delta) {
    const dtSeg = delta / 1000;

    // Suavizado de la "vida fantasma" detrás de la vida real
    if (this.vidaFantasmaJugador > this.jugador.vida) {
      this.vidaFantasmaJugador = Math.max(
        this.jugador.vida,
        this.vidaFantasmaJugador - CONFIG_JUEGO.VELOCIDAD_VIDA_FANTASMA * dtSeg
      );
    } else {
      this.vidaFantasmaJugador = this.jugador.vida;
    }

    if (this.vidaFantasmaCPU > this.cpu.vida) {
      this.vidaFantasmaCPU = Math.max(
        this.cpu.vida,
        this.vidaFantasmaCPU - CONFIG_JUEGO.VELOCIDAD_VIDA_FANTASMA * dtSeg
      );
    } else {
      this.vidaFantasmaCPU = this.cpu.vida;
    }

    // Actualizar escala horizontal de barras de vida con vida / vidaMax real (p. ej. 130 HP)
    this.barraVidaP1.scaleX = Phaser.Math.Clamp(
      this.jugador.vida / this.jugador.vidaMax,
      0,
      1
    );
    this.barraFantasmaP1.scaleX = Phaser.Math.Clamp(
      this.vidaFantasmaJugador / this.jugador.vidaMax,
      0,
      1
    );

    this.barraVidaP2.scaleX = Phaser.Math.Clamp(
      this.cpu.vida / this.cpu.vidaMax,
      0,
      1
    );
    this.barraFantasmaP2.scaleX = Phaser.Math.Clamp(
      this.vidaFantasmaCPU / this.cpu.vidaMax,
      0,
      1
    );

    if (this.textoVidaP1) {
      this.textoVidaP1.setText(`${Math.ceil(this.jugador.vida)}/${this.jugador.vidaMax} HP`);
    }
    if (this.textoVidaP2) {
      this.textoVidaP2.setText(`${Math.ceil(this.cpu.vida)}/${this.cpu.vidaMax} HP`);
    }

    // Actualizar barras de energía y brillo cuando están al 100%
    this.barraEnergiaP1.scaleX = Phaser.Math.Clamp(
      this.jugador.energia / CONFIG_JUEGO.ENERGIA_MAX,
      0,
      1
    );
    this.barraEnergiaP2.scaleX = Phaser.Math.Clamp(
      this.cpu.energia / CONFIG_JUEGO.ENERGIA_MAX,
      0,
      1
    );

    const pulso = 0.65 + Math.sin(this.time.now * 0.015) * 0.35;
    if (this.jugador.energia >= CONFIG_JUEGO.ENERGIA_MAX) {
      this.barraEnergiaP1.setFillStyle(0xffd600, pulso);
      this.marcoEnergiaP1.setStrokeStyle(2.5, 0xffd600, 1);
      this.textoEnergiaP1.setText("⚡ ¡ESPECIAL LISTO! PULSA [L]").setColor("#ffd600");
    } else {
      this.barraEnergiaP1.setFillStyle(0x00f0ff, 1);
      this.marcoEnergiaP1.setStrokeStyle(2, 0x00f0ff, 0.7);
      this.textoEnergiaP1
        .setText(`ENERGÍA ESPECIAL (${Math.floor(this.jugador.energia)}%)`)
        .setColor("#94a3b8");
    }

    if (this.cpu.energia >= CONFIG_JUEGO.ENERGIA_MAX) {
      this.barraEnergiaP2.setFillStyle(0xffd600, pulso);
      this.textoEnergiaP2.setText("⚡ ¡ESPECIAL CPU LISTO!").setColor("#ffd600");
    } else {
      this.barraEnergiaP2.setFillStyle(0xff2a54, 1);
      this.textoEnergiaP2
        .setText(`ENERGÍA CPU (${Math.floor(this.cpu.energia)}%)`)
        .setColor("#94a3b8");
    }
  }

  // ==========================================================================
  // BUCLE PRINCIPAL (update con delta time)
  // ==========================================================================
  update(time, delta) {
    if (this.pausado) return;

    // 1. Gestionar Hit-Stop (congela la acción ~60 ms en cada impacto)
    if (this.hitStopMs > 0) {
      this.hitStopMs -= delta;
      if (this.hitStopMs <= 0) {
        this.hitStopMs = 0;
        if (!this.pausado) {
          this.physics.world.resume();
        }
      }
      this.actualizarHUD(delta);
      this.dibujarDebugHitboxes();
      return;
    }

    // 2. Factor de cámara lenta al finalizar el round
    let deltaEfectivo = delta;
    if (this.camaraLentaMs > 0) {
      this.camaraLentaMs -= delta;
      deltaEfectivo = delta * 0.3;
    }

    // 3. Actualizar entradas y estado de ambos luchadores
    const entradaJugador = this.obtenerEntradaJugador();
    const entradaCPU = this.obtenerEntradaCPU(deltaEfectivo);

    const factorVelCPU =
      this.confDificultad.factorVelocidad *
      ((this.cpu.rasgos && this.cpu.rasgos.factorVelocidad) || 1);
    this.jugador.actualizar(deltaEfectivo, entradaJugador, 1.0);
    this.cpu.actualizar(deltaEfectivo, entradaCPU, factorVelCPU);
    this.sincronizarEstadoFSMCPU();
    this.actualizarDronSoporte(deltaEfectivo);
    this.actualizarLetreroAnomalo(deltaEfectivo);

    // 4. Orientación cara a cara y empuje de cuerpos
    this.resolverPosicionYDirecciones(deltaEfectivo);

    // 5. Detectar impactos de ataques y proyectiles
    if (this.estadoRound === "fighting") {
      this.verificarImpactos();
      this.sincronizarEstadoFSMCPU();
      this.actualizarCombos(deltaEfectivo);

      // 6. Temporizador del round (pausado durante la transición PROTOCOLO OMEGA de VEX)
      if (this.transicionFase2Ms > 0) {
        this.transicionFase2Ms = Math.max(0, this.transicionFase2Ms - delta);
      } else {
        this.tiempoCombateMs += delta;
        this.acumuladorSegundo += delta;
        if (this.acumuladorSegundo >= 1000) {
          this.acumuladorSegundo -= 1000;
          this.tiempoRestante = Math.max(0, this.tiempoRestante - 1);
          this.textoTimer.setText(String(this.tiempoRestante));

          if (this.tiempoRestante <= 10) {
            this.textoTimer.setColor("#ff2a54");
          }

          if (this.tiempoRestante <= 0) {
            this.finalizarRound("TIME");
          }
        }
      }
    }

    // 7. Refrescar HUD y capa de depuración de hitboxes
    this.actualizarHUD(delta);
    this.dibujarDebugHitboxes();
  }
}

// ============================================================================
// 7. ESCENA 3: RESULTADOS DE LA PARTIDA (ResultScene)
// ============================================================================
class ResultScene extends Phaser.Scene {
  constructor() {
    super("ResultScene");
  }

  init(data) {
    this.modo = (data && data.modo) || "libre";
    this.esDueloSecreto = Boolean(data && data.esDueloSecreto);
    this.victoria = Boolean(data && data.victoria);
    this.victoriaArcade = Boolean(data && data.victoriaArcade);
    this.capituloActual =
      data && typeof data.capituloActual === "number"
        ? data.capituloActual
        : PROGRESO.datos.capituloActual || 1;
    this.indiceEncuentro =
      data && typeof data.indiceEncuentro === "number"
        ? data.indiceEncuentro
        : PROGRESO.datos.indiceEncuentro || 0;
    this.rivalDerrotador = (data && data.rivalDerrotador) || null;
    this.estadisticasArcade = (data && data.estadisticasArcade) || null;
    this.historialArcade = (data && data.historialArcade) || [];
    this.creditosFinales =
      data && typeof data.creditosFinales === "number"
        ? data.creditosFinales
        : PROGRESO.datos.creditos || 0;
    this.roundsJugador = (data && data.roundsJugador) || 0;
    this.roundsCPU = (data && data.roundsCPU) || 0;
    this.dificultad = (data && data.dificultad) || "normal";
    const stats = (data && data.estadisticas) || {};
    this.estadisticas = {
      golpesJugador: stats.golpesJugador || 0,
      golpesCPU: stats.golpesCPU || 0,
      golpesBloqueadosJugador: stats.golpesBloqueadosJugador || 0,
      especialesJugador: stats.especialesJugador || 0,
      danoJugador: stats.danoJugador || 0,
      danoCPU: stats.danoCPU || 0,
      comboMaxJugador: stats.comboMaxJugador || 0,
    };
    this.esNuevoRecord = false;
    this.enTransicion = false;
  }

  /**
   * Fórmula de calificación final (S / A / B / C / D):
   * - Base resultado: Victoria +45 pts | Derrota +15 pts
   * - Rounds: +12 por round ganado, -6 por round perdido
   * - Balance de daño: Clamp(round((danoJugador - danoCPU) / 8), -15, +20)
   * - Técnica: Combo máx. (×3, tope +12) + Bloqueos (×2, tope +8) + Onda Neón (×2, tope +5)
   * - Bono dificultad (solo en victoria): Normal +5 | Difícil +12
   * Umbrales: S >= 85 | A >= 68 | B >= 50 | C >= 25 | D < 25
   */
  calcularCalificacionDatos(victoria, roundsJugador, roundsCPU, est, dificultad) {
    let puntaje = victoria ? 45 : 15;
    puntaje += roundsJugador * 12 - roundsCPU * 6;
    puntaje += Phaser.Math.Clamp(Math.round((est.danoJugador - est.danoCPU) / 8), -15, 20);
    puntaje += Math.min(12, (est.comboMaxJugador || 0) * 3);
    puntaje += Math.min(8, (est.golpesBloqueadosJugador || 0) * 2);
    puntaje += Math.min(5, (est.especialesJugador || 0) * 2);

    if (victoria) {
      if (dificultad === "dificil") puntaje += 12;
      else if (dificultad === "normal") puntaje += 5;
    }

    puntaje = Math.max(0, Math.round(puntaje));

    if (puntaje >= 85) {
      return { rango: "S", puntaje, colorHex: "#ffd600", colorNum: 0xffd600, lema: "LEYENDA NEÓN" };
    }
    if (puntaje >= 68) {
      return { rango: "A", puntaje, colorHex: "#00f0ff", colorNum: 0x00f0ff, lema: "MAESTRO CIAN-RYU" };
    }
    if (puntaje >= 50) {
      return { rango: "B", puntaje, colorHex: "#00e676", colorNum: 0x00e676, lema: "COMBATE SÓLIDO" };
    }
    if (puntaje >= 25) {
      return { rango: "C", puntaje, colorHex: "#ff7b00", colorNum: 0xff7b00, lema: "EN ENTRENAMIENTO" };
    }
    return { rango: "D", puntaje, colorHex: "#ff2a54", colorNum: 0xff2a54, lema: "SISTEMA SUPERADO" };
  }

  calcularCalificacion() {
    return this.calcularCalificacionDatos(
      this.victoria,
      this.roundsJugador,
      this.roundsCPU,
      this.estadisticas,
      this.dificultad
    );
  }

  create() {
    window.focus();
    this.input.on("pointerdown", () => {
      window.focus();
      SONIDO.iniciar();
    });

    this.confirmacionAbierta = false;
    this.elementosConfirmacion = [];

    this.events.once("shutdown", () => {
      this.cerrarConfirmacionNuevoArcade();
      if (this.input && this.input.keyboard) {
        this.input.keyboard.removeAllListeners();
      }
      if (this.time) {
        this.time.removeAllEvents();
      }
      if (this.tweens) {
        this.tweens.killAll();
      }
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(350, 0, 0, 0);

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const colorTema = this.victoria ? 0x00f0ff : 0xff2a54;
    const colorHex = this.victoria ? "#00f0ff" : "#ff2a54";

    // Fondo degradado
    const g = this.add.graphics();
    g.fillGradientStyle(0x090514, 0x090514, 0x1f0d2e, 0x0f081d, 1);
    g.fillRect(0, 0, ANCHO, ALTO);

    // Partículas de celebración / ambiente
    this.add.particles(0, 0, "tex_particula", {
      x: { min: 40, max: ANCHO - 40 },
      y: { min: 40, max: ALTO - 40 },
      speedY: { min: -50, max: -15 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.75, end: 0 },
      tint: [colorTema, 0xffd600],
      lifespan: 2600,
      frequency: 90,
      blendMode: "ADD",
    });

    // Sonido de resultado y música tranquila de menú
    if (this.victoriaArcade) {
      SONIDO.fanfarriaVictoria();
    } else if (this.victoria) {
      SONIDO.uiConfirmar();
    } else {
      SONIDO.anuncioKO();
    }
    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("menu", 450);

    // Título principal: ¡CAMPEÓN ARCADE!, ¡VICTORIA! o DERROTA
    const textoTitulo = this.victoriaArcade
      ? "¡CAMPEÓN ARCADE!"
      : this.victoria
      ? "¡VICTORIA!"
      : "DERROTA";
    const strokeTitulo = this.victoriaArcade ? "#ffd600" : colorHex;
    const titulo = this.add
      .text(ANCHO / 2, this.victoriaArcade ? 42 : 60, textoTitulo, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: this.victoriaArcade ? "48px" : "64px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: strokeTitulo,
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: titulo,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    let sub = this.victoria
      ? "¡Has dominado la Cyber Arena!"
      : "VEX (CPU) ha ganado el combate. ¡Inténtalo de nuevo!";
    if (this.victoriaArcade) {
      sub = "¡Has completado los 3 capítulos y los 7 encuentros del Cyber-Dojo!";
    } else if (this.modo === "arcade" && this.rivalDerrotador) {
      sub = `Derrotado por ${this.rivalDerrotador.nombre} (${this.rivalDerrotador.etiqueta} · ${this.rivalDerrotador.arquetipo}). Reintenta sin perder tu progreso.`;
    }

    this.add
      .text(ANCHO / 2, this.victoriaArcade ? 82 : 110, sub, {
        fontFamily: "sans-serif",
        fontSize: "14px",
        color: "#cbd5e1",
      })
      .setOrigin(0.5);

    // Calificación final (y registro de récord si es Victoria Arcade)
    const calif = this.calcularCalificacion();
    const tiempoTotalArcade = this.historialArcade.reduce(
      (acum, item) => acum + (item.tiempoSeg || 0),
      0
    );
    let infoRecordArcade = null;
    if (this.victoriaArcade) {
      infoRecordArcade = PROGRESO.registrarRecordArcade(
        calif.rango,
        Math.max(1, tiempoTotalArcade)
      );
      this.esNuevoRecord = infoRecordArcade.esNuevoRecord;
    }

    let filasCountParaDelay = 6;

    if (this.victoriaArcade) {
      // ======================================================================
      // LAYOUT VICTORIA ARCADE: tabla compacta de los 7 encuentros en 960x540
      // ======================================================================
      const panelStatsX = 342;
      const panelY = 276;
      const panelAncho = 620;
      const panelAlto = 326;

      this.add
        .rectangle(panelStatsX, panelY, panelAncho, panelAlto, 0x110c1f, 0.94)
        .setStrokeStyle(2.5, 0xffd600, 0.9);

      this.add
        .text(panelStatsX, 132, "REGISTRO DE LOS 7 ENCUENTROS ARCADE", {
          fontFamily: "sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#ffd600",
          letterSpacing: 1.5,
        })
        .setOrigin(0.5);

      const xEtiq = 54;
      const xRival = 128;
      const xTiempo = 336;
      const xDano = 468;
      const xRango = 622;

      const estiloCab = {
        fontFamily: "monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#00f0ff",
      };
      this.add.text(xEtiq, 156, "ETIQ.", estiloCab).setOrigin(0, 0.5);
      this.add.text(xRival, 156, "RIVAL", estiloCab).setOrigin(0, 0.5);
      this.add.text(xTiempo, 156, "TIEMPO", estiloCab).setOrigin(0.5, 0.5);
      this.add.text(xDano, 156, "DAÑO REC.", estiloCab).setOrigin(0.5, 0.5);
      this.add.text(xRango, 156, "RANGO", estiloCab).setOrigin(1, 0.5);

      const sepSup = this.add.graphics();
      sepSup.lineStyle(1, 0x334155, 0.9);
      sepSup.lineBetween(48, 168, 636, 168);

      const encuentrosMostrar = this.historialArcade.slice(-7);
      filasCountParaDelay = Math.max(4, encuentrosMostrar.length);

      encuentrosMostrar.forEach((item, idx) => {
        const y = 184 + idx * 23;
        const califRival = this.calcularCalificacionDatos(
          true,
          item.roundsJugador || 1,
          item.roundsCPU || 0,
          item.estadisticas || { danoJugador: item.danoInfligido || 0, danoCPU: item.danoRecibido || 0 },
          item.dificultad || "normal"
        );
        const delayFila = 120 + idx * 65;

        const tEtiq = this.add
          .text(xEtiq, y, String(item.etiqueta || "-").padEnd(4, " "), {
            fontFamily: "monospace",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ffd600",
          })
          .setOrigin(0, 0.5)
          .setAlpha(0);

        const tRival = this.add
          .text(xRival, y, String(item.nombre || "RIVAL"), {
            fontFamily: "monospace",
            fontSize: "12px",
            color: "#f1f5f9",
          })
          .setOrigin(0, 0.5)
          .setAlpha(0);

        const tTiempo = this.add
          .text(xTiempo, y, `${item.tiempoSeg || 0}s`, {
            fontFamily: "monospace",
            fontSize: "12px",
            color: "#cbd5e1",
          })
          .setOrigin(0.5, 0.5)
          .setAlpha(0);

        const tDano = this.add
          .text(xDano, y, `${item.danoRecibido || 0} pts`, {
            fontFamily: "monospace",
            fontSize: "12px",
            color: "#ff6b8b",
          })
          .setOrigin(0.5, 0.5)
          .setAlpha(0);

        const tRango = this.add
          .text(xRango, y, califRival.rango, {
            fontFamily: "Impact, 'Arial Black', sans-serif",
            fontSize: "15px",
            color: califRival.colorHex,
          })
          .setOrigin(1, 0.5)
          .setAlpha(0);

        this.tweens.add({
          targets: [tEtiq, tRival, tTiempo, tDano, tRango],
          alpha: 1,
          duration: 220,
          delay: delayFila,
          ease: "Quad.easeOut",
        });
      });

      // Resumen inferior dentro del panel izquierdo (tiempo total, créditos, stats)
      const sepInf = this.add.graphics();
      sepInf.lineStyle(1, 0x334155, 0.9);
      sepInf.lineBetween(48, 352, 636, 352);

      this.add
        .text(
          panelStatsX,
          376,
          `TIEMPO TOTAL: ${tiempoTotalArcade}s    |    CRÉDITOS TOTALES: ${this.creditosFinales} CR`,
          {
            fontFamily: "monospace",
            fontSize: "14px",
            fontStyle: "bold",
            color: "#ffd600",
          }
        )
        .setOrigin(0.5);

      this.add
        .text(
          panelStatsX,
          406,
          `DAÑO: ${this.estadisticas.danoJugador} / ${this.estadisticas.danoCPU}   |   COMBO MÁX: ${this.estadisticas.comboMaxJugador}   |   ESPECIALES: ${this.estadisticas.especialesJugador}`,
          {
            fontFamily: "monospace",
            fontSize: "12px",
            color: "#cbd5e1",
          }
        )
        .setOrigin(0.5);
    } else {
      // ======================================================================
      // LAYOUT ESTÁNDAR (Combate Libre o Derrota en Arcade)
      // ======================================================================
      const panelStatsX = 350;
      const panelY = 278;
      const panelAncho = 540;
      const panelAlto = 264;

      this.add
        .rectangle(panelStatsX, panelY, panelAncho, panelAlto, 0x110c1f, 0.92)
        .setStrokeStyle(2.5, colorTema, 0.85);

      this.add
        .text(panelStatsX, panelY - 108, "ESTADÍSTICAS DEL COMBATE", {
          fontFamily: "sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffd600",
          letterSpacing: 2,
        })
        .setOrigin(0.5);

      const nombreDif =
        (CONFIG_JUEGO.DIFICULTADES[this.dificultad] &&
          CONFIG_JUEGO.DIFICULTADES[this.dificultad].nombre) ||
        "NORMAL";

      const filas = [
        { etiqueta: "Rounds Ganados (Tú vs CPU)", texto: `${this.roundsJugador}  -  ${this.roundsCPU}` },
        { etiqueta: "Daño Total Infligido", valor: this.estadisticas.danoJugador, sufijo: " pts" },
        { etiqueta: "Daño Total Recibido", valor: this.estadisticas.danoCPU, sufijo: " pts", color: "#ff6b8b" },
        { etiqueta: "Golpes Acertados", valor: this.estadisticas.golpesJugador, sufijo: "" },
        { etiqueta: "Golpes Bloqueados", valor: this.estadisticas.golpesBloqueadosJugador, sufijo: "" },
        { etiqueta: "Combo Máximo", valor: this.estadisticas.comboMaxJugador, sufijo: " Hits" },
        { etiqueta: "Especiales «Onda Neón»", valor: this.estadisticas.especialesJugador, sufijo: "" },
        { etiqueta: "Dificultad Jugada", texto: nombreDif },
      ];
      filasCountParaDelay = filas.length;

      filas.forEach((fila, idx) => {
        const y = panelY - 68 + idx * 25;
        const delayMs = 110 + idx * 75;
        const esNumerica = typeof fila.valor === "number";

        const txtEtiqueta = this.add
          .text(panelStatsX - 242, y, fila.etiqueta, {
            fontFamily: "sans-serif",
            fontSize: "14px",
            color: "#cbd5e1",
          })
          .setOrigin(0, 0.5)
          .setAlpha(0);

        const txtValor = this.add
          .text(
            panelStatsX + 242,
            y,
            esNumerica ? `0${fila.sufijo}` : fila.texto,
            {
              fontFamily: "sans-serif",
              fontSize: "14px",
              fontStyle: "bold",
              color: fila.color || colorHex,
            }
          )
          .setOrigin(1, 0.5)
          .setAlpha(0);

        txtEtiqueta.x -= 14;
        txtValor.x += 14;

        this.tweens.add({
          targets: txtEtiqueta,
          x: panelStatsX - 242,
          alpha: 1,
          duration: 240,
          delay: delayMs,
          ease: "Quad.easeOut",
        });

        this.tweens.add({
          targets: txtValor,
          x: panelStatsX + 242,
          alpha: 1,
          duration: 240,
          delay: delayMs,
          ease: "Quad.easeOut",
        });

        if (esNumerica && fila.valor > 0) {
          this.tweens.addCounter({
            from: 0,
            to: fila.valor,
            duration: 440,
            delay: delayMs + 40,
            ease: "Cubic.easeOut",
            onUpdate: (tween) => {
              txtValor.setText(`${Math.round(tween.getValue())}${fila.sufijo}`);
            },
          });
        }
      });
    }

    // Panel derecho: calificación final S / A / B / C / D (+ ¡NUEVO RÉCORD! en Victoria Arcade)
    const panelRangoX = this.victoriaArcade ? 802 : 765;
    const panelRangoY = this.victoriaArcade ? 276 : 278;
    const panelRangoW = this.victoriaArcade ? 252 : 240;
    const panelRangoH = this.victoriaArcade ? 326 : 264;

    this.add
      .rectangle(panelRangoX, panelRangoY, panelRangoW, panelRangoH, 0x110c1f, 0.92)
      .setStrokeStyle(2.5, calif.colorNum, 0.9);

    const etiquetaCategoriaArcade =
      infoRecordArcade && infoRecordArcade.categoria === "sinMejoras"
        ? "RANGO GLOBAL · PURO"
        : "RANGO GLOBAL · MEJORAS";

    this.add
      .text(
        panelRangoX,
        this.victoriaArcade ? 136 : panelRangoY - 104,
        this.victoriaArcade ? etiquetaCategoriaArcade : "RANGO FINAL",
        {
          fontFamily: "sans-serif",
          fontSize: this.victoriaArcade ? "13px" : "15px",
          fontStyle: "bold",
          color: "#ffd600",
          letterSpacing: 1.5,
        }
      )
      .setOrigin(0.5);

    const textoRango = this.add
      .text(panelRangoX, this.victoriaArcade ? 228 : panelRangoY - 12, calif.rango, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: this.victoriaArcade ? "102px" : "108px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: calif.colorHex,
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setScale(2.2)
      .setAlpha(0);

    const textoLema = this.add
      .text(panelRangoX, this.victoriaArcade ? 302 : panelRangoY + 68, calif.lema, {
        fontFamily: "sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: calif.colorHex,
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setAlpha(0);

    const textoPuntaje = this.add
      .text(panelRangoX, this.victoriaArcade ? 328 : panelRangoY + 94, "0 PTS", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#cbd5e1",
      })
      .setOrigin(0.5)
      .setAlpha(0);

    if (this.victoriaArcade && infoRecordArcade && infoRecordArcade.modoDebug) {
      this.add
        .rectangle(panelRangoX, 376, 224, 28, 0x26101c, 0.9)
        .setStrokeStyle(1.5, 0xff2a54, 0.9);
      this.add
        .text(panelRangoX, 376, "[DEBUG] récord no guardado", {
          fontFamily: "monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ff6b8b",
        })
        .setOrigin(0.5);
    } else if (this.victoriaArcade && this.esNuevoRecord) {
      const badgeRec = this.add
        .rectangle(panelRangoX, 376, 206, 30, 0xffd600, 0.2)
        .setStrokeStyle(2, 0xffd600, 1);
      const txtRec = this.add
        .text(panelRangoX, 376, "★ ¡NUEVO RÉCORD! ★", {
          fontFamily: "sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd600",
        })
        .setOrigin(0.5);
      this.tweens.add({
        targets: [badgeRec, txtRec],
        scaleX: 1.06,
        scaleY: 1.06,
        duration: 550,
        yoyo: true,
        repeat: -1,
      });
    }

    if (this.victoriaArcade && infoRecordArcade) {
      const textoMejor = infoRecordArcade.mejorRango
        ? `MEJOR: ${infoRecordArcade.mejorRango} · ${infoRecordArcade.mejorTiempoSeg}s`
        : "MEJOR: --";
      this.add
        .text(panelRangoX, 414, textoMejor, {
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#4ade80",
        })
        .setOrigin(0.5);
    }

    const delayRango = 140 + filasCountParaDelay * 70;
    this.tweens.add({
      targets: textoRango,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 360,
      delay: delayRango,
      ease: "Back.easeOut",
      onComplete: () => {
        this.tweens.add({
          targets: textoRango,
          scaleX: 1.07,
          scaleY: 1.07,
          duration: 850,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      },
    });

    this.tweens.add({
      targets: [textoLema, textoPuntaje],
      alpha: 1,
      duration: 280,
      delay: delayRango + 120,
      ease: "Quad.easeOut",
    });

    if (calif.puntaje > 0) {
      this.tweens.addCounter({
        from: 0,
        to: calif.puntaje,
        duration: 520,
        delay: delayRango + 120,
        ease: "Cubic.easeOut",
        onUpdate: (tween) => {
          textoPuntaje.setText(`${Math.round(tween.getValue())} PTS`);
        },
      });
    }

    // Botones de acción: Reintentar (ENTER) y Menú (ESC)
    const btnY = this.victoriaArcade ? 484 : 468;

    const btnReintentar = this.add
      .rectangle(ANCHO / 2 - 155, btnY, 280, 48, 0x00f0ff, 0.92)
      .setStrokeStyle(2.5, 0xffffff, 0.9)
      .setInteractive({ useHandCursor: true });

    const nombreRivalDerrota =
      (this.rivalDerrotador && this.rivalDerrotador.nombre) || "RIVAL";
    const textoBtnReintentar = this.victoriaArcade
      ? "NUEVO ARCADE [ENTER]"
      : this.modo === "arcade"
      ? `REINTENTAR ${nombreRivalDerrota} [ENTER]`
      : "REINTENTAR [ENTER]";

    this.add
      .text(ANCHO / 2 - 155, btnY, textoBtnReintentar, {
        fontFamily: "sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#090612",
      })
      .setOrigin(0.5);

    const btnMenu = this.add
      .rectangle(ANCHO / 2 + 155, btnY, 260, 48, 0x1e1b2e, 0.95)
      .setStrokeStyle(2.5, 0xff2a54, 0.9)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(
        ANCHO / 2 + 155,
        btnY,
        this.esDueloSecreto ? "VOLVER AL VALLE [ESC]" : "VOLVER AL MENÚ [ESC]",
        {
          fontFamily: "sans-serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#ffffff",
        }
      )
      .setOrigin(0.5);

    btnReintentar.on("pointerdown", () => this.reintentar());
    btnMenu.on("pointerdown", () => this.irAlMenu());

    this.input.keyboard.on("keydown-ENTER", () => this.reintentar());
    this.input.keyboard.on("keydown-SPACE", () => this.reintentar());
    this.input.keyboard.on("keydown-ESC", () => this.irAlMenu());
    this.input.keyboard.on("keydown-M", () => SONIDO.alternarSilencio());
  }

  reintentar() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();
    SONIDO.detenerMusica(240);

    if (this.modo === "arcade") {
      if (this.victoriaArcade) {
        transicionarAEscena(
          this,
          "MenuScene",
          {
            dificultad: this.dificultad,
            abrirSelectorModoArcade: true,
          },
          300
        );
      } else {
        // Vuelve exactamente al mismo encuentro (o a SOMBRA-KAI), sin créditos extra
        transicionarAEscena(
          this,
          "FightScene",
          {
            modo: "arcade",
            esDueloSecreto: this.esDueloSecreto,
            capituloActual: this.capituloActual,
            indiceEncuentro: this.indiceEncuentro,
          },
          300
        );
      }
      return;
    }

    transicionarAEscena(this, "FightScene", { dificultad: this.dificultad }, 300);
  }

  irAlMenu() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiMover();

    if (this.esDueloSecreto) {
      transicionarAEscena(
        this,
        "NextRivalScene",
        {
          vista: "valle",
          capituloActual: this.capituloActual,
          indiceEncuentro: this.indiceEncuentro,
        },
        300
      );
      return;
    }

    transicionarAEscena(this, "MenuScene", { dificultad: this.dificultad }, 300);
  }
}

// ============================================================================
// 8. CONFIGURACIÓN E INICIALIZACIÓN DE PHASER 4.0
// ============================================================================
const configPhaser = {
  type: Phaser.AUTO,
  width: CONFIG_JUEGO.ANCHO,
  height: CONFIG_JUEGO.ALTO,
  backgroundColor: "#090514",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: CONFIG_JUEGO.GRAVEDAD },
      debug: false,
    },
  },
  scene: [BootScene, IntroScene, MenuScene, NextRivalScene, FightScene, ResultScene],
};

const game = new Phaser.Game(configPhaser);
