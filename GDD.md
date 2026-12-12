# NEON KOMBAT: CYBER ARENA — Game Design Document

> **Versión:** 1.0 · **Autor:** Jahir Elian Rocha Yanez · **Curso:** ISWD823 Desarrollo de Videojuegos — EPN
> **Repositorio:** `2026B-Sof-Jueg-Gr3` · **Build jugable:** GitHub Pages + Itch.io (`jahirkrox13/neon-kombat`)

---

## Índice

1. [Portada y Ficha Técnica (High Concept)](#1-portada-y-ficha-técnica-high-concept)
2. [Pilares de Diseño y Experiencia (MDA)](#2-pilares-de-diseño-y-experiencia-mda)
3. [Core Loop y Mecánicas](#3-core-loop-y-mecánicas)
4. [Narrativa, Mundo y Personajes](#4-narrativa-mundo-y-personajes)
5. [Diseño de Niveles y Progresión](#5-diseño-de-niveles-y-progresión)
6. [Dirección de Arte, Audio y UI/UX](#6-dirección-de-arte-audio-y-uiux)
7. [Alcance Técnico y Plan de Producción (MVP)](#7-alcance-técnico-y-plan-de-producción-mvp)

---

## 1. Portada y Ficha Técnica (High Concept)

### Elevator Pitch

> **NEON KOMBAT** es un juego de pelea 2D arcade donde KAI se enfrenta a la IA VEX en una arena synthwave. Cada golpe tiene arranque, impacto y recuperación medidos en milisegundos: lee al rival, castiga sus errores y carga tu energía para rematar con la **Onda Neón**. Gana 2 rounds de 60 s antes que ella.

### Ficha técnica

| Campo | Valor |
|---|---|
| **Título** | NEON KOMBAT: CYBER ARENA |
| **Integrantes y roles** | Jahir Rocha — diseño de juego, programación, arte procedural, diseño de audio, QA y despliegue |
| **Género** | Pelea 2D · 1 vs 1 contra CPU · un jugador |
| **Plataforma objetivo** | Navegador web de escritorio (HTML5) — GitHub Pages e Itch.io |
| **Controles** | Teclado (combate) · ratón solo en menús |
| **Resolución** | 960 × 540 (16:9), escalado `FIT` centrado |
| **Duración de partida** | 2–4 min (mejor de 3 rounds de 60 s) |
| **Público objetivo** | 10+ años (ESRB E10+: violencia fantástica sin sangre). Perfil: jugadores casuales de navegador que buscan partidas cortas y fans de los juegos de pelea arcade clásicos que valoran el *game feel* |
| **Estilo visual** | 2D vectorial procedural, estética cyberpunk / synthwave con brillo neón. Sin sprites: todo se dibuja con código |
| **Motor** | Phaser **4.0.0** (JavaScript ES6) |

---

## 2. Pilares de Diseño y Experiencia (MDA)

### Los 3 pilares (reglas innegociables)

| # | Pilar | Regla concreta en el juego |
|---|---|---|
| 1 | **Cada golpe es un compromiso** | Todo ataque tiene fases *startup / active / recovery* en ms. Mientras atacas no puedes moverte ni cancelar: fallar un golpe te deja expuesto. |
| 2 | **Impacto que se siente** | Todo golpe conectado produce hit-stop (62/88 ms), screenshake, chispas, destello blanco, número de daño y barra de vida fantasma. Nada impacta "en silencio". |
| 3 | **Riesgo y recompensa de la energía** | La energía se gana golpeando **y** recibiendo daño. El especial gasta el 100 % al iniciarse y se pierde si te interrumpen: hay que elegir bien el momento. |

### Mecánica → Dinámica → Estética

| Mecánica (M) | Dinámica (D) | Estética buscada (A) |
|---|---|---|
| Ataques en 3 fases | Medir distancias y castigar ataques fallados | **Dominio / desafío** |
| Bloqueo (−80 % daño) solo en el suelo | Alternar entre presionar y defender | **Tensión** |
| Barra de energía → especial | Gestionar un recurso; remontar estando abajo | **Expectativa y desquite** |
| Hit-stop, shake, partículas | Feedback inmediato de cada intercambio | **Sensación de impacto** |
| Timer de 60 s | Proteger una ventaja de vida al final | **Presión** |
| IA en 3 dificultades | Aprender patrones y subir de nivel | **Progreso / maestría** |

**Emoción objetivo:** la tensión de un duelo corto donde un solo error se paga, y la satisfacción de dominar el ritmo del rival.

---

## 3. Core Loop y Mecánicas

### 3.1 Diagrama del Core Loop

```mermaid
flowchart LR
  A[1. Posicionarse<br/>caminar / saltar] --> B[2. Intercambiar<br/>atacar J/K o bloquear S]
  B --> C[3. Cargar energía<br/>+20 golpe · +15 recibido]
  C --> D[4. Rematar<br/>Onda Neón L al 100%]
  D --> E[5. Cerrar round<br/>K.O. o TIME]
  E -->|nadie tiene 2 rounds| A
  E -->|alguien tiene 2| F((Resultados))
```

| Escala | Qué hace el jugador |
|---|---|
| **Segundo a segundo** | Ajusta la distancia (puño ≈ 98 px, patada ≈ 125 px), decide atacar o bloquear según lo que hace VEX y castiga los recoveries del rival. |
| **Minuto a minuto** | Acumula energía, decide cuándo gastar el especial, gestiona la ventaja de vida contra el timer y gana rounds hasta llegar a 2. |

### 3.2 Tabla de mecánicas principales

| Mecánica | Input | Regla | Feedback al jugador |
|---|---|---|---|
| **Caminar** | `A`/`D` o `←`/`→` | 280 px/s, sin aceleración (al soltar se detiene en seco). Los luchadores siempre se miran entre sí. | Brazos y piernas oscilan; el personaje se voltea solo |
| **Saltar** | `W` o `↑` | Solo desde el suelo. Impulso −650 → altura ≈ 136 px, ≈ 0,84 s en el aire. Permite pasar por encima del rival (*cross-up*). | SFX de salto; la sombra se encoge |
| **Bloquear** | `S` o `↓` (mantener) | Solo en el suelo. Detiene el movimiento e impide atacar. Daño recibido = 20 % (mín. 1). Aturde 95 ms y empuja ×0,42. | Escudo visual, chispas celestes, SFX metálico, texto "−N BLOQUEO" |
| **Puñetazo** | `J` | Daño **6** · startup 65 ms / activo 95 / recovery 145 · alcance ≈ 98 px · hitstun 230 ms | Estela del brazo, SFX de impacto grave, hit-stop 62 ms, 15 chispas |
| **Patada** | `K` | Daño **10** · 115 / 125 / 210 ms · alcance ≈ 125 px · hitstun 320 ms · más empuje | Estela de la pierna, SFX más pesado, shake mayor, hit-stop 62 ms |
| **Onda Neón** (especial) | `L` con energía = 100 | Gasta toda la energía al iniciar. Proyectil de 590 px/s, daño **15**, hitstun 410 ms, lanza al rival hacia arriba. Si te golpean en el startup (140 ms), pierdes la energía. | Aura dorada pulsante cuando está lista, plasma con núcleo blanco, hit-stop 88 ms, shake fuerte |
| **Ataque aéreo** | `J`/`K`/`L` en el aire | Los ataques funcionan saltando y conservan la inercia horizontal | Igual que en el suelo |
| **Energía** | Automática | Máx. 100. Golpe conectado +20 (bloqueado +10). Golpe recibido +15 (bloqueando +10). Se reinicia cada round. | Barra inferior que se vuelve dorada al 100 % + "⚡ ¡ESPECIAL LISTO! PULSA [L]" |
| **Combo** | Automático | Cuenta golpes no bloqueados con < 1850 ms entre sí. Se reinicia si el rival te golpea. Es un contador de estilo: no multiplica daño. | "¡N HITS!" a partir de 2 golpes |
| **Hitstun / knockback** | Al recibir golpe | Cancela el ataque en curso y quita el control durante el hitstun. | Destello blanco 150 ms, torso inclinado |
| **Pausa** | `P` / `ESC` | Solo durante el combate. Desde la pausa: `ENTER` reinicia, `Q` vuelve al menú. | Velo oscuro + panel "JUEGO EN PAUSA" |
| **Silenciar** | `M` | Activa/desactiva todo el audio | Texto "Audio: ON/MUTE" |

**Prioridad de inputs (si se pulsan a la vez):** Bloqueo > Especial > Puñetazo > Patada > Movimiento.

**Referencia de balance:** para hacer K.O. desde 100 HP hacen falta 17 puñetazos, 10 patadas o 7 especiales. La energía se llena con 5 golpes conectados o con 7 recibidos.

### 3.3 Condiciones de victoria y derrota

| Situación | Resultado |
|---|---|
| Vida del rival llega a 0 | **¡K.O.!** — ganas el round |
| Tu vida llega a 0 | **¡K.O.!** — VEX gana el round |
| Timer llega a 0 | **¡TIME!** — gana el round quien tenga más vida |
| Empate exacto de vida con 0–0 en rounds | Ambos suman 1 round (1–1) |
| Empate con alguien en match point | Nadie suma; se juega un round extra |
| **Victoria de la partida** | Primero en ganar **2 rounds** → pantalla "¡VICTORIA!" |
| **Derrota de la partida** | VEX gana 2 rounds → pantalla "DERROTA" |

**Qué pasa al fallar:** no hay vidas ni game over permanente. Al perder un round se reinician vida (100), energía (0) y posiciones. Al perder la partida se muestra la pantalla de resultados con estadísticas y se ofrece **revancha inmediata** (`ENTER`) con la misma dificultad o volver al menú (`ESC`).

**Ritmo de un round:** "ROUND N" (900 ms) → "¡FIGHT!" (1050 ms) → combate (60 s; el timer se pone rojo a ≤ 10 s) → anuncio + cámara lenta → siguiente round a los 2100 ms.

---

## 4. Narrativa, Mundo y Personajes

### 4.1 Premisa y contexto

**Neo-Kyoto, año 2096.** La megacorporación Aethelgard organiza el **Torneo Cyber-Dojo**: duelos 1 vs 1 en arenas de neón transmitidos a toda la ciudad. Para Aethelgard el torneo es un escaparate: su campeona es VEX, una luchadora de combate artificial que nunca ha perdido.

KAI, último practicante del estilo **Cian-Ryu**, entra al torneo para demostrar que la disciplina humana todavía puede vencer a una máquina entrenada con millones de combates. Cada partida es un duelo en la azotea de la Cyber Arena, bajo un sol synthwave que nunca se pone.

### 4.2 Personajes

| | **KAI** (jugador) | **VEX** (CPU) |
|---|---|---|
| **Rol** | Protagonista | Antagonista / rival único |
| **Motivación** | Probar que el estilo Cian-Ryu supera a la IA | Mantener invicto el producto estrella de Aethelgard |
| **Colores** | Cian `#00f0ff` / azul `#0066ff` | Carmesí `#ff2a54` / naranja `#ff7b00` |
| **Vida / Energía** | 100 / 0–100 | 100 / 0–100 |
| **Velocidad** | 280 px/s | 235 / 280 / 314 px/s según dificultad |
| **Moveset** | Puñetazo 6 · Patada 10 · Onda Neón 15 · Bloqueo | Idéntico (espejo) |
| **Spawn** | x = 250, mirando a la derecha | x = 710, mirando a la izquierda |

### 4.3 Comportamiento de VEX (IA)

VEX toma una decisión cada **intervalo × aleatorio(0,75–1,3)** y evalúa en este orden:

1. **Amenaza:** si KAI ataca a < 135 px o hay un proyectil a < 165 px → **bloquea** (probabilidad según dificultad). Si es un proyectil y no bloquea, puede **saltar**.
2. **Especial:** si tiene energía 100 y está a > 130 px → lanza la **Onda Neón**.
3. **Cuerpo a cuerpo** (≤ 105 px) → **ataca** (puñetazo si está a < 72 px, si no patada), retrocede o bloquea.
4. **A distancia** (> 105 px) → **se acerca** (si está a > 210 px puede saltar), retrocede o espera.

| Parámetro | Fácil | Normal | Difícil |
|---|---|---|---|
| Tiempo de reacción | 360–624 ms | 203–351 ms | 116–202 ms |
| Prob. de bloquear amenazas | 14 % | 44 % | 72 % |
| Prob. de bloquear a corta dist. | 10 % | 22 % | 32 % |
| Agresividad (acercarse) | 36 % | 64 % | 86 % |
| Prob. de atacar en rango | 34 % | 56 % | 60 % |
| Prob. de usar el especial | 45 % | 75 % | 92 % |
| Velocidad | 235 px/s | 280 px/s | 314 px/s |

**Ejemplo de patrón (Difícil):** *"VEX reacciona en ~0,15 s. Si lanzas un golpe a menos de 135 px lo bloquea el 72 % de las veces; si está a menos de 105 px no se queda quieto: ataca el 84 % de las veces. En cuanto llena su energía, retrocede a más de 130 px y dispara la Onda Neón."*

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Decidir
  Decidir --> Bloquear: amenaza cercana · p = probBloqueo
  Decidir --> Saltar: proyectil y no bloquea
  Decidir --> Especial: energía 100 y dist > 130
  Decidir --> Atacar: dist ≤ 105 · p = probAtaque
  Decidir --> Acercarse: dist > 105 · p = agresividad
  Decidir --> Retroceder: 14–18 %
  Decidir --> Esperar: resto
  Bloquear --> Decidir
  Saltar --> Decidir
  Especial --> Decidir
  Atacar --> Decidir
  Acercarse --> Decidir
  Retroceder --> Decidir
  Esperar --> Decidir
```

---

## 5. Diseño de Niveles y Progresión

### 5.1 Estructura

El prototipo tiene **una arena** (Cyber Arena) y la progresión se construye con **dificultad** y **rounds**, no con escenarios distintos.

| Etapa | Objetivo | Qué se introduce / qué exige |
|---|---|---|
| **Fácil — "Calentamiento"** | Aprender controles y rangos | VEX reacciona lento (~0,5 s) y espera mucho: el jugador practica caminar, puñetazo, patada y bloqueo sin presión |
| **Normal — "Torneo"** | Dominar el ciclo de energía | VEX bloquea casi la mitad de los ataques y usa el especial a menudo: el jugador debe castigar recoveries y elegir cuándo gastar la energía |
| **Difícil — "Campeona"** | Dominar al rival | VEX reacciona en ~0,15 s, bloquea el 72 % y nunca espera: exige leer patrones, usar *cross-up* con el salto y esquivar o bloquear proyectiles |

**Dentro de cada partida:** Round 1 → Round 2 → (Round 3 decisivo). La tensión sube porque la energía se reinicia cada round y un round perdido pone al jugador al borde de la derrota.

### 5.2 Greybox de la arena

```
 y=0  ┌──────────────────────────────────────────────────────────────┐
      │ [VIDA KAI ██████████]      [ 60 ]      [██████████ VIDA VEX] │  HUD
      │  ●●                                                       ●● │  rounds
      │                          .-~~~~-.                            │
      │    ▐█▌ ▐█▌              (  SOL   )              ▐█▌ ▐█▌      │  fondo:
      │    ▐█▌ ▐█▌ ▐█▌      /\  /\ ~~~~ /\  /\      ▐█▌ ▐█▌ ▐█▌      │  edificios
      │ ¡  ▐█▌ ▐█▌ ▐█▌     /  \/  \    /  \/  \     ▐█▌ ▐█▌ ▐█▌   ¡  │  y montañas
      │ │                                                          │ │  faroles
      │ │       [KAI]  ──── 460 px ────▶  ◀──── [VEX]              │ │
      │ │       x=250  INICIO                      x=710           │ │
 y=456│═╪══════════════════════════════════════════════════════════╪═│  SUELO NEÓN
      │ ▲ x=65                 ZONA DE COMBATE                x=895 ▲ │
      │ │ límite                (suelo plano)                límite │ │
      │  [Energía KAI ▓▓▓░░]   [P] Pausa [M] Audio   [░░▓▓▓ Energía VEX]│
 y=540└──────────────────────────────────────────────────────────────┘
      x=0                                                       x=960
```

| Elemento del boceto | Valor en la arena |
|---|---|
| **Inicio** | KAI en x = 250, VEX en x = 710 (460 px de separación) |
| **Obstáculos** | Ninguno físico. Los límites laterales (x = 65 y x = 895) funcionan como "esquinas" donde el jugador queda acorralado |
| **Enemigos** | VEX (1 rival) |
| **Coleccionables** | No aplica: el recurso equivalente es la energía, que se gana combatiendo |
| **Meta** | No hay meta física: el objetivo es dejar la vida de VEX en 0 o tener más vida al terminar el timer |

---

## 6. Dirección de Arte, Audio y UI/UX

### 6.1 Arte

**Estilo:** 2D vectorial procedural con estética **synthwave / cyberpunk**. Luchadores, fondo y efectos se dibujan con `Graphics` de Phaser; las partículas usan mezcla aditiva para el brillo neón. No hay sprites ni imágenes externas.

**Paleta principal:**

| Color | HEX | Uso |
|---|---|---|
| 🟦 Cian neón | `#00f0ff` | KAI, bordes de la UI, suelo |
| 🟥 Carmesí | `#ff2a54` | VEX, alertas, sol |
| 🟨 Dorado | `#ffd600` | Timer, rounds ganados, energía llena |
| 🟧 Naranja | `#ff7b00` | Acento de VEX, degradado del sol |
| ⬛ Violeta noche | `#070410` | Fondo y cielo |

**Moodboard (referencias):**

| Referencia | Qué se toma |
|---|---|
| *Street Fighter II* (Capcom, 1991) | Estructura 1v1, HUD con barras de vida arriba y timer central, sistema mejor de 3 rounds |
| Estética **synthwave / Outrun** | Sol a franjas sobre el horizonte, rejilla de neón en el suelo, cielo violeta |
| *TRON: Legacy* (2010) | Personajes definidos por líneas de luz de un solo color sobre fondo oscuro |

*Nota:* El repositorio mantiene una política de **cero assets binarios externos**, por lo que las referencias visuales del moodboard se documentan de forma textual en la tabla superior.

### 6.2 Audio

**Música (BGM):** generada en tiempo real con Web Audio API (scheduler con *lookahead*) en dos pistas synthwave en bucle de 4 compases: **menú (90 BPM)** y **combate (128 BPM)**, con filtro *low-pass* + volumen al 40 % en pausa y efecto de cámara lenta al finalizar cada round.

**Efectos de sonido (SFX)**, todos sintetizados en tiempo real con Web Audio API:

| SFX | Evento |
|---|---|
| Navegar UI | Cambiar dificultad, pausar |
| Confirmar UI | Empezar pelea, revancha, pantalla de victoria |
| Salto | Saltar |
| Corte de aire | Inicio de cualquier ataque |
| Impacto puñetazo / patada / especial | Golpe conectado (tres timbres distintos) |
| Bloqueo | Golpe bloqueado (tono metálico agudo) |
| Lanzar especial | Disparo de la Onda Neón |
| Anuncio "ROUND" / "FIGHT" | Inicio de cada round |
| Anuncio K.O. | K.O., TIME y pantalla de derrota |

### 6.3 UI / HUD

```
┌────────────────────────────────────────────────────────────────┐
│ KAI (TÚ)                                   VEX (CPU NORMAL)     │
│ [████████████▒▒▒░░░]    ┌──────┐    [░░░▒▒▒████████████]       │
│ ● ●                     │  60  │                       ● ●      │
│                         └──────┘                                │
│ ¡3 HITS!                                                        │
│                     ¡ROUND 1! / ¡FIGHT!                         │
│                                                                 │
│        −10                                                      │
│      [KAI]                               [VEX]                  │
│ ═══════════════════════════════════════════════════════════════ │
│ ENERGÍA 60%            [P/ESC] Pausa | [M] Audio     ENERGÍA 40%│
│ [▓▓▓▓▓▓░░░░]                                       [░░░░░░▓▓▓▓] │
└────────────────────────────────────────────────────────────────┘
  ▒ = vida fantasma (daño reciente)   ● = round ganado
```

| Elemento | Qué muestra |
|---|---|
| Barras de vida | Vida actual + "vida fantasma" amarilla que baja con retraso para mostrar el daño reciente |
| Timer central | Segundos restantes; se pone rojo a ≤ 10 s |
| Indicadores de rounds | Círculos que se llenan al ganar un round |
| Barras de energía | Porcentaje; doradas y pulsando al 100 % |
| Contador de combo | "¡N HITS!" en el lado del atacante |
| Números de daño | Flotan desde el punto de impacto |
| Anuncio central | ROUND N · ¡FIGHT! · ¡K.O.! · ¡TIME! |

### 6.4 Flujo de menús

```mermaid
stateDiagram-v2
  [*] --> Menu: abrir juego
  Menu --> Combate: ←/→ elige dificultad · ENTER
  Combate --> Pausa: P / ESC
  Pausa --> Combate: P / ESC
  Pausa --> Combate: ENTER (reiniciar)
  Pausa --> Menu: Q
  Combate --> Resultados: alguien gana 2 rounds
  Resultados --> Combate: ENTER (revancha)
  Resultados --> Menu: ESC
```

| Pantalla | Contenido |
|---|---|
| **Menú principal** | Título, selector Fácil / Normal / Difícil, botón PELEAR, controles |
| **Combate** | HUD descrito arriba |
| **Pausa** | Panel "JUEGO EN PAUSA" con opciones reanudar, reiniciar y salir al menú |
| **Resultados (Game Over)** | "¡VICTORIA!" o "DERROTA" + estadísticas: rounds, golpes propios, golpes de la CPU, daño infligido, combo máximo, dificultad |

---

## 7. Alcance Técnico y Plan de Producción (MVP)

### 7.1 Motor y herramientas

| Área | Herramienta |
|---|---|
| Motor | Phaser 4.0.0 (CDN jsDelivr), física Arcade |
| Lenguaje | JavaScript ES6, sin bundler (`index.html` + `game.js`) |
| Arte | Dibujo procedural con `Phaser.Graphics` y partículas |
| Audio | Síntesis con Web Audio API (sin archivos de audio) |
| Landing page | Astro + Tailwind CSS |
| Repositorio | GitHub (org `2026B-Sof-Jueg-Gr3`) |
| CI/CD | GitHub Actions (Node 22) en cada push a `main` → GitHub Pages + Itch.io (Butler) |
| Herramientas de desarrollo | Visor de hitboxes (tecla `H`): hurtbox verde, hitbox rojo, proyectil amarillo |

### 7.2 Matriz MoSCoW

| Prioridad | Funcionalidad | Estado |
|---|---|---|
| **Must Have** | Movimiento, salto y ataques aéreos | ✅ Hecho |
| | Puñetazo, patada y bloqueo con frame data | ✅ Hecho |
| | Energía + especial Onda Neón (proyectil) | ✅ Hecho |
| | Hitstun, knockback, hit-stop y feedback visual | ✅ Hecho |
| | IA de VEX con 3 dificultades | ✅ Hecho |
| | Rounds (mejor de 3) con timer de 60 s, K.O. y TIME | ✅ Hecho |
| | HUD completo, pausa, menú y pantalla de resultados | ✅ Hecho |
| | SFX sintetizados y botón de silencio | ✅ Hecho |
| | Despliegue web automático | ✅ Hecho |
| **Should Have** | Música de fondo synthwave procedural (menú 90 BPM y combate 128 BPM) | ✅ Hecho |
| | Límite de 5 rounds (`MAX_ROUNDS`) con desempate por daño + etiqueta de round en el HUD | ✅ Hecho |
| | Corregir la curva de bloqueo de la IA a corta distancia (`10% / 22% / 32%`) | ✅ Hecho |
| | Que la IA ignore los proyectiles que se alejan y bloquee según hacia dónde mira | ✅ Hecho |
| | Mostrar el lore (Neo-Kyoto, Aethelgard) en una pantalla de intro (`IntroScene`) | ✅ Hecho |
| | Mostrar el nombre del ataque especial («Onda Neón»), daño recibido, bloqueos y rango en `ResultScene` | ✅ Hecho |
| | Escalera Arcade de 3 rivales con arquetipos, telegraph y jefe en 2 fases (NYX, KRON, VEX) | ✅ Hecho |
| **Won't Have** (esta versión) | Multijugador local u online | Descartado |
| | Selección de personajes y arenas adicionales | Descartado |
| | Modo historia | Descartado |
| | Soporte para gamepad y controles táctiles (móvil) | Descartado |
| | Guardado de progreso y desbloqueables | Descartado |
| | Agacharse, agarres, bloqueo aéreo y cancelación de ataques | Descartado |
| | Menú de opciones y localización a otros idiomas | Descartado |

### 7.3 Riesgos conocidos y mitigación aplicada

| Riesgo | Impacto | Estado / Mitigación |
|---|---|---|
| Empates repetidos alargan la partida sin límite | Bajo | ✅ Mitigado con `MAX_ROUNDS = 5` y desempate por daño total / decisión de jueces |
| IA con decisiones poco naturales (bloqueo invertido / proyectiles por detrás) | Medio | ✅ Mitigado en `FightScene.obtenerEntradaCPU` con umbrales explícitos y chequeo direccional |
| El despliegue podía sobrescribir la página de Astro con `my-first-game/index.html` | Medio | ✅ Mitigado eliminando la copia redundante en `deploy.yml` (sincronización exclusiva vía `astro.config.mjs`) |
