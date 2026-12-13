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
    this.setTo(x, y, width, height);
  }
  setTo(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.centerX = x + width / 2;
    this.centerY = y + height / 2;
    return this;
  }
}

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
      getItem(k) { return this._m[k] || null; },
      setItem(k, v) { this._m[k] = String(v); },
      removeItem(k) { delete this._m[k]; },
    },
  },
  Phaser: {
    Scene: class { constructor(k) { this.key = k; } },
    AUTO: 0,
    Scale: { FIT: 0, CENTER_BOTH: 0 },
    Game: class { constructor() {} },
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
    "\n;globalThis.__EXP = { validarBalance, aplicarBalance, CONFIG_JUEGO, Fighter, FightScene, evaluarEntradaDashJugador, SONIDO };",
  sandbox
);

const {
  validarBalance,
  aplicarBalance,
  CONFIG_JUEGO,
  Fighter,
  FightScene,
  evaluarEntradaDashJugador,
  SONIDO,
} = sandbox.__EXP;

aplicarBalance(validarBalance(balanceJson));
SONIDO.dash = () => {};
SONIDO.ataqueAire = () => {};
SONIDO.salto = () => {};

// 1. Detección de controles: alternar A y D NO dispara dash; doble toque misma dirección sí; Shift+dir sí
const mem = { dir: 0, tiempoMs: -99999 };
const rAlt1 = evaluarEntradaDashJugador(mem, { izqAbajo: true, derAbajo: false, shiftAbajo: false, toqueIzq: true, toqueDer: false, toqueShift: false, ahoraMs: 100 }, 220);
const rAlt2 = evaluarEntradaDashJugador(mem, { izqAbajo: false, derAbajo: true, shiftAbajo: false, toqueIzq: false, toqueDer: true, toqueShift: false, ahoraMs: 160 }, 220);
const rAlt3 = evaluarEntradaDashJugador(mem, { izqAbajo: true, derAbajo: false, shiftAbajo: false, toqueIzq: true, toqueDer: false, toqueShift: false, ahoraMs: 220 }, 220);
const rAlt4 = evaluarEntradaDashJugador(mem, { izqAbajo: false, derAbajo: true, shiftAbajo: false, toqueIzq: false, toqueDer: true, toqueShift: false, ahoraMs: 280 }, 220);
if (rAlt1 !== 0 || rAlt2 !== 0 || rAlt3 !== 0 || rAlt4 !== 0) {
  console.error("FALLO: alternar A y D disparó un dash accidental:", { rAlt1, rAlt2, rAlt3, rAlt4 });
  process.exit(1);
}

// Doble toque de D en <= 220 ms (tras pausa > 220 ms desde rAlt4 en t=280) -> +1
const rTap1 = evaluarEntradaDashJugador(mem, { izqAbajo: false, derAbajo: true, shiftAbajo: false, toqueIzq: false, toqueDer: true, toqueShift: false, ahoraMs: 600 }, 220);
const rTap2 = evaluarEntradaDashJugador(mem, { izqAbajo: false, derAbajo: true, shiftAbajo: false, toqueIzq: false, toqueDer: true, toqueShift: false, ahoraMs: 780 }, 220);
// Doble toque fuera de ventana (> 220 ms) -> 0
evaluarEntradaDashJugador(mem, { izqAbajo: true, derAbajo: false, shiftAbajo: false, toqueIzq: true, toqueDer: false, toqueShift: false, ahoraMs: 1000 }, 220);
const rLento = evaluarEntradaDashJugador(mem, { izqAbajo: true, derAbajo: false, shiftAbajo: false, toqueIzq: true, toqueDer: false, toqueShift: false, ahoraMs: 1260 }, 220);
// Shift + A -> -1
const rShift = evaluarEntradaDashJugador(mem, { izqAbajo: true, derAbajo: false, shiftAbajo: true, toqueIzq: false, toqueDer: false, toqueShift: true, ahoraMs: 1500 }, 220);

if (rTap1 !== 0 || rTap2 !== 1 || rLento !== 0 || rShift !== -1) {
  console.error("FALLO detección doble toque / Shift:", { rTap1, rTap2, rLento, rShift });
  process.exit(1);
}
console.log("[OK] Controles Dash: A/D alternado no dispara dash; doble toque <=220ms y Shift+dir sí.");

// 2. Instanciar Fighter con escena mock para probar física, i-frames, pared, aire, cruce <=140px y recovery
const crearGraficoMock = () => ({
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  clear() { return this; },
  setPosition(x, y) { this.x = x; this.y = y; return this; },
  setRotation() { return this; },
  setVisible() { return this; },
  setAlpha() { return this; },
  setScale() { return this; },
  setDepth() { return this; },
  lineStyle() { return this; },
  fillStyle() { return this; },
  strokeEllipse() { return this; },
  fillEllipse() { return this; },
  fillRoundedRect() { return this; },
  strokeRoundedRect() { return this; },
  fillCircle() { return this; },
  strokeCircle() { return this; },
  fillTriangle() { return this; },
  fillRect() { return this; },
  strokeRect() { return this; },
  lineBetween() { return this; },
});

const crearEscenaFighterMock = () => {
  const scene = {
    time: { now: 1000 },
    fantasmasEmitidos: 0,
    emitirFantasmaDash() { this.fantasmasEmitidos++; },
    tweens: {
      add: () => ({ isPlaying: () => true, stop() {} }),
      killTweensOf() {},
    },
    add: {
      ellipse: () => crearGraficoMock(),
      graphics: () => crearGraficoMock(),
      container: (x, y) => ({
        x,
        y,
        scaleX: 1,
        scaleY: 1,
        add() {},
        setDepth() { return this; },
        setPosition(nx, ny) { this.x = nx; this.y = ny; return this; },
        setRotation() { return this; },
      }),
    },
    physics: {
      add: {
        sprite: (x, y) => {
          const sp = {
            x,
            y,
            body: {
              x: x - 23,
              y: y - 110,
              width: 46,
              height: 110,
              velocity: { x: 0, y: 0 },
              blocked: { down: true },
              touching: { down: false },
              maxVelocity: { x: 0, y: 0 },
              setSize() {},
              setOffset() {},
              setMaxVelocity(mx, my) {
                this.maxVelocity.x = mx;
                this.maxVelocity.y = my;
              },
            },
            setOrigin() { return this; },
            setScale() { return this; },
            setVisible() { return this; },
            setCollideWorldBounds() { return this; },
            setPosition(nx, ny) { this.x = nx; this.y = ny; },
            setVelocity(vx, vy) { this.body.velocity.x = vx; this.body.velocity.y = vy; },
            setVelocityX(vx) { this.body.velocity.x = vx; },
            setVelocityY(vy) { this.body.velocity.y = vy; },
          };
          return sp;
        },
      },
    },
  };
  return scene;
};

const mockScene = crearEscenaFighterMock();
const kai = new Fighter(mockScene, {
  x: 300,
  y: CONFIG_JUEGO.SUELO_Y,
  nombre: "KAI",
  esCPU: false,
  colorPrimario: 0x00f0ff,
  colorSecundario: 0x0066ff,
  direccionInicial: 1,
});
const kron = new Fighter(mockScene, {
  x: 410,
  y: CONFIG_JUEGO.SUELO_Y,
  nombre: "KRON",
  esCPU: true,
  colorPrimario: 0xc084fc,
  colorSecundario: 0x7c3aed,
  direccionInicial: -1,
  rasgos: { retrasoGiroMs: 280 },
});
mockScene.jugador = kai;
mockScene.cpu = kron;

// 2A. No se puede usar en el aire y no gasta cooldown
kai.physBox.body.blocked.down = false;
if (kai.intentarDashJugador(1, kron.x) !== false || kai.cooldownDashMs !== 0) {
  console.error("FALLO: dash permitido en el aire o gastó cooldown");
  process.exit(1);
}
kai.physBox.body.blocked.down = true;
console.log("[OK] Dash bloqueado en el aire sin gastar cooldown.");

// 2B. En la esquina, hacia la pared no se ejecuta y no gasta cooldown
kai.x = CONFIG_JUEGO.LIMITE_IZQ;
if (kai.intentarDashJugador(-1, kron.x) !== false || kai.cooldownDashMs !== 0) {
  console.error("FALLO: dash contra pared izquierda se ejecutó o gastó cooldown");
  process.exit(1);
}
kai.x = CONFIG_JUEGO.LIMITE_DER;
if (kai.intentarDashJugador(1, kron.x) !== false || kai.cooldownDashMs !== 0) {
  console.error("FALLO: dash contra pared derecha se ejecutó o gastó cooldown");
  process.exit(1);
}
console.log("[OK] Dash contra la pared en esquina no se ejecuta ni gasta cooldown.");

// 2C. A > 140 px NO atraviesa; a <= 140 px SÍ atraviesa
kai.x = 220;
kron.x = 410; // dist = 190 > 140
if (!kai.intentarDashJugador(1, kron.x) || kai.dashAtraviesaRival !== false) {
  console.error("FALLO: dash a 190 px activó atravesar rival");
  process.exit(1);
}
kai.cancelarDash();
kai.cooldownDashMs = 0;
kai.invulnerableMs = 0;

kai.x = 300;
kron.x = 410; // dist = 110 <= 140
if (!kai.intentarDashJugador(1, kron.x) || kai.dashAtraviesaRival !== true) {
  console.error("FALLO: dash a 110 px no activó atravesar rival");
  process.exit(1);
}

// 2D. I-frames solo en los primeros 60 ms, maxVelocity elevada solo durante dash activo, recovery 200 ms vulnerable
if (
  kai.invulnerableMs !== 60 ||
  kai.tiempoDashMs !== 150 ||
  kai.physBox.body.maxVelocity.x < 1200 ||
  kron.physBox.body.maxVelocity.x !== 700
) {
  console.error("FALLO tiempos o maxVelocity inicial dash:", {
    inv: kai.invulnerableMs,
    t: kai.tiempoDashMs,
    maxVelKai: kai.physBox.body.maxVelocity.x,
    maxVelKron: kron.physBox.body.maxVelocity.x,
  });
  process.exit(1);
}
const entradaNeutra = { izq: false, der: false, saltar: false, bloquear: true, puno: true, patada: false, especial: false, dashJugador: 0 };

// Avanzar 70 ms: sigue en "active", pero invulnerableMs ya llegó a 0
kai.x += (kai.velDashActual * 70) / 1000;
kai.actualizar(70, entradaNeutra, 1);
if (kai.estadoDash !== "active" || kai.invulnerableMs !== 0) {
  console.error("FALLO i-frames tras 70 ms:", { estado: kai.estadoDash, inv: kai.invulnerableMs });
  process.exit(1);
}

// Avanzar 80 ms restantes (total 150 ms -> 180 px -> kai.x = 480, detrás de KRON en 410): entra en "recovery" (200 ms) y restaura maxVelocity a 700
kai.x += (kai.velDashActual * 80) / 1000;
kai.actualizar(80, entradaNeutra, 1);
if (
  kai.estadoDash !== "recovery" ||
  kai.tiempoDashMs !== 200 ||
  kai.physBox.body.maxVelocity.x !== 700
) {
  console.error("FALLO transición a recovery de 200 ms o restauración de maxVelocity:", {
    estado: kai.estadoDash,
    t: kai.tiempoDashMs,
    maxVel: kai.physBox.body.maxVelocity.x,
  });
  process.exit(1);
}

// Durante recovery no puede atacar ni bloquear, y un golpe rival lo castiga de lleno
if (kai.iniciarAtaque("punch") !== false || kai.bloqueando !== false) {
  console.error("FALLO: permitió atacar o bloquear durante recovery del dash");
  process.exit(1);
}

// Verificar resolución de pushbox y retraso de giro de KRON usando resolverPosicionYDirecciones
const fightProto = FightScene.prototype;
const contextoArena = { jugador: kai, cpu: kron };
// Caso con solape junto al límite derecho
kron.x = 880;
kai.x = 892; // cruzó al lado derecho junto a la pared
kai.ultimoDirDash = 1;
fightProto.resolverPosicionYDirecciones.call(contextoArena, 16);
if (
  kai.x > CONFIG_JUEGO.LIMITE_DER ||
  kron.x < CONFIG_JUEGO.LIMITE_IZQ ||
  Math.abs(kai.x - kron.x) < CONFIG_JUEGO.SEPARACION_MIN ||
  kron.timerGiroMs <= 0
) {
  console.error("FALLO resolución pushbox/límites/retrasoGiro de KRON:", {
    kaiX: kai.x,
    kronX: kron.x,
    KronTimerGiro: kron.timerGiroMs,
  });
  process.exit(1);
}
console.log(
  `[OK] Cruce <=140px, i-frames 60ms, recovery 200ms vulnerable y pushbox en pared (KAI=${kai.x}, KRON=${kron.x}, giro=${kron.timerGiroMs}ms).`
);

// Verificar castigo real durante recovery del dash
const vidaAntes = kai.vida;
const impacto = kai.recibirImpacto(10, 200, 300, -1);
if (impacto.bloqueado || kai.vida !== vidaAntes - 10 || kai.estadoDash !== null) {
  console.error("FALLO: KAI no fue castigado limpiamente durante el recovery del dash:", impacto);
  process.exit(1);
}
console.log("[OK] Castigo durante recovery del dash: recibe daño completo y cancela estado.");

// Verificar restauración de maxVelocity (700) si el dash es interrumpido a mitad por un golpe (tras i-frames) o por fin de round
kai.reiniciarParaRound(300, 1);
kai.intentarDashJugador(1, 500);
if (kai.physBox.body.maxVelocity.x < 1200) {
  console.error("FALLO: maxVelocity no subió durante dash activo.");
  process.exit(1);
}
kai.invulnerableMs = 0; // tras los 60 ms de i-frames
kai.recibirImpacto(6, 185, 230, -1);
if (kai.estadoDash !== null || kai.physBox.body.maxVelocity.x !== 700) {
  console.error("FALLO: maxVelocity no se restauró a 700 al interrumpir dash por golpe:", {
    estado: kai.estadoDash,
    maxVel: kai.physBox.body.maxVelocity.x,
  });
  process.exit(1);
}
kai.reiniciarParaRound(300, 1);
kai.intentarDashJugador(1, 500);
kai.reiniciarParaRound(250, 1);
if (kai.estadoDash !== null || kai.physBox.body.maxVelocity.x !== 700) {
  console.error("FALLO: maxVelocity no se restauró a 700 al reiniciar round.");
  process.exit(1);
}
console.log("[OK] maxVelocity sube solo durante dash activo del luchador y se restaura a 700 al terminar, ser golpeado o cambiar de round.");
