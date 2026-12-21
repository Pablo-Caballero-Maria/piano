# Política de seguridad

## Versiones con soporte

| Versión | Soporte |
| --- | :---: |
| 1.3.x (la última, `main`) | ✅ |
| < 1.3.0 | ❌ |

Solo la última versión de `main` recibe correcciones: los PC de los profesores se actualizan solos desde ella.

## Cómo comunicar una vulnerabilidad

> [!IMPORTANT]
> Por favor, **no abras una *issue* pública** para un problema de seguridad.

Comunícalo en privado a través de GitHub: **[Report a vulnerability](https://github.com/Pablo-Caballero-Maria/piano/security/advisories/new)**
(*Security* → *Advisories* → *Report a vulnerability*). Incluye:

1. qué está afectado (fichero, ruta de la API, tema MQTT, módulo del firmware…) y la versión o el commit;
2. cómo reproducirlo, paso a paso;
3. el impacto que esperas (qué podría leer, cambiar o romper un atacante);
4. una corrección o mitigación, si se te ocurre alguna.

Responderemos al aviso en un plazo de **7 días**, te mantendremos al tanto mientras lo arreglamos y te
mencionaremos en el aviso de seguridad y en el [historial de cambios](CHANGELOG.md), salvo que prefieras quedar en
el anonimato.

## Alcance

- El cifrado de los registros guardados (AES-256-GCM, con claves derivadas con HKDF) y los tokens de sesión.
- La autenticación (claves PBKDF2, sesiones de Better Auth firmadas con HMAC) y cualquier cosa que permita a una
  cuenta leer o cambiar las melodías de otra.
- MQTT: las ACL del broker y el TLS entre el PC de la profesora y las placas.
- El camino de las actualizaciones (GitHub → PC de la profesora → placa) y la vuelta atrás de la placa.
- Secretos expuestos en el repositorio (`PIANO_DATA_KEY`, `MONGODB_URI`, `ABLY_API_KEY`, tokens de DuckDNS).
  `.env` no debe subirse nunca.

Fuera del alcance: errores en el flujo de la lección o en el Studio que no afecten a la seguridad (abre una
*issue* normal).

## Lo que ya hace el repositorio

- **Escaneo de secretos** con protección al hacer *push*, que bloquea un commit que contenga un token conocido.
- Alertas y actualizaciones de seguridad de **Dependabot** para las dependencias de Python (uv) y npm y para las
  GitHub Actions, además de actualizaciones de versión semanales.
- Análisis de **CodeQL** del código Python, TypeScript y de los workflows en cada *push*, cada *pull request* y
  cada semana.
