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

class MockRect {
  constructor(x = 0, y = 0, width = 0, height = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }
  setTo(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.width = w;
    this.height = h;
    return this;
  }
}

const storageMap = {};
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
    location: { search: "" },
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
    Geom: { Rectangle: MockRect },
    Math: {
      Clamp: (v, min, max) => Math.min(max, Math.max(min, v)),
    },
    Display: { Color: { HexStringToColor: () => ({ color: 0xffffff }) } },
  },
};

vm.createContext(sandbox);
vm.runInContext(
  code +
    "\n;globalThis.__EXP = { PROGRESO, validarBalance, aplicarBalance, CONFIG_JUEGO, Fighter, FightScene, SONIDO };",
  sandbox
);

const { PROGRESO, validarBalance, aplicarBalance, CONFIG_JUEGO, Fighter, FightScene, SONIDO } =
  sandbox.__EXP;

aplicarBalance(validarBalance(balanceJson));
SONIDO.impacto = () => {};
SONIDO.uiError = () => {};
SONIDO.comprarMejora = () => {};

// 1. Compra con créditos insuficientes: NO descuenta y NO sube nivel
PROGRESO.borrarTodoElProgreso();
PROGRESO.reiniciarArcade(true);
PROGRESO.datos.creditos = 50;
const resInsuf = PROGRESO.comprarMejora("vida");
const resRecInsuf = PROGRESO.comprarRecargaTactica();
if (
  resInsuf.ok !== false ||
  resInsuf.motivo !== "sin_creditos" ||
  resRecInsuf.ok !== false ||
  resRecInsuf.motivo !== "sin_creditos" ||
  PROGRESO.datos.creditos !== 50 ||
  PROGRESO.datos.mejoras.vida !== 0 ||
  PROGRESO.datos.corrida.recargaTactica !== false
) {
  console.error("FALLO compra con créditos insuficientes:", { resInsuf, resRecInsuf, datos: PROGRESO.datos });
  process.exit(1);
}
console.log("[OK] Compra con créditos insuficientes rechazada sin descontar créditos.");

// 2. Tope de nivel 3 (costes 100 / 283 / 520 = 903 CR) y rechazo al intentar nivel 4
PROGRESO.datos.creditos = 2000;
const c1 = PROGRESO.comprarMejora("vida");
const c2 = PROGRESO.comprarMejora("vida");
const c3 = PROGRESO.comprarMejora("vida");
const c4 = PROGRESO.comprarMejora("vida");
if (
  !c1.ok || c1.coste !== 100 ||
  !c2.ok || c2.coste !== 283 ||
  !c3.ok || c3.coste !== 520 ||
  c4.ok !== false || c4.motivo !== "nivel_max" ||
  PROGRESO.datos.mejoras.vida !== 3 ||
  PROGRESO.datos.creditos !== 2000 - (100 + 283 + 520)
) {
  console.error("FALLO progresión y tope nivel 3:", { c1, c2, c3, c4, datos: PROGRESO.datos });
  process.exit(1);
}
console.log("[OK] Tope de nivel 3 verificado con costes 100 / 283 / 520 CR y bloqueo en nivel 4.");

// 3. Bloqueo de compra en CORRIDA PURA (mejoras y recarga táctica)
PROGRESO.reiniciarArcade(false); // CORRIDA PURA
const crAntesPura = PROGRESO.datos.creditos;
const pMej = PROGRESO.comprarMejora("dano");
const pRec = PROGRESO.comprarRecargaTactica();
if (
  pMej.ok !== false || pMej.motivo !== "corrida_pura" ||
  pRec.ok !== false || pRec.motivo !== "corrida_pura" ||
  PROGRESO.datos.creditos !== crAntesPura ||
  PROGRESO.datos.mejoras.dano !== 0 ||
  PROGRESO.datos.corrida.recargaTactica !== false
) {
  console.error("FALLO bloqueo en CORRIDA PURA:", { pMej, pRec, datos: PROGRESO.datos });
  process.exit(1);
}
console.log("[OK] CORRIDA PURA bloquea mejoras y Recarga Táctica sin descontar créditos.");

// 4. Daño, vida (130 HP), energía y barra vida / vidaMax reales de KAI con mejoras vs sin mejoras
PROGRESO.reiniciarArcade(true);
PROGRESO.datos.creditos = 5000;
PROGRESO.comprarMejora("dano"); // Nv 1 (+8%)
PROGRESO.comprarMejora("dano"); // Nv 2 (+16%)
PROGRESO.comprarMejora("dano"); // Nv 3 (+24% -> factor 1.24)
PROGRESO.comprarMejora("energia"); // Nv 1 (+10%)
PROGRESO.comprarMejora("energia"); // Nv 2 (+20%)
PROGRESO.comprarMejora("energia"); // Nv 3 (+30% -> factor 1.30)
PROGRESO.comprarRecargaTactica();  // 60 CR -> 50% energía inicial

const modsCon = PROGRESO.obtenerModificadoresJugador("arcade");
const modsLibre = PROGRESO.obtenerModificadoresJugador("libre");
PROGRESO.configurarModoCorrida(false);
const modsPura = PROGRESO.obtenerModificadoresJugador("arcade");

if (
  modsCon.vidaMax !== 130 ||
  modsCon.factorDano !== 1.24 ||
  modsCon.factorEnergia !== 1.3 ||
  modsCon.energiaInicial !== 50 ||
  modsLibre.vidaMax !== 100 ||
  modsLibre.factorDano !== 1 ||
  modsLibre.energiaInicial !== 0 ||
  modsPura.vidaMax !== 100 ||
  modsPura.factorDano !== 1 ||
  modsPura.energiaInicial !== 0
) {
  console.error("FALLO modificadores con mejoras vs sin mejoras:", { modsCon, modsLibre, modsPura });
  process.exit(1);
}

// Verificar vida / vidaMax (130 HP) en actualizarHUD y daño real en aplicarImpactoConfirmado
const crearGrafMock = () => ({
  scaleX: 1,
  text: "",
  clear() { return this; },
  setPosition() { return this; },
  setRotation() { return this; },
  setVisible() { return this; },
  setAlpha() { return this; },
  setScale() { return this; },
  setDepth() { return this; },
  setFillStyle() { return this; },
  setStrokeStyle() { return this; },
  setText(t) { this.text = t; return this; },
  setColor() { return this; },
  lineStyle() { return this; },
  fillStyle() { return this; },
  strokeEllipse() { return this; },
  fillEllipse() { return this; },
  fillRoundedRect() { return this; },
  strokeRoundedRect() { return this; },
  fillCircle() { return this; },
  fillTriangle() { return this; },
  fillRect() { return this; },
});
const mockScene = {
  time: { now: 1000 },
  tweens: { add: () => ({ isPlaying: () => true, stop() {} }), killTweensOf() {} },
  add: {
    ellipse: () => crearGrafMock(),
    graphics: () => crearGrafMock(),
    container: () => ({ add() {}, setDepth() { return this; }, setPosition() { return this; }, setRotation() { return this; } }),
  },
  physics: {
    add: {
      sprite: (x, y) => ({
        x, y,
        body: { x: x - 23, y: y - 110, width: 46, height: 110, velocity: { x: 0, y: 0 }, blocked: { down: true }, touching: { down: false }, setSize() {}, setOffset() {}, setMaxVelocity() {} },
        setOrigin() { return this; }, setScale() { return this; }, setVisible() { return this; }, setCollideWorldBounds() { return this; }, setPosition() {}, setVelocity() {}, setVelocityX() {}, setVelocityY() {},
      }),
    },
  },
};

const kaiMejorado = new Fighter(mockScene, {
  x: 250, y: CONFIG_JUEGO.SUELO_Y, nombre: "KAI", esCPU: false, colorPrimario: 0x00f0ff, colorSecundario: 0x0066ff,
  vidaMax: modsCon.vidaMax, factorDanoJugador: modsCon.factorDano, factorEnergiaJugador: modsCon.factorEnergia,
});
const kaiBase = new Fighter(mockScene, {
  x: 250, y: CONFIG_JUEGO.SUELO_Y, nombre: "KAI", esCPU: false, colorPrimario: 0x00f0ff, colorSecundario: 0x0066ff,
  vidaMax: modsPura.vidaMax, factorDanoJugador: modsPura.factorDano, factorEnergiaJugador: modsPura.factorEnergia,
});
const cpuDummy = new Fighter(mockScene, {
  x: 340, y: CONFIG_JUEGO.SUELO_Y, nombre: "CPU", esCPU: true, colorPrimario: 0xff2a54, colorSecundario: 0xff7b00, vidaMax: 200,
});

// Probar HUD con 65/130 HP (debe dar scaleX = 0.50, NO 0.65)
kaiMejorado.vida = 65;
const hudCtx = {
  time: { now: 1000 },
  jugador: kaiMejorado,
  cpu: cpuDummy,
  vidaFantasmaJugador: 91, // 91 / 130 = 0.70
  vidaFantasmaCPU: 200,
  barraVidaP1: crearGrafMock(),
  barraFantasmaP1: crearGrafMock(),
  barraVidaP2: crearGrafMock(),
  barraFantasmaP2: crearGrafMock(),
  barraEnergiaP1: crearGrafMock(),
  barraEnergiaP2: crearGrafMock(),
  marcoEnergiaP1: crearGrafMock(),
  textoEnergiaP1: crearGrafMock(),
  textoEnergiaP2: crearGrafMock(),
  textoVidaP1: crearGrafMock(),
  textoVidaP2: crearGrafMock(),
};
FightScene.prototype.actualizarHUD.call(hudCtx, 0);
if (
  Math.abs(hudCtx.barraVidaP1.scaleX - 0.5) > 0.001 ||
  Math.abs(hudCtx.barraFantasmaP1.scaleX - 0.7) > 0.001 ||
  hudCtx.textoVidaP1.text !== "65/130 HP"
) {
  console.error("FALLO HUD vida/vidaMax con 130 HP:", {
    scaleVida: hudCtx.barraVidaP1.scaleX,
    scaleFantasma: hudCtx.barraFantasmaP1.scaleX,
    texto: hudCtx.textoVidaP1.text,
  });
  process.exit(1);
}

// Probar daño real con mejoras (+24% sobre patada de 10 -> 12) vs sin mejoras (10) y energía (+30% sobre 20 -> 26)
const fightCtxCon = {
  estadoRound: "fighting",
  jugador: kaiMejorado,
  cpu: cpuDummy,
  dronSoporte: null,
  estadisticas: { golpesJugador: 0, golpesCPU: 0, golpesBloqueadosJugador: 0, especialesJugador: 0, danoJugador: 0, danoCPU: 0, comboMaxJugador: 0 },
  emisorImpactoP1: { explode() {} },
  emisorImpactoP2: { explode() {} },
  emisorImpactoBloqueo: { explode() {} },
  cameras: { main: { shake() {} } },
  comboJugador: { conteo: 0, timerMs: 0 },
  comboCPU: { conteo: 0, timerMs: 0 },
  textoComboP1: crearGrafMock(),
  textoComboP2: crearGrafMock(),
  add: { circle: () => crearGrafMock() },
  tweens: { add() {} },
  mostrarNumeroDano() {},
  registrarGolpeCombo() {},
  reiniciarCombo() {},
  activarHitStop() {},
};
kaiMejorado.energia = 0;
cpuDummy.vida = 200;
FightScene.prototype.aplicarImpactoConfirmado.call(fightCtxCon, kaiMejorado, cpuDummy, CONFIG_JUEGO.ATAQUES.kick, 300, 400, 1, false);
const danoConMejoras = 200 - cpuDummy.vida;
const energConMejoras = kaiMejorado.energia;

kaiBase.energia = 0;
cpuDummy.vida = 200;
fightCtxCon.jugador = kaiBase;
FightScene.prototype.aplicarImpactoConfirmado.call(fightCtxCon, kaiBase, cpuDummy, CONFIG_JUEGO.ATAQUES.kick, 300, 400, 1, false);
const danoSinMejoras = 200 - cpuDummy.vida;
const energSinMejoras = kaiBase.energia;

if (danoConMejoras !== 12 || danoSinMejoras !== 10 || energConMejoras !== 26 || energSinMejoras !== 20) {
  console.error("FALLO daño/energía con mejoras vs sin mejoras:", {
    danoConMejoras,
    danoSinMejoras,
    energConMejoras,
    energSinMejoras,
  });
  process.exit(1);
}
console.log(
  `[OK] KAI con mejoras (130 HP, HUD 65/130=0.50, patada=${danoConMejoras}, energ=+${energConMejoras}) vs sin mejoras (100 HP, patada=${danoSinMejoras}, energ=+${energSinMejoras}).`
);
