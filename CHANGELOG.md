# Historial de cambios

Aquí se documentan todos los cambios importantes de Piano ESP32. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa
[versionado semántico](https://semver.org/lang/es/). Cada versión tiene su etiqueta (`vX.Y.Z`) en el repositorio.

## [Sin publicar]

### Añadido

- **Demostración**: un vídeo de una clase grabado en la web (`docs/demo/demo.mp4`, 83 s, con subtítulos), un clip
  animado para el README (`docs/demo/demo.webp`) y capturas (`docs/img/`): el PC de la profesora, el móvil de una
  alumna y lo que toca el buzzer de la placa (simulada con `python -m fog demo`), en una lección de piano, una del
  Studio con un acorde y la cola del buzzer.
- En la wiki, páginas nuevas de documentación técnica: **Módulos**, **API REST**, **Protocolos** (WebSocket de la
  clase, MQTT, el protocolo binario del almacén, Ably y las actualizaciones), **Modelo de datos**,
  **Demostración** e **Historia del proyecto**.
- Un **Web Worker** en segundo plano para la web (`web/src/worker/`, al que se llama con Comlink): la clave PBKDF2
  que se envía en lugar de la contraseña (100 000 rondas, en cada entrada y registro) y la línea de tiempo de la
  reproducción del Studio, recalculada tras cada cambio mientras suena una melodía, se calculan fuera del hilo
  principal de la página. El Studio obtiene su línea de tiempo a través de un `TimelineSource` (inmediato en los
  tests, que no tienen workers).

### Cambiado

- **La documentación pasa al español**: el README (ahora con autores, una introducción motivada y el proyecto en
  el marco del IoT), la wiki, `web/README.md`, este historial, `SECURITY.md`, el código de conducta (la traducción
  oficial del Contributor Covenant 2.1), las plantillas de *issues* y *pull requests* y `CITATION.cff`, que ahora
  nombra a los dos autores.
- **Tipos de Python con ty 1.1, comprobados en la integración continua, con el mismo perfil que los demás proyectos
  con Python**: `[tool.ty.rules]` añade `missing-type-argument`, `possibly-missing-attribute`,
  `possibly-missing-import`, `possibly-unresolved-reference` y `disjoint-cast` a las reglas por defecto, y los avisos
  cuentan como errores. La regla `ANN` de Ruff pide que todas las firmas estén anotadas: los tests, las herramientas
  (incluidos los sustitutos de MicroPython de `tools/sim`) y el script de los diagramas de la memoria están anotados.
  Los 35 diagnósticos que daba ty están corregidos: los *routers* aceptan dependencias de servicio síncronas o
  asíncronas, los registros son *dataclasses* también para el comprobador de tipos, el simulador sustituye los
  nombres de MicroPython a través del `__dict__` de cada módulo y los tests comprueban los resultados opcionales
  antes de usarlos. No cambia nada para la placa (`esp32/` no se toca) ni para el aula.

### Corregido

- El *service worker* sirve los scripts de los workers con la URL con la que se pidieron: el arranque de workers de
  Turbopack lee su configuración del `#params=…` de la URL, que se perdía en una copia de la caché.
- La documentación decía que un acorde tocado en el piano suena en el buzzer como su frecuencia resultante: eso
  solo ocurre en el Studio; en el piano suena la última tecla pulsada.
- `SECURITY.md` daba como versión con soporte la 1.0.x, y el BibTeX del README, la 1.2.0.

## [1.3.0] - 2026-11-26

### Añadido

- **Cabeceras de seguridad** en cada respuesta, desde una sola definición (`web/src/lib/site-security.ts`): una
  *Content Security Policy* (solo la propia web; por internet, también el SDK y los servidores de Ably), HSTS por
  internet, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy` y `Permissions-Policy`.
  Por internet están en `vercel.json` (`npm run headers:vercel`, que un test mantiene al día; en las *previews*
  también dejan pasar la barra de herramientas de Vercel); en el aula, la compilación escribe
  `web/out/_server/headers.json` y la aplicación del PC las añade a cada respuesta (`fog/security.py`) y las vuelve
  a leer tras una actualización. Los tests de extremo a extremo fallan ante cualquier infracción de la CSP.
- **Vercel Firewall**: una regla que registra los sondeos de los escáneres (WordPress, `.env`, `.git`…) y los
  conjuntos de reglas *Bot Protection* y *AI Bots*, en modo registro.

### Cambiado

- **zod** valida las respuestas de la API, lo que devuelve `localStorage` y el formulario de entrada y, en el
  servidor de Better Auth, las respuestas de la API de cuentas y su entorno (un único error claro al arrancar).
  Funciona sin `eval`, como exige la CSP (`web/src/lib/zod.ts`, impuesto con ESLint).
- Los stores son stores de **zustand**; **TanStack Query** carga las listas de melodías (que se refrescan al
  guardar, copiar o borrar una melodía), la configuración del servidor y el estado del PC del aula; el diálogo de
  entrada es un formulario de **react-hook-form** con una mutación.
- **motion**: los avisos suben y bajan con suavidad y los errores de formulario aparecen deslizándose (nada de
  eso con movimiento reducido).
- La web se muda a **esp32-piano.vercel.app** (la dirección antigua redirige a ella); la memoria también lo dice.

### Corregido

- Las horas de las melodías son números (milisegundos), como los envía el servidor, no cadenas (lo encontró la
  nueva validación).

## [1.2.0] - 2026-11-22

### Añadido

- **Cuentas con [Better Auth](https://www.better-auth.com)** en los dos servidores, manteniendo el diseño del
  piano. Better Auth (`web/server/auth/`) se ejecuta como un proceso de Node.js junto a la aplicación del PC de la
  profesora, que lo arranca con el Node de uv, lo reinicia si se para y le reenvía `/api/auth/*`
  (`fog/auth_server.py`), y como la función de Vercel `api/auth.ts`. Su adaptador propio guarda usuarios,
  credenciales y sesiones a través de una nueva API interna de cuentas (`pianocore/accounts_api.py`,
  `pianocore/accounts.py`), así que siguen cifrados en la placa o en Atlas con las mismas reglas: nombres de
  usuario únicos en todo el sistema, cuentas pendientes que confirma la sincronización, gente de otras clases que
  se une a esta y cuentas renombradas que siguen entrando con su nombre antiguo (la contraseña elige la cuenta).
  El secreto de Better Auth y el token de la API se derivan de la clave del sistema en los dos lados: no hay
  ninguna variable nueva. Las cuentas existentes conservan su contraseña (el hash es el mismo); las sesiones
  abiertas se cierran una vez.
- Las sesiones son de Better Auth (30 días, renovadas cada día) y las guarda el servidor que las creó: en la placa
  para el PC, en la colección `sessions` de Atlas (con índice TTL) para Vercel. La API REST y la clase en directo
  comprueban ellas mismas su token firmado (`pianocore/auth.py`). Better Auth limita los intentos de entrada por
  móvil; el PC le pasa la dirección real de cada móvil.
- **La página se abre sin conexión**: un *service worker* de Serwist (`web/src/sw/`, `out/serwist/sw.js`, servido
  con `Service-Worker-Allowed: /` por el PC y por Vercel) guarda la compilación y la página, así que un móvil que
  pierde la WiFi del aula todavía puede tocar el piano y el Studio con su propio sonido. La API, Better Auth y los
  ficheros de la placa nunca se guardan en caché.
- **Un tema claro**, ahora el predeterminado, junto al oscuro: un botón en la cabecera, que se recuerda y se aplica
  antes del primer pintado. Cada color es un papel definido para los dos temas en `globals.css` (que sigue siendo
  solo la configuración de Tailwind).
- **Esqueletos de carga** mientras cargan la lista de melodías y el estado del PC del aula.
- Tests: las cuentas y sesiones, la API de cuentas, el proceso de Better Auth y el reenvío (pytest, 121); los
  flujos de Better Auth, el adaptador, el almacén y las claves comprobadas contra las de Python, el tema y el
  *service worker* (Vitest, 132); Better Auth real en los tests de extremo a extremo, abrir sin conexión y el tema
  (Playwright, 7).
- `prettier-plugin-tailwindcss` en `web/`: Prettier mantiene las clases de Tailwind en el orden recomendado.
- [ty](https://docs.astral.sh/ty/) en el grupo `dev`: `uv run ty check` comprueba los tipos del código Python para
  Python 3.12, sin el firmware MicroPython (`esp32/`, `tests/board/`). Resuelve los *imports* como pytest; todavía
  no forma parte de la integración continua.

### Cambiado

- **Documentos de MongoDB tipados**: cada colección de `pianocore/mongo_repo.py` es una `Collection` del
  `TypedDict` de su documento (usuarios, melodías, alias, meta y sesiones), y el filtro de las melodías también
  está tipado.
- `GET /api/auth/me` de la API REST pasa a ser `GET /api/me` (`/api/auth/*` es de Better Auth).
- La web usa solo **Tailwind CSS v4**: cada estilo es una clase de utilidad en su elemento, sin hoja de estilos
  propia (`web/src/app/globals.css` solo configura Tailwind: el tema y las variantes de tamaño de pantalla). La
  compila `@tailwindcss/turbopack`, declarado en `next.config.ts` como en las demás webs. La página se ve igual:
  comparada captura a captura en escritorio, en un móvil y en un móvil en horizontal.
- Los iconos de la web son de `lucide-react` (1.75.0, la versión que usan las demás webs) en lugar de su propio
  *sprite* SVG; los iconos de reproducir, parar, volver al principio y grabar siguen rellenos.

### Eliminado

- `POST /api/auth/register` y `/api/auth/login`, y los tokens de sesión HMAC (`make_token`, `read_token`): los
  sustituye Better Auth.

## [1.1.1] - 2026-11-21

### Cambiado

- El test de privacidad del aula también comprueba que no se carga ninguna de las dos bibliotecas de telemetría:
  en Vercel, sus scripts se pueden servir desde una ruta del mismo origen en lugar de `/_vercel/…`, que la
  comprobación anterior no detectaba por sí sola.

## [1.1.0] - 2026-11-21

### Añadido

- **Vercel Web Analytics** (visitas a páginas, sin cookies) y **Speed Insights** (las Core Web Vitals de visitas
  reales) en la web que sirve Vercel. Solo la compilación de Vercel las incluye (`VERCEL=1`): el PC de la
  profesora compila la copia del aula sin ellas.
- Un test de extremo a extremo (`web/e2e/privacy.spec.ts`) que comprueba que la página del aula solo habla con el
  PC de la profesora: ninguna petición a Vercel ni a ningún otro sitio. 197 tests automáticos en total.

## [1.0.0] - 2026-11-21

### Añadido

- Integración continua con GitHub Actions en cada *push* y cada *pull request*: Ruff (lint y formato), pytest con
  cobertura contra un MongoDB real, los tipos de la web, ESLint, Prettier, Vitest con cobertura y la exportación
  estática, y los tests de extremo a extremo con Playwright. La cobertura se resume en cada ejecución y se publica
  en las insignias del README.
- `pytest-cov` y `@vitest/coverage-v8`; `npm run test:coverage` en `web/`.
- Seguridad: análisis de CodeQL (Python, TypeScript y los workflows), Dependabot (uv, npm y GitHub Actions),
  escaneo de secretos con protección al hacer *push* y una [política de seguridad](SECURITY.md) con avisos
  privados.
- [Licencia MIT](LICENSE), [código de conducta](CODE_OF_CONDUCT.md), [CITATION.cff](CITATION.cff), plantillas de
  *issues* (error, idea y problema del aula o del hardware) y una plantilla de *pull request*.
- Una [wiki](https://github.com/Pablo-Caballero-Maria/piano/wiki) sobre la arquitectura, cómo instalar un aula, la
  placa, la seguridad y la sincronización, la web y los tests.

### Cambiado

- El README, reorganizado con insignias, índice, diagramas y capturas.

## [0.4.0] - 2026-11-19

### Añadido

- La web reescrita en **Next.js + TypeScript** (exportación estática) en lugar de una sola página HTML, con tests
  de Vitest y Playwright.
- `install.sh`: un script que prepara el PC de una profesora nueva y su placa, preguntando lo que necesita; y
  `deploy/uninstall.sh` para deshacer `deploy/setup.sh` en un PC.
- La memoria del proyecto (`docs/memoria/memoria.pdf`) y sus diagramas.

### Cambiado

- Correcciones de la primera instalación real con la placa, dos móviles y la zona WiFi de un móvil como router del
  aula.
- El modo de la página sigue a la dirección (`#piano` / `#studio`).

## [0.3.0] - 2026-11-17

### Añadido

- La **arquitectura fog**: el PC de la profesora sirve la web, lleva la clase en directo y la cola del buzzer, y
  gobierna la placa por MQTT con TLS (Mosquitto); sincroniza la placa con MongoDB Atlas y retransmite las lecciones
  a Ably para los alumnos que están en casa.
- Se actualiza solo desde GitHub por HTTPS después de pasar los tests de la versión nueva; el nombre DuckDNS sigue
  la dirección del PC cada 30 s.

### Cambiado

- Vercel despliega desde la raíz del repositorio; la API explica con claridad los errores de configuración.
- Navegador: el SDK v3 para dispositivos de Ably.
- El panel de la clase lista a los alumnos que siguen la clase desde casa en cuanto se unen.

## [0.2.0] - 2026-11-04

### Añadido

- El **Studio** (un editor de *piano roll*), las cuentas de usuario y las funciones de Vercel.

### Cambiado

- Las cuentas y las melodías se guardan en la ESP32 en lugar de en MongoDB Atlas.

## [0.1.0] - 2026-11-03

### Añadido

- Primera versión: un piano web que toca sus notas en el buzzer de una ESP32 por Bluetooth.

[Sin publicar]: https://github.com/Pablo-Caballero-Maria/piano/compare/v1.3.0...HEAD
[1.3.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/Pablo-Caballero-Maria/piano/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v0.4.0...v1.0.0
[0.4.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Pablo-Caballero-Maria/piano/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Pablo-Caballero-Maria/piano/releases/tag/v0.1.0
