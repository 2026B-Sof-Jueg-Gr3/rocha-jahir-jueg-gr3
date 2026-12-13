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

// 1. Sembrar guardado v2 con récord previo y probar migración automática v2 -> v3
storageMap["neonKombat.progreso.v1"] = JSON.stringify({
  version: 2,
  enCurso: true,
  arcadeCompletado: true,
  mejorRango: "A",
  mejorTiempoSeg: 265,
  creditos: 180,
  capituloActual: 2,
  indiceEncuentro: 1,
  capitulosCompletados: [1],
  habilidades: { dash: true },
  mejoras: { nivel: 0 },
  estadisticasArcade: { danoJugador: 240, danoCPU: 90, comboMaxJugador: 4 },
  historialArcade: [{ etiqueta: "1-1", nombre: "KIBO-01", tiempoSeg: 28, danoRecibido: 12 }],
  secretosDescubiertos: ["sec_1"],
});

vm.createContext(sandbox);
vm.runInContext(
  code +
    "\n;globalThis.__EXP = { PROGRESO, validarBalance, aplicarBalance, CONFIG_JUEGO, CLAVE_PROGRESO_STORAGE, CLAVE_PROGRESO_DEBUG_V3, CLAVE_PROGRESO_DEBUG_STORAGE, esModoDebug };",
  sandbox
);

const {
  PROGRESO,
  validarBalance,
  aplicarBalance,
  CLAVE_PROGRESO_STORAGE,
  CLAVE_PROGRESO_DEBUG_V3,
  CLAVE_PROGRESO_DEBUG_STORAGE,
  esModoDebug,
} = sandbox.__EXP;

aplicarBalance(validarBalance(balanceJson));

if (
  PROGRESO.datos.version !== 4 ||
  PROGRESO.datos.creditos !== 180 ||
  PROGRESO.datos.habilidades.dash !== true ||
  PROGRESO.datos.records.sinMejoras.rango !== "A" ||
  PROGRESO.datos.records.sinMejoras.tiempoSeg !== 265 ||
  PROGRESO.datos.corrida.iniciada !== true
) {
  console.error("FALLO migración v2 -> v4:", PROGRESO.datos);
  process.exit(1);
}
console.log("[OK] Migración v2 -> v4 conserva créditos (180), Dash y récord en sinMejoras (A · 265s).");

// 2. Probar migración v1 -> v3 cuando la corrida aún no empezó (Cap 1, idx 0, historial vacío)
storageMap[CLAVE_PROGRESO_STORAGE] = JSON.stringify({
  version: 1,
  enCurso: true,
  creditos: 50,
  capituloActual: 1,
  indiceEncuentro: 0,
  capitulosCompletados: [],
  habilidades: { dash: false },
  mejoras: { nivel: 0 },
  estadisticasArcade: {},
  historialArcade: [],
  secretosDescubiertos: [],
});
PROGRESO.cargar();
if (PROGRESO.datos.version !== 4 || PROGRESO.datos.corrida.iniciada !== false) {
  console.error("FALLO migración v1 -> v4 corrida no iniciada:", PROGRESO.datos);
  process.exit(1);
}
console.log("[OK] Migración v1 -> v4 detecta corrida aún no iniciada (pedirá USAR MEJORAS Sí/No).");

// 3. Macro bucle permanente en reiniciarArcade(usaMejoras)
PROGRESO.datos.creditos = 320;
PROGRESO.datos.habilidades.dash = true;
PROGRESO.datos.mejoras = { vida: 2, dano: 1, energia: 1 };
PROGRESO.reiniciarArcade(false); // CORRIDA PURA
if (
  PROGRESO.datos.creditos !== 320 ||
  !PROGRESO.datos.habilidades.dash ||
  PROGRESO.datos.mejoras.vida !== 2 ||
  PROGRESO.datos.corrida.usaMejoras !== false ||
  PROGRESO.datos.capituloActual !== 1
) {
  console.error("FALLO reiniciarArcade macro bucle:", PROGRESO.datos);
  process.exit(1);
}
console.log("[OK] reiniciarArcade(false) activa CORRIDA PURA conservando créditos, Dash y mejoras.");

// 4. Créditos escalados por capítulo (25 / 40 / 60) + bonoPerfect (15) y consumo de recargaTactica solo al ganar
PROGRESO.reiniciarArcade(true);
PROGRESO.datos.creditos = 0;
PROGRESO.datos.corrida.recargaTactica = true;
// Simular victoria Cap. 1 con Perfect (25 + 15 = 40 CR) y consumo de recargaTactica
const g1 = PROGRESO.registrarVictoriaEncuentro(1, 0, { etiqueta: "1-1" }, {}, true);
if (g1.ganados !== 40 || PROGRESO.datos.creditos !== 40 || PROGRESO.datos.corrida.recargaTactica !== false) {
  console.error("FALLO grifo Cap 1 + consumo recargaTactica:", { g1, datos: PROGRESO.datos });
  process.exit(1);
}
const g2 = PROGRESO.registrarVictoriaEncuentro(2, 0, { etiqueta: "2-V" }, {}, false);
const g3 = PROGRESO.registrarVictoriaEncuentro(3, 0, { etiqueta: "3-1" }, {}, false);
if (g2.ganados !== 40 || g3.ganados !== 60 || PROGRESO.datos.creditos !== 140) {
  console.error("FALLO escalado de grifos por capítulo:", { g2, g3, cr: PROGRESO.datos.creditos });
  process.exit(1);
}
console.log("[OK] Grifos por capítulo (25/40/60 + 15 Perfect) y recarga táctica consumida al ganar.");

// 5. Récords separados sinMejoras vs conMejoras
PROGRESO.configurarModoCorrida(true);
const recCon = PROGRESO.registrarRecordArcade("S", 240);
PROGRESO.configurarModoCorrida(false);
const recSin = PROGRESO.registrarRecordArcade("A", 280);
if (
  !recCon.esNuevoRecord ||
  !recSin.esNuevoRecord ||
  PROGRESO.datos.records.conMejoras.rango !== "S" ||
  PROGRESO.datos.records.sinMejoras.rango !== "A"
) {
  console.error("FALLO récords separados:", PROGRESO.datos.records);
  process.exit(1);
}
console.log("[OK] Récords separados sinMejoras (A·280s) y conMejoras (S·240s).");

// 6. Modo ?debug=1: migra neonKombat.progreso.debug.v3 -> debug.v4, suma créditos con 9 y NUNCA toca la partida real ni guarda récords
if (esModoDebug() !== false) {
  console.error("FALLO: esModoDebug debe ser false sin ?debug=1");
  process.exit(1);
}
const snapshotPartidaRealAntes = storageMap[CLAVE_PROGRESO_STORAGE];
PROGRESO.sumarCreditosDebug(100);
if (PROGRESO.datos.creditos !== 140) {
  console.error("FALLO: sumarCreditosDebug sumó sin ?debug=1");
  process.exit(1);
}

// Sembrar una clave debug antigua v3 y verificar migración aislada -> debug.v4
storageMap[CLAVE_PROGRESO_DEBUG_V3] = JSON.stringify({
  version: 3,
  creditos: 75,
  habilidades: { dash: true },
  mejoras: { vida: 1, dano: 0, energia: 0 },
  records: { sinMejoras: { rango: null, tiempoSeg: null }, conMejoras: { rango: null, tiempoSeg: null } },
  secretosDescubiertos: ["sec_letrero_glitch"],
  enCurso: true,
  corrida: { iniciada: true, usaMejoras: true, recargaTactica: false },
  capituloActual: 1,
  indiceEncuentro: 1,
  capitulosCompletados: [],
  estadisticasArcade: {},
  historialArcade: [],
});

locationState.search = "?debug=1";
PROGRESO.cargar();
if (
  esModoDebug() !== true ||
  PROGRESO.datos.version !== 4 ||
  PROGRESO.datos.creditos !== 75 ||
  !storageMap[CLAVE_PROGRESO_DEBUG_STORAGE] ||
  storageMap[CLAVE_PROGRESO_DEBUG_V3] !== undefined
) {
  console.error("FALLO migración aislada debug.v3 -> debug.v4:", {
    datos: PROGRESO.datos,
    v4: storageMap[CLAVE_PROGRESO_DEBUG_STORAGE],
    v3: storageMap[CLAVE_PROGRESO_DEBUG_V3],
  });
  process.exit(1);
}
PROGRESO.sumarCreditosDebug(100);
const recDebug = PROGRESO.registrarRecordArcade("S", 99);
if (
  PROGRESO.datos.creditos !== 175 ||
  storageMap[CLAVE_PROGRESO_STORAGE] !== snapshotPartidaRealAntes ||
  recDebug.modoDebug !== true ||
  recDebug.esNuevoRecord !== false
) {
  console.error("FALLO aislamiento de guardado en ?debug=1:", {
    recDebug,
    realIntacto: storageMap[CLAVE_PROGRESO_STORAGE] === snapshotPartidaRealAntes,
  });
  process.exit(1);
}

// Volver a modo normal y comprobar que la partida real sigue intacta (140 CR, récords previos)
locationState.search = "";
PROGRESO.cargar();
if (
  PROGRESO.datos.creditos !== 140 ||
  PROGRESO.datos.records.sinMejoras.rango !== "A" ||
  PROGRESO.datos.records.conMejoras.rango !== "S"
) {
  console.error("FALLO: la partida real fue alterada por la sesión debug:", PROGRESO.datos);
  process.exit(1);
}
console.log("[OK] ?debug=1: migra debug.v3 -> neonKombat.progreso.debug.v4 sin tocar la partida real ni guardar récords.");

// 7. Borrado total de progreso
PROGRESO.borrarTodoElProgreso();
if (
  PROGRESO.datos.version !== 4 ||
  PROGRESO.datos.creditos !== 0 ||
  PROGRESO.datos.habilidades.dash !== false ||
  PROGRESO.datos.secretosEncontrados.length !== 0 ||
  PROGRESO.datos.paletaKAI !== "cian" ||
  PROGRESO.tieneAlgunRecord()
) {
  console.error("FALLO borrarTodoElProgreso v4:", PROGRESO.datos);
  process.exit(1);
}
console.log("[OK] borrarTodoElProgreso deja v4 completamente limpio.");
