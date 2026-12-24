# Changelog

Todos los cambios relevantes de **Multi-Folder Project Runner** se documentan en este archivo.

## [1.3.1] - 2026-12-24
### Corregido
- Solucionado el solapamiento del prompt en Windows PowerShell (`PSReadLine`) al iniciar terminales nuevas: ahora espera a **Shell Integration** (`executeCommand`) o a que PowerShell termine de inicializar su prompt antes de enviar el comando, además de evitar doble lanzamiento accidental (`launchingKeys`).

## [1.3.0] - 2026-12-24
### Agregado
- Comandos base completos: **`install`**, **`dev`**, **`build`**, **`test`** y **`start`** con sugerencias automáticas por lenguaje/stack.
- Soporte para comandos extra personalizados dentro de `commands` en `multi-runner.json` (ej. `migrate`, `lint`, `seed`), renderizados automáticamente en la interfaz.
- Botones rápidos de proyecto para `Dev`, `Build`, `Test`, `Start` e `Install`.

## [1.2.1] - 2026-12-24
### Mejorado
- Interfaz Webview 100% responsive con Flexbox y CSS Container Queries (`@container`) para barras laterales angostas y pestaña completa.
- Separación visual en dos filas para nombre del subproyecto, estado `Running` y badges de carpeta/stack.
- Documentación completa para GitHub, Visual Studio Marketplace y Open VSX Registry (`LICENSE`, `CHANGELOG.md`, `README.md`, `PUBLISHING.md`).

## [1.2.0] - 2026-12-24
### Agregado
- Interfaz visual Webview en la barra lateral y en pestaña completa (`Abrir Panel Completo`).
- Explorador interactivo de carpetas para navegar subdirectorios y elegir la carpeta de cada servicio.
- Soporte para agregar proyectos externos al workspace y recordarlos en el plugin.
- Detección automática de stack al elegir carpeta con sugerencias personalizables de comandos `dev`, `test` y `start`.

## [1.1.0] - 2026-12-24
### Agregado
- Estándar portable `multi-runner.json` en la raíz del proyecto (listo para versionar en GitHub).
- Soporte para workspaces multi-root (múltiples repositorios abiertos simultáneamente).

## [1.0.0] - 2026-12-24
### Agregado
- Lanzamiento inicial con soporte de comandos `dev`, `test` y `start` por subcarpeta, auto-detección de lenguajes y ejecución automática opcional al abrir (`autoRunMode`).
