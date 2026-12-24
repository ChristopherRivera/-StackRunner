function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

function getWebviewHtml(webview, presets) {
  const nonce = getNonce();
  const presetsJson = JSON.stringify(presets).replace(/</g, '\\u003c');

  return /* html */ `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>StackRunner</title>
  <style>
    :root {
      --bg: var(--vscode-editor-background);
      --panel: var(--vscode-sideBar-background, var(--vscode-editor-background));
      --card: var(--vscode-editorWidget-background, rgba(128,128,128,0.08));
      --border: var(--vscode-panel-border, rgba(128,128,128,0.25));
      --fg: var(--vscode-foreground);
      --muted: var(--vscode-descriptionForeground);
      --accent: var(--vscode-button-background);
      --accent-hover: var(--vscode-button-hoverBackground);
      --accent-fg: var(--vscode-button-foreground);
      --sec-bg: var(--vscode-button-secondaryBackground);
      --sec-fg: var(--vscode-button-secondaryForeground);
      --input-bg: var(--vscode-input-background);
      --input-fg: var(--vscode-input-foreground);
      --input-border: var(--vscode-input-border, rgba(128,128,128,0.35));
      --ok: #22c55e;
      --warn: #f59e0b;
      --err: #ef4444;
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 10px;
      font-family: var(--vscode-font-family, system-ui, sans-serif);
      font-size: 12.5px;
      color: var(--fg);
      background: var(--bg);
      container-type: inline-size;
    }

    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border);
    }
    .topbar h2 {
      margin: 0;
      font-size: 13.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .actions-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
    }

    button {
      border: 1px solid transparent;
      border-radius: 6px;
      padding: 5px 9px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      background: var(--sec-bg);
      color: var(--sec-fg);
      transition: opacity 0.15s, filter 0.15s;
      flex-shrink: 0;
    }
    button:hover { filter: brightness(1.1); }
    button.primary {
      background: var(--accent);
      color: var(--accent-fg);
    }
    button.danger {
      background: rgba(239, 68, 68, 0.16);
      color: var(--err);
      border-color: rgba(239, 68, 68, 0.35);
    }
    button.success {
      background: rgba(34, 197, 94, 0.16);
      color: var(--ok);
      border-color: rgba(34, 197, 94, 0.35);
    }
    button.sm { padding: 3px 7px; font-size: 11px; }

    .project-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px;
      margin-bottom: 12px;
      container-type: inline-size;
    }
    .project-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .project-meta {
      flex: 1;
      min-width: 140px;
    }
    .project-title {
      font-size: 13px;
      font-weight: 700;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      word-break: break-word;
    }
    .project-path {
      font-size: 10.5px;
      color: var(--muted);
      font-family: var(--vscode-editor-font-family, monospace);
      word-break: break-all;
      margin-top: 2px;
    }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-bottom: 10px;
    }
    .toolbar select {
      max-width: 100%;
    }

    select, input[type="text"] {
      background: var(--input-bg);
      color: var(--input-fg);
      border: 1px solid var(--input-border);
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 11.5px;
      font-family: inherit;
    }
    input.mono {
      font-family: var(--vscode-editor-font-family, monospace);
    }

    .service-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .service-item {
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 10px;
      background: var(--bg);
      min-width: 0;
    }
    .service-top {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .service-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
      min-width: 140px;
    }
    .service-title-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-weight: 700;
      font-size: 12.5px;
      line-height: 1.3;
      word-break: break-word;
    }
    .service-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 1px 6px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      border: 1px solid var(--border);
      color: var(--muted);
      max-width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .badge.running {
      background: rgba(34, 197, 94, 0.16);
      color: var(--ok);
      border-color: rgba(34, 197, 94, 0.4);
    }
    .cmd-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-top: 4px;
    }
    .cmd-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 4px 6px;
      border-radius: 5px;
      background: var(--card);
      font-size: 11px;
      min-width: 0;
    }
    .cmd-tag {
      min-width: 48px;
      flex-shrink: 0;
      text-transform: uppercase;
      font-size: 10px;
      font-weight: 700;
      color: var(--fg);
    }
    .cmd-code {
      font-family: var(--vscode-editor-font-family, monospace);
      color: var(--muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
    }

    @container (max-width: 310px) {
      .service-top {
        flex-direction: column;
        align-items: stretch;
      }
      .service-top .actions-row {
        width: 100%;
        justify-content: flex-start;
      }
      .toolbar select {
        width: 100%;
      }
    }

    /* Modal / Editor de Subproyecto con Explorador de Carpetas */
    .editor-box {
      border: 1px solid var(--accent);
      border-radius: 10px;
      padding: 12px;
      margin-bottom: 14px;
      background: var(--card);
    }
    .editor-title {
      font-size: 13px;
      font-weight: 700;
      margin: 0 0 10px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .field {
      margin-bottom: 9px;
    }
    .field label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: var(--muted);
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .field input[type="text"], .field select {
      width: 100%;
    }

    .browser-box {
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg);
      overflow: hidden;
    }
    .browser-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 6px 8px;
      border-bottom: 1px solid var(--border);
      background: var(--card);
      font-size: 11px;
      font-family: var(--vscode-editor-font-family, monospace);
    }
    .browser-list {
      max-height: 150px;
      overflow-y: auto;
      padding: 4px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .folder-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 8px;
      border-radius: 5px;
      cursor: pointer;
      font-size: 11.5px;
    }
    .folder-row:hover {
      background: var(--card);
    }
    .folder-row.selected {
      background: rgba(59, 130, 246, 0.18);
      border: 1px solid rgba(59, 130, 246, 0.45);
    }
    .empty {
      color: var(--muted);
      font-size: 11.5px;
      padding: 10px;
      text-align: center;
      border: 1px dashed var(--border);
      border-radius: 8px;
    }
    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      margin-top: 6px;
    }
  </style>
</head>
<body>
  <div class="topbar">
    <h2>🐾 StackRunner</h2>
    <div class="actions-row">
      <button class="primary sm" id="btnAddProject">+ Proyecto</button>
      <button class="sm" id="btnRunAllDev">▶ Todo Dev</button>
      <button class="danger sm" id="btnStopAll">⏹ Detener</button>
    </div>
  </div>

  <div id="editorContainer"></div>
  <div id="projectsContainer"></div>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const PRESETS = ${presetsJson};

    let state = {
      workspaces: [],
      runningKeys: [],
    };

    let editor = null; // { rootPath, projectName, editingId, browseRelPath, folders, selectedFolder, language, name, dev, test, start, autoRun, detectedLang }

    function post(type, payload) {
      vscode.postMessage({ type, ...payload });
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    document.getElementById('btnAddProject').addEventListener('click', () => post('addProjectFolder'));
    document.getElementById('btnRunAllDev').addEventListener('click', () => post('runAll', { mode: 'dev' }));
    document.getElementById('btnStopAll').addEventListener('click', () => post('stopAll'));

    function openEditor(rootPath, projectName, existingService) {
      const startFolder = existingService ? existingService.folder : '.';
      const existingCmds = existingService?.commands || {};
      const extraCommands = {};
      Object.entries(existingCmds).forEach(([k, v]) => {
        if (!['install', 'dev', 'build', 'test', 'start'].includes(k)) {
          extraCommands[k] = v;
        }
      });
      editor = {
        rootPath,
        projectName,
        editingId: existingService ? existingService.id : null,
        browseRelPath: startFolder === '.' ? '' : startFolder,
        folders: [],
        selectedFolder: startFolder,
        language: existingService ? existingService.language : 'custom',
        name: existingService ? existingService.name : '',
        install: existingCmds.install || '',
        dev: existingCmds.dev || '',
        build: existingCmds.build || '',
        test: existingCmds.test || '',
        start: existingCmds.start || '',
        extraCommands,
        autoRun: existingService ? existingService.autoRun !== false : true,
        detectedLang: null,
      };
      post('browseFolder', { rootPath, relPath: editor.browseRelPath, detect: !existingService });
      renderEditor();
    }

    function closeEditor() {
      editor = null;
      renderEditor();
    }

    function renderEditor() {
      const el = document.getElementById('editorContainer');
      if (!editor) {
        el.innerHTML = '';
        return;
      }

      const breadcrumb = editor.browseRelPath ? editor.projectName + '/' + editor.browseRelPath : editor.projectName + ' (raíz)';
      const langOptions = Object.entries(PRESETS)
        .map(([key, val]) => {
          const sel = editor.language === key ? 'selected' : '';
          const det = editor.detectedLang === key ? ' (Detectado)' : '';
          return '<option value="' + key + '" ' + sel + '>' + escapeHtml(val.label + det) + '</option>';
        })
        .join('');

      const folderRows = editor.folders.length === 0
        ? '<div style="padding:8px;color:var(--muted);font-size:11px;">No hay subcarpetas aquí. Puedes seleccionar esta carpeta.</div>'
        : editor.folders
            .map((f) => {
              const rel = editor.browseRelPath ? editor.browseRelPath + '/' + f : f;
              const isSel = editor.selectedFolder === rel;
              return (
                '<div class="folder-row ' + (isSel ? 'selected' : '') + '">' +
                  '<span class="js-enter-folder" data-rel="' + escapeHtml(rel) + '" style="flex:1;">📁 ' + escapeHtml(f) + '</span>' +
                  '<button class="sm js-pick-folder" data-rel="' + escapeHtml(rel) + '">Elegir</button>' +
                '</div>'
              );
            })
            .join('');

      el.innerHTML =
        '<div class="editor-box">' +
          '<div class="editor-title">' +
            '<span>' + (editor.editingId ? '✏️ Editar Subproyecto' : '➕ Configurar Subproyecto') + ' en ' + escapeHtml(editor.projectName) + '</span>' +
            '<button class="sm" id="edClose">✕</button>' +
          '</div>' +

          '<div class="field">' +
            '<label>1. Bucear y seleccionar carpeta</label>' +
            '<div class="browser-box">' +
              '<div class="browser-head">' +
                '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📂 ' + escapeHtml(breadcrumb) + '</span>' +
                '<div style="display:flex;gap:4px;">' +
                  (editor.browseRelPath ? '<button class="sm" id="edGoUp">⬆ Subir</button>' : '') +
                  '<button class="sm primary" id="edUseCurrent">Usar esta carpeta</button>' +
                '</div>' +
              '</div>' +
              '<div class="browser-list">' + folderRows + '</div>' +
            '</div>' +
            '<div style="margin-top:5px;font-size:11px;color:var(--muted);">Carpeta seleccionada: <strong style="color:var(--fg);">' + escapeHtml(editor.selectedFolder) + '</strong></div>' +
          '</div>' +

          '<div class="field">' +
            '<label>2. Lenguaje / Stack (sugiere comandos)</label>' +
            '<div style="display:flex;gap:6px;">' +
              '<select id="edLang" style="flex:1;">' + langOptions + '</select>' +
              '<button class="sm" id="edApplyPreset" title="Rellenar con comandos sugeridos">✨ Sugerir</button>' +
            '</div>' +
          '</div>' +

          '<div class="field">' +
            '<label>3. Nombre del subproyecto</label>' +
            '<input type="text" id="edName" value="' + escapeHtml(editor.name) + '" placeholder="Ej. Backend (Laravel)" />' +
          '</div>' +

          '<div class="field">' +
            '<label>Comando INSTALL (Dependencias)</label>' +
            '<input type="text" class="mono" id="edInstall" value="' + escapeHtml(editor.install) + '" placeholder="Ej. npm install  o  composer install" />' +
          '</div>' +

          '<div class="field">' +
            '<label>Comando DEV</label>' +
            '<input type="text" class="mono" id="edDev" value="' + escapeHtml(editor.dev) + '" placeholder="Ej. php artisan serve --host=0.0.0.0 --port=8009" />' +
          '</div>' +

          '<div class="field">' +
            '<label>Comando BUILD (Compilación)</label>' +
            '<input type="text" class="mono" id="edBuild" value="' + escapeHtml(editor.build) + '" placeholder="Ej. npm run build  o  php artisan optimize" />' +
          '</div>' +

          '<div class="field">' +
            '<label>Comando TEST</label>' +
            '<input type="text" class="mono" id="edTest" value="' + escapeHtml(editor.test) + '" placeholder="Ej. php artisan test" />' +
          '</div>' +

          '<div class="field">' +
            '<label>Comando START (Producción local)</label>' +
            '<input type="text" class="mono" id="edStart" value="' + escapeHtml(editor.start) + '" placeholder="Ej. npm run preview" />' +
          '</div>' +

          '<label class="checkbox-row">' +
            '<input type="checkbox" id="edAutoRun" ' + (editor.autoRun ? 'checked' : '') + ' />' +
            'Incluir en Auto-Run del proyecto' +
          '</label>' +

          '<div style="display:flex;justify-content:flex-end;gap:6px;margin-top:12px;">' +
            '<button id="edCancel">Cancelar</button>' +
            '<button class="primary" id="edSave">💾 Guardar en stack-runner.json</button>' +
          '</div>' +
        '</div>';

      document.getElementById('edClose').addEventListener('click', closeEditor);
      document.getElementById('edCancel').addEventListener('click', closeEditor);

      const upBtn = document.getElementById('edGoUp');
      if (upBtn) {
        upBtn.addEventListener('click', () => {
          const parts = editor.browseRelPath.split('/').filter(Boolean);
          parts.pop();
          editor.browseRelPath = parts.join('/');
          post('browseFolder', { rootPath: editor.rootPath, relPath: editor.browseRelPath, detect: false });
        });
      }

      document.getElementById('edUseCurrent').addEventListener('click', () => {
        editor.selectedFolder = editor.browseRelPath || '.';
        if (!editor.name) {
          editor.name = editor.selectedFolder === '.' ? editor.projectName : editor.selectedFolder.split('/').pop();
        }
        post('detectFolder', { rootPath: editor.rootPath, relPath: editor.selectedFolder });
        renderEditor();
      });

      el.querySelectorAll('.js-enter-folder').forEach((node) => {
        node.addEventListener('click', () => {
          editor.browseRelPath = node.getAttribute('data-rel');
          post('browseFolder', { rootPath: editor.rootPath, relPath: editor.browseRelPath, detect: false });
        });
      });

      el.querySelectorAll('.js-pick-folder').forEach((node) => {
        node.addEventListener('click', () => {
          const rel = node.getAttribute('data-rel');
          editor.selectedFolder = rel;
          if (!editor.editingId) {
            editor.name = rel.split('/').pop();
          }
          post('detectFolder', { rootPath: editor.rootPath, relPath: rel });
          renderEditor();
        });
      });

      document.getElementById('edLang').addEventListener('change', (e) => {
        editor.language = e.target.value;
        const p = PRESETS[editor.language];
        if (p) {
          editor.install = p.commands.install || '';
          editor.dev = p.commands.dev || '';
          editor.build = p.commands.build || '';
          editor.test = p.commands.test || '';
          editor.start = p.commands.start || '';
        }
        renderEditor();
      });

      document.getElementById('edApplyPreset').addEventListener('click', () => {
        const p = PRESETS[editor.language];
        if (p) {
          editor.install = p.commands.install || '';
          editor.dev = p.commands.dev || '';
          editor.build = p.commands.build || '';
          editor.test = p.commands.test || '';
          editor.start = p.commands.start || '';
          renderEditor();
        }
      });

      document.getElementById('edName').addEventListener('input', (e) => (editor.name = e.target.value));
      document.getElementById('edInstall').addEventListener('input', (e) => (editor.install = e.target.value));
      document.getElementById('edDev').addEventListener('input', (e) => (editor.dev = e.target.value));
      document.getElementById('edBuild').addEventListener('input', (e) => (editor.build = e.target.value));
      document.getElementById('edTest').addEventListener('input', (e) => (editor.test = e.target.value));
      document.getElementById('edStart').addEventListener('input', (e) => (editor.start = e.target.value));
      document.getElementById('edAutoRun').addEventListener('change', (e) => (editor.autoRun = e.target.checked));

      document.getElementById('edSave').addEventListener('click', () => {
        const finalName = (editor.name || '').trim() || (editor.selectedFolder === '.' ? editor.projectName : editor.selectedFolder);
        post('saveService', {
          rootPath: editor.rootPath,
          service: {
            id: editor.editingId || (editor.selectedFolder.replace(/[^a-zA-Z0-9_-]/g, '_') + '_' + Date.now()),
            name: finalName,
            folder: editor.selectedFolder || '.',
            language: editor.language,
            commands: {
              install: (editor.install || '').trim(),
              dev: (editor.dev || '').trim(),
              build: (editor.build || '').trim(),
              test: (editor.test || '').trim(),
              start: (editor.start || '').trim(),
              ...(editor.extraCommands || {}),
            },
            autoRun: Boolean(editor.autoRun),
          },
        });
        closeEditor();
      });
    }

    function renderProjects() {
      const container = document.getElementById('projectsContainer');
      if (!state.workspaces || state.workspaces.length === 0) {
        container.innerHTML =
          '<div class="empty">' +
            '<p>No hay proyectos detectados aún.</p>' +
            '<button class="primary" id="emptyAddBtn">+ Agregar carpeta de proyecto</button>' +
          '</div>';
        const btn = document.getElementById('emptyAddBtn');
        if (btn) btn.addEventListener('click', () => post('addProjectFolder'));
        return;
      }

      const runningSet = new Set(state.runningKeys || []);

      container.innerHTML = state.workspaces
        .map((ws, idx) => {
          const servicesHtml =
            ws.projects.length === 0
              ? '<div class="empty">Sin subproyectos configurados en <code>stack-runner.json</code>.<br/>Usa <strong>+ Subproyecto</strong> o <strong>✨ Auto-detectar</strong>.</div>'
              : '<div class="service-list">' +
                ws.projects
                  .map((svc) => {
                    const key = ws.rootPath + '::' + svc.id;
                    const isRunning = runningSet.has(key);
                    const langLabel = PRESETS[svc.language]?.label || svc.language || 'Custom';
                    const baseModes = ['dev', 'build', 'test', 'start', 'install'];
                    const extraModes = Object.keys(svc.commands || {}).filter(
                      (k) => !baseModes.includes(k) && svc.commands[k]
                    );
                    const allModes = [...baseModes, ...extraModes].filter(
                      (m) => Boolean(svc.commands?.[m]) || m === 'dev'
                    );
                    const modeIcons = {
                      dev: '▶',
                      build: '🔨',
                      test: '🧪',
                      start: '🚀',
                      install: '📦',
                    };
                    const cmdRows = allModes
                      .map((m) => {
                        const cmd = svc.commands?.[m] || '';
                        const icon = modeIcons[m] || '⚡';
                        return (
                          '<div class="cmd-row">' +
                            '<span class="cmd-tag">' + escapeHtml(m) + '</span>' +
                            '<span class="cmd-code" title="' + escapeHtml(cmd) + '">' + escapeHtml(cmd || '(sin comando)') + '</span>' +
                            (cmd
                              ? '<button class="sm js-run-svc" data-idx="' + idx + '" data-id="' + escapeHtml(svc.id) + '" data-mode="' + escapeHtml(m) + '">' + icon + '</button>'
                              : '') +
                          '</div>'
                        );
                      })
                      .join('');

                    return (
                      '<div class="service-item">' +
                        '<div class="service-top">' +
                          '<div class="service-info">' +
                            '<div class="service-title-row">' +
                              '<span>' + escapeHtml(svc.name) + '</span>' +
                              (isRunning ? '<span class="badge running">● Running</span>' : '') +
                            '</div>' +
                            '<div class="service-badges">' +
                              '<span class="badge">📁 ' + escapeHtml(svc.folder) + '</span>' +
                              '<span class="badge">' + escapeHtml(langLabel) + '</span>' +
                            '</div>' +
                          '</div>' +
                          '<div class="actions-row">' +
                            (isRunning
                              ? '<button class="sm danger js-stop-svc" data-idx="' + idx + '" data-id="' + escapeHtml(svc.id) + '">⏹ Stop</button>'
                              : '<button class="sm success js-run-svc" data-idx="' + idx + '" data-id="' + escapeHtml(svc.id) + '" data-mode="dev">▶ Dev</button>') +
                            '<button class="sm js-edit-svc" data-idx="' + idx + '" data-id="' + escapeHtml(svc.id) + '">✏️</button>' +
                            '<button class="sm danger js-del-svc" data-idx="' + idx + '" data-id="' + escapeHtml(svc.id) + '">🗑</button>' +
                          '</div>' +
                        '</div>' +
                        '<div class="cmd-grid">' + cmdRows + '</div>' +
                      '</div>'
                    );
                  })
                  .join('') +
                '</div>';

          return (
            '<div class="project-card">' +
              '<div class="project-header">' +
                '<div class="project-meta">' +
                  '<div class="project-title">📦 ' + escapeHtml(ws.projectName) + (ws.isExtra ? ' <span class="badge">Externo</span>' : '') + '</div>' +
                  '<div class="project-path">' + escapeHtml(ws.rootPath) + '</div>' +
                '</div>' +
                '<div class="actions-row">' +
                  '<button class="sm primary js-add-svc" data-idx="' + idx + '">+ Subproyecto</button>' +
                  '<button class="sm js-autodetect" data-idx="' + idx + '" title="Auto-detectar subcarpetas">✨</button>' +
                  '<button class="sm js-open-json" data-idx="' + idx + '" title="Abrir multi-runner.json">{}</button>' +
                  (ws.isExtra ? '<button class="sm danger js-remove-proj" data-idx="' + idx + '" title="Quitar de la lista">✕</button>' : '') +
                '</div>' +
              '</div>' +
              '<div class="toolbar">' +
                '<button class="sm success js-run-proj" data-idx="' + idx + '" data-mode="dev">▶ Dev</button>' +
                '<button class="sm js-run-proj" data-idx="' + idx + '" data-mode="build">🔨 Build</button>' +
                '<button class="sm js-run-proj" data-idx="' + idx + '" data-mode="test">🧪 Test</button>' +
                '<button class="sm js-run-proj" data-idx="' + idx + '" data-mode="start">🚀 Start</button>' +
                '<button class="sm js-run-proj" data-idx="' + idx + '" data-mode="install">📦 Install</button>' +
                '<select class="js-autorun-select" data-idx="' + idx + '" title="Auto-Run al abrir">' +
                  '<option value="none" ' + (ws.autoRunMode === 'none' ? 'selected' : '') + '>Auto-Run: OFF</option>' +
                  '<option value="dev" ' + (ws.autoRunMode === 'dev' ? 'selected' : '') + '>Auto-Run: DEV</option>' +
                  '<option value="test" ' + (ws.autoRunMode === 'test' ? 'selected' : '') + '>Auto-Run: TEST</option>' +
                  '<option value="start" ' + (ws.autoRunMode === 'start' ? 'selected' : '') + '>Auto-Run: START</option>' +
                '</select>' +
              '</div>' +
              servicesHtml +
            '</div>'
          );
        })
        .join('');

      container.querySelectorAll('.js-add-svc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          openEditor(ws.rootPath, ws.projectName, null);
        });
      });

      container.querySelectorAll('.js-edit-svc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          const svc = ws.projects.find((p) => p.id === btn.getAttribute('data-id'));
          if (svc) openEditor(ws.rootPath, ws.projectName, svc);
        });
      });

      container.querySelectorAll('.js-del-svc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('deleteService', { rootPath: ws.rootPath, serviceId: btn.getAttribute('data-id') });
        });
      });

      container.querySelectorAll('.js-run-svc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('runService', {
            rootPath: ws.rootPath,
            serviceId: btn.getAttribute('data-id'),
            mode: btn.getAttribute('data-mode'),
          });
        });
      });

      container.querySelectorAll('.js-stop-svc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('stopService', { rootPath: ws.rootPath, serviceId: btn.getAttribute('data-id') });
        });
      });

      container.querySelectorAll('.js-run-proj').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('runProject', { rootPath: ws.rootPath, mode: btn.getAttribute('data-mode') });
        });
      });

      container.querySelectorAll('.js-autodetect').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('autoDetect', { rootPath: ws.rootPath });
        });
      });

      container.querySelectorAll('.js-open-json').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('openConfig', { rootPath: ws.rootPath });
        });
      });

      container.querySelectorAll('.js-remove-proj').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = state.workspaces[Number(btn.getAttribute('data-idx'))];
          post('removeExtraProject', { rootPath: ws.rootPath });
        });
      });

      container.querySelectorAll('.js-autorun-select').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          const ws = state.workspaces[Number(sel.getAttribute('data-idx'))];
          post('setAutoRun', { rootPath: ws.rootPath, mode: e.target.value });
        });
      });
    }

    window.addEventListener('message', (event) => {
      const msg = event.data;
      if (msg.type === 'state') {
        state = msg;
        renderProjects();
      } else if (msg.type === 'folderContents' && editor && msg.rootPath === editor.rootPath) {
        editor.browseRelPath = msg.relPath;
        editor.folders = msg.folders || [];
        if (msg.detected && !editor.editingId) {
          editor.detectedLang = msg.detected.language;
          if (!editor.install && !editor.dev && !editor.build && !editor.test && !editor.start) {
            editor.language = msg.detected.language;
            editor.install = msg.detected.commands.install || '';
            editor.dev = msg.detected.commands.dev || '';
            editor.build = msg.detected.commands.build || '';
            editor.test = msg.detected.commands.test || '';
            editor.start = msg.detected.commands.start || '';
          }
        }
        renderEditor();
      } else if (msg.type === 'folderDetected' && editor && msg.rootPath === editor.rootPath) {
        editor.detectedLang = msg.detected.language;
        editor.language = msg.detected.language;
        editor.install = msg.detected.commands.install || '';
        editor.dev = msg.detected.commands.dev || '';
        editor.build = msg.detected.commands.build || '';
        editor.test = msg.detected.commands.test || '';
        editor.start = msg.detected.commands.start || '';
        renderEditor();
      }
    });

    post('ready');
  </script>
</body>
</html>`;
}

module.exports = { getWebviewHtml };
