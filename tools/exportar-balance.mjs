#!/usr/bin/env node
/**
 * ============================================================================
 * EXPORTADOR DE HOJA MAESTRA DE BALANCE -> my-first-game/data/balance.json
 * Sin dependencias externas (Node.js ESM nativo).
 *
 * Uso:
 *   - Desde la raíz:       node tools/exportar-balance.mjs
 *   - Desde landing-page/: npm run balance
 * ============================================================================
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_REPO = path.resolve(__dirname, "..");
const DIR_HOJA = path.join(__dirname, "hoja-maestra");
const RUTA_BALANCE_JSON = path.join(RAIZ_REPO, "my-first-game", "data", "balance.json");

// ============================================================================
// 1. PLANTILLA BASE DE COMBATE Y MORFOLOGÍA / RASGOS ESPECIALES POR ARQUETIPO
// ============================================================================
const BASE_COMBATE_DEFECTO = {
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
};

const ARCHIVOS_LORE_SECRETOS = {
  sec_letrero_glitch: {
    archivoTitulo: "EXPEDIENTE 01 // FRECUENCIA DEL SANTUARIO",
    archivoTexto:
      "Aethelgard instaló balizas de interferencia sobre los neones de Neo-Kyoto para alterar los reflejos del dojo Cian-Ryu. Quebrar la baliza expone los ciclos de recarga de sus unidades.",
    archivoTip: "PATRÓN: VOLT-9 tiene 2.5 s de enfriamiento entre ondas; SERA-7 pausa su cura 1.5 s al recibir golpe.",
  },
  sec_ejecucion_neon: {
    archivoTitulo: "EXPEDIENTE 02 // PROTOCOLO OMEGA Y SERIE K-08",
    archivoTexto:
      "Al caer por debajo del 50 % de integridad, VEX desactiva sus limitadores éticos y entra en Protocolo Omega. Solo una descarga de Onda Neón al 100 % sobrecarga su núcleo sin margen de recuperación.",
    archivoTip: "PATRÓN: El especial doble de VEX deja 650 ms entre ondas y su dash carmesí tiene 240 ms de recovery.",
  },
  sec_sombra_kai: {
    archivoTitulo: "EXPEDIENTE 03 // PROYECTO SOMBRA CIAN-RYU",
    archivoTexto:
      "Antes de construir a VEX, Aethelgard escaneó la telemetría nerviosa de KAI para entrenar un clon inverso en la sombra del tatami. Superar al eco confirma que el instinto humano no es replicable.",
    archivoTip: "PATRÓN: KRON tarda 280 ms en girarse tras un cross-up con DASH a <= 140 px.",
  },
  sec_archivo_k08: {
    archivoTitulo: "EXPEDIENTE 04 // DIRECTIVA CERO (2096)",
    archivoTexto:
      "Registro maestro clasificado bajo la serie K-08: el Torneo Cyber-Dojo fue diseñado para absorber el último estilo humano en la red neuronal de Aethelgard. Mientras KAI resista, el dojo permanece libre.",
    archivoTip: "PATRÓN: Todos los ataques de la CPU telegrafían >= 300 ms y quedan sin guardia durante RECOVER.",
  },
};

const MORFOLOGIA_POR_RIVAL = {
  kibo: {
    anchoTorso: 28,
    altoTorso: 42,
    tamCabeza: 20,
    largoBrazo: 25,
    largoPierna: 38,
    grosorExtremidad: 11,
    antenaDorsal: false,
  },
  nyx: {
    anchoTorso: 28,
    altoTorso: 46,
    tamCabeza: 22,
    largoBrazo: 27,
    largoPierna: 45,
    grosorExtremidad: 11,
    antenaDorsal: false,
  },
  volt: {
    anchoTorso: 29,
    altoTorso: 47,
    tamCabeza: 23,
    largoBrazo: 34,
    largoPierna: 43,
    grosorExtremidad: 12,
    antenaDorsal: false,
  },
  kron: {
    anchoTorso: 40,
    altoTorso: 50,
    tamCabeza: 25,
    largoBrazo: 30,
    largoPierna: 42,
    grosorExtremidad: 16,
    antenaDorsal: false,
  },
  sera: {
    anchoTorso: 30,
    altoTorso: 46,
    tamCabeza: 23,
    largoBrazo: 28,
    largoPierna: 42,
    grosorExtremidad: 12,
    antenaDorsal: true,
  },
  vex: {
    anchoTorso: 32,
    altoTorso: 46,
    tamCabeza: 24,
    largoBrazo: 28,
    largoPierna: 42,
    grosorExtremidad: 13,
    antenaDorsal: false,
  },
};

const QUE_EXIGE_POR_RIVAL = {
  kibo: "Practica movimiento, puño [J], patada [K], bloqueo [S/↓] y castiga su RECOVER.",
  nyx: "No te quedes quieto: bloquea su ráfaga rápida y castiga su breve RECOVER.",
  volt: "Salta sus proyectiles, anúlalos con Onda Neón [L] y acorrállalo.",
  kron: "Cruza su guardia frontal con DASH o cross-up aéreo y respeta su aura dorada.",
  sera: "Cambia de objetivo: destruye primero el Dron AEGIS para cortar escudo y cura.",
  vex: "Prueba total: castiga recovery, salta su especial doble y cruza tras su dash.",
};

const RASGOS_EXTENDIDOS_POR_RIVAL = {
  nyx: {
    intervaloDecision: 240,
    probAtaque: 0.72,
  },
  volt: {
    esZoner: true,
    costoEnergiaEspecial: 40,
    regenEnergiaPorSeg: 6,
    cooldownEspecialMs: 2500,
    mantenerDistanciaMin: 210,
    probHuirCerca: 0.72,
    probEspecial: 0.9,
    factorDanoEspecial: 0.75,
    factorVelocidadProyectil: 0.9,
  },
  sera: {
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
  vex: {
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
};

// ============================================================================
// 2. LECTOR Y PARSER CSV RFC 4180 (Compatible con Excel y Google Sheets)
// ============================================================================
function detectarDelimitador(lineaCabecera) {
  let enComillas = false;
  let comas = 0;
  let puntoYComa = 0;
  for (let i = 0; i < lineaCabecera.length; i++) {
    const ch = lineaCabecera[i];
    if (ch === '"') {
      enComillas = !enComillas;
    } else if (!enComillas) {
      if (ch === ",") comas++;
      else if (ch === ";") puntoYComa++;
    }
  }
  return puntoYComa > comas ? ";" : ",";
}

function parsearLineaCSV(linea, delimitador) {
  const celdas = [];
  let actual = "";
  let enComillas = false;

  for (let i = 0; i < linea.length; i++) {
    const ch = linea[i];
    if (enComillas) {
      if (ch === '"') {
        if (i + 1 < linea.length && linea[i + 1] === '"') {
          actual += '"';
          i++;
        } else {
          enComillas = false;
        }
      } else {
        actual += ch;
      }
    } else if (ch === '"') {
      enComillas = true;
    } else if (ch === delimitador) {
      celdas.push(actual.trim());
      actual = "";
    } else {
      actual += ch;
    }
  }
  celdas.push(actual.trim());
  return celdas;
}

function leerCSV(nombreArchivo) {
  const ruta = path.join(DIR_HOJA, nombreArchivo);
  if (!fs.existsSync(ruta)) {
    throw new Error(`No se encontró el archivo requerido: ${ruta}`);
  }

  const contenido = fs
    .readFileSync(ruta, "utf8")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  const lineas = contenido
    .split("\n")
    .filter((l) => l.trim().length > 0 && !l.trim().startsWith("#"));

  if (lineas.length < 2) {
    throw new Error(`El archivo ${nombreArchivo} debe tener cabecera y al menos una fila de datos.`);
  }

  const delimitador = detectarDelimitador(lineas[0]);
  const cabeceras = parsearLineaCSV(lineas[0], delimitador);
  const filas = [];

  for (let idx = 1; idx < lineas.length; idx++) {
    const valores = parsearLineaCSV(lineas[idx], delimitador);
    if (valores.length !== cabeceras.length) {
      throw new Error(
        `${nombreArchivo} (fila ${idx + 1}): se esperaban ${cabeceras.length} columnas y se encontraron ${valores.length}.`
      );
    }
    const obj = { __fila: idx + 1 };
    cabeceras.forEach((col, cIdx) => {
      obj[col] = valores[cIdx];
    });
    filas.push(obj);
  }

  return filas;
}

// ============================================================================
// 3. UTILIDADES DE VALIDACIÓN DE TIPOS Y RANGOS
// ============================================================================
function exigirTexto(archivo, fila, campo, opcionesPermitidas = null) {
  const val = String(fila[campo] ?? "").trim();
  if (!val) {
    throw new Error(`${archivo} (fila ${fila.__fila}): "${campo}" no puede estar vacío.`);
  }
  if (opcionesPermitidas && !opcionesPermitidas.includes(val)) {
    throw new Error(
      `${archivo} (fila ${fila.__fila}): "${campo}" tiene "${val}", permitido: [${opcionesPermitidas.join(", ")}].`
    );
  }
  return val;
}

function exigirColorHex(archivo, fila, campo) {
  const val = exigirTexto(archivo, fila, campo);
  if (!/^#[0-9a-fA-F]{6}$/.test(val)) {
    throw new Error(
      `${archivo} (fila ${fila.__fila}): "${campo}" (${val}) debe ser un color hex #RRGGBB.`
    );
  }
  return val.toLowerCase();
}

function exigirNumero(archivo, fila, campo, min, max, entero = false) {
  const crudo = String(fila[campo] ?? "").trim().replace(",", ".");
  if (crudo === "") {
    throw new Error(`${archivo} (fila ${fila.__fila}): "${campo}" requiere un número.`);
  }
  const num = Number(crudo);
  if (!Number.isFinite(num) || (entero && !Number.isInteger(num)) || num < min || num > max) {
    throw new Error(
      `${archivo} (fila ${fila.__fila}): "${campo}" (${fila[campo]}) fuera de rango [${min}..${max}]${entero ? " entero" : ""}.`
    );
  }
  return num;
}

function numeroOpcional(archivo, fila, campo, min, max) {
  const crudo = String(fila[campo] ?? "").trim();
  if (crudo === "") return undefined;
  return exigirNumero(archivo, fila, campo, min, max, false);
}

function exigirBooleano(archivo, fila, campo, opcional = false) {
  const crudo = String(fila[campo] ?? "").trim().toLowerCase();
  if (crudo === "" && opcional) return undefined;
  if (crudo === "true" || crudo === "1" || crudo === "si" || crudo === "sí") return true;
  if (crudo === "false" || crudo === "0" || crudo === "no") return false;
  throw new Error(
    `${archivo} (fila ${fila.__fila}): "${campo}" (${fila[campo]}) debe ser booleano (true/false).`
  );
}

// ============================================================================
// 4. PROCESAMIENTO DE LAS 5 PESTAÑAS CSV
// ============================================================================
function procesarJugador(filas, avisos) {
  const niveles = filas.map((f) => {
    const nivel = exigirNumero("jugador.csv", f, "nivel", 0, 20, true);
    const nombreMejora = exigirTexto("jugador.csv", f, "nombre_mejora");
    const vidaMax = exigirNumero("jugador.csv", f, "vida_max", 1, 10000);
    const multiplicadorDano = exigirNumero("jugador.csv", f, "multiplicador_dano", 0.5, 5);
    const danoPunch = exigirNumero("jugador.csv", f, "dano_punch", 1, 1000);
    const danoKick = exigirNumero("jugador.csv", f, "dano_kick", 1, 1000);
    const danoSpecial = exigirNumero("jugador.csv", f, "dano_special", 1, 1000);
    const danoMedioIntercambio = exigirNumero("jugador.csv", f, "dano_medio_intercambio", 1, 2000);
    const costeCreditos = exigirNumero("jugador.csv", f, "coste_creditos", 0, 100000, true);

    const costeFormula = nivel === 0 ? 0 : Math.round(100 * Math.pow(nivel, 1.5));
    if (costeCreditos !== costeFormula) {
      avisos.push(
        `jugador.csv (nivel ${nivel}): coste_creditos (${costeCreditos}) difiere de REDONDEAR(100 * ${nivel}^1.5) = ${costeFormula}; se exporta ${costeFormula}.`
      );
    }

    return {
      nivel,
      nombreMejora,
      vidaMax,
      multiplicadorDano,
      danoPunch,
      danoKick,
      danoSpecial,
      danoMedioIntercambio,
      costeCreditos: costeFormula,
    };
  });

  niveles.sort((a, b) => a.nivel - b.nivel);
  if (!niveles.some((n) => n.nivel === 0) || !niveles.some((n) => n.nivel === 1)) {
    throw new Error("jugador.csv debe incluir al menos el nivel base (0) y la primera mejora (1).");
  }
  return niveles;
}

function procesarBestiario(filas, vidaBaseJugador, avisos) {
  const listaRivales = [];
  const listaBestiario = [];

  filas.forEach((f) => {
    const id = exigirTexto("bestiario.csv", f, "id");
    const capitulo = exigirNumero("bestiario.csv", f, "capitulo", 1, 10, true);
    const etiqueta = exigirTexto("bestiario.csv", f, "etiqueta");
    const nombre = exigirTexto("bestiario.csv", f, "nombre");
    const arquetipo = exigirTexto("bestiario.csv", f, "arquetipo");
    const esJefe = exigirBooleano("bestiario.csv", f, "es_jefe");
    const roundsParaGanar = exigirNumero("bestiario.csv", f, "rounds_para_ganar", 1, 5, true);
    const colorPrimario = exigirColorHex("bestiario.csv", f, "color_primario");
    const colorSecundario = exigirColorHex("bestiario.csv", f, "color_secundario");
    const escalaX = exigirNumero("bestiario.csv", f, "escala_x", 0.9, 1.1);
    const escalaY = exigirNumero("bestiario.csv", f, "escala_y", 0.9, 1.1);
    const hp = exigirNumero("bestiario.csv", f, "hp", 1, 10000);
    const perfilIa = exigirTexto("bestiario.csv", f, "perfil_ia", ["facil", "normal", "dificil"]);
    const telegraphMs = exigirNumero("bestiario.csv", f, "telegraph_ms", 300, 600);
    const danoPunch = exigirNumero("bestiario.csv", f, "dano_punch", 1, 1000);
    const danoKick = exigirNumero("bestiario.csv", f, "dano_kick", 1, 1000);
    const danoSpecial = exigirNumero("bestiario.csv", f, "dano_special", 1, 1000);
    const danoMedioJugador = exigirNumero("bestiario.csv", f, "dano_medio_jugador", 1, 2000);
    const htkCsv = exigirNumero("bestiario.csv", f, "htk_intercambios", 1, 500, true);
    const dpsEfectivo = exigirNumero("bestiario.csv", f, "dps_efectivo_jugador", 0.1, 200);
    const ttkCsv = exigirNumero("bestiario.csv", f, "ttk_round_seg", 1, 600);
    const fraseEntrada = exigirTexto("bestiario.csv", f, "frase_entrada");

    const htkCalculado = Math.ceil(hp / danoMedioJugador);
    if (htkCsv !== htkCalculado) {
      avisos.push(
        `bestiario.csv (${id}): htk_intercambios (${htkCsv}) != REDONDEAR.MAS(${hp}/${danoMedioJugador}) = ${htkCalculado}; se usa ${htkCalculado}.`
      );
    }

    const ttkCalculado = Math.round(hp / dpsEfectivo);
    if (Math.abs(ttkCsv - ttkCalculado) > 1) {
      avisos.push(
        `bestiario.csv (${id}): ttk_round_seg (${ttkCsv}s) ajustado a HP/DPS = ${ttkCalculado}s.`
      );
    }

    const modificadoresFrameData = {
      factorStartup: exigirNumero("bestiario.csv", f, "factor_startup", 0.4, 2.5),
      factorActive: exigirNumero("bestiario.csv", f, "factor_active", 0.4, 2.5),
      factorRecovery: exigirNumero("bestiario.csv", f, "factor_recovery", 0.2, 3),
      factorDano: exigirNumero("bestiario.csv", f, "factor_dano", 0.2, 3),
      factorKnockback: exigirNumero("bestiario.csv", f, "factor_knockback", 0.2, 3),
    };

    const rasgos = {
      factorVelocidad: exigirNumero("bestiario.csv", f, "factor_velocidad", 0.1, 3),
      factorRecovery: modificadoresFrameData.factorRecovery,
      factorVida: Number((hp / vidaBaseJugador).toFixed(4)),
      ...(RASGOS_EXTENDIDOS_POR_RIVAL[id] ? structuredClone(RASGOS_EXTENDIDOS_POR_RIVAL[id]) : {}),
    };

    const camposOpcionales = [
      ["agresividad", "agresividad", 0, 1],
      ["prob_bloqueo", "probBloqueo", 0, 1],
      ["prob_bloqueo_corto", "probBloqueoCorto", 0, 1],
      ["prob_retroceder_corto", "probRetrocederCorto", 0, 1],
      ["prob_retroceder_lejos", "probRetrocederLejos", 0, 1],
      ["prob_bloqueo_frontal", "probBloqueoFrontal", 0, 1],
      ["prob_bloqueo_corto_frontal", "probBloqueoCortoFrontal", 0, 1],
      ["retraso_giro_ms", "retrasoGiroMs", 0, 2000],
      ["umbral_fase2", "umbralFase2", 0.05, 0.95],
      ["hit_stop_fase2_ms", "hitStopFase2Ms", 0, 2000],
      ["energia_al_recibir_fase2", "energiaAlRecibirFase2", 0, 1000],
      ["prob_especial_fase2", "probEspecialFase2", 0, 1],
      ["prob_cadena_puno_patada", "probCadenaPunoPatada", 0, 1],
    ];

    camposOpcionales.forEach(([colCsv, claveJson, min, max]) => {
      const val = numeroOpcional("bestiario.csv", f, colCsv, min, max);
      if (val !== undefined) {
        rasgos[claveJson] = val;
      }
    });

    const superArmor = exigirBooleano("bestiario.csv", f, "super_armor_kick_startup", true);
    if (superArmor !== undefined) {
      rasgos.superArmorKickStartup = superArmor;
    }

    const morfologia = MORFOLOGIA_POR_RIVAL[id] || MORFOLOGIA_POR_RIVAL.vex;

    listaRivales.push({
      id,
      capitulo,
      etiqueta,
      nombre,
      arquetipo,
      esJefe,
      roundsParaGanar,
      colores: {
        primario: colorPrimario,
        secundario: colorSecundario,
      },
      proporciones: {
        escalaX,
        escalaY,
        ...morfologia,
      },
      hp,
      perfilIA: perfilIa,
      telegraphMs,
      modificadoresFrameData,
      danoAtaques: {
        punch: danoPunch,
        kick: danoKick,
        special: danoSpecial,
      },
      htkIntercambios: htkCalculado,
      ttkRoundSeg: ttkCalculado,
      fraseEntrada,
      queExige: QUE_EXIGE_POR_RIVAL[id] || "Lee su telegraph y castiga su recuperación.",
      rasgos,
    });

    listaBestiario.push({
      id,
      nombre,
      arquetipo,
      esJefe,
      hp,
      perfilIa,
      htkIntercambios: htkCalculado,
      dpsEfectivo,
      ttkRoundSeg: ttkCalculado,
    });
  });

  return { listaRivales, listaBestiario };
}

function procesarEconomia(filas, costePrimeraMejora) {
  const grifos = [];
  const sumideros = [];

  filas.forEach((f) => {
    const id = exigirTexto("economia.csv", f, "id");
    const flujo = exigirTexto("economia.csv", f, "flujo", ["grifo", "sumidero"]);
    const categoria = exigirTexto("economia.csv", f, "categoria");
    const concepto = exigirTexto("economia.csv", f, "concepto");
    const creditos =
      flujo === "grifo"
        ? exigirNumero("economia.csv", f, "creditos", 1, 100000)
        : exigirNumero("economia.csv", f, "creditos", -100000, -1);
    const frecuenciaPorMin = exigirNumero("economia.csv", f, "frecuencia_por_min", 0, 60);
    const notas = String(f.notas ?? "").trim();

    const aporteCreditosMin =
      flujo === "grifo" ? Number((creditos * frecuenciaPorMin).toFixed(2)) : 0;

    const item = {
      id,
      categoria,
      concepto,
      creditos,
      frecuenciaPorMin,
      aporteCreditosMin,
      notas,
    };

    if (flujo === "grifo") grifos.push(item);
    else sumideros.push(item);
  });

  const tasaCreditosPorMin = Number(
    grifos.reduce((acc, g) => acc + g.aporteCreditosMin, 0).toFixed(2)
  );
  if (tasaCreditosPorMin <= 0) {
    throw new Error("economia.csv: la tasa combinada de grifos por minuto debe ser > 0.");
  }

  const minutosHastaPrimeraMejora = Number((costePrimeraMejora / tasaCreditosPorMin).toFixed(2));

  const buscarCredito = (idBuscado, porDefecto) => {
    const encontrado = [...grifos, ...sumideros].find((it) => it.id === idBuscado);
    return encontrado ? Math.abs(Math.round(encontrado.creditos)) : porDefecto;
  };

  const costesMejora = [1, 2, 3].map((nv) => Math.round(100 * Math.pow(nv, 1.5)));
  const configJuego = {
    grifos: {
      victoriaPorCapitulo: [
        buscarCredito("grifo_victoria_cap1", 25),
        buscarCredito("grifo_victoria_cap2", 40),
        buscarCredito("grifo_victoria_cap3", 60),
      ],
      bonoPerfect: buscarCredito("grifo_perfect", 15),
    },
    mejoras: {
      nivelMax: 3,
      costes: costesMejora,
      vidaPorNivel: 10,
      danoPctPorNivel: 0.08,
      energiaPctPorNivel: 0.1,
    },
    consumibles: {
      recargaTactica: {
        coste: buscarCredito("sumidero_recarga_tactica", 60),
        energiaInicialPct: 0.5,
      },
    },
  };

  return {
    grifos,
    sumideros,
    configJuego,
    resumen: {
      costePrimeraMejora,
      tasaCreditosPorMin,
      minutosHastaPrimeraMejora,
    },
  };
}

function procesarCapitulos(filas, listaRivales) {
  const mapaRivales = new Map(listaRivales.map((r) => [r.id, r]));
  return filas.map((f) => {
    const capNum = exigirNumero("capitulos.csv", f, "capitulo", 1, 20, true);
    const tokens = exigirTexto("capitulos.csv", f, "rivales")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const encuentros = tokens.map((token, idx) => {
      const partes = token.split(":");
      const rivalId = partes[0].trim();
      const rivalBase = mapaRivales.get(rivalId);
      if (!rivalBase) {
        throw new Error(`capitulos.csv (cap ${capNum}): rival "${rivalId}" no existe en bestiario.csv.`);
      }
      const hpOverride = partes[1] && partes[1].trim() !== "" ? Number(partes[1]) : undefined;
      const etiqueta = partes[2] && partes[2].trim() !== "" ? partes[2].trim() : rivalBase.etiqueta;
      const tiempoRoundEnc =
        partes[3] && partes[3].trim() !== ""
          ? Number(partes[3])
          : exigirNumero("capitulos.csv", f, "tiempo_round_seg", 30, 120, true);
      if (!Number.isInteger(tiempoRoundEnc) || tiempoRoundEnc < 30 || tiempoRoundEnc > 120) {
        throw new Error(
          `capitulos.csv (cap ${capNum}, ${rivalId}): tiempoRoundSeg (${tiempoRoundEnc}) fuera de rango [30..120].`
        );
      }

      const rolRitmo =
        hpOverride !== undefined
          ? "VALLE"
          : rivalBase.esJefe
          ? "CLIMAX"
          : idx === tokens.length - 1
          ? "PICO"
          : idx === 0 && capNum === 1
          ? "VALLE"
          : "ASCENSO";

      const enc = {
        rivalId,
        etiqueta,
        rolRitmo,
        tiempoRoundSeg: tiempoRoundEnc,
      };
      if (Number.isFinite(hpOverride) && hpOverride > 0) {
        enc.hpOverride = hpOverride;
      }
      return enc;
    });

    const desbloquea = String(f.desbloquea_habilidad ?? "").trim();

    return {
      capitulo: capNum,
      id: exigirTexto("capitulos.csv", f, "id_capitulo"),
      nombre: exigirTexto("capitulos.csv", f, "nombre"),
      subtitulo: String(f.subtitulo ?? "").trim(),
      rivales: encuentros.map((e) => e.rivalId),
      encuentros,
      mecanicaEnsena: exigirTexto("capitulos.csv", f, "mecanica_ensena"),
      desbloqueaHabilidad: desbloquea || null,
      picoValleDificultad: exigirTexto("capitulos.csv", f, "pico_valle_dificultad"),
      intensidad: exigirNumero("capitulos.csv", f, "intensidad_1_10", 1, 10),
      tiempoRoundSeg: exigirNumero("capitulos.csv", f, "tiempo_round_seg", 5, 600, true),
      bonoCreditos: exigirNumero("capitulos.csv", f, "bono_creditos", 0, 10000, true),
      notasRitmo: String(f.notas_ritmo ?? "").trim(),
    };
  });
}

function procesarSecretos(filas) {
  const tiposValidos = ["observacion", "habilidad", "retorno", "narrativo"];
  return filas.map((f) => {
    const id = exigirTexto("secretos.csv", f, "id");
    const lore = ARCHIVOS_LORE_SECRETOS[id] || {
      archivoTitulo: `EXPEDIENTE // ${id.toUpperCase()}`,
      archivoTexto: "Registro clasificado de Aethelgard recuperado en la Cyber Arena.",
      archivoTip: "Observa los destellos de telegraph para castigar cada ventana de recuperación.",
    };
    return {
      id,
      tipo: exigirTexto("secretos.csv", f, "tipo", tiposValidos),
      nombre: exigirTexto("secretos.csv", f, "nombre"),
      pista: exigirTexto("secretos.csv", f, "pista_visible"),
      condicion: exigirTexto("secretos.csv", f, "condicion"),
      premioCreditos: exigirNumero("secretos.csv", f, "premio_creditos", 0, 10000, true),
      premioPaleta: exigirTexto("secretos.csv", f, "premio_extra"),
      archivoTitulo: lore.archivoTitulo,
      archivoTexto: lore.archivoTexto,
      archivoTip: lore.archivoTip,
    };
  });
}

// ============================================================================
// 5. AUDITORÍA DE METAS DE BALANCE DEL PDF Y ESCRITURA DE balance.json
// ============================================================================
function auditarMetasPDF(listaBestiario, economia, tiempoRound) {
  const rivalBasico =
    listaBestiario.find((r) => r.id === "nyx") ||
    listaBestiario.find((r) => !r.esJefe) ||
    listaBestiario[0];
  const jefe = listaBestiario.find((r) => r.esJefe);

  if (!rivalBasico || !jefe) {
    throw new Error("bestiario.csv debe definir al menos un rival básico y un jefe (es_jefe=true).");
  }

  const htkOk = rivalBasico.htkIntercambios >= 2 && rivalBasico.htkIntercambios <= 4;
  const ttkOk =
    jefe.ttkRoundSeg >= 60 && jefe.ttkRoundSeg <= 90 && jefe.ttkRoundSeg <= tiempoRound;
  const minMejora = economia.resumen.minutosHastaPrimeraMejora;
  const mejoraOk = minMejora >= 2.0 && minMejora <= 4.0;

  return {
    rivalBasicoHTK: {
      rival: rivalBasico.nombre,
      valor: rivalBasico.htkIntercambios,
      unidad: "intercambios_ganados",
      meta: "≈ 3 intercambios ganados (rango aceptable 2..4)",
      cumple: htkOk,
    },
    jefeTTKRound: {
      jefe: jefe.nombre,
      valorSeg: jefe.ttkRoundSeg,
      tiempoRoundMaxSeg: tiempoRound,
      meta: "60–90 s por round (y <= TIEMPO_ROUND)",
      cumple: ttkOk,
    },
    primeraMejoraMinutos: {
      costeCreditos: economia.resumen.costePrimeraMejora,
      tasaCreditosPorMin: economia.resumen.tasaCreditosPorMin,
      valorMin: minMejora,
      meta: "2.0–4.0 min de juego",
      cumple: mejoraOk,
    },
  };
}

function cargarBaseExistente() {
  if (!fs.existsSync(RUTA_BALANCE_JSON)) {
    return structuredClone(BASE_COMBATE_DEFECTO);
  }
  try {
    const actual = JSON.parse(fs.readFileSync(RUTA_BALANCE_JSON, "utf8"));
    return {
      ...structuredClone(BASE_COMBATE_DEFECTO),
      ...actual,
      ATAQUES: {
        ...structuredClone(BASE_COMBATE_DEFECTO.ATAQUES),
        ...(actual.ATAQUES || {}),
      },
      DIFICULTADES: {
        facil: {
          ...structuredClone(BASE_COMBATE_DEFECTO.DIFICULTADES.facil),
          ...((actual.DIFICULTADES && actual.DIFICULTADES.facil) || {}),
        },
        normal: {
          ...structuredClone(BASE_COMBATE_DEFECTO.DIFICULTADES.normal),
          ...((actual.DIFICULTADES && actual.DIFICULTADES.normal) || {}),
        },
        dificil: {
          ...structuredClone(BASE_COMBATE_DEFECTO.DIFICULTADES.dificil),
          ...((actual.DIFICULTADES && actual.DIFICULTADES.dificil) || {}),
        },
      },
      IA_GLOBAL: {
        ...structuredClone(BASE_COMBATE_DEFECTO.IA_GLOBAL),
        ...(actual.IA_GLOBAL || {}),
      },
      habilidades: {
        dash: {
          ...structuredClone(BASE_COMBATE_DEFECTO.habilidades.dash),
          ...((actual.habilidades && actual.habilidades.dash) || {}),
        },
      },
    };
  } catch {
    return structuredClone(BASE_COMBATE_DEFECTO);
  }
}

function ejecutar() {
  const avisos = [];

  const nivelesJugador = procesarJugador(leerCSV("jugador.csv"), avisos);
  const nivelBase = nivelesJugador.find((n) => n.nivel === 0);
  const mejora1 = nivelesJugador.find((n) => n.nivel === 1);

  const { listaRivales, listaBestiario } = procesarBestiario(
    leerCSV("bestiario.csv"),
    nivelBase.vidaMax,
    avisos
  );
  const economia = procesarEconomia(leerCSV("economia.csv"), mejora1.costeCreditos);
  const capitulos = procesarCapitulos(leerCSV("capitulos.csv"), listaRivales);
  const secretos = procesarSecretos(leerCSV("secretos.csv"));

  const tiempoRoundJefe = Math.max(
    ...capitulos.flatMap((c) => c.encuentros.map((e) => e.tiempoRoundSeg || 60))
  );
  const metas = auditarMetasPDF(listaBestiario, economia, tiempoRoundJefe);

  const base = cargarBaseExistente();
  const salida = {
    version: "2.8",
    VIDA_MAX: nivelBase.vidaMax,
    ENERGIA_MAX: base.ENERGIA_MAX,
    TIEMPO_ROUND: 60,
    ROUNDS_PARA_GANAR: base.ROUNDS_PARA_GANAR,
    MAX_ROUNDS: base.MAX_ROUNDS,
    GRAVEDAD: base.GRAVEDAD,
    VELOCIDAD_CAMINAR: base.VELOCIDAD_CAMINAR,
    FUERZA_SALTO: base.FUERZA_SALTO,
    FACTOR_DANIO_BLOQUEO: base.FACTOR_DANIO_BLOQUEO,
    BLOCKSTUN_MS: base.BLOCKSTUN_MS,
    FACTOR_KNOCKBACK_BLOQUEO: base.FACTOR_KNOCKBACK_BLOQUEO,
    UMBRAL_KNOCKBACK_AEREO: base.UMBRAL_KNOCKBACK_AEREO,
    IMPULSO_Y_IMPACTO_FUERTE: base.IMPULSO_Y_IMPACTO_FUERTE,
    FACTOR_FRICCION_ATURDIDO: base.FACTOR_FRICCION_ATURDIDO,
    HIT_STOP_MS: base.HIT_STOP_MS,
    HIT_STOP_ESPECIAL_MS: base.HIT_STOP_ESPECIAL_MS,
    VENTANA_COMBO_MS: base.VENTANA_COMBO_MS,
    VELOCIDAD_VIDA_FANTASMA: base.VELOCIDAD_VIDA_FANTASMA,
    ENERGIA_AL_GOLPEAR: base.ENERGIA_AL_GOLPEAR,
    ENERGIA_AL_BLOQUEAR: base.ENERGIA_AL_BLOQUEAR,
    ENERGIA_AL_RECIBIR: base.ENERGIA_AL_RECIBIR,
    ATAQUES: {
      punch: { ...base.ATAQUES.punch, dano: Math.round(nivelBase.danoPunch) },
      kick: { ...base.ATAQUES.kick, dano: Math.round(nivelBase.danoKick) },
      special: { ...base.ATAQUES.special, dano: Math.round(nivelBase.danoSpecial) },
    },
    DIFICULTADES: base.DIFICULTADES,
    IA_GLOBAL: base.IA_GLOBAL,
    habilidades: base.habilidades,
    economia: economia.configJuego,
    configSecretos: structuredClone(BASE_COMBATE_DEFECTO.configSecretos),
    paletasKAI: structuredClone(BASE_COMBATE_DEFECTO.paletasKAI),
    rivalSecreto: structuredClone(BASE_COMBATE_DEFECTO.rivalSecreto),
    secretos,
    rivales: listaRivales,
    capitulos,
    PROGRESION_JUGADOR: nivelesJugador,
    ECONOMIA: {
      grifos: economia.grifos,
      sumideros: economia.sumideros,
      resumen: economia.resumen,
    },
    SECRETOS: secretos,
    METAS_BALANCE: metas,
  };

  fs.mkdirSync(path.dirname(RUTA_BALANCE_JSON), { recursive: true });
  fs.writeFileSync(RUTA_BALANCE_JSON, JSON.stringify(salida, null, 2) + "\n", "utf8");

  console.log("============================================================");
  console.log("⚡ HOJA MAESTRA EXPORTADA -> my-first-game/data/balance.json");
  console.log("============================================================");
  console.log(`Versión de datos : v${salida.version}`);
  console.log(`Niveles jugador  : ${nivelesJugador.length} (0..${nivelesJugador.at(-1).nivel})`);
  console.log(
    `Rivales (${listaRivales.length})      : ${listaRivales.map((r) => `${r.etiqueta} ${r.nombre}(${r.hp}HP)`).join(" -> ")}`
  );
  console.log(`Capítulos / Secr.: ${capitulos.length} capítulos | ${secretos.length} secretos`);
  console.log("------------------------------------------------------------");
  console.log("AUDITORÍA DE METAS DE BALANCE (PDF):");
  console.log(
    `  [${metas.rivalBasicoHTK.cumple ? "OK" : "WARN"}] Rival básico (${metas.rivalBasicoHTK.rival}): HTK = ${metas.rivalBasicoHTK.valor} intercambios (meta: ${metas.rivalBasicoHTK.meta})`
  );
  console.log(
    `  [${metas.jefeTTKRound.cumple ? "OK" : "WARN"}] Jefe (${metas.jefeTTKRound.jefe}): TTK = ${metas.jefeTTKRound.valorSeg} s/round con reloj de ${tiempoRoundJefe} s (meta: ${metas.jefeTTKRound.meta})`
  );
  console.log(
    `  [${metas.primeraMejoraMinutos.cumple ? "OK" : "WARN"}] 1.ª Mejora (${metas.primeraMejoraMinutos.costeCreditos} cr @ ${metas.primeraMejoraMinutos.tasaCreditosPorMin} cr/min): ${metas.primeraMejoraMinutos.valorMin} min (meta: ${metas.primeraMejoraMinutos.meta})`
  );

  if (avisos.length > 0) {
    console.log("------------------------------------------------------------");
    avisos.forEach((a) => console.warn(`  [AVISO] ${a}`));
  }
  console.log("============================================================");
}

ejecutar();
