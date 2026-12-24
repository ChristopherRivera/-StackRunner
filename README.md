<p align="center">
  <img src="logo.png" alt="StackRunner Logo" width="120" />
</p>

<h1 align="center">StackRunner</h1>

<p align="center">
  <strong>Visual multi-folder project runner for VS Code, Antigravity, Cursor, Windsurf & VSCodium.</strong><br/>
  Administra múltiples proyectos y subcarpetas (<code>backend/</code>, <code>frontend/</code>, microservicios) con comandos <code>install</code>, <code>dev</code>, <code>build</code>, <code>test</code> y <code>start</code> guardados en <code>stack-runner.json</code>.
</p>

---

---

## ✨ Características Principales

- **Vista de múltiples proyectos**: Muestra automáticamente todos los proyectos abiertos en tu workspace y permite agregar carpetas adicionales del disco (`+ Proyecto`).
- **Explorador visual de carpetas**: Bucea dentro de cualquier proyecto para elegir la subcarpeta exacta de cada servicio (`backend`, `frontend`, `services/api`, etc.).
- **Detección automática de stack y comandos sugeridos**:
  - **PHP / Laravel** (`artisan`) ➔ `php artisan serve`, `php artisan test`
  - **Node / React / Vite** (`package.json`) ➔ lee tus scripts reales (`npm run dev`, `npm test`, `npm run preview`)
  - **Python / Django** (`manage.py`) ➔ `python manage.py runserver`, `python manage.py test`
  - **Python / FastAPI** (`requirements.txt` / `pyproject.toml`) ➔ `uvicorn main:app --reload`, `pytest`
  - **Python Genérico**, **Go**, **Rust** y **Personalizado**
- **Personalización total**: Edita libremente los comandos `dev`, `test` y `start` de cada subproyecto.
- **Ejecución en terminales dedicadas**: Lanza un servicio individual, todos los de un proyecto o todos los del workspace en un clic, con indicador `● Running` en tiempo real y botón `⏹ Stop`.
- **Auto-Run al abrir**: Opcionalmente ejecuta automáticamente tus servicios (`dev`, `test` o `start`) al abrir el proyecto.
- **Diseño 100% responsive**: Se adapta tanto a la barra lateral angosta como a una pestaña completa (`⤢`) respetando el tema Light/Dark de tu editor.

---

## 📄 Formato de `stack-runner.json`

Se crea automáticamente en la raíz del proyecto (listo para subir a GitHub):

```json
{
  "project": "MI_PROYECTO",
  "autoRunMode": "none",
  "projects": [
    {
      "id": "backend",
      "name": "Backend (Laravel)",
      "folder": "backend",
      "language": "laravel",
      "commands": {
        "dev": "php artisan serve --host=0.0.0.0 --port=8009",
        "test": "php artisan test",
        "start": "php artisan serve --host=0.0.0.0 --port=8009"
      },
      "autoRun": true
    },
    {
      "id": "frontend",
      "name": "Frontend (React + Vite)",
      "folder": "frontend",
      "language": "node",
      "commands": {
        "dev": "npm run dev",
        "test": "npm run build",
        "start": "npm run preview"
      },
      "autoRun": true
    }
  ]
}
```

---

## 🚀 Instalación

### Desde archivo `.vsix` (VS Code / Antigravity / Cursor)
1. Descarga el archivo `.vsix` desde **Releases** (o empaquétalo localmente).
2. Abre el panel de **Extensiones** (`Ctrl+Shift+X`).
3. Haz clic en el menú `...` (arriba a la derecha) ➔ **Install from VSIX...**.
4. Selecciona `stack-runner-x.y.z.vsix`.

### Empaquetar desde código fuente
```bash
npm install -g @vscode/vsce
vsce package
```

---

## 🌐 Publicación en GitHub, VS Code Marketplace y Open VSX

Consulta la guía paso a paso en `PUBLISHING.md` dentro del repositorio para publicar tu extensión tanto en el **Visual Studio Marketplace** (VS Code) como en **Open VSX Registry** (Antigravity, VSCodium, Cursor).

---

## 👤 Autor y Soporte

- **Autor**: Christopher Rivera ([github.com/ChristopherRivera](https://github.com/ChristopherRivera))
- **Repositorio**: [github.com/ChristopherRivera/-StackRunner](https://github.com/ChristopherRivera/-StackRunner)
- **Reportar bugs o sugerencias**: [GitHub Issues](https://github.com/ChristopherRivera/-StackRunner/issues)

---

## 📝 Licencia

MIT © 2026 Christopher Rivera
