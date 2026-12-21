<div align="center">

# 🎹 Piano ESP32

**Clases de piano en las que las notas de la profesora suenan en un buzzer conectado a una placa ESP32
y se iluminan en el móvil de cada alumno**, en el aula o desde casa.

[![CI](https://github.com/Pablo-Caballero-Maria/piano/actions/workflows/ci.yml/badge.svg)](https://github.com/Pablo-Caballero-Maria/piano/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Pablo-Caballero-Maria/piano/actions/workflows/codeql.yml/badge.svg)](https://github.com/Pablo-Caballero-Maria/piano/actions/workflows/codeql.yml)
[![Cobertura (Python)](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FPablo-Caballero-Maria%2Fpiano%2Fbadges%2Fcoverage-python.json)](https://github.com/Pablo-Caballero-Maria/piano/actions/workflows/ci.yml)
[![Cobertura (web)](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FPablo-Caballero-Maria%2Fpiano%2Fbadges%2Fcoverage-web.json)](https://github.com/Pablo-Caballero-Maria/piano/actions/workflows/ci.yml)
[![Versión](https://img.shields.io/github/v/release/Pablo-Caballero-Maria/piano?label=versi%C3%B3n)](https://github.com/Pablo-Caballero-Maria/piano/releases)
[![Licencia: MIT](https://img.shields.io/github/license/Pablo-Caballero-Maria/piano?label=licencia)](LICENSE)
[![Web](https://img.shields.io/website?url=https%3A%2F%2Fesp32-piano.vercel.app&label=esp32-piano.vercel.app)](https://esp32-piano.vercel.app)

![ESP32](https://img.shields.io/badge/ESP32-MicroPython_1.29-E7352C?logo=espressif&logoColor=white)
![MQTT](https://img.shields.io/badge/MQTT-Mosquitto_·_TLS-660066?logo=eclipsemosquitto&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-nodo_fog-009688?logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth-cuentas-000000)
![Ably](https://img.shields.io/badge/Ably-clases_en_directo-FF5416?logo=ably&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-funciona_sin_conexi%C3%B3n-5A0FC8?logo=pwa&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-desplegada-000000?logo=vercel)

[**Abrir la web**](https://esp32-piano.vercel.app) ·
[Vídeo de la demo](docs/demo/demo.mp4) ·
[Wiki (documentación técnica)](https://github.com/Pablo-Caballero-Maria/piano/wiki) ·
[Memoria (PDF)](docs/memoria/memoria.pdf) ·
[Historial de cambios](CHANGELOG.md)

<img src="docs/demo/demo.webp" alt="Demo de una clase: a la izquierda el PC de la profesora, en el centro el móvil de una alumna que ve en ámbar las notas de la profesora, y a la derecha la frecuencia que toca el buzzer de la placa" width="900">

</div>

**Autores:** Pablo Caballero María ([@Pablo-Caballero-Maria](https://github.com/Pablo-Caballero-Maria)) y
Cristian Camilo Narváez Useche.

Proyecto de la asignatura **Internet de las Cosas** del **Máster en Inteligencia Computacional e Internet de las
Cosas** de la **Universidad de Córdoba**. Versión 1.3.0.

## Índice

- [Introducción](#introducción)
- [Demostración](#demostración)
- [Arquitectura](#arquitectura)
- [Organización del repositorio](#organización-del-repositorio)
- [Cómo se usa: una clase](#cómo-se-usa-una-clase)
- [Puesta en marcha](#puesta-en-marcha)
- [Documentación técnica](#documentación-técnica)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Seguridad](#seguridad)
- [Desarrollo](#desarrollo)
- [Solución de problemas](#solución-de-problemas)
- [Contribuir](#contribuir)
- [Cómo citarlo](#cómo-citarlo)
- [Licencia](#licencia)

## Introducción

### Motivación

En una clase de piano con varios alumnos, la profesora toca y los alumnos intentan seguirla: desde su sitio no
ven bien qué teclas pulsa, y lo que oyen no les dice qué nota es. Casi todos llevan un móvil, y en el aula
puede haber un pequeño dispositivo que haga sonar las notas para todos. El proyecto une las dos cosas: lo que
toca la profesora suena en un **buzzer controlado por una placa ESP32** en el aula y aparece **al momento en la
pantalla de cada alumno**, marcado sobre su teclado.

Eso lo convierte en un problema de IoT. Un dispositivo físico con muy pocos recursos (la ESP32, con unos 56 KB
de memoria para Python) tiene que actuar en tiempo real según lo que pasa en los móviles. Todo tiene que
funcionar en un aula real, que puede no tener internet y en la que la red de la universidad (eduroam) aísla a
los dispositivos entre sí. Además, los datos (cuentas y melodías) deben estar protegidos y llegar también a los
alumnos que siguen la clase desde casa.

### Resumen

Es un piano web para dar clases de piano. La profesora y cada alumno usan su móvil o su PC. La profesora toca
en el **piano** (un teclado en pantalla o el del ordenador) o en el **Studio** (un editor de *piano roll*, como
el de FL Studio), y las notas suenan en el buzzer mientras cada alumno las ve en directo. Fuera de la lección,
cada uno practica por su cuenta (piano y Studio), guarda melodías privadas o públicas y puede pedir el buzzer
por turnos. Desde casa, los alumnos siguen las lecciones por internet.

La arquitectura sigue el modelo de **computación en la niebla** (*fog computing*). El PC de la profesora es el
nodo intermedio entre el aula y la nube: sirve la web a los móviles por HTTPS, lleva la clase en directo por
WebSocket y gobierna la placa por **MQTT con TLS**. Cuando tiene internet, sincroniza los datos con **MongoDB
Atlas**, retransmite la clase a **Ably** para los alumnos que están en casa y se actualiza desde GitHub después
de pasar sus tests. La placa guarda las cuentas y melodías de su clase **cifradas con AES-256-GCM**, sin poder
leerlas, y se actualiza por WiFi con verificación y vuelta atrás. En **Vercel** está la misma web, con la
misma API sobre Atlas.

| 🧪 Tests automáticos | 📡 Internet necesario en clase | 🔐 Cifrado en reposo | 🔄 Actualizaciones |
| :---: | :---: | :---: | :---: |
| 288 (18 se ejecutan en la placa) | ninguno | AES-256-GCM | desde GitHub, tras pasar los tests |

> [!NOTE]
> Funciona de principio a fin con el hardware real. El 18 de noviembre de 2026, con la zona WiFi de un móvil
> haciendo de router del aula, dos móviles (profesora y alumna) dieron una clase con el buzzer sonando; la placa
> se sincronizó con Atlas a través del PC y el PC la actualizó por WiFi tres veces, siempre después de pasar
> sus tests.

### El proyecto en el marco del IoT

Cada capa de la arquitectura de referencia del IoT tiene su parte en el proyecto:

| Capa | En este proyecto |
| --- | --- |
| **Dispositivo** (percepción y actuación) | Una ESP32 con MicroPython 1.29. El actuador es un buzzer pasivo en el GPIO 33, movido por PWM a la frecuencia de cada nota. La placa informa de su estado (versión, memoria libre, conexión) y avisa con pitidos y con su LED. La entrada la ponen las personas, desde el teclado de cada móvil. |
| **Red** | La WiFi de 2,4 GHz del aula (WPA2). Entre el PC y la placa, **MQTT 3.1.1 sobre TLS** con el broker Mosquitto, usuarios y ACL por placa. Entre los móviles y el PC, HTTPS y WebSocket seguro con un certificado de Let's Encrypt. |
| **Niebla** (*fog*) | El PC de la profesora: la lógica de la clase, la cola del buzzer, las cuentas (Better Auth), la web y el broker. No necesita internet, así que la clase sigue aunque se caiga la conexión. |
| **Nube** | MongoDB Atlas (todos los datos, cifrados), Ably (*pub/sub* en tiempo real para las clases por internet), Vercel (la web y una API *serverless*), GitHub (el código y las actualizaciones), DuckDNS y Let's Encrypt (nombre y certificado del aula). |
| **Aplicación** | Una web progresiva (PWA) en Next.js para los móviles: piano, Studio, panel de la clase y melodías. Se abre sin conexión una vez visitada. |

Los problemas típicos del IoT que resuelve:

- **Dispositivo con recursos limitados**: el firmware solo toca el buzzer y guarda bytes opacos. La web, la
  lógica y la seguridad van en el nodo fog, porque la placa se quedaba sin memoria al añadir TLS y
  actualizaciones (ver [Historia del proyecto](https://github.com/Pablo-Caballero-Maria/piano/wiki/Historia-del-proyecto)).
- **Conectividad intermitente**: el aula funciona sin internet. Lo que depende de la nube (sincronizar,
  actualizar, retransmitir) espera a que haya conexión, y los conflictos se resuelven por fecha.
- **Seguridad de extremo a extremo**: todo va cifrado en tránsito (HTTPS, WSS, MQTT con TLS) y en reposo
  (AES-256-GCM, con una clave que solo tienen los PC de los profesores y Vercel).
- **Gestión remota del dispositivo**: actualizaciones por WiFi (*OTA*) verificadas con hashes de git y con los
  tests de la propia placa, con vuelta atrás si la versión nueva falla.
- **Escalabilidad**: cada aula tiene su PC, su placa y su nombre DuckDNS; todas comparten las cuentas y las
  melodías públicas a través de Atlas.

## Demostración

▶️ **[Vídeo de la demo (83 s, MP4)](docs/demo/demo.mp4)**, con subtítulos. A la izquierda está el PC de la
profesora, en el centro el móvil de una alumna y a la derecha lo que toca el buzzer: la frecuencia, el mensaje
MQTT que la lleva y las últimas notas. Se grabó en la web con `uv run python -m fog demo`, la aplicación del PC
con una placa simulada que ejecuta el código real del almacén de la placa. El panel enseña lo que el PC publica
en `piano/piano1/tone`.

| Una lección de piano | Una lección en el Studio, con un acorde |
| :---: | :---: |
| <img src="docs/img/leccion-piano.webp" alt="La profesora toca Mi4; el móvil de la alumna lo marca en ámbar y la placa toca 330 Hz" width="420"> | <img src="docs/img/leccion-studio.webp" alt="La alumna sigue en solo lectura el piano roll de la profesora; el acorde Do-Mi-Sol suena como su frecuencia resultante, 328 Hz" width="420"> |
| **La cola del buzzer** | **Crear una cuenta** |
| <img src="docs/img/cola-buzzer.webp" alt="Sin lección, la alumna tiene el buzzer; la profesora ve la cola y qué toca cada uno" width="420"> | <img src="docs/img/registro.webp" alt="El diálogo de registro: profesora o alumno, usuario y contraseña" width="420"> |

La página [Demostración](https://github.com/Pablo-Caballero-Maria/piano/wiki/Demostración) de la wiki describe
la demo escena a escena y lo que se comprobó con el hardware real.

## Arquitectura

```mermaid
flowchart LR
    subgraph Aula["🏫 Router del aula"]
        P["📱 Móviles<br/>profesora y alumnos"]
        PC["💻 PC de la profesora · nodo fog<br/>nginx · aplicación FastAPI · Better Auth · Mosquitto"]
        B["🎛️ ESP32 + buzzer<br/>MicroPython"]
        P -- "HTTPS + WebSocket" --> PC
        PC -- "MQTT con TLS" --> B
    end
    subgraph Internet["☁️ Internet"]
        GH["GitHub<br/>código"]
        AT[("MongoDB Atlas")]
        AB["Ably<br/>clases en directo"]
        V["Vercel<br/>la misma web + API + Better Auth"]
    end
    H["🏠 Móviles en casa"]
    PC -. "actualizaciones tras pasar los tests" .-> GH
    PC -. "sincronización" .-> AT
    PC -. "retransmisión" .-> AB
    H -- HTTPS --> V
    V --> AT
    V <-- "Ably" --> H
```

- **El PC de la profesora** es el *nodo fog*. Sirve la web a los móviles del aula (nginx, HTTPS para
  `piano-esp32.duckdns.org`), lleva la clase en directo y las cuentas ([Better Auth](https://www.better-auth.com),
  un proceso de Node.js que la aplicación arranca y vigila) y gobierna la placa por MQTT. **No tiene base de
  datos**: las cuentas y las melodías están en la placa. Siempre que tiene internet se actualiza a sí mismo y a
  la placa desde GitHub (después de probar la versión nueva), sincroniza la placa con MongoDB Atlas y
  retransmite la lección a Ably para los alumnos que están en casa.
- **La placa** (ESP32 con MicroPython) se conecta a la WiFi del aula, toca el buzzer y guarda las cuentas y las
  melodías de la clase **cifradas**: no puede leerlas.
- **Vercel** sirve la misma web para todos, con la misma API sobre Atlas y Better Auth como función de Node,
  y las clases por internet con Ably.
- **Las cuentas** son de Better Auth en todas partes. Su adaptador las guarda (junto con las sesiones) a
  través de la API interna de la parte de Python: quedan cifradas en la placa o en Atlas, siguen las mismas
  reglas y permiten entrar sin internet en el aula.
- Todo va **cifrado en tránsito** (HTTPS, WSS, MQTT con TLS) y **en reposo**: cada registro guardado se sella
  con AES-256-GCM con una clave del sistema que solo tienen los PC de los profesores y Vercel.

### Comunicación entre componentes

| Conexión | Protocolo | Qué viaja |
| --- | --- | --- |
| Móvil → PC | HTTPS, puerto 443 (nginx) | la web, Better Auth y la API REST (JSON, con el token de sesión) |
| Móvil ↔ PC | WebSocket seguro, `/ws` | la clase en directo (mensajes JSON `{"t": tipo, …}`) |
| PC ↔ placa | MQTT con TLS, puerto 8883 | notas, almacén (binario), estado y avisos de actualización |
| Placa → PC | HTTPS, puerto 443 | los ficheros de una actualización |
| Placa → PC | HTTP, puerto 80 | solo la cabecera `Date`, para poner la hora si el aula no tiene internet |
| PC → Atlas | MongoDB con TLS | la sincronización de registros cifrados |
| PC → Ably | HTTPS (API REST de Ably) | la clase del aula para los alumnos que están en casa |
| PC → GitHub | HTTPS (git) | las versiones nuevas del código |
| PC → DuckDNS | HTTPS | la IP del PC y el registro TXT del reto DNS |
| Casa → Vercel | HTTPS | la web y la API sobre Atlas |
| Casa ↔ Ably | WebSocket seguro | la clase en directo |

Sin cifrar solo quedan las conexiones internas del PC: de nginx a la aplicación (puerto 8080) y de la
aplicación a Mosquitto (puerto 1883), que solo escuchan en la propia máquina.

<details>
<summary><b>El viaje de una nota</b></summary>

```mermaid
sequenceDiagram
    autonumber
    participant T as Móvil de la profesora
    participant PC as PC de la profesora (aplicación fog)
    participant M as Mosquitto
    participant B as ESP32
    participant S as Móviles de los alumnos
    participant A as Ably (casa)
    T->>T: Do5 suena primero en el propio móvil
    T->>PC: {"t": "note", "freq": 523, "midi": [72]} por WSS
    PC->>PC: cola del buzzer: lo tiene la profesora
    PC->>M: publica 0B 02 (523 en little-endian) en piano/piano1/tone
    M->>B: por TLS
    B->>B: PWM a 523 Hz, ciclo de trabajo del 50 %
    PC->>S: teacher.note: la nota, marcada en ámbar
    PC->>A: retransmitida para los alumnos en casa
```

El buzzer tiene una sola voz. En el piano suena la última tecla pulsada. En el Studio, cuando se solapan varias
notas, la web envía su **frecuencia resultante**: por la identidad sen a + sen b = 2·cos((a−b)/2)·sen((a+b)/2),
dos notas juntas suenan como una onda a su frecuencia media cuyo volumen late a la diferencia, y el buzzer toca
esa media (con más notas, también la media). Do4 + Mi4 + Sol4 suenan a 328 Hz.

</details>

## Organización del repositorio

| Carpeta | Qué contiene |
| --- | --- |
| `pianocore/` | lo que comparten el PC y Vercel: cifrado (`crypto.py`), modelos (`models.py`), sesiones (`auth.py`), repositorios de la placa (`kv_repo.py`) y de Atlas (`mongo_repo.py`, con documentos tipados), las reglas (`service.py`, `accounts.py`), la sincronización placa ⇄ Atlas (`sync.py`), la API REST (`api.py`), la API de cuentas que usa Better Auth (`accounts_api.py`) y Ably (`ably.py`) |
| `fog/` | el PC de la profesora: `app.py` (FastAPI), `security.py` (cabeceras de seguridad), `auth_server.py` (arranca Better Auth y le reenvía `/api/auth/*`), `classroom.py` (la clase en directo), `buzzer_queue.py`, `board.py` (enlace MQTT), `sync_service.py`, `updater.py` (GitHub), `internet.py` (DuckDNS), `ably_bridge.py`, `website.py`, `simboard.py` (placa simulada) y `settings.py` (`.env`); se ejecuta con `python -m fog` |
| `esp32/` | el firmware de la placa: `main.py` (arranque, vuelta atrás, modo actualización), `app.py`, `mqtt.py` (cliente MQTT propio), `kv.py` (almacén de bytes cifrados), `tone.py`, `config.py`, `updater.py` y `ota.py` |
| `api/` | las funciones de Vercel: `index.py` (la API sobre Atlas, la API de cuentas, los tokens de Ably y las lecciones en curso) y `auth.ts` (Better Auth) |
| `web/` | la web: Next.js + TypeScript + Tailwind CSS, compilada como exportación estática (`web/out`) que sirven Vercel y el PC. También el servidor de Better Auth (`server/auth`). Ver [web/README.md](web/README.md) |
| `install.sh` | prepara el PC de una profesora y su placa a partir de un clon del repositorio (pregunta lo que necesita) |
| `deploy/` | configuración de nginx, Mosquitto, certbot (reto DNS de DuckDNS) y systemd: `sudo deploy/setup.sh` |
| `tools/` | `board.py` (instalar la placa por USB), `configure.py` (las preguntas de `.env`), `fake_board.py` (una placa de mentira) y `sim/` (ejecuta el código MicroPython de la placa en CPython) |
| `tests/` | `core/`, `fog/`, `board/` (también se ejecutan **en** la placa) e integración (broker real); los de la web están en `web/tests` (Vitest) y `web/e2e` (Playwright) |
| `docs/` | `demo/` (el vídeo de la demo), `img/` (capturas) y `memoria/` (la memoria en PDF y sus diagramas: `uv run python docs/memoria/diagramas.py` los vuelve a dibujar) |
| `buzzer.py` | la primera demo (escalas y canciones, sin red), con mpremote |

Cada módulo empieza con un comentario o *docstring* que explica qué hace y por qué; los protocolos están
descritos en la cabecera del módulo que los implementa.

## Cómo se usa: una clase

1. Todos se conectan a la WiFi del aula (el router) y abren la dirección del aula
   (**https://piano-esp32.duckdns.org** en la primera aula).
2. **Crean una cuenta** (*Log in* → *Create account*), como **alumno** o **profesor**. La contraseña nunca sale
   del móvil: este envía a Better Auth una clave PBKDF2 derivada de ella. Una cuenta creada en el PC de
   cualquier aula o en internet sirve en todas partes en cuanto el PC sincroniza.
3. La clase es quien está conectado al PC de la profesora. El botón **Class** abre el panel de la clase.
4. La profesora pulsa **Start the lesson** en el modo en el que esté (piano o Studio):
   - piano: cada alumno ve las notas de la profesora en su teclado (marcas en ámbar) y en la barra;
   - Studio: el Studio de los alumnos muestra el *piano roll* de la profesora, en solo lectura y al compás de
     su reproducción; al terminar la lección recuperan su propia melodía (*Back to my melody*);
   - el buzzer toca lo que toca la profesora, que puede **dárselo a un alumno** (*Give buzzer*) y recuperarlo.
5. El panel de la profesora lista a todos: su modo, qué tocan y qué editan (también a los que siguen la clase
   desde casa, marcados *from home*).
6. Sin lección, cualquiera puede **pedir el buzzer** (*Ask for the buzzer*): hay una cola por orden de llegada y
   toca el primero. Los profesores la administran (subir, quitar, *Next*).
7. Las melodías (Studio → *Save*) son **privadas** (candado) o **públicas** (globo): todos ven y editan una
   pública; solo su dueño la borra o la hace privada. *My melodies* tiene las pestañas *Mine* y *Public*, con
   quién hizo cada una y quién la editó por última vez.

Por internet (Vercel) están la misma web y las mismas cuentas. El panel de la clase lista las **lecciones en
directo** (las de internet y las del aula que retransmite su PC) para unirse a ellas, y una profesora puede dar
una lección desde casa. Por internet no hay buzzer.

El teclado del piano se toca con el dedo o el ratón (deslizando se hace un *glissando*) o con las teclas del
ordenador `A W S E D F T G Y H U J K O L P` (`Z`/`X` cambian de octava). El Studio permite dibujar y borrar
notas, ajustarlas a la rejilla, cambiar el tempo y el zoom, deshacer y rehacer, repetir en bucle, usar un
metrónomo y grabar desde el piano. La interfaz de la web está en inglés.

## Puesta en marcha

La guía completa está en la wiki: [Instalar un aula](https://github.com/Pablo-Caballero-Maria/piano/wiki/Instalar-un-aula).

### El PC de la profesora

En un PC con Linux y systemd (Arch, Debian/Ubuntu o Fedora), como usuario normal, sin sudo:

```sh
git clone https://github.com/Pablo-Caballero-Maria/piano.git && cd piano
./install.sh             # todo; se puede repetir sin problema
./install.sh board       # después, cuando la placa esté conectada por USB
./install.sh config      # cambiar una respuesta (.env) y luego ./install.sh otra vez
sudo deploy/uninstall.sh # deshacerlo en este PC: servicios, certificado y configuración
                         # (conserva los paquetes, el repositorio, .env, el nombre DuckDNS y la placa)
```

`install.sh` instala lo que falte (nginx, mosquitto, certbot, curl y uv, preguntando antes), el Python de la
aplicación y la web (con el Node.js que instala uv), pregunta lo necesario para el fichero `.env`, ejecuta
`sudo deploy/setup.sh` (DuckDNS, certificado de Let's Encrypt con reto DNS, Mosquitto con TLS, nginx y el
servicio `piano-fog`), instala la placa si está conectada y lo comprueba todo (`uv run python -m fog check`).
A partir de ahí todo es automático: al arrancar, el PC levanta los servicios; con internet se actualiza, renueva
el certificado y sincroniza.

`.env` nunca se sube al repositorio (es público; tiene permisos 600). Su variable más importante es
**`PIANO_DATA_KEY`**, la clave del sistema: es la misma en todos los PC de profesores y en Vercel, y si se pierde,
los datos cifrados con ella se pierden también.

### La placa

Una ESP32 con **MicroPython 1.29** y un buzzer pasivo: **S → D33 (GPIO 33)**, **− → GND** y el pin central →
**3V3**.

```sh
uv run tools/board.py setup     # USB: firmware + sus tests + /config.json desde .env; pasa los tests y reinicia
uv run tools/board.py test      # los tests de la placa, en la placa
uv run tools/board.py log       # lo que imprime (Ctrl-] para salir)
```

Después la placa se conecta sola a la WiFi del aula y al broker del PC, y el PC la actualiza por WiFi. Más
detalles en [La placa](https://github.com/Pablo-Caballero-Maria/piano/wiki/La-placa).

### Probarlo sin hardware

- `uv run python -m fog demo`: la aplicación del PC entera con una **placa simulada**, en http://localhost:8080.
  No hacen falta broker, nginx ni `.env`, pero sí la web compilada una vez (`./install.sh` lo hace, o
  `uv run --group web npm ci --prefix web` y `uv run --group web npm run build --prefix web`). Las notas del
  buzzer aparecen en el log. Con dos perfiles del navegador se puede ser profesora y alumno a la vez.
- `uv run python -m fog demo --cloud`: lo mismo con el sistema real de `.env`, sincronizado con Atlas y
  retransmitido a Ably.
- `uv run tools/fake_board.py`: una placa de mentira para una instalación real; ejecuta el firmware en el PC,
  conectada a Mosquitto, y toca el buzzer por el altavoz.

## Documentación técnica

La documentación técnica completa está en la **[wiki del proyecto](https://github.com/Pablo-Caballero-Maria/piano/wiki)**:

| Página | Qué contiene |
| --- | --- |
| [Arquitectura](https://github.com/Pablo-Caballero-Maria/piano/wiki/Arquitectura) | las tres zonas, por qué un nodo fog, quién hace qué, la vida de una nota y de una lección |
| [Módulos](https://github.com/Pablo-Caballero-Maria/piano/wiki/Módulos) | cada módulo de `pianocore/`, `fog/`, `esp32/`, `api/`, `web/`, `tools/` y `deploy/` |
| [API REST](https://github.com/Pablo-Caballero-Maria/piano/wiki/API-REST) | las rutas del PC y de Vercel, la autenticación, la API interna de cuentas y los errores |
| [Protocolos](https://github.com/Pablo-Caballero-Maria/piano/wiki/Protocolos) | los mensajes del WebSocket de la clase, los temas MQTT, el protocolo binario del almacén, Ably y las actualizaciones |
| [Modelo de datos](https://github.com/Pablo-Caballero-Maria/piano/wiki/Modelo-de-datos) | usuarios, melodías y sesiones; las claves de la placa; las colecciones de Atlas; el formato de las notas |
| [La placa](https://github.com/Pablo-Caballero-Maria/piano/wiki/La-placa) | hardware, conexiones, firmware, pitidos, actualizaciones OTA y memoria |
| [Seguridad y sincronización](https://github.com/Pablo-Caballero-Maria/piano/wiki/Seguridad-y-sincronización) | claves, cifrado, cuentas y sesiones, ACL de MQTT, cabeceras de seguridad y sincronización placa ⇄ Atlas |
| [La web](https://github.com/Pablo-Caballero-Maria/piano/wiki/La-web) | modos, organización del código, temas, funcionamiento sin conexión y telemetría |
| [Instalar un aula](https://github.com/Pablo-Caballero-Maria/piano/wiki/Instalar-un-aula) | `install.sh`, `.env`, DuckDNS y el certificado, otro profesor, funcionamiento autónomo |
| [Desarrollo y pruebas](https://github.com/Pablo-Caballero-Maria/piano/wiki/Desarrollo-y-pruebas) | entorno local, los tests, la cobertura, la integración continua y las versiones |
| [Demostración](https://github.com/Pablo-Caballero-Maria/piano/wiki/Demostración) | el vídeo y las capturas, escena a escena, y lo comprobado con el hardware real |
| [Historia del proyecto](https://github.com/Pablo-Caballero-Maria/piano/wiki/Historia-del-proyecto) | cómo evolucionó, los problemas encontrados y lo que falta por verificar |
| [Preguntas frecuentes](https://github.com/Pablo-Caballero-Maria/piano/wiki/Preguntas-frecuentes) | dudas habituales y solución de problemas |

La **[memoria del proyecto](docs/memoria/memoria.pdf)** (PDF) resume el diseño con sus diagramas.

## Pruebas y calidad

Cada *push* y cada *pull request* pasan por [GitHub Actions](https://github.com/Pablo-Caballero-Maria/piano/actions):

```mermaid
flowchart LR
    P(["push / PR"]) --> PY["Python<br/>Ruff · ty · pytest + cobertura<br/>(MongoDB real, broker amqtt)"]
    P --> W["Web<br/>tsc · ESLint · Prettier<br/>Vitest + cobertura · next build"]
    W --> E["Extremo a extremo<br/>Playwright en Chrome<br/>contra fog demo"]
    P --> C["CodeQL<br/>Python · TS · workflows"]
    PY & W & E --> BD["Insignias de cobertura<br/>(solo main)"]
```

| Conjunto | Tests | Qué cubren | Dónde |
| --- | ---: | --- | --- |
| pytest | 124 | el núcleo compartido; las cuentas y sesiones de Better Auth y su API de cuentas; la aplicación del PC de extremo a extremo (REST y WebSocket con el código real del almacén de la placa); el arranque de Better Auth y el reenvío a él; las actualizaciones, contra repositorios de git temporales; una prueba de integración MQTT con un broker real; el repositorio de Atlas contra un MongoDB real | `tests/` |
| …en la placa | 18 de los 124 | escritos para MicroPython: pytest los ejecuta en el PC y la placa los ejecuta sobre sí misma antes de instalar una actualización | `tests/board/` |
| Vitest | 155 | la lógica de la web, los servicios, el motor del Studio, el *Web Worker*, los componentes, el tema y el *service worker*; el servidor de Better Auth: sus flujos, el adaptador, el almacén y unas claves que coinciden con las de Python | `web/tests/` |
| Playwright | 9 | varios móviles en una clase, en Chrome, contra la aplicación del PC con una placa simulada y Better Auth real; componer y guardar en el Studio; que la página del aula solo hable con el PC; abrir y tocar sin conexión; las cabeceras de seguridad; el tema | `web/e2e/` |

> [!TIP]
> Los PC de los profesores no se fían de la integración continua: cada hora prueban el commit más reciente con
> sus propios tests (pytest y, para la web, `npm ci`, Vitest y la compilación) en un *worktree* de git aparte, y
> solo cambian a él si todo pasa (`fog/updater.py`).

También hay análisis de seguridad con CodeQL ([codeql.yml](.github/workflows/codeql.yml)), Dependabot para uv,
npm y las Actions ([dependabot.yml](.github/dependabot.yml)) y escaneo de secretos con protección al hacer *push*.

## Seguridad

- **En tránsito**: HTTPS y WSS (Let's Encrypt) para los móviles; MQTT con TLS para la placa (con el certificado
  comprobado, usuarios de Mosquitto y ACL de temas por placa); TLS hacia Atlas, Ably, GitHub y DuckDNS.
- **En reposo**: cada registro de una placa o de Atlas va sellado con AES-256-GCM (`pianocore/crypto.py`) y
  ligado a su clave. Los nombres de usuario se guardan como hash con clave y las sesiones, bajo un hash de su
  token. En claro solo quedan los identificadores, el dueño (como hash), si es pública y la fecha del cambio,
  porque las consultas los necesitan.
- **Contraseñas**: PBKDF2 en el navegador y SHA-256 con sal en Better Auth. **Sesiones** de Better Auth (30 días,
  renovadas cada día), guardadas por el servidor que las creó; la API de Python comprueba la firma del token.
  Better Auth limita los intentos de entrada por móvil.
- **Secretos** solo en `.env` (PC) y en la configuración de Vercel. Las actualizaciones de la placa se verifican
  (TLS, hashes de git y tests).
- **Cabeceras de seguridad** en cada respuesta, desde una sola definición (`web/src/lib/site-security.ts`): una
  *Content Security Policy*, HSTS por internet, `nosniff`, `X-Frame-Options`, `Referrer-Policy`,
  `Cross-Origin-Opener-Policy` y una `Permissions-Policy` que no concede nada. **zod** valida lo que recibe la
  página sin usar `eval`.
- Por internet, **Vercel Firewall**: mitigación de DDoS, una regla que registra a los escáneres y las reglas
  *Bot Protection* y *AI Bots* (en modo registro).

Los detalles están en [Seguridad y sincronización](https://github.com/Pablo-Caballero-Maria/piano/wiki/Seguridad-y-sincronización).
Los problemas de seguridad se comunican en privado, como explica [SECURITY.md](SECURITY.md).

## Desarrollo

```sh
uv run pytest -q                     # Python: núcleo, PC, código de la placa (en CPython) e integración
uv run pytest --cov                  # lo mismo, con cobertura (htmlcov/ con --cov-report=html)
uv run ruff format . && uv run ruff check .
uv run ty check                      # tipos (ty 1.1; Python 3.12, sin el código MicroPython)
PIANO_TEST_MONGODB_URI=… uv run pytest tests/core/test_mongo.py   # contra un MongoDB real (base desechable)

cd web                               # la web (detalles en web/README.md); `uv run --group web`
npm ci                               #   delante de npm si este PC no tiene Node.js ≥ 22.12
npm run dev                          # recarga en caliente en :3000, con `uv run python -m fog demo` en marcha
npm run check                        # TypeScript, ESLint, Prettier y Vitest
npm run test:coverage                # Vitest con cobertura (web/coverage/)
npm run build && npm run test:e2e    # la web estática y luego Playwright en Chrome contra fog demo
```

Más detalles (convenciones, tipos y versiones) en [Desarrollo y pruebas](https://github.com/Pablo-Caballero-Maria/piano/wiki/Desarrollo-y-pruebas).

## Solución de problemas

- **La página no carga en un móvil**: ¿está conectado al router del aula? ¿El nombre DuckDNS del aula apunta
  allí al PC (`uv run python -m fog check` muestra la IP local)? ¿Está nginx en marcha (`systemctl status nginx`)?
- **"board offline"**: ¿se oye el pitido Sol6-Do7 de la placa? `uv run tools/board.py log` muestra lo que hace
  (WiFi, hora, errores de MQTT); `journalctl -u mosquitto`, lo que ve el broker.
- **La placa no entra en la WiFi** (su log dice por qué): necesita una red de **2,4 GHz** que solo pida
  contraseña (WPA2, no eduroam). Las zonas WiFi de los móviles suelen usar 5 GHz o admitir pocos dispositivos.

Más casos en [Preguntas frecuentes](https://github.com/Pablo-Caballero-Maria/piano/wiki/Preguntas-frecuentes).

## Contribuir

- Abre una *issue* con una plantilla: [error](https://github.com/Pablo-Caballero-Maria/piano/issues/new?template=bug_report.yml),
  [idea](https://github.com/Pablo-Caballero-Maria/piano/issues/new?template=feature_request.yml) o
  [problema del aula o del hardware](https://github.com/Pablo-Caballero-Maria/piano/issues/new?template=classroom_problem.yml).
- Las *pull requests* siguen la [plantilla](.github/pull_request_template.md) y tienen que pasar la integración
  continua. Ojo: `main` es lo que instala el PC de cada profesora.
- Se espera que todos sigan el [código de conducta](CODE_OF_CONDUCT.md).

## Cómo citarlo

Con los metadatos de [CITATION.cff](CITATION.cff) (el botón *Cite this repository* de GitHub).

<details>
<summary>BibTeX</summary>

```bibtex
@software{caballero_maria_narvaez_useche_piano_esp32_2026,
  author  = {Caballero María, Pablo and Narváez Useche, Cristian Camilo},
  title   = {Piano ESP32: clases de piano con un buzzer ESP32, un nodo fog y clases en directo},
  year    = {2026},
  version = {1.3.0},
  note    = {Proyecto de la asignatura Internet de las Cosas, Máster en Inteligencia Computacional e Internet de las Cosas, Universidad de Córdoba},
  url     = {https://github.com/Pablo-Caballero-Maria/piano},
  license = {MIT}
}
```

</details>

## Licencia

[MIT](LICENSE).
