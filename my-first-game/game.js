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
const VERSION_DATOS = "4.4";

const BALANCE_POR_DEFECTO = {
  version: "2.0",
  VIDA_MAX: 100,
  ENERGIA_MAX: 100,
  TIEMPO_ROUND: 90,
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
      colores: { primario: "#00ffc8", secundario: "#00b894" },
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
          hp: 24,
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
      },
    },
  ],
  CAPITULOS: [
    { capitulo: 1, id: "cap_1_base", nombre: "BASE", bonoCreditos: 30 },
    { capitulo: 2, id: "cap_2_habilidad", nombre: "NUEVA HABILIDAD", bonoCreditos: 45 },
    { capitulo: 3, id: "cap_3_maestria", nombre: "MAESTRIA", bonoCreditos: 60 },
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
  telegraphEspecialMinMs: [300, 1500],
  capitulo: [1, 10],
  roundsParaGanar: [1, 5],
  hp: [1, 10000],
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
        clave === "reaparicionesMaxRound";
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
      const maxLargo = clave === "fraseEntrada" ? 180 : 48;
      const cadenaValida =
        typeof val === "string" &&
        val.trim().length > 0 &&
        val.length <= maxLargo &&
        (!esCampoDificultad || dificultadesValidas.indexOf(val) !== -1) &&
        (!esColorHex || /^#[0-9a-fA-F]{6}$/.test(val.trim()));

      if (!cadenaValida) {
        console.warn(
          `[Balance] Valor inválido en "${ruta}" (${JSON.stringify(val)}): usando valor por defecto (${JSON.stringify(defVal)}).`
        );
        resultado[clave] = defVal;
      } else {
        resultado[clave] = esColorHex ? val.trim().toLowerCase() : val.trim();
      }
      return;
    }

    resultado[clave] = defVal;
  });

  return resultado;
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
    if (clave === "rivales" || clave === "CAPITULOS") return;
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

  if (Array.isArray(fuente.CAPITULOS)) {
    CONFIG_JUEGO.CAPITULOS = clonarProfundo(fuente.CAPITULOS);
  }
}

// Inicializar CONFIG_JUEGO con los valores por defecto antes de arrancar Phaser
aplicarBalance(BALANCE_POR_DEFECTO);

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
        this.temaActual === "combate" ? "square" : "triangle",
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

  salto() {
    this.reproducirTono(180, 420, 0.12, "sine", 0.08);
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
    this.faseJefe = 1;
    this.energiaAlRecibirActual = CONFIG_JUEGO.ENERGIA_AL_RECIBIR;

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
    this.physBox.body.setMaxVelocity(700, 950);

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

  iniciarAtaque(tipo) {
    if (this.atacando || this.aturdidoMs > 0 || this.bloqueando || this.derrotado) return false;
    if (tipo === "special" && this.energia < CONFIG_JUEGO.ENERGIA_MAX) return false;

    const datos = CONFIG_JUEGO.ATAQUES[tipo];
    if (!datos) return false;

    if (tipo === "special") {
      this.energia = 0;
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
    const minEspecial =
      (CONFIG_JUEGO.IA_GLOBAL && CONFIG_JUEGO.IA_GLOBAL.telegraphEspecialMinMs) || 450;
    const duracion =
      tipo === "special" ? Math.max(this.telegraphMs, minEspecial) : this.telegraphMs;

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
    }

    const px = tipo === "kick" ? 15 : tipo === "special" ? 14 : 13;
    const py = tipo === "kick" ? -18 : tipo === "special" ? -74 : -58;
    const radio = tipo === "special" ? 19 : tipo === "kick" ? 15 : 14;

    if (this.brilloTelegraph) {
      this.brilloTelegraph.clear();

      // 1. Brillo del color del rival en la extremidad que va a golpear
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

    // 3. Chispa luminosa en la extremidad activa
    if (this.scene && typeof this.scene.emitirChispaTelegraph === "function") {
      this.scene.emitirChispaTelegraph(
        this.x + this.direccion * px,
        this.y + py,
        tipo === "special" ? 10 : 6
      );
    }
  }

  entrarFaseStartup() {
    const tipo = this.tipoAtaque;
    const datos = CONFIG_JUEGO.ATAQUES[tipo];
    if (!datos) return;

    if (this.brilloTelegraph) {
      this.brilloTelegraph.clear().setVisible(false);
    }

    this.faseAtaque = "startup";
    this.tiempoFaseMs = datos.startup;

    SONIDO.ataqueAire(tipo === "kick");

    // Animaciones de preparación (startup) con Tweens solo en extremidades (sin matar la respiración)
    this.scene.tweens.killTweensOf([this.brazoDelantero, this.brazoTrasero, this.piernaDelantera]);
    if (tipo === "punch") {
      this.scene.tweens.add({
        targets: this.brazoDelantero,
        x: -4,
        y: -80,
        rotation: -0.9,
        duration: datos.startup,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "kick") {
      this.scene.tweens.add({
        targets: this.piernaDelantera,
        x: 4,
        y: -52,
        rotation: -0.7,
        duration: datos.startup,
        ease: "Quad.easeOut",
      });
    } else if (tipo === "special") {
      this.scene.tweens.add({
        targets: [this.brazoDelantero, this.brazoTrasero],
        x: -6,
        rotation: -1.1,
        duration: datos.startup,
        ease: "Back.easeOut",
      });
    }
  }

  entrarFaseActiva() {
    const datos = CONFIG_JUEGO.ATAQUES[this.tipoAtaque];
    this.faseAtaque = "active";
    this.tiempoFaseMs = datos.active;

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
    const datos = CONFIG_JUEGO.ATAQUES[this.tipoAtaque];
    const factorRec = (this.rasgos && this.rasgos.factorRecovery) || 1;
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
    if (this.derrotado) return { danoReal: 0, bloqueado: false, superArmor: false };

    // Si tiene retraso de giro (KRON), un golpe por la espalda (cross-up) atraviesa la guardia;
    // durante recovery nunca puede bloquear (ventana de castigo real).
    const golpePorEspalda = direccionImpacto === this.direccion;
    const bloqueaDesdeAtras = !(this.rasgos && this.rasgos.retrasoGiroMs && golpePorEspalda);
    const enRecuperacion = this.atacando && this.faseAtaque === "recovery";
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
      // Limpiar bloqueo e interrumpir cualquier ataque en curso
      this.bloqueando = false;
      this.escudoVisual.setVisible(false);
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
    this.energia = Phaser.Math.Clamp(this.energia + cantidad, 0, CONFIG_JUEGO.ENERGIA_MAX);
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
    this.faseJefe = 1;
    this.energiaAlRecibirActual = CONFIG_JUEGO.ENERGIA_AL_RECIBIR;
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

    // Aura de energía especial llena
    if (this.energia >= CONFIG_JUEGO.ENERGIA_MAX && !this.derrotado) {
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

    // 5. Iniciar ataques si se presionó alguno
    if (entrada.especial && this.energia >= CONFIG_JUEGO.ENERGIA_MAX) {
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
    this.enTransicion = false;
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
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(350, 0, 0, 0);

    this.dibujarFondoMenu();
    this.crearTituloAnimado();
    this.crearSelectorDificultad();
    this.crearPanelControles();
    this.crearBotonInicio();
    this.crearIndicadorVersionBalance();
    this.configurarTecladoMenu();

    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("menu", 400);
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
      .text(ANCHO / 2, 236, "", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        color: "#94a3b8",
      })
      .setOrigin(0.5);

    this.seleccionarDificultad(this.dificultadSeleccionada);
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
    const panelY = 342;

    const fondo = this.add.rectangle(ANCHO / 2, panelY, 760, 156, 0x0e0b18, 0.88);
    fondo.setStrokeStyle(2, 0x334155, 0.9);

    this.add
      .text(ANCHO / 2, panelY - 58, "CONTROLES DEL JUGADOR", {
        fontFamily: "sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#00f0ff",
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const colIzqX = ANCHO / 2 - 340;
    const colDerX = ANCHO / 2 + 30;
    const estiloTexto = {
      fontFamily: "sans-serif",
      fontSize: "15px",
      color: "#f1f5f9",
      lineSpacing: 8,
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

    this.add.text(colIzqX, panelY - 34, textoIzq, estiloTexto);
    this.add.text(colDerX, panelY - 34, textoDer, estiloTexto);
  }

  crearIndicadorVersionBalance() {
    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const ver = CONFIG_JUEGO.version || BALANCE_POR_DEFECTO.version;
    this.add
      .text(ANCHO - 14, ALTO - 8, `balance v${ver}`, {
        fontFamily: "monospace",
        fontSize: "11px",
        color: "#64748b",
      })
      .setOrigin(1, 1);
  }

  crearBotonInicio() {
    const { ANCHO } = CONFIG_JUEGO;
    const btnY = 476;

    // Botón izquierdo: Combate libre (sin cambios en su flujo)
    const botonLibre = this.add
      .rectangle(ANCHO / 2 - 195, btnY, 360, 54, 0xff2a54, 0.95)
      .setStrokeStyle(3, 0xffffff, 0.9)
      .setInteractive({ useHandCursor: true });

    const etiquetaLibre = this.add
      .text(ANCHO / 2 - 195, btnY, "¡PELEAR AHORA!  [ ENTER ]", {
        fontFamily: "sans-serif",
        fontSize: "19px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    // Botón derecho: Modo Arcade (escalera de 3 rivales)
    const botonArcade = this.add
      .rectangle(ANCHO / 2 + 195, btnY, 360, 54, 0x1a122e, 0.96)
      .setStrokeStyle(3, 0xffd600, 0.95)
      .setInteractive({ useHandCursor: true });

    const etiquetaArcade = this.add
      .text(ANCHO / 2 + 195, btnY, "⚡ MODO ARCADE  [ F ]", {
        fontFamily: "sans-serif",
        fontSize: "19px",
        fontStyle: "bold",
        color: "#ffd600",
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

    botonLibre.on("pointerdown", () => this.iniciarCombate());
    botonArcade.on("pointerdown", () => this.iniciarModoArcade());
  }

  configurarTecladoMenu() {
    const orden = ["facil", "normal", "dificil"];

    this.input.keyboard.on("keydown-LEFT", () => {
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx - 1 + orden.length) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-RIGHT", () => {
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx + 1) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-A", () => {
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx - 1 + orden.length) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-D", () => {
      const idx = orden.indexOf(this.dificultadSeleccionada);
      const nuevo = orden[(idx + 1) % orden.length];
      SONIDO.uiMover();
      this.seleccionarDificultad(nuevo);
    });

    this.input.keyboard.on("keydown-ENTER", () => this.iniciarCombate());
    this.input.keyboard.on("keydown-SPACE", () => this.iniciarCombate());
    this.input.keyboard.on("keydown-F", () => this.iniciarModoArcade());
    this.input.keyboard.on("keydown-M", () => SONIDO.alternarSilencio());
  }

  iniciarCombate() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();
    SONIDO.detenerMusica(260);

    transicionarAEscena(this, "FightScene", { dificultad: this.dificultadSeleccionada }, 320);
  }

  iniciarModoArcade() {
    if (this.enTransicion) return;
    this.enTransicion = true;
    SONIDO.uiConfirmar();

    transicionarAEscena(
      this,
      "NextRivalScene",
      {
        indiceRival: 0,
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
      },
      320
    );
  }
}

// ============================================================================
// 5C. ESCENA INTERMEDIA ARCADE: SIGUIENTE RIVAL (NextRivalScene)
// ============================================================================
class NextRivalScene extends Phaser.Scene {
  constructor() {
    super("NextRivalScene");
  }

  init(data) {
    this.indiceRival = (data && data.indiceRival) || 0;
    this.estadisticasArcade = (data && data.estadisticasArcade) || {
      golpesJugador: 0,
      golpesCPU: 0,
      golpesBloqueadosJugador: 0,
      especialesJugador: 0,
      danoJugador: 0,
      danoCPU: 0,
      comboMaxJugador: 0,
    };
    this.historialArcade = (data && data.historialArcade) || [];
    this.enTransicion = false;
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
    });

    asegurarTexturasBase(this);
    if (this.cameras.main.fadeEffect) {
      this.cameras.main.fadeEffect.reset();
    }
    this.cameras.main.fadeIn(320, 0, 0, 0);

    SONIDO.restaurarEfectosMusica();
    SONIDO.iniciarMusica("menu", 350);

    const { ANCHO, ALTO } = CONFIG_JUEGO;
    const rival = CONFIG_JUEGO.RIVALES[this.indiceRival] || CONFIG_JUEGO.RIVALES[0];

    // Fondo synthwave oscuro
    const g = this.add.graphics();
    g.fillGradientStyle(0x090514, 0x090514, 0x220c33, 0x10081f, 1);
    g.fillRect(0, 0, ANCHO, ALTO);

    // Encabezado
    const tituloSup = rival.esJefe ? "⚡ COMBATE FINAL — JEFE ⚡" : "⚡ MODO ARCADE — SIGUIENTE RIVAL ⚡";
    this.add
      .text(ANCHO / 2, 42, tituloSup, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "34px",
        color: "#ffffff",
        stroke: rival.colorHex,
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    // Escalera de 3 rivales (1/3, 2/3, JEFE)
    const ladderY = 104;
    const espaciado = 250;
    CONFIG_JUEGO.RIVALES.forEach((r, idx) => {
      const x = ANCHO / 2 + (idx - 1) * espaciado;
      const derrotado = idx < this.indiceRival;
      const actual = idx === this.indiceRival;

      const colorBorde = derrotado ? 0x334155 : actual ? r.colorPrimario : 0x1e293b;
      const alphaFondo = derrotado ? 0.45 : actual ? 0.94 : 0.6;

      this.add
        .rectangle(x, ladderY, 210, 48, 0x110c1f, alphaFondo)
        .setStrokeStyle(actual ? 3 : 1.5, colorBorde, actual ? 1 : 0.7);

      const textoEtiqueta = this.add
        .text(x, ladderY, `${r.etiqueta}  ·  ${r.nombre}`, {
          fontFamily: "sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: derrotado ? "#64748b" : actual ? r.colorHex : "#475569",
        })
        .setOrigin(0.5);

      // Tachar rivales derrotados
      if (derrotado) {
        const tachado = this.add.graphics();
        tachado.lineStyle(2.5, 0x64748b, 0.9);
        tachado.lineBetween(x - 74, ladderY, x + 74, ladderY);
        this.add
          .text(x + 84, ladderY, "✓", {
            fontFamily: "sans-serif",
            fontSize: "16px",
            fontStyle: "bold",
            color: "#00e676",
          })
          .setOrigin(0.5);
      } else if (actual) {
        this.tweens.add({
          targets: textoEtiqueta,
          alpha: 0.65,
          duration: 600,
          yoyo: true,
          repeat: -1,
        });
      }
    });

    // Tarjeta central del rival actual
    const cardY = 286;
    this.add
      .rectangle(ANCHO / 2, cardY, 760, 236, 0x0e0a1a, 0.94)
      .setStrokeStyle(2.5, rival.colorPrimario, 0.9);

    // Silueta procedural del rival a la izquierda de la tarjeta
    const silueta = this.crearSiluetaRival(ANCHO / 2 - 245, cardY + 84, rival);
    this.tweens.add({
      targets: silueta,
      y: cardY + 78,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Datos del rival a la derecha
    const infoX = ANCHO / 2 - 125;
    this.add
      .text(infoX, cardY - 82, `${rival.nombre}   [${rival.etiqueta}]`, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "42px",
        color: "#ffffff",
        stroke: rival.colorHex,
        strokeThickness: 6,
      })
      .setOrigin(0, 0.5);

    const confDif = CONFIG_JUEGO.DIFICULTADES[rival.dificultad];
    this.add
      .text(
        infoX,
        cardY - 36,
        `ARQUETIPO: ${rival.arquetipo}   |   IA BASE: ${confDif.nombre}`,
        {
          fontFamily: "sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#ffd600",
          letterSpacing: 1,
        }
      )
      .setOrigin(0, 0.5);

    this.add
      .text(infoX, cardY + 2, rival.fraseEntrada, {
        fontFamily: "sans-serif",
        fontSize: "17px",
        fontStyle: "italic",
        color: "#f1f5f9",
        wordWrap: { width: 470 },
        lineSpacing: 6,
      })
      .setOrigin(0, 0);

    // Botones inferiores
    const btnY = 468;
    const btnPelear = this.add
      .rectangle(ANCHO / 2 - 140, btnY, 270, 50, rival.colorPrimario, 0.92)
      .setStrokeStyle(2.5, 0xffffff, 0.9)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(ANCHO / 2 - 140, btnY, "¡COMENZAR DUELO! [ENTER]", {
        fontFamily: "sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#090514",
      })
      .setOrigin(0.5);

    const btnMenu = this.add
      .rectangle(ANCHO / 2 + 155, btnY, 240, 50, 0x1e1b2e, 0.95)
      .setStrokeStyle(2.5, 0xff2a54, 0.9)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(ANCHO / 2 + 155, btnY, "MENÚ PRINCIPAL [ESC]", {
        fontFamily: "sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    btnPelear.on("pointerdown", () => this.lanzarDuelo());
    btnMenu.on("pointerdown", () => this.volverAlMenu());

    this.input.keyboard.on("keydown-ENTER", () => this.lanzarDuelo());
    this.input.keyboard.on("keydown-SPACE", () => this.lanzarDuelo());
    this.input.keyboard.on("keydown-ESC", () => this.volverAlMenu());
    this.input.keyboard.on("keydown-M", () => SONIDO.alternarSilencio());
  }

  crearSiluetaRival(x, y, rival) {
    const c1 = rival.colorPrimario;
    const c2 = rival.colorSecundario;
    const cont = this.add.container(x, y);
    cont.scaleX = 1.3 * (rival.escalaX || 1);
    cont.scaleY = 1.3 * (rival.escalaY || 1);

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
        indiceRival: this.indiceRival,
        estadisticasArcade: this.estadisticasArcade,
        historialArcade: this.historialArcade,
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

// ============================================================================
// 6. ESCENA 2: LA PELEA (FightScene)
// ============================================================================
class FightScene extends Phaser.Scene {
  constructor() {
    super("FightScene");
  }

  init(data) {
    this.modo = (data && data.modo) || "libre";
    this.indiceRival = (data && data.indiceRival) || 0;
    this.rivalConfig =
      this.modo === "arcade"
        ? CONFIG_JUEGO.RIVALES[this.indiceRival] || CONFIG_JUEGO.RIVALES[0]
        : null;
    this.estadisticasArcade = (data && data.estadisticasArcade) || null;
    this.historialArcade = (data && data.historialArcade) || [];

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

    // Control de estado del round
    this.estadoRound = "intro"; // 'intro' | 'fighting' | 'round_over'
    this.tiempoRestante = CONFIG_JUEGO.TIEMPO_ROUND;
    this.acumuladorSegundo = 0;
    this.hitStopMs = 0;
    this.camaraLentaMs = 0;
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

    // 3. Crear ambos luchadores (reutilizando la clase Fighter)
    this.jugador = new Fighter(this, {
      x: 250,
      y: CONFIG_JUEGO.SUELO_Y,
      nombre: "KAI (TÚ)",
      esCPU: false,
      colorPrimario: 0x00f0ff,
      colorSecundario: 0x0066ff,
      direccionInicial: 1,
    });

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

    // Lista de proyectiles especiales activos
    this.proyectiles = [];

    // 5. Capa gráfica y etiqueta FSM para el modo de depuración (Tecla H)
    this.graficosDebug = this.add.graphics().setDepth(55);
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
                indiceRival: this.indiceRival,
                estadisticasArcade: this.estadisticasArcade,
                historialArcade: this.historialArcade,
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
    Phaser.Input.Keyboard.JustDown(this.cursors.up);
    Phaser.Input.Keyboard.JustDown(this.teclas.W);
    Phaser.Input.Keyboard.JustDown(this.teclas.J);
    Phaser.Input.Keyboard.JustDown(this.teclas.K);
    Phaser.Input.Keyboard.JustDown(this.teclas.L);
  }

  // ==========================================================================
  // FLUJO DE ROUNDS Y ANUNCIOS
  // ==========================================================================
  iniciarRound() {
    this.estadoRound = "intro";
    this.tiempoRestante = CONFIG_JUEGO.TIEMPO_ROUND;
    this.acumuladorSegundo = 0;
    this.hitStopMs = 0;
    this.camaraLentaMs = 0;
    this.physics.world.timeScale = 1;
    this.physics.world.resume();

    // Limpiar proyectiles y combos previos
    this.limpiarProyectiles();
    this.reiniciarCombo(this.comboJugador, this.textoComboP1);
    this.reiniciarCombo(this.comboCPU, this.textoComboP2);

    // Reiniciar luchadores y FSM de la CPU a sus posiciones iniciales
    this.jugador.reiniciarParaRound(250, 1);
    this.cpu.reiniciarParaRound(710, -1);
    this.iaEstado = "IDLE";
    this.iaAccionIdle = "esperar";
    this.iaTimerDecision = 0;
    this.iaCadenaPendiente = null;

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

    // Destruir proyectiles restantes para que no golpeen ni queden desincronizados
    this.limpiarProyectiles();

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
    if (this.modo === "arcade" && this.rivalConfig) {
      const acum = Object.assign(
        {
          golpesJugador: 0,
          golpesCPU: 0,
          golpesBloqueadosJugador: 0,
          especialesJugador: 0,
          danoJugador: 0,
          danoCPU: 0,
          comboMaxJugador: 0,
        },
        this.estadisticasArcade || {}
      );

      if (ganoJugador) {
        acum.golpesJugador += this.estadisticas.golpesJugador;
        acum.golpesCPU += this.estadisticas.golpesCPU;
        acum.golpesBloqueadosJugador += this.estadisticas.golpesBloqueadosJugador;
        acum.especialesJugador += this.estadisticas.especialesJugador;
        acum.danoJugador += this.estadisticas.danoJugador;
        acum.danoCPU += this.estadisticas.danoCPU;
        acum.comboMaxJugador = Math.max(acum.comboMaxJugador, this.estadisticas.comboMaxJugador);

        const nuevoHistorial = this.historialArcade.concat([
          {
            nombre: this.rivalConfig.nombre,
            etiqueta: this.rivalConfig.etiqueta,
            tiempoSeg: Math.max(1, Math.round(this.tiempoCombateMs / 1000)),
            danoRecibido: this.estadisticas.danoCPU,
            danoInfligido: this.estadisticas.danoJugador,
            roundsJugador: this.roundsJugador,
            roundsCPU: this.roundsCPU,
            dificultad: this.confDificultad.id,
            estadisticas: Object.assign({}, this.estadisticas),
          },
        ]);

        const haySiguiente = this.indiceRival + 1 < CONFIG_JUEGO.RIVALES.length;
        SONIDO.detenerMusica(360);

        if (haySiguiente) {
          this.mostrarCelebracionRival(() => {
            transicionarAEscena(
              this,
              "NextRivalScene",
              {
                indiceRival: this.indiceRival + 1,
                estadisticasArcade: acum,
                historialArcade: nuevoHistorial,
              },
              420
            );
          });
        } else {
          this.mostrarCelebracionRival(() => {
            transicionarAEscena(
              this,
              "ResultScene",
              {
                modo: "arcade",
                victoria: true,
                victoriaArcade: true,
                indiceRival: this.indiceRival,
                roundsJugador: this.roundsJugador,
                roundsCPU: this.roundsCPU,
                estadisticas: acum,
                historialArcade: nuevoHistorial,
                dificultad: this.confDificultad.id,
              },
              420
            );
          });
        }
        return;
      }

      // Derrota en Arcade: permite reintentar el mismo rival
      SONIDO.detenerMusica(360);
      transicionarAEscena(
        this,
        "ResultScene",
        {
          modo: "arcade",
          victoria: false,
          victoriaArcade: false,
          indiceRival: this.indiceRival,
          rivalDerrotador: this.rivalConfig,
          estadisticasArcade: this.estadisticasArcade,
          historialArcade: this.historialArcade,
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
    if (this.estadoRound !== "fighting") {
      // Consumir pulsaciones durante la intro o fin de round para que no queden guardadas
      this.consumirJustDownJugador();
      return {
        izq: false,
        der: false,
        saltar: false,
        bloquear: false,
        puno: false,
        patada: false,
        especial: false,
      };
    }

    return {
      izq: this.cursors.left.isDown || this.teclas.A.isDown,
      der: this.cursors.right.isDown || this.teclas.D.isDown,
      saltar:
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.teclas.W),
      bloquear: this.cursors.down.isDown || this.teclas.S.isDown,
      puno: Phaser.Input.Keyboard.JustDown(this.teclas.J),
      patada: Phaser.Input.Keyboard.JustDown(this.teclas.K),
      especial: Phaser.Input.Keyboard.JustDown(this.teclas.L),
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

    this.iaTimerDecision = dif.intervaloDecision * Phaser.Math.FloatBetween(0.75, 1.3);

    const esFase2Jefe = this.cpu.faseJefe >= 2;
    const distMinEspecial = esFase2Jefe
      ? iaGlobal.distMinEspecialFase2
      : iaGlobal.distMinEspecial;
    const probEspecialEf =
      esFase2Jefe && rasgos.probEspecialFase2 !== undefined
        ? rasgos.probEspecialFase2
        : dif.probEspecial;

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

    // 2. Lanzar ataque especial si tiene la barra llena y buena línea de tiro
    if (
      this.cpu.energia >= CONFIG_JUEGO.ENERGIA_MAX &&
      distancia > distMinEspecial &&
      Math.random() < probEspecialEf
    ) {
      this.iaEstado = "TELEGRAPH";
      this.iaAccionIdle = "esperar";
      entrada.especial = true;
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
      const umbralAtaque = Math.min(1, umbralBloqueo + dif.probAtaque);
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
    };

    if (this.estadoRound !== "fighting" || this.cpu.derrotado || this.jugador.derrotado) {
      return entrada;
    }

    // Si la CPU está aturdida, cancelar cualquier estado ofensivo pendiente
    if (this.cpu.aturdidoMs > 0) {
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
    hitbox.body.setVelocityX(dir * CONFIG_JUEGO.ATAQUES.special.velocidadProyectil);

    const objProyectil = {
      atacante,
      contenedor,
      hitbox,
      color,
      activo: true,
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

  verificarImpactos() {
    if (this.estadoRound !== "fighting") return;

    // 1. Ataques cuerpo a cuerpo del Jugador hacia la CPU
    this.procesarChequeoMelee(this.jugador, this.cpu);
    if (this.estadoRound !== "fighting") return;

    // 2. Ataques cuerpo a cuerpo de la CPU hacia el Jugador
    this.procesarChequeoMelee(this.cpu, this.jugador);
    if (this.estadoRound !== "fighting") return;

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
        p.destruir();
        this.proyectiles.splice(i, 1);

        this.aplicarImpactoConfirmado(
          p.atacante,
          defensor,
          datos,
          hitX,
          hitY,
          dirImpacto,
          true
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

  aplicarImpactoConfirmado(atacante, defensor, datosAtaque, x, y, dirImpacto, esEspecial) {
    if (this.estadoRound !== "fighting") return;

    const resultado = defensor.recibirImpacto(
      datosAtaque.dano,
      datosAtaque.knockback,
      datosAtaque.hitstun,
      dirImpacto
    );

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
      this.finalizarRound("KO");
      return;
    }

    // Transición a Fase 2 del Jefe VEX al bajar del 50 % de vida
    if (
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

  activarFase2Jefe() {
    const rasgos = this.cpu.rasgos;
    this.cpu.faseJefe = 2;
    this.cpu.energiaAlRecibirActual =
      rasgos.energiaAlRecibirFase2 || CONFIG_JUEGO.ENERGIA_AL_RECIBIR;

    // Hit-stop largo, flash carmesí, onda de choque, texto "PROTOCOLO OMEGA" y SFX
    this.activarHitStop(rasgos.hitStopFase2Ms || 340);
    this.cameras.main.flash(320, 255, 42, 84);
    this.cameras.main.shake(320, 0.015);
    SONIDO.transicionJefe();
    this.mostrarTextoAnuncio(rasgos.textoFase2 || "PROTOCOLO OMEGA", "#ff2a54", 1400);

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
      return;
    }

    // 1. Hurtboxes de ambos luchadores en VERDE
    this.graficosDebug.lineStyle(2, 0x00ff66, 0.95);
    this.graficosDebug.fillStyle(0x00ff66, 0.15);
    [this.jugador, this.cpu].forEach((luchador) => {
      const hurt = luchador.obtenerHurtbox();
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

    // 4. Estado actual de la FSM + dimensiones de hurtbox escalada encima de la CPU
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

    // 2. Evitar que los luchadores se atraviesen (colisión horizontal de cuerpos)
    const diffY = Math.abs(this.jugador.y - this.cpu.y);
    const diffX = this.jugador.x - this.cpu.x;
    const distH = Math.abs(diffX);

    if (diffY < 92 && distH < CONFIG_JUEGO.SEPARACION_MIN) {
      const empuje = (CONFIG_JUEGO.SEPARACION_MIN - distH) / 2;
      if (diffX < 0 || (diffX === 0 && this.jugador.direccion === 1)) {
        this.jugador.x -= empuje;
        this.cpu.x += empuje;
      } else {
        this.jugador.x += empuje;
        this.cpu.x -= empuje;
      }
    }

    // 3. Mantener siempre dentro de los límites de la arena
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

    // Actualizar escala horizontal de barras de vida (respeta origin 0 y origin 1)
    this.barraVidaP1.scaleX = Phaser.Math.Clamp(
      this.jugador.vida / CONFIG_JUEGO.VIDA_MAX,
      0,
      1
    );
    this.barraFantasmaP1.scaleX = Phaser.Math.Clamp(
      this.vidaFantasmaJugador / CONFIG_JUEGO.VIDA_MAX,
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

    // 4. Orientación cara a cara y empuje de cuerpos
    this.resolverPosicionYDirecciones(deltaEfectivo);

    // 5. Detectar impactos de ataques y proyectiles
    if (this.estadoRound === "fighting") {
      this.verificarImpactos();
      this.sincronizarEstadoFSMCPU();
      this.actualizarCombos(deltaEfectivo);

      // 6. Temporizador del round (60 segundos)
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
    this.victoria = Boolean(data && data.victoria);
    this.victoriaArcade = Boolean(data && data.victoriaArcade);
    this.indiceRival = (data && data.indiceRival) || 0;
    this.rivalDerrotador = (data && data.rivalDerrotador) || null;
    this.estadisticasArcade = (data && data.estadisticasArcade) || null;
    this.historialArcade = (data && data.historialArcade) || [];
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
      .text(ANCHO / 2, 60, textoTitulo, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: this.victoriaArcade ? "58px" : "64px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: strokeTitulo,
        strokeThickness: 9,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: titulo,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    let sub = this.victoria
      ? "¡Has dominado la Cyber Arena!"
      : "VEX (CPU) ha ganado el combate. ¡Inténtalo de nuevo!";
    if (this.victoriaArcade) {
      sub = "¡Has derrotado a los 3 rivales de la escalera Cyber-Dojo!";
    } else if (this.modo === "arcade" && this.rivalDerrotador) {
      sub = `Derrotado por ${this.rivalDerrotador.nombre} (${this.rivalDerrotador.etiqueta} · ${this.rivalDerrotador.arquetipo}). ¡Inténtalo de nuevo!`;
    }

    this.add
      .text(ANCHO / 2, 110, sub, {
        fontFamily: "sans-serif",
        fontSize: "15px",
        color: "#cbd5e1",
      })
      .setOrigin(0.5);

    // Panel izquierdo: estadísticas detalladas (o acumuladas + tabla por rival en Victoria Arcade)
    const panelStatsX = 350;
    const panelY = 278;
    const panelAncho = 540;
    const panelAlto = 264;

    this.add
      .rectangle(panelStatsX, panelY, panelAncho, panelAlto, 0x110c1f, 0.92)
      .setStrokeStyle(2.5, this.victoriaArcade ? 0xffd600 : colorTema, 0.85);

    this.add
      .text(
        panelStatsX,
        panelY - 108,
        this.victoriaArcade ? "RESUMEN ARCADE ACUMULADO" : "ESTADÍSTICAS DEL COMBATE",
        {
          fontFamily: "sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffd600",
          letterSpacing: 2,
        }
      )
      .setOrigin(0.5);

    const nombreDif =
      (CONFIG_JUEGO.DIFICULTADES[this.dificultad] &&
        CONFIG_JUEGO.DIFICULTADES[this.dificultad].nombre) ||
      "NORMAL";

    const filas = this.victoriaArcade
      ? [
          { etiqueta: "Daño Infligido / Recibido", texto: `${this.estadisticas.danoJugador} pts  /  ${this.estadisticas.danoCPU} pts` },
          { etiqueta: "Golpes Acertados", valor: this.estadisticas.golpesJugador, sufijo: "" },
          { etiqueta: "Golpes Bloqueados", valor: this.estadisticas.golpesBloqueadosJugador, sufijo: "" },
          { etiqueta: "Combo Máximo", valor: this.estadisticas.comboMaxJugador, sufijo: " Hits" },
          { etiqueta: "Especiales «Onda Neón»", valor: this.estadisticas.especialesJugador, sufijo: "" },
        ]
      : [
          { etiqueta: "Rounds Ganados (Tú vs CPU)", texto: `${this.roundsJugador}  -  ${this.roundsCPU}` },
          { etiqueta: "Daño Total Infligido", valor: this.estadisticas.danoJugador, sufijo: " pts" },
          { etiqueta: "Daño Total Recibido", valor: this.estadisticas.danoCPU, sufijo: " pts", color: "#ff6b8b" },
          { etiqueta: "Golpes Acertados", valor: this.estadisticas.golpesJugador, sufijo: "" },
          { etiqueta: "Golpes Bloqueados", valor: this.estadisticas.golpesBloqueadosJugador, sufijo: "" },
          { etiqueta: "Combo Máximo", valor: this.estadisticas.comboMaxJugador, sufijo: " Hits" },
          { etiqueta: "Especiales «Onda Neón»", valor: this.estadisticas.especialesJugador, sufijo: "" },
          { etiqueta: "Dificultad Jugada", texto: nombreDif },
        ];

    const pasoFilaY = this.victoriaArcade ? 21 : 25;
    const inicioFilaY = this.victoriaArcade ? panelY - 80 : panelY - 68;

    filas.forEach((fila, idx) => {
      const y = inicioFilaY + idx * pasoFilaY;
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

    // Mini tabla por rival en Victoria Arcade (tiempo, daño recibido, calificación)
    if (this.victoriaArcade && this.historialArcade.length > 0) {
      const tablaY = panelY + 36;
      const linea = this.add.graphics();
      linea.lineStyle(1.5, 0x334155, 0.9);
      linea.lineBetween(panelStatsX - 242, tablaY - 14, panelStatsX + 242, tablaY - 14);

      const estiloCab = {
        fontFamily: "sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd600",
      };
      this.add.text(panelStatsX - 242, tablaY, "RIVAL", estiloCab).setOrigin(0, 0.5);
      this.add.text(panelStatsX - 20, tablaY, "TIEMPO", estiloCab).setOrigin(0.5, 0.5);
      this.add.text(panelStatsX + 110, tablaY, "DAÑO REC.", estiloCab).setOrigin(0.5, 0.5);
      this.add.text(panelStatsX + 242, tablaY, "RANGO", estiloCab).setOrigin(1, 0.5);

      this.historialArcade.forEach((item, idx) => {
        const y = tablaY + 22 + idx * 21;
        const califRival = this.calcularCalificacionDatos(
          true,
          item.roundsJugador,
          item.roundsCPU,
          item.estadisticas || { danoJugador: item.danoInfligido, danoCPU: item.danoRecibido },
          item.dificultad
        );
        const delayFila = 460 + idx * 90;

        const t1 = this.add
          .text(panelStatsX - 242, y, `${item.etiqueta} ${item.nombre}`, {
            fontFamily: "sans-serif",
            fontSize: "13px",
            color: "#f1f5f9",
          })
          .setOrigin(0, 0.5)
          .setAlpha(0);

        const t2 = this.add
          .text(panelStatsX - 20, y, `${item.tiempoSeg}s`, {
            fontFamily: "sans-serif",
            fontSize: "13px",
            color: "#cbd5e1",
          })
          .setOrigin(0.5, 0.5)
          .setAlpha(0);

        const t3 = this.add
          .text(panelStatsX + 110, y, `${item.danoRecibido} pts`, {
            fontFamily: "sans-serif",
            fontSize: "13px",
            color: "#ff6b8b",
          })
          .setOrigin(0.5, 0.5)
          .setAlpha(0);

        const t4 = this.add
          .text(panelStatsX + 242, y, califRival.rango, {
            fontFamily: "Impact, 'Arial Black', sans-serif",
            fontSize: "16px",
            color: califRival.colorHex,
          })
          .setOrigin(1, 0.5)
          .setAlpha(0);

        this.tweens.add({
          targets: [t1, t2, t3, t4],
          alpha: 1,
          duration: 240,
          delay: delayFila,
          ease: "Quad.easeOut",
        });
      });
    }

    // Panel derecho: calificación final S / A / B / C / D
    const calif = this.calcularCalificacion();
    const panelRangoX = 765;

    this.add
      .rectangle(panelRangoX, panelY, 240, panelAlto, 0x110c1f, 0.92)
      .setStrokeStyle(2.5, calif.colorNum, 0.9);

    this.add
      .text(panelRangoX, panelY - 104, "RANGO FINAL", {
        fontFamily: "sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffd600",
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const textoRango = this.add
      .text(panelRangoX, panelY - 12, calif.rango, {
        fontFamily: "Impact, 'Arial Black', sans-serif",
        fontSize: "108px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: calif.colorHex,
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setScale(2.2)
      .setAlpha(0);

    const textoLema = this.add
      .text(panelRangoX, panelY + 68, calif.lema, {
        fontFamily: "sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: calif.colorHex,
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setAlpha(0);

    const textoPuntaje = this.add
      .text(panelRangoX, panelY + 94, "0 PTS", {
        fontFamily: "sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#cbd5e1",
      })
      .setOrigin(0.5)
      .setAlpha(0);

    const delayRango = 140 + filas.length * 80;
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
    const btnY = 468;

    const btnReintentar = this.add
      .rectangle(ANCHO / 2 - 145, btnY, 255, 50, 0x00f0ff, 0.92)
      .setStrokeStyle(2.5, 0xffffff, 0.9)
      .setInteractive({ useHandCursor: true });

    const textoBtnReintentar = this.victoriaArcade
      ? "ARCADE DE NUEVO [ENTER]"
      : this.modo === "arcade"
      ? "REINTENTAR RIVAL [ENTER]"
      : "REINTENTAR [ENTER]";

    this.add
      .text(ANCHO / 2 - 145, btnY, textoBtnReintentar, {
        fontFamily: "sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#090612",
      })
      .setOrigin(0.5);

    const btnMenu = this.add
      .rectangle(ANCHO / 2 + 145, btnY, 255, 50, 0x1e1b2e, 0.95)
      .setStrokeStyle(2.5, 0xff2a54, 0.9)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(ANCHO / 2 + 145, btnY, "VOLVER AL MENÚ [ESC]", {
        fontFamily: "sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff",
      })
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
          "NextRivalScene",
          {
            indiceRival: 0,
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
          },
          300
        );
      } else {
        transicionarAEscena(
          this,
          "FightScene",
          {
            modo: "arcade",
            indiceRival: this.indiceRival,
            estadisticasArcade: this.estadisticasArcade,
            historialArcade: this.historialArcade,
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
