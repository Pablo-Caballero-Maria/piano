# La web (Next.js)

La página que usan todos, profesores y alumnos, en móviles y PC: el piano, el Studio (_piano roll_), las
cuentas y melodías y la clase en directo. Es un proyecto Next.js (App Router) en TypeScript compilado como
**exportación estática** (`npm run build` → `out/`): una página con sus scripts y estilos. Todo lo que muestra es
en vivo (la clase, las melodías del usuario), así que nada se genera en un servidor, y los mismos ficheros se
sirven de dos formas:

- **por internet, en Vercel** (`../vercel.json`), junto a la función de la API `../api/index.py`;
- **en el aula, desde el PC de la profesora** (`../fog/website.py`), sin necesidad de internet. El PC la compila
  con el Node.js que instala uv (`uv run --group web npm …`): `../install.sh` la primera vez y en cada
  actualización desde GitHub, después de pasar sus tests (`../fog/updater.py`).

Los dos responden a `/api/…` (la API REST, `../pianocore/api.py`, y Better Auth en `/api/auth/*`). `GET
/api/config` le dice a la página con cuál habla y, por tanto, si la clase va por el WebSocket del PC o por Ably.

Esta carpeta también contiene **el servidor de Better Auth** (`server/auth/`), que no forma parte de la página:
el PC lo ejecuta como un proceso de Node (`npm run build` lo empaqueta en `out/_server/auth.mjs`, que el PC
nunca sirve) y Vercel como la función `../api/auth.ts`. Su almacén es la API de cuentas de la parte de Python
(ver [Seguridad y sincronización](https://github.com/Pablo-Caballero-Maria/piano/wiki/Seguridad-y-sincronización)
en la wiki).

## Trabajar en ella

```sh
npm ci                          # una vez (Node ≥ 22.12; o anteponer `uv run --group web` a cada orden)
uv run python -m fog demo       # en otra terminal, desde la raíz del repositorio: la aplicación del PC + una placa simulada
npm run dev                     # http://localhost:3000, con recarga en caliente; /api y /ws van a la demo (PIANO_BACKEND)
npm run check                   # tipos, lint, formato y tests unitarios y de componentes
npm run test:coverage           # tests unitarios y de componentes con cobertura (coverage/)
npm run build                   # la web estática, en out/ (la demo la sirve en :8080), y el servidor
                                #   de Better Auth para el PC, out/_server/auth.mjs
npm run test:e2e                # de extremo a extremo, en Chrome: no compila nada, así que antes `npm run build`
npm run format                  # Prettier
```

## Estructura

```
src/
  app/          Next.js: el layout raíz (metadatos, el script del tema, el service worker), la única
                página, la ruta del service worker (serwist/) y globals.css, que solo configura
                Tailwind CSS v4 (los colores, fuentes y animaciones de los dos temas; tamaños de pantalla y dark)
  components/   componentes de React
    app/        PianoApp (la página: modos, teclas del ordenador, diálogos), Header, ClassBar, useLessonSync
    piano/      el modo piano y lo que está sonando
    keyboard/   el teclado de piano en pantalla (dibujado a partir de un KeyboardController)
    studio/     la barra de herramientas, la vista y la lista de melodías del Studio (el roll en sí está en studio/engine.ts)
    class/      el panel de la clase (lección, cola del buzzer, personas, el PC del aula)
    dialogs/    un envoltorio de <dialog>, la entrada, la cuenta y la confirmación
    ui/         avisos (toasts), el botón del tema, esqueletos de carga, el registro del service worker y
                button() / field() y otras clases de Tailwind que comparten varios componentes (classes.ts)
  hooks/        useStore / useSelect (stores → React), useMode (#piano / #studio), useTheme
  lib/          lógica pura, sin DOM: notas y frecuencia resultante, el formato de texto de las melodías,
                la línea de tiempo de la reproducción, el historial de deshacer, la disposición y el
                controlador del teclado, los stores (zustand), el tema, zod sin eval (zod.ts), el cliente
                de TanStack Query (query.ts), las cabeceras de seguridad (security-headers.ts,
                site-security.ts) y las animaciones (motion.ts)
  services/     el mundo exterior: el cliente REST y la sesión (api.ts, con sus respuestas validadas por
                los esquemas zod de schemas.ts), las cuentas con el cliente de Better Auth (auth.ts), el
                enlace con la clase en directo (link/: WebSocket en el aula, Ably por internet) y la
                salida de sonido (sound.ts)
  state/        la clase tal como la ve la página (class-state.ts), avisos y peticiones de diálogos
  studio/       el motor del piano roll: modelo, deshacer, reproducción, grabación y seguimiento de la
                profesora (engine.ts), su DOM (roll-view.ts), la edición con ratón y dedo (gestures.ts),
                guardar y abrir melodías (library.ts) y de dónde sale la línea de tiempo de la
                reproducción (timeline-source.ts)
  sw/           el service worker (worker.ts): la página sin conexión; lo que nunca guarda en caché; los
                scripts de los workers servidos con la URL con la que se pidieron
  worker/       el Web Worker en segundo plano (Comlink): la clave PBKDF2 de la contraseña y la línea de
                tiempo de la reproducción, fuera del hilo principal (api.ts, background.worker.ts, client.ts)
server/auth/    el servidor de Better Auth: configuración (auth.ts), el adaptador a las cuentas del piano
                (adapter.ts), el cliente de la API de cuentas (store.ts, con respuestas validadas por zod),
                su entorno (env.ts), las claves y el hash de las contraseñas, y sus puntos de entrada para el
                PC (server.ts) y Vercel (vercel.ts)
scripts/        build-auth-server.mjs: empaqueta server/auth para el PC; write-headers.mjs: las cabeceras de
                seguridad para el PC (out/_server/headers.json) o para vercel.json (--vercel)
tests/          Vitest + Testing Library (jsdom), con la misma estructura que src/; server/ en Node
e2e/            Playwright: Chrome real contra la aplicación del PC con una placa simulada
```

Cómo se comunican las piezas: la lógica está en clases de TypeScript que guardan su estado en un pequeño
`Store` (`lib/store.ts`, un store de zustand por debajo). Los componentes leen los stores con
`useStore()`/`useSelect()` y llaman a los métodos de las clases. Lo que la página pide al servidor para mostrarlo
en un diálogo (las listas de melodías, la configuración del servidor, el estado del PC del aula) pasa por TanStack
Query, y el diálogo de entrada es un formulario de react-hook-form con una mutación. Hay un servicio de cada tipo
por página (`services/index.ts`). El piano roll es la única parte que se dibuja fuera de React: cientos de notas y
un cursor que se mueve en cada fotograma van más rápido como DOM que el motor actualiza directamente, dentro de un
elemento que React no toca.

Lo que exige cálculo de verdad se ejecuta en un **Web Worker en segundo plano** (`src/worker/`), al que se llama a
través de [Comlink](https://github.com/GoogleChromeLabs/comlink), para que la página nunca lo espere: la clave
PBKDF2 que se envía en lugar de la contraseña (100 000 rondas de SHA-256, en cada entrada y registro) y la línea de
tiempo de la reproducción (qué notas suenan y cuándo, y la frecuencia del buzzer en cada tramo), que se recalcula
tras cada cambio mientras suena una melodía. El Studio pide la línea de tiempo a través de un `TimelineSource`
(`studio/timeline-source.ts`) y sigue sonando como estaba durante el milisegundo que tarda la respuesta; en los
tests (jsdom no tiene workers) se calcula al momento. El service worker sirve los scripts de los workers con la URL
con la que se pidieron, porque el arranque de workers de Turbopack lee su configuración del `#params=…` de la URL.

## Convenciones

- TypeScript en modo `strict`; ESLint (las reglas de Next.js, los hooks de React y accesibilidad); Prettier, a
  110 columnas.
- No hay CSS propio: cada estilo es una clase de utilidad de Tailwind en su elemento (los botones y campos a
  través de `button()` / `field()`, el piano roll en `studio/roll-view.ts`); `globals.css` solo configura
  Tailwind. Las clases sin estilos (`.key`, `.roll`, `.note`, `.sel`…) son las que buscan los tests y el código
  del puntero.
- Aquí no hay secretos: la página solo conoce su propio origen (el servidor de Better Auth deriva su secreto de
  la clave del sistema al arrancar). Las contraseñas nunca salen del navegador: se envía una clave PBKDF2
  (`lib/credentials.ts`), derivada en el worker en segundo plano. El token de sesión firmado de Better Auth se
  guarda en `localStorage` y se envía como token _bearer_.
- Dos temas: claro (el predeterminado) y oscuro, con el botón de la cabecera. `globals.css` define los colores
  claros en `@theme` y los oscuros bajo `@variant dark`, así que los componentes solo nombran papeles
  (`bg-panel`, `text-muted`…). Las teclas del piano se ven igual en los dos.
- La página se abre sin conexión una vez visitada (un service worker de Serwist; la API, Better Auth y los
  ficheros de la placa nunca se guardan en caché) y muestra esqueletos mientras cargan las melodías y el estado
  del PC.
- Los iconos son componentes de `lucide-react` (SVG en línea).
- Unas pocas animaciones discretas con motion (avisos y errores de formulario), ninguna cuando el sistema pide
  movimiento reducido; solo se anima lo que aparece tras una acción, nunca la página prerenderizada.
- Las cabeceras de seguridad salen de `lib/site-security.ts` (ver _Seguridad_ en el README principal): se cambia
  ese fichero y luego `npm run headers:vercel`; el PC las recibe con la compilación.
- El SDK de navegador v3 de Ably (el que exige el plan de precios por usuario activo de la cuenta) no está en
  npm: se carga desde la CDN de Ably solo cuando se está en internet (`services/link/ably-sdk.ts`).
- Los comentarios y la documentación explican el _porqué_; los textos de la interfaz están en inglés.
