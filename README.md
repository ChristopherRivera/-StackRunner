<p align="center">
  <img src="logo.png" alt="StackRunner Logo" width="120" />
</p>

<h1 align="center">StackRunner</h1>

<p align="center">
  <strong>Visual multi-folder project runner for VS Code, Antigravity, Cursor, Windsurf & VSCodium.</strong><br/>
  Manage multiple projects and subfolders (<code>backend/</code>, <code>frontend/</code>, microservices, monorepos) and run <code>install</code>, <code>dev</code>, <code>build</code>, <code>test</code>, and <code>start</code> commands from a portable <code>stack-runner.json</code>.
</p>

<p align="center">
  <a href="https://github.com/ChristopherRivera/-StackRunner/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <a href="https://github.com/ChristopherRivera/-StackRunner/issues"><img src="https://img.shields.io/github/issues/ChristopherRivera/-StackRunner" alt="GitHub Issues" /></a>
  <a href="https://github.com/ChristopherRivera/-StackRunner/blob/main/README.es.md">🇪🇸 Leer en Español</a>
</p>

---

## ✨ Key Features

- **Multi-Project Dashboard**: Automatically displays every project open in your workspace and lets you add extra project folders from disk (`+ Proyecto`).
- **Interactive Folder Browser**: Navigate inside any project directory to pick the exact subfolder for each service (`backend`, `frontend`, `services/api`, etc.).
- **Auto Stack Detection & Smart Command Presets**:
  - **PHP / Laravel** (`artisan`) ➔ `composer install`, `php artisan serve`, `php artisan optimize`, `php artisan test`
  - **Node / React / Vite** (`package.json`) ➔ detects your actual scripts (`npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run preview`)
  - **Python / Django** (`manage.py`) ➔ `pip install -r requirements.txt`, `python manage.py runserver`, `python manage.py test`
  - **Python / FastAPI** (`requirements.txt` / `pyproject.toml`) ➔ `uvicorn main:app --reload`, `pytest`
  - **Python**, **Go**, **Rust**, and **Custom** stacks
- **Full Customization**: Edit `install`, `dev`, `build`, `test`, and `start` commands freely — or add any custom command key (e.g., `migrate`, `lint`, `seed`) in `stack-runner.json` and it appears automatically in the UI.
- **Dedicated Terminals**: Run a single service, an entire project, or your whole workspace in one click with live `● Running` status and `⏹ Stop` controls.
- **Optional Auto-Run on Open**: Automatically launch selected services (`dev`, `test`, or `start`) when opening a project.
- **Responsive UI**: Works cleanly in both narrow sidebars and full-tab dashboard view (`⤢`), adapting to your editor's Light/Dark theme.
- **Zero Runtime Dependencies**: Lightweight (~30 KB) and fast startup.

---

## 📄 `stack-runner.json` Format

Stored in your project root so you can commit it to GitHub and share the exact setup with your team (also backwards-compatible with `multi-runner.json`):

```json
{
  "project": "MY_APP",
  "autoRunMode": "none",
  "projects": [
    {
      "id": "backend",
      "name": "Backend (Laravel)",
      "folder": "backend",
      "language": "laravel",
      "commands": {
        "install": "composer install",
        "dev": "php artisan serve --host=0.0.0.0 --port=8009",
        "build": "php artisan optimize",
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
        "install": "npm install",
        "dev": "npm run dev",
        "build": "npm run build",
        "test": "npm test",
        "start": "npm run preview"
      },
      "autoRun": true
    }
  ]
}
```

---

## 🚀 Installation

### From `.vsix` (VS Code / Antigravity / Cursor / VSCodium)
1. Download `stack-runner-x.y.z.vsix` from **GitHub Releases** (or package it locally).
2. Open the **Extensions** view (`Ctrl+Shift+X`).
3. Click the `...` menu (top right) ➔ **Install from VSIX...**.
4. Select `stack-runner-x.y.z.vsix`.

### Package from Source
```bash
npm install -g @vscode/vsce
vsce package
```

---

## 👤 Author & Support

- **Author**: Christopher Rivera ([github.com/ChristopherRivera](https://github.com/ChristopherRivera))
- **Repository**: [github.com/ChristopherRivera/-StackRunner](https://github.com/ChristopherRivera/-StackRunner)
- **Bug Reports & Feature Requests**: [GitHub Issues](https://github.com/ChristopherRivera/-StackRunner/issues)

---

## 📝 License

MIT © 2026 Christopher Rivera
