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
      _m: {},
      getItem(k) {
        return this._m[k] || null;
      },
      setItem(k, v) {
        this._m[k] = String(v);
      },
      removeItem(k) {
        delete this._m[k];
      },
    },
  },
  Phaser: {
    Scene: class {
      constructor(key) {
        this.key = key;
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

vm.createContext(sandbox);
vm.runInContext(
  code +
    "\n;globalThis.__EXPORTS = { validarBalance, aplicarBalance, NextRivalScene, SONIDO };",
  sandbox
);

const { validarBalance, aplicarBalance, NextRivalScene, SONIDO } = sandbox.__EXPORTS;

// 1. Verificar 0 warnings con balance.json v2.4
const warns = [];
const origWarn = console.warn;
console.warn = (...args) => warns.push(args.join(" "));
const validado = validarBalance(balanceJson);
aplicarBalance(validado);
console.warn = origWarn;

console.log(`[Balance v${validado.version}] warnings: ${warns.length}`);
if (warns.length > 0) {
  console.error("Warnings inesperados:", warns);
  process.exit(1);
}

// 1B. Verificar fallback por clave en habilidades.dash y economia.grifos.victoriaPorCapitulo
const corrupto = structuredClone(balanceJson);
delete corrupto.habilidades.dash.iframesMs;
corrupto.economia.grifos.victoriaPorCapitulo[1] = -50;
const warnsFallback = [];
console.warn = (...args) => warnsFallback.push(args.join(" "));
const recuperado = validarBalance(corrupto);
console.warn = origWarn;
if (
  warnsFallback.length !== 2 ||
  recuperado.habilidades.dash.iframesMs !== 60 ||
  recuperado.economia.grifos.victoriaPorCapitulo[1] !== 40
) {
  console.error("FALLO fallback por clave en v2.4:", { warnsFallback, recuperado });
  process.exit(1);
}
console.log("[OK] Fallback por clave en habilidades.dash y arrays numéricos de economia.");

// 2. Verificar 10 idas y vueltas entre las 3 vistas de NextRivalScene sin fugas
SONIDO.iniciar = () => {};
SONIDO.restaurarEfectosMusica = () => {};
SONIDO.iniciarMusica = () => {};
SONIDO.detenerMusica = () => {};
SONIDO.fanfarriaVictoria = () => {};
SONIDO.uiConfirmar = () => {};
SONIDO.uiMover = () => {};

const scene = new NextRivalScene();
const childrenList = [];
const crearObjMock = (tipo) => {
  const obj = {
    _tipo: tipo,
    _destruido: false,
    setOrigin() { return this; },
    setStrokeStyle() { return this; },
    setFillStyle() { return this; },
    setInteractive() { return this; },
    setDepth() { return this; },
    setScale() { return this; },
    setText() { return this; },
    setColor() { return this; },
    fillGradientStyle() { return this; },
    fillRect() { return this; },
    fillStyle() { return this; },
    fillEllipse() { return this; },
    lineStyle() { return this; },
    fillRoundedRect() { return this; },
    strokeRoundedRect() { return this; },
    fillCircle() { return this; },
    fillTriangle() { return this; },
    explode() { return this; },
    add() { return this; },
    on() { return this; },
    destroy() {
      if (this._destruido) return;
      this._destruido = true;
      const idx = childrenList.indexOf(this);
      if (idx !== -1) childrenList.splice(idx, 1);
    },
  };
  childrenList.push(obj);
  return obj;
};

let tweensActivos = 0;
let timersActivos = 0;
let keyListeners = 0;

scene.children = {
  get length() {
    return childrenList.length;
  },
};
scene.textures = { exists: () => true };
scene.cameras = { main: { fadeEffect: { reset() {} }, fadeIn() {} } };
scene.events = { once() {} };
scene.input = {
  on() {},
  off() {},
  keyboard: {
    on() { keyListeners++; },
    removeAllListeners() { keyListeners = 0; },
  },
};
scene.tweens = {
  add() { tweensActivos++; return {}; },
  killAll() { tweensActivos = 0; },
};
scene.time = {
  delayedCall() { timersActivos++; return {}; },
  removeAllEvents() { timersActivos = 0; },
};
scene.add = {
  graphics: () => crearObjMock("graphics"),
  text: () => crearObjMock("text"),
  rectangle: () => crearObjMock("rectangle"),
  particles: () => crearObjMock("particles"),
  container: () => {
    const c = crearObjMock("container");
    c.add = (h) => {
      const lista = Array.isArray(h) ? h : [h];
      lista.forEach((el) => {
        const idx = childrenList.indexOf(el);
        if (idx !== -1) childrenList.splice(idx, 1);
      });
      return c;
    };
    return c;
  },
};

scene.init({ vista: "capitulo", capituloActual: 2, indiceEncuentro: 1 });
scene.create();

const conteos = { capitulo: [], valle: [], celebracion: [] };
for (let ciclo = 1; ciclo <= 10; ciclo++) {
  scene.mostrarVista("capitulo");
  conteos.capitulo.push(scene.children.length);
  scene.mostrarVista("valle");
  conteos.valle.push(scene.children.length);
  scene.mostrarVista("celebracion");
  conteos.celebracion.push(scene.children.length);
}

const esConstante = (arr) => arr.every((v) => v === arr[0]);
scene.limpiarVistaActual();

if (
  !esConstante(conteos.capitulo) ||
  !esConstante(conteos.valle) ||
  !esConstante(conteos.celebracion) ||
  scene.children.length !== 1 ||
  tweensActivos !== 0 ||
  timersActivos !== 0 ||
  keyListeners !== 0
) {
  console.error("FALLO limpieza NextRivalScene:", { conteos, len: scene.children.length });
  process.exit(1);
}
console.log("[OK] 10 ciclos entre vistas de NextRivalScene: 0 fugas.");
