import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, "..", "..");
const gamePath = path.join(RAIZ, "my-first-game", "game.js");
const balancePath = path.join(RAIZ, "my-first-game", "data", "balance.json");

const code = fs.readFileSync(gamePath, "utf8");
const balanceJson = JSON.parse(fs.readFileSync(balancePath, "utf8"));

const storageMap = {};
const locationState = { search: "" };

const sandbox = {
  console,
  Math,
  Date,
  JSON,
  Number,
  String,
  Boolean,
  Array,
  Object,
  RegExp,
  URLSearchParams,
  window: {
    focus: () => {},
    get location() {
      return locationState;
    },
    localStorage: {
      getItem(k) {
        return Object.prototype.hasOwnProperty.call(storageMap, k) ? storageMap[k] : null;
      },
      setItem(k, v) {
        storageMap[k] = String(v);
      },
      removeItem(k) {
        delete storageMap[k];
      },
    },
  },
  Phaser: {
    Scene: class {
      constructor(k) {
        this.key = k;
      }
    },
    AUTO: 0,
    Scale: { FIT: 0, CENTER_BOTH: 0 },
    Game: class {
      constructor() {}
    },
    Display: { Color: { HexStringToColor: () => ({ color: 0xffffff }) } },
  },
};

// Sembrar un guardado v3 con secretosDescubiertos para verificar migración v3 -> v4
storageMap["neonKombat.progreso.v1"] = JSON.stringify({
  version: 3,
  creditos: 210,
  habilidades: { dash: true },
  mejoras: { vida: 1, dano: 1, energia: 0 },
  records: {
    sinMejoras: { rango: "B", tiempoSeg: 310 },
    conMejoras: { rango: null, tiempoSeg: null },
  },
  secretosDescubiertos: ["sec_letrero_glitch"],
  enCurso: true,
  corrida: { iniciada: true, usaMejoras: false, recargaTactica: false },
  capituloActual: 2,
  indiceEncuentro: 0,
  capitulosCompletados: [1],
  estadisticasArcade: {},
  historialArcade: [],
});

vm.createContext(sandbox);
vm.runInContext(
  code +
    "\n;globalThis.__EXP = { PROGRESO, validarBalance, aplicarBalance, distanciaRGBHex, invertirColorHex, ratioContrasteWCAG, puedeDesafiarSombraKai, construirRivalSombraKai, debeAparecerLetreroObservacion, FightScene, CONFIG_JUEGO, SONIDO };",
  sandbox
);

const {
  PROGRESO,
  validarBalance,
  aplicarBalance,
  distanciaRGBHex,
  invertirColorHex,
  ratioContrasteWCAG,
  puedeDesafiarSombraKai,
  construirRivalSombraKai,
  debeAparecerLetreroObservacion,
  FightScene,
  CONFIG_JUEGO,
  SONIDO,
} = sandbox.__EXP;
SONIDO.secretoEncontrado = () => {};
SONIDO.impacto = () => {};

// 1. Validar balance v2.8 con 0 warnings, distancia RGB >= 90 y contraste WCAG >= 4.5 contra #090514
const warnsLimpio = [];
const origWarn = console.warn;
console.warn = (...a) => warnsLimpio.push(a.join(" "));
const validado = validarBalance(balanceJson);
aplicarBalance(validado);
console.warn = origWarn;

if (warnsLimpio.length !== 0) {
  console.error("FALLO: balance v2.8 produjo warnings:", warnsLimpio);
  process.exit(1);
}
for (const pal of validado.paletasKAI) {
  const ratio = ratioContrasteWCAG(pal.primario, "#090514");
  if (ratio < 4.5) {
    console.error(`FALLO contraste WCAG en paleta ${pal.id} (${pal.primario}): ${ratio.toFixed(2)} < 4.5`);
    process.exit(1);
  }
}
console.log(`[OK] Balance v${validado.version} validado con 0 warnings, paletas legibles y contraste WCAG >= 4.5.`);

// 2b. Probar que validarBalance() rechaza una paleta oscura con contraste WCAG < 4.5 contra #090514
const corruptoOscuro = structuredClone(balanceJson);
corruptoOscuro.paletasKAI[2].primario = "#1e1b4b"; // muy oscuro sobre #090514 (WCAG ~1.25)
const warnsOscuro = [];
console.warn = (...a) => warnsOscuro.push(a.join(" "));
const recOscuro = validarBalance(corruptoOscuro);
console.warn = origWarn;
if (warnsOscuro.length !== 1 || recOscuro.paletasKAI[2].primario === "#1e1b4b") {
  console.error("FALLO validación contraste WCAG mínimo:", { warnsOscuro, pal: recOscuro.paletasKAI[2] });
  process.exit(1);
}
console.log("[OK] validarBalance() rechaza paletas KAI con contraste WCAG < 4.5 sobre #090514.");

// 2. Probar que validarBalance() rechaza paletas cercanas al dorado (#ffd600), a un rival (VEX #ff2a54),
//    a su inversa (#808080) o entre las propias paletas de KAI (incluida la base CIAN-RYU)
const corruptoPal = structuredClone(balanceJson);
corruptoPal.paletasKAI[0].primario = "#ff6d00"; // base KAI igual a NYX -> rechazada
corruptoPal.paletasKAI[1].primario = "#ffd600"; // dorado prohibido
corruptoPal.paletasKAI[2].primario = "#ff2a54"; // igual a VEX
corruptoPal.paletasKAI[3].primario = "#808080"; // igual a su propia inversa SOMBRA-KAI
corruptoPal.paletasKAI[4].primario = "#00ecfa"; // casi igual a CIAN-RYU base (#00f0ff) -> rechazada por distancia entre paletas KAI
const warnsPal = [];
console.warn = (...a) => warnsPal.push(a.join(" "));
const recPal = validarBalance(corruptoPal);
console.warn = origWarn;

if (
  warnsPal.length !== 5 ||
  recPal.paletasKAI[0].primario !== "#00f0ff" ||
  recPal.paletasKAI[1].primario === "#ffd600" ||
  recPal.paletasKAI[2].primario === "#ff2a54" ||
  recPal.paletasKAI[3].primario === "#808080" ||
  recPal.paletasKAI[4].primario === "#00ecfa"
) {
  console.error("FALLO validación de distancia RGB en paletasKAI:", { warnsPal, paletas: recPal.paletasKAI });
  process.exit(1);
}
console.log("[OK] validarBalance() aplica dist >= 90 a base KAI, rivales, #ffd600, SOMBRA-KAI y entre paletas KAI.");

// 3. Verificar migración v3 -> v4 (secretosDescubiertos -> secretosEncontrados, paletaKAI = "cian")
if (
  PROGRESO.datos.version !== 4 ||
  PROGRESO.datos.creditos !== 210 ||
  PROGRESO.datos.paletaKAI !== "cian" ||
  !PROGRESO.tieneSecreto("sec_letrero_glitch") ||
  PROGRESO.datos.secretosEncontrados.length !== 1
) {
  console.error("FALLO migración v3 -> v4:", PROGRESO.datos);
  process.exit(1);
}
console.log("[OK] Migración v3 -> v4 conserva créditos, mejoras, secretosEncontrados y paletaKAI.");

// 4. Probar idempotencia de registrarSecreto y desbloqueo/selección de paletas cosméticas
const rDup = PROGRESO.registrarSecreto("sec_letrero_glitch");
const rNuevo = PROGRESO.registrarSecreto("sec_archivo_k08"); // +50 CR + lima_pulso
if (
  rDup.nuevo !== false ||
  rNuevo.nuevo !== true ||
  rNuevo.creditosGanados !== 50 ||
  PROGRESO.datos.creditos !== 260 ||
  PROGRESO.datos.secretosEncontrados.length !== 2
) {
  console.error("FALLO registrarSecreto idempotente:", { rDup, rNuevo, datos: PROGRESO.datos });
  process.exit(1);
}

// Paleta bloqueada (oceano_neon) debe ser rechazada; desbloqueada (lima_pulso) aceptada
if (
  PROGRESO.seleccionarPaletaKAI("oceano_neon") !== false ||
  PROGRESO.seleccionarPaletaKAI("lima_pulso") !== true ||
  PROGRESO.obtenerPaletaKAIActual().id !== "lima_pulso"
) {
  console.error("FALLO selección de paleta KAI:", PROGRESO.datos.paletaKAI);
  process.exit(1);
}

// La paleta cosmética NO altera el modo puro (corrida.usaMejoras sigue en false)
if (PROGRESO.datos.corrida.usaMejoras !== false) {
  console.error("FALLO: cambiar paleta alteró usaMejoras.");
  process.exit(1);
}
console.log("[OK] registrarSecreto idempotente (+50 CR), paletas desbloqueables y 0 impacto en Modo Puro.");

// 5. Verificar inversa de color para SOMBRA-KAI
const palActual = PROGRESO.obtenerPaletaKAIActual();
const invSombra = invertirColorHex(palActual.primario);
if (distanciaRGBHex(palActual.primario, invSombra) < 200) {
  console.error("FALLO contraste SOMBRA-KAI:", { kai: palActual.primario, sombra: invSombra });
  process.exit(1);
}
console.log(`[OK] SOMBRA-KAI usa inversa dinámica (${palActual.primario} -> ${invSombra}).`);

// 6. Regla de aparición del letrero de Observación (solo Arcade, 35 %, garantizado último round último combate Cap. 2)
if (
  debeAparecerLetreroObservacion({ modo: "libre", capituloActual: 2, esUltimoDelCapitulo: true, roundActual: 1, roundsParaGanar: 1, letreroMostradoCap2: false, yaEncontrado: false, probabilidad: 0.35, azar: 0.1 }) !== false ||
  debeAparecerLetreroObservacion({ modo: "arcade", capituloActual: 1, esUltimoDelCapitulo: false, roundActual: 1, roundsParaGanar: 1, letreroMostradoCap2: false, yaEncontrado: true, probabilidad: 0.35, azar: 0.1 }) !== false ||
  debeAparecerLetreroObservacion({ modo: "arcade", capituloActual: 1, esUltimoDelCapitulo: false, roundActual: 1, roundsParaGanar: 1, letreroMostradoCap2: false, yaEncontrado: false, probabilidad: 0.35, azar: 0.2 }) !== true ||
  debeAparecerLetreroObservacion({ modo: "arcade", capituloActual: 1, esUltimoDelCapitulo: false, roundActual: 1, roundsParaGanar: 1, letreroMostradoCap2: false, yaEncontrado: false, probabilidad: 0.35, azar: 0.8 }) !== false ||
  debeAparecerLetreroObservacion({ modo: "arcade", capituloActual: 2, esUltimoDelCapitulo: true, roundActual: 1, roundsParaGanar: 1, letreroMostradoCap2: false, yaEncontrado: false, probabilidad: 0.35, azar: 0.99 }) !== true
) {
  console.error("FALLO debeAparecerLetreroObservacion");
  process.exit(1);
}
console.log("[OK] Letrero de Observación: solo Arcade, 35%/round y garantizado en el último round del Cap. 2.");

// 7. Secreto de Habilidad: solo si la Onda Neón se disparó DURANTE Fase 2 (funciona en CORRIDA PURA)
PROGRESO.borrarTodoElProgreso();
PROGRESO.reiniciarArcade(false); // CORRIDA PURA
const mockFightVex = {
  modo: "arcade",
  estadoRound: "fighting",
  rivalConfig: { esJefe: true, nombre: "VEX" },
  jugador: { colorPrimario: 0x00f0ff, factorDanoJugador: 1, agregarEnergia() {} },
  cpu: {
    faseJefe: 2,
    vida: 10,
    vidaMax: 150,
    invulnerableMs: 0,
    recibirImpacto(d) {
      this.vida = Math.max(0, this.vida - d);
      return { danoReal: d, bloqueado: false, superArmor: false };
    },
  },
  dronSoporte: null,
  estadisticas: { golpesJugador: 0, golpesCPU: 0, golpesBloqueadosJugador: 0, especialesJugador: 0, danoJugador: 0, danoCPU: 0, comboMaxJugador: 0 },
  emisorImpactoP1: { explode() {} },
  emisorImpactoP2: { explode() {} },
  emisorImpactoBloqueo: { explode() {} },
  cameras: { main: { shake() {} } },
  comboJugador: { conteo: 0, timerMs: 0 },
  comboCPU: { conteo: 0, timerMs: 0 },
  textoComboP1: {},
  textoComboP2: {},
  add: { circle: () => ({ setStrokeStyle() { return this; }, setDepth() { return this; }, destroy() {} }) },
  tweens: { add() {} },
  mostrarNumeroDano() {},
  registrarGolpeCombo() {},
  reiniciarCombo() {},
  activarHitStop() {},
  finalizarRound() {},
  secretosPendientesFinRound: [],
};

// Disparada ANTES de Fase 2 -> NO debe desbloquear
FightScene.prototype.aplicarImpactoConfirmado.call(mockFightVex, mockFightVex.jugador, mockFightVex.cpu, CONFIG_JUEGO.ATAQUES.special, 500, 400, 1, true, false);
if (PROGRESO.tieneSecreto("sec_ejecucion_neon")) {
  console.error("FALLO: Onda disparada antes de Fase 2 desbloqueó sec_ejecucion_neon.");
  process.exit(1);
}

// Disparada DURANTE Fase 2 -> SÍ debe desbloquear incluso en CORRIDA PURA
mockFightVex.cpu.vida = 10;
FightScene.prototype.aplicarImpactoConfirmado.call(mockFightVex, mockFightVex.jugador, mockFightVex.cpu, CONFIG_JUEGO.ATAQUES.special, 500, 400, 1, true, true);
if (!PROGRESO.tieneSecreto("sec_ejecucion_neon") || mockFightVex.secretosPendientesFinRound.length !== 1) {
  console.error("FALLO: K.O. con Onda disparada en Fase 2 no desbloqueó sec_ejecucion_neon en CORRIDA PURA.");
  process.exit(1);
}
console.log("[OK] Secreto de Habilidad: exige Onda Neón disparada en Fase 2 y funciona en CORRIDA PURA.");

// 8. Secreto de Retorno (SOMBRA-KAI): disponibilidad, inversa dinámica, sin créditos normales ni tabla de 7, y revancha
if (
  puedeDesafiarSombraKai(1, true) !== true ||
  puedeDesafiarSombraKai(1, false) !== false ||
  puedeDesafiarSombraKai(2, true) !== false
) {
  console.error("FALLO puedeDesafiarSombraKai");
  process.exit(1);
}

const rivalSombra = construirRivalSombraKai(validado.paletasKAI[2]); // indigo_neon #4f7cff
if (rivalSombra.colorHex !== invertirColorHex(validado.paletasKAI[2].primario)) {
  console.error("FALLO construirRivalSombraKai inversa dinámica:", rivalSombra);
  process.exit(1);
}

PROGRESO.borrarTodoElProgreso();
PROGRESO.datos.habilidades.dash = true;
PROGRESO.reiniciarArcade(false); // CORRIDA PURA en Cap. 1
const creditosAntesSombra = PROGRESO.datos.creditos;
let ultimaTransicion = null;
const crearMockSombraFight = () => ({
  modo: "arcade",
  esDueloSecreto: true,
  dificultadKey: "normal",
  rivalConfig: rivalSombra,
  victoriasJugador: 1,
  victoriasCPU: 0,
  danoRecibidoCombate: 20,
  estadisticas: { golpesJugador: 8, golpesCPU: 2, golpesBloqueadosJugador: 1, especialesJugador: 1, danoJugador: 100, danoCPU: 20, comboMaxJugador: 3 },
  tiempoInicioCombateMs: 0,
  time: { now: 15000, delayedCall(_ms, cb) { cb(); } },
  scene: { start(nombre, datos) { ultimaTransicion = { nombre, datos }; } },
});

// Primera victoria contra SOMBRA-KAI en CORRIDA PURA: +100 CR del secreto (sin +25 de victoria normal) y 0 cambios en tabla/progreso
FightScene.prototype.finalizarPartida.call(crearMockSombraFight(), true);
if (
  !PROGRESO.tieneSecreto("sec_sombra_kai") ||
  PROGRESO.datos.creditos !== creditosAntesSombra + 100 ||
  PROGRESO.datos.historialArcade.length !== 0 ||
  PROGRESO.datos.capituloActual !== 1 ||
  PROGRESO.datos.indiceEncuentro !== 0 ||
  !ultimaTransicion ||
  ultimaTransicion.nombre !== "NextRivalScene" ||
  ultimaTransicion.datos.vista !== "valle" ||
  !ultimaTransicion.datos.secretoRecienGanado ||
  ultimaTransicion.datos.secretoRecienGanado.nuevo !== true
) {
  console.error("FALLO primera victoria SOMBRA-KAI:", { datos: PROGRESO.datos, ultimaTransicion });
  process.exit(1);
}

// Revancha contra SOMBRA-KAI: disponible, pero 0 créditos extra y sin tocar tabla
const creditosAntesRevancha = PROGRESO.datos.creditos;
ultimaTransicion = null;
FightScene.prototype.finalizarPartida.call(crearMockSombraFight(), true);
if (
  PROGRESO.datos.creditos !== creditosAntesRevancha ||
  PROGRESO.datos.historialArcade.length !== 0 ||
  !ultimaTransicion ||
  ultimaTransicion.nombre !== "NextRivalScene" ||
  ultimaTransicion.datos.secretoRecienGanado !== null
) {
  console.error("FALLO revancha SOMBRA-KAI:", { datos: PROGRESO.datos, ultimaTransicion });
  process.exit(1);
}
console.log("[OK] SOMBRA-KAI: Cap. 1 con Dash, inversa dinámica, +100 CR solo 1.ª vez, 0 impacto en tabla/rango, revancha sin premio.");
