# 📊 Hoja Maestra de Balance — NEON KOMBAT: CYBER ARENA

Herramienta de diseño **«del Excel al código»** para editar la progresión, el bestiario, la economía, el ritmo de capítulos y los secretos de *NEON KOMBAT: CYBER ARENA* en hojas de cálculo y compilarlos directamente hacia [`../../my-first-game/data/balance.json`](../../my-first-game/data/balance.json) sin tocar `game.js`.

---

## 📁 Estructura de las 5 Pestañas (CSV)

| Archivo CSV | Rol en el Diseño | Fórmulas Clave |
| :--- | :--- | :--- |
| [`jugador.csv`](./jugador.csv) | Escalado del exoesqueleto de **KAI** (`Nivel 0` base + `Niveles 1..5` de mejora): vida máxima, multiplicador de daño, daño efectivo por golpe y coste. | `coste_creditos = REDONDEAR(100 * N^1.5; 0)`<br>(`100`, `283`, `520`, `800`, `1118` cr) |
| [`bestiario.csv`](./bestiario.csv) | Un rival por fila (**NYX**, **KRON**, **VEX**) con arquetipo, `hp`, `perfil_ia`, `telegraph_ms`, daño por ataque, rasgos y métricas de letalidad. | `htk_intercambios = REDONDEAR.MAS(HP / daño_medio_jugador)`<br>`ttk_round_seg = REDONDEAR(HP / dps_efectivo_jugador; 0)` |
| [`economia.csv`](./economia.csv) | **Grifos** (victoria, consolación, round perfect, bono de capítulo, secretos) y **sumideros** (mejoras permanentes, recargas de núcleo y sobrecarga). | `aporte_creditos_min = creditos * frecuencia_por_min`<br>`minutos_hasta_1a_mejora = coste_N1 / SUMA(aportes_grifos)` |
| [`capitulos.csv`](./capitulos.csv) | Curva de ritmo (*pacing* en diente de sierra) de los 4 actos del torneo: rival, mecánica que enseña y alternancia de **valles y picos**. | `VALLE_ENTRADA (3)` → `PICO_MEDIO (6)` → `VALLE_TENSION (7)` → `PICO_CLIMAX (10)` |
| [`secretos.csv`](./secretos.csv) | Los 4 arquetipos de secretos (**observación**, **habilidad**, **retorno** y **narrativo**) con pista visible en escena, condición verificable y premio. | Recompensas entre `40` y `60` créditos + desbloqueo cosmético/lore |

---

## 🔄 Flujo de Trabajo: Editar en Excel / Google Sheets → Exportar CSV → `npm run balance`

1. **Abrir en Excel o Google Sheets:**
   - **Google Sheets:** Crea un libro con 5 pestañas (`jugador`, `bestiario`, `economia`, `capitulos`, `secretos`) e importa cada `.csv` con *Archivo → Importar → Subir*.
   - **Microsoft Excel:** Abre el `.csv` con *Datos → Desde texto/CSV* (codificación **UTF-8**).
2. **Ajustar parámetros y revisar metas:**
   - Modifica HP de rivales, costes, tasas de créditos, `telegraph_ms` o daños base en `jugador.csv` (`nivel = 0`).
3. **Exportar a CSV:**
   - Guarda/descarga la pestaña modificada sobrescribiendo su archivo en `tools/hoja-maestra/<pestaña>.csv`.
   - El exportador soporta automáticamente codificación **UTF-8 con o sin BOM**, saltos `CRLF`/`LF` y delimitador tanto por **coma (`,`)** como por **punto y coma (`;`)** (habitual en Excel en español).
4. **Generar `my-first-game/data/balance.json` y validar rangos:**
   - Desde `landing-page/`:
     ```bash
     npm run balance
     ```
   - O directamente desde la raíz del repositorio (sin instalar paquetes):
     ```bash
     node tools/exportar-balance.mjs
     ```
5. **Probar en el juego:**
   - Recarga el navegador: `BootScene` validará el nuevo `data/balance.json` y aplicará los cambios al instante.

---

## 🎯 Comprobación de las 3 Metas de Balance (PDF de Clase)

El script [`../exportar-balance.mjs`](../exportar-balance.mjs) audita automáticamente en cada exportación que los números cumplan las metas de diseño:

### 1. Rival Básico (`NYX`): `HTK ≈ 3` intercambios ganados *(no 3 golpes sueltos)*
- **Justificación de diseño para juegos de pelea 1v1:**
  En un *platformer* o *hack & slash*, un enemigo básico cae de 3 espadazos sueltos; sin embargo, en un duelo **1v1 de artes marciales** con barra de `100 HP`, si un rival cayera en 3 jabs (`34` de daño por `J`), cada asalto duraría ~2.5 segundos, anulando el control del espacio (*footsies*), el compromiso `startup/active/recovery` y la carga gradual del `100%` de energía para la *Onda Neón*.
- En un *fighting game*, la unidad real de éxito táctico es el **intercambio neutral ganado (*opening / conversión*)**: abrir la guardia del rival o castigar un ataque fallido para conectar una secuencia completa (por ejemplo: `Puñetazo 6 + Patada 10 + Onda Neón 15 + chip previo 3 = 34 pts`, o una ráfaga de esquina `10 + 10 + 6 + 6 + 2 chip = 34 pts`).
- Con `HP = 100` en **NYX** y `daño_medio_jugador = 34`:
  $$\text{HTK}_{\text{NYX}} = \lceil 100 / 34 \rceil = \mathbf{3\text{ intercambios ganados}}$$
  *(Mientras que el tanque **KRON** con `125 HP` sube a `HTK = 4` y el jefe **VEX** con `150 HP` sube a `HTK = 5`).*

### 2. Jefe Final (`VEX`): `TTK = 60–90 s` por round
- **VEX** cuenta con `150 HP` (`factorVida = 1.5`), perfil `dificil` (`probBloqueo = 0.72`, `FACTOR_DANIO_BLOQUEO = 0.20`) y transición a **Fase 2 (*Protocolo Omega*)** al `50%` de vida con cadenas `puño → patada` y alta frecuencia de especiales (`0.96`).
- Considerando los ciclos de *footsies*, el alto porcentaje de guardia (`72%` bloqueado a daño *chip* y `28%` de aperturas limpias) y las ventanas defensivas del jugador, el DPS efectivo medio del jugador se sitúa en **`2.15 HP/s`**:
  $$\text{TTK}_{\text{VEX}} = \frac{150\text{ HP}}{2.15\text{ HP/s}} \approx \mathbf{70\text{ s por round}} \in [60, 90]\text{ s}$$
- El reloj de round (`tiempo_round_seg = 90` → `TIEMPO_ROUND = 90`) garantiza que el duelo contra el jefe pueda desarrollarse completo dentro de la ventana de `60–90 s` sin cortarse prematuramente por tiempo a los 60 s.

### 3. Primera Mejora Comprable a los `2–4 min` de Juego
- Según la fórmula `REDONDEAR(100 * N^1.5)`, la **Mejora Nivel 1 (*Servos de Pulso I*)** cuesta **`100` créditos**.
- Combinando el flujo esperado de grifos en los primeros minutos (`45 cr` por victoria, `15 cr` por derrota completada, `30 cr` por bono de capítulo Arcade, más probabilidad moderada de *Round Perfect* o primer secreto), la tasa media de ingreso inicial es de **`33.25 créditos/min`**:
  $$T_{1.\text{ª mejora}} = \frac{100\text{ cr}}{33.25\text{ cr/min}} = \mathbf{3.01\text{ min}} \in [2, 4]\text{ min}$$
  *(En la práctica: ~2 combates en unos 3 minutos permiten adquirir la primera mejora permanente).*
