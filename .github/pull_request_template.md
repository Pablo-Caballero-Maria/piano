## Qué y por qué

<!-- ¿Qué cambia y por qué? Enlaza la issue que cierra: "Closes #123". -->

## Tipo de cambio

- [ ] Corrección de un error
- [ ] Funcionalidad nueva
- [ ] Refactorización (sin cambios de comportamiento)
- [ ] Documentación
- [ ] Dependencias o integración continua

## Cómo se ha probado

<!-- Tests añadidos o actualizados, y lo que se haya comprobado a mano (en la placa, en una clase real…). -->

## Lista de comprobación

- [ ] `uv run ruff check .` y `uv run ruff format --check .`
- [ ] `uv run ty check`
- [ ] `uv run pytest --cov`
- [ ] `npm run check` en `web/` (tipos, lint, formato y Vitest)
- [ ] `npm run build` en `web/`
- [ ] `npm run test:e2e` en `web/` (Playwright, después de compilar)
- [ ] El README, la wiki y el [CHANGELOG.md](../blob/main/CHANGELOG.md) (en *Sin publicar*) están actualizados si hace falta
- [ ] No hay secretos en el diff (`.env`, claves, tokens)

## Capturas

<!-- Para cambios en la web: antes / después. -->
