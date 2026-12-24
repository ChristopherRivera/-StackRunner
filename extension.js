const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const { getWebviewHtml } = require('./webview');

const LANGUAGE_PRESETS = {
  laravel: {
    label: 'PHP / Laravel',
    commands: {
      install: 'composer install',
      dev: 'php artisan serve --host=0.0.0.0 --port=8000',
      build: 'php artisan optimize',
      test: 'php artisan test',
      start: 'php artisan serve --host=0.0.0.0 --port=8000',
    },
  },
  node: {
    label: 'Node / React / Vite',
    commands: {
      install: 'npm install',
      dev: 'npm run dev',
      build: 'npm run build',
      test: 'npm test',
      start: 'npm start',
    },
  },
  django: {
    label: 'Python / Django',
    commands: {
      install: 'pip install -r requirements.txt',
      dev: 'python manage.py runserver 0.0.0.0:8000',
      build: 'python manage.py collectstatic --noinput',
      test: 'python manage.py test',
      start: 'python manage.py runserver 0.0.0.0:8000',
    },
  },
  fastapi: {
    label: 'Python / FastAPI',
    commands: {
      install: 'pip install -r requirements.txt',
      dev: 'uvicorn main:app --reload --host 0.0.0.0 --port 8000',
      build: 'python -m compileall .',
      test: 'pytest',
      start: 'uvicorn main:app --host 0.0.0.0 --port 8000',
    },
  },
  python: {
    label: 'Python (Genérico)',
    commands: {
      install: 'pip install -r requirements.txt',
      dev: 'python main.py',
      build: 'python -m compileall .',
      test: 'pytest',
      start: 'python main.py',
    },
  },
  go: {
    label: 'Go',
    commands: {
      install: 'go mod tidy',
      dev: 'go run .',
      build: 'go build ./...',
      test: 'go test ./...',
      start: 'go run .',
    },
  },
  rust: {
    label: 'Rust',
    commands: {
      install: 'cargo fetch',
      dev: 'cargo run',
      build: 'cargo build --release',
      test: 'cargo test',
      start: 'cargo run --release',
    },
  },
  custom: {
    label: 'Personalizado',
    commands: {
      install: '',
      dev: '',
      build: '',
      test: '',
      start: '',
    },
  },
};

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.vscode',
  '.idea',
  'vendor',
  'dist',
  'build',
  '.next',
  '__pycache__',
  '.venv',
  'venv',
]);

function getRootConfigPath(root) {
  const stackPath = path.join(root, 'stack-runner.json');
  const legacyMultiPath = path.join(root, 'multi-runner.json');
  if (fs.existsSync(stackPath)) return stackPath;
  if (fs.existsSync(legacyMultiPath)) return legacyMultiPath;
  return stackPath;
}

function resolveExistingConfigPath(root) {
  const stackPath = path.join(root, 'stack-runner.json');
  if (fs.existsSync(stackPath)) return stackPath;
  const multiPath = path.join(root, 'multi-runner.json');
  if (fs.existsSync(multiPath)) return multiPath;
  const legacyVscodePath = path.join(root, '.vscode', 'multi-runner.json');
  if (fs.existsSync(legacyVscodePath)) return legacyVscodePath;
  return stackPath;
}

function readConfig(root) {
  const cfgPath = resolveExistingConfigPath(root);
  if (!fs.existsSync(cfgPath)) {
    return { project: path.basename(root), autoRunMode: 'none', projects: [] };
  }
  try {
    const raw = fs.readFileSync(cfgPath, 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed.projects)
      ? parsed.projects
      : Array.isArray(parsed.services)
        ? parsed.services
        : [];
    return {
      project: parsed.project || path.basename(root),
      autoRunMode: parsed.autoRunMode || 'none',
      projects: list,
    };
  } catch (err) {
    vscode.window.showErrorMessage(`Error leyendo multi-runner.json en ${root}: ${err.message}`);
    return { project: path.basename(root), autoRunMode: 'none', projects: [] };
  }
}

function writeConfig(root, config) {
  const cfgPath = getRootConfigPath(root);
  const payload = {
    project: config.project || path.basename(root),
    autoRunMode: config.autoRunMode || 'none',
    projects: config.projects || [],
  };
  fs.writeFileSync(cfgPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  return cfgPath;
}

function detectFolderStack(absFolderPath) {
  const exists = (name) => fs.existsSync(path.join(absFolderPath, name));

  if (exists('artisan')) {
    return { language: 'laravel', commands: { ...LANGUAGE_PRESETS.laravel.commands } };
  }
  if (exists('manage.py')) {
    return { language: 'django', commands: { ...LANGUAGE_PRESETS.django.commands } };
  }
  if (exists('package.json')) {
    const cmds = { ...LANGUAGE_PRESETS.node.commands };
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(absFolderPath, 'package.json'), 'utf8'));
      const scripts = pkg.scripts || {};
      if (scripts.dev) cmds.dev = 'npm run dev';
      else if (scripts.start) cmds.dev = 'npm start';
      if (scripts.build) cmds.build = 'npm run build';
      if (scripts.test) cmds.test = 'npm test';
      else cmds.test = '';
      if (scripts.preview) cmds.start = 'npm run preview';
      else if (scripts.start) cmds.start = 'npm start';
    } catch {
      // ignore
    }
    return { language: 'node', commands: cmds };
  }
  if (exists('pyproject.toml') || exists('requirements.txt')) {
    let isFastApi = false;
    try {
      const reqFile = exists('requirements.txt')
        ? fs.readFileSync(path.join(absFolderPath, 'requirements.txt'), 'utf8')
        : fs.readFileSync(path.join(absFolderPath, 'pyproject.toml'), 'utf8');
      if (/fastapi|uvicorn/i.test(reqFile)) isFastApi = true;
    } catch {
      // ignore
    }
    return {
      language: isFastApi ? 'fastapi' : 'python',
      commands: { ...(isFastApi ? LANGUAGE_PRESETS.fastapi.commands : LANGUAGE_PRESETS.python.commands) },
    };
  }
  if (exists('go.mod')) {
    return { language: 'go', commands: { ...LANGUAGE_PRESETS.go.commands } };
  }
  if (exists('Cargo.toml')) {
    return { language: 'rust', commands: { ...LANGUAGE_PRESETS.rust.commands } };
  }
  return { language: 'custom', commands: { ...LANGUAGE_PRESETS.custom.commands } };
}

function listDirectSubfolders(absDir) {
  try {
    return fs
      .readdirSync(absDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !IGNORED_DIRS.has(e.name) && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  /** @type {Map<string, vscode.Terminal>} */
  const runningTerminals = new Map();
  /** @type {Set<string>} */
  const launchingKeys = new Set();
  /** @type {Set<vscode.Webview>} */
  const activeWebviews = new Set();
  /** @type {vscode.WebviewPanel | null} */
  let dashboardPanel = null;

  const EXTRA_PROJECTS_KEY = 'multiRunner.extraProjectPaths';

  function getExtraProjectPaths() {
    const saved = context.globalState.get(EXTRA_PROJECTS_KEY, []);
    return Array.isArray(saved) ? saved.filter((p) => typeof p === 'string' && fs.existsSync(p)) : [];
  }

  async function saveExtraProjectPaths(paths) {
    await context.globalState.update(EXTRA_PROJECTS_KEY, Array.from(new Set(paths)));
  }

  function getAllManagedRoots() {
    const wsFolders = (vscode.workspace.workspaceFolders || []).map((f) => ({
      rootPath: f.uri.fsPath,
      isExtra: false,
    }));
    const wsSet = new Set(wsFolders.map((w) => path.normalize(w.rootPath).toLowerCase()));
    const extras = getExtraProjectPaths()
      .filter((p) => !wsSet.has(path.normalize(p).toLowerCase()))
      .map((p) => ({ rootPath: p, isExtra: true }));
    return [...wsFolders, ...extras];
  }

  function buildStatePayload() {
    const workspaces = getAllManagedRoots().map(({ rootPath, isExtra }) => {
      const cfg = readConfig(rootPath);
      return {
        rootPath,
        isExtra,
        projectName: cfg.project || path.basename(rootPath),
        autoRunMode: cfg.autoRunMode || 'none',
        projects: cfg.projects || [],
      };
    });
    return {
      type: 'state',
      workspaces,
      runningKeys: Array.from(runningTerminals.keys()),
    };
  }

  const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 95);
  statusBarItem.command = 'multiRunner.openDashboard';
  context.subscriptions.push(statusBarItem);

  function updateStatusBar() {
    const count = runningTerminals.size;
    statusBarItem.text = count > 0 ? `$(pulse) StackRunner (${count})` : '$(play) StackRunner';
    statusBarItem.tooltip = 'Abrir StackRunner';
    statusBarItem.show();
  }

  function broadcastState() {
    const payload = buildStatePayload();
    for (const wv of activeWebviews) {
      wv.postMessage(payload);
    }
    updateStatusBar();
  }

  updateStatusBar();

  context.subscriptions.push(
    vscode.window.onDidCloseTerminal((closedTerminal) => {
      for (const [termKey, term] of runningTerminals.entries()) {
        if (term === closedTerminal) {
          runningTerminals.delete(termKey);
          broadcastState();
          break;
        }
      }
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidChangeWorkspaceFolders(() => broadcastState())
  );

  const watcher = vscode.workspace.createFileSystemWatcher('**/{stack-runner,multi-runner}.json');
  watcher.onDidChange(() => broadcastState());
  watcher.onDidCreate(() => broadcastState());
  watcher.onDidDelete(() => broadcastState());
  context.subscriptions.push(watcher);

  function executeInTerminal(terminal, cmd) {
    let executed = false;

    const runNow = () => {
      if (executed) return;
      executed = true;
      if (terminal.shellIntegration && typeof terminal.shellIntegration.executeCommand === 'function') {
        terminal.shellIntegration.executeCommand(cmd);
      } else {
        terminal.sendText(cmd, true);
      }
    };

    if (terminal.shellIntegration) {
      runNow();
      return;
    }

    let disposable = null;
    if (typeof vscode.window.onDidChangeTerminalShellIntegration === 'function') {
      disposable = vscode.window.onDidChangeTerminalShellIntegration((event) => {
        if (event.terminal === terminal) {
          if (disposable) disposable.dispose();
          runNow();
        }
      });
    }

    // Fallback seguro si Shell Integration no está activa (da tiempo a PowerShell/zsh a iniciar el prompt)
    setTimeout(() => {
      if (disposable) disposable.dispose();
      runNow();
    }, 650);
  }

  function runService(rootPath, service, mode) {
    const cmd = service.commands?.[mode];
    if (!cmd || !cmd.trim()) {
      vscode.window.showWarningMessage(
        `"${service.name}" no tiene un comando configurado para "${mode}".`
      );
      return;
    }

    const cwd = path.resolve(rootPath, service.folder || '.');
    if (!fs.existsSync(cwd)) {
      vscode.window.showErrorMessage(`La carpeta "${service.folder}" no existe en ${rootPath}.`);
      return;
    }

    const termKey = `${rootPath}::${service.id}`;
    if (launchingKeys.has(termKey)) return;
    launchingKeys.add(termKey);

    const existing = runningTerminals.get(termKey);
    if (existing) {
      existing.dispose();
      runningTerminals.delete(termKey);
    }

    const terminal = vscode.window.createTerminal({
      name: `${path.basename(rootPath)} · ${service.name} [${mode}]`,
      cwd,
    });
    runningTerminals.set(termKey, terminal);
    terminal.show(true);
    executeInTerminal(terminal, cmd);

    setTimeout(() => launchingKeys.delete(termKey), 800);
    broadcastState();
  }

  function runProject(rootPath, mode, onlyAutoRun = false) {
    const cfg = readConfig(rootPath);
    const targets = cfg.projects.filter(
      (s) => (!onlyAutoRun || s.autoRun !== false) && s.commands?.[mode]
    );
    for (const svc of targets) {
      runService(rootPath, svc, mode);
    }
    return targets.length;
  }

  function runAll(mode) {
    let total = 0;
    for (const { rootPath } of getAllManagedRoots()) {
      total += runProject(rootPath, mode, false);
    }
    if (total === 0) {
      vscode.window.showInformationMessage(`No hay subproyectos con comando "${mode}" configurado.`);
    }
  }

  function stopService(rootPath, serviceId) {
    const termKey = `${rootPath}::${serviceId}`;
    const term = runningTerminals.get(termKey);
    if (term) {
      term.dispose();
      runningTerminals.delete(termKey);
      broadcastState();
    }
  }

  function stopAll() {
    for (const term of runningTerminals.values()) {
      term.dispose();
    }
    runningTerminals.clear();
    broadcastState();
    vscode.window.showInformationMessage('Todos los servicios detenidos.');
  }

  async function addProjectFolder() {
    const picked = await vscode.window.showOpenDialog({
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: true,
      openLabel: 'Agregar Proyecto(s) a StackRunner',
    });
    if (!picked || picked.length === 0) return;
    const current = getExtraProjectPaths();
    for (const uri of picked) {
      current.push(uri.fsPath);
    }
    await saveExtraProjectPaths(current);
    broadcastState();
  }

  function autoDetectInRoot(rootPath) {
    const cfg = readConfig(rootPath);
    const existingFolders = new Set(cfg.projects.map((p) => p.folder));
    const subs = listDirectSubfolders(rootPath);
    let added = 0;

    for (const sub of subs) {
      if (existingFolders.has(sub)) continue;
      const detected = detectFolderStack(path.join(rootPath, sub));
      if (detected.language === 'custom') continue;
      cfg.projects.push({
        id: sub.toLowerCase().replace(/[^a-z0-9_-]/g, '_'),
        name: `${sub} (${LANGUAGE_PRESETS[detected.language].label})`,
        folder: sub,
        language: detected.language,
        commands: detected.commands,
        autoRun: true,
      });
      added += 1;
    }

    if (added === 0 && !existingFolders.has('.')) {
      const rootDet = detectFolderStack(rootPath);
      if (rootDet.language !== 'custom') {
        cfg.projects.push({
          id: 'root',
          name: `${path.basename(rootPath)} (${LANGUAGE_PRESETS[rootDet.language].label})`,
          folder: '.',
          language: rootDet.language,
          commands: rootDet.commands,
          autoRun: true,
        });
        added += 1;
      }
    }

    if (added > 0) {
      writeConfig(rootPath, cfg);
      broadcastState();
      vscode.window.showInformationMessage(`Se detectaron ${added} subproyecto(s) en ${path.basename(rootPath)}.`);
    } else {
      vscode.window.showInformationMessage('No se detectaron subproyectos nuevos. Usa "+ Subproyecto" para configurarlo manualmente.');
    }
  }

  function attachWebviewMessageHandler(webview) {
    activeWebviews.add(webview);

    webview.onDidReceiveMessage(async (msg) => {
      switch (msg.type) {
        case 'ready':
          webview.postMessage(buildStatePayload());
          break;
        case 'addProjectFolder':
          await addProjectFolder();
          break;
        case 'removeExtraProject': {
          const next = getExtraProjectPaths().filter((p) => p !== msg.rootPath);
          await saveExtraProjectPaths(next);
          broadcastState();
          break;
        }
        case 'openDashboard':
          openDashboard();
          break;
        case 'browseFolder': {
          const absDir = path.resolve(msg.rootPath, msg.relPath || '');
          const folders = listDirectSubfolders(absDir);
          const detected = msg.detect ? detectFolderStack(absDir) : null;
          webview.postMessage({
            type: 'folderContents',
            rootPath: msg.rootPath,
            relPath: msg.relPath || '',
            folders,
            detected,
          });
          break;
        }
        case 'detectFolder': {
          const absDir = path.resolve(msg.rootPath, msg.relPath || '');
          webview.postMessage({
            type: 'folderDetected',
            rootPath: msg.rootPath,
            relPath: msg.relPath || '.',
            detected: detectFolderStack(absDir),
          });
          break;
        }
        case 'saveService': {
          const cfg = readConfig(msg.rootPath);
          const exists = cfg.projects.some((p) => p.id === msg.service.id);
          cfg.projects = exists
            ? cfg.projects.map((p) => (p.id === msg.service.id ? msg.service : p))
            : [...cfg.projects, msg.service];
          writeConfig(msg.rootPath, cfg);
          broadcastState();
          vscode.window.showInformationMessage(`Guardado "${msg.service.name}" en multi-runner.json`);
          break;
        }
        case 'deleteService': {
          const cfg = readConfig(msg.rootPath);
          stopService(msg.rootPath, msg.serviceId);
          cfg.projects = cfg.projects.filter((p) => p.id !== msg.serviceId);
          writeConfig(msg.rootPath, cfg);
          broadcastState();
          break;
        }
        case 'runService': {
          const cfg = readConfig(msg.rootPath);
          const svc = cfg.projects.find((p) => p.id === msg.serviceId);
          if (svc) runService(msg.rootPath, svc, msg.mode);
          break;
        }
        case 'stopService':
          stopService(msg.rootPath, msg.serviceId);
          break;
        case 'runProject':
          runProject(msg.rootPath, msg.mode, false);
          break;
        case 'runAll':
          runAll(msg.mode);
          break;
        case 'stopAll':
          stopAll();
          break;
        case 'autoDetect':
          autoDetectInRoot(msg.rootPath);
          break;
        case 'setAutoRun': {
          const cfg = readConfig(msg.rootPath);
          cfg.autoRunMode = msg.mode;
          writeConfig(msg.rootPath, cfg);
          broadcastState();
          break;
        }
        case 'openConfig': {
          const cfgPath = getRootConfigPath(msg.rootPath);
          if (!fs.existsSync(cfgPath)) {
            writeConfig(msg.rootPath, readConfig(msg.rootPath));
          }
          const doc = await vscode.workspace.openTextDocument(cfgPath);
          await vscode.window.showTextDocument(doc);
          break;
        }
      }
    });
  }

  // Sidebar Webview Provider
  const sidebarProvider = {
    resolveWebviewView(webviewView) {
      webviewView.webview.options = { enableScripts: true };
      webviewView.webview.html = getWebviewHtml(webviewView.webview, LANGUAGE_PRESETS);
      attachWebviewMessageHandler(webviewView.webview);
      webviewView.onDidDispose(() => activeWebviews.delete(webviewView.webview));
    },
  };

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('multiRunnerView', sidebarProvider, {
      webviewOptions: { retainContextWhenHidden: true },
    })
  );

  // Panel completo en pestaña del editor
  function openDashboard() {
    if (dashboardPanel) {
      dashboardPanel.reveal(vscode.ViewColumn.One);
      broadcastState();
      return;
    }
    dashboardPanel = vscode.window.createWebviewPanel(
      'multiRunnerDashboard',
      'StackRunner',
      vscode.ViewColumn.One,
      { enableScripts: true, retainContextWhenHidden: true }
    );
    dashboardPanel.webview.html = getWebviewHtml(dashboardPanel.webview, LANGUAGE_PRESETS);
    attachWebviewMessageHandler(dashboardPanel.webview);
    dashboardPanel.onDidDispose(() => {
      activeWebviews.delete(dashboardPanel.webview);
      dashboardPanel = null;
    });
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('multiRunner.openDashboard', () => openDashboard()),
    vscode.commands.registerCommand('multiRunner.runAllDev', () => runAll('dev')),
    vscode.commands.registerCommand('multiRunner.runAllBuild', () => runAll('build')),
    vscode.commands.registerCommand('multiRunner.runAllTest', () => runAll('test')),
    vscode.commands.registerCommand('multiRunner.runAllStart', () => runAll('start')),
    vscode.commands.registerCommand('multiRunner.runAllInstall', () => runAll('install')),
    vscode.commands.registerCommand('multiRunner.stopAll', () => stopAll()),
    vscode.commands.registerCommand('multiRunner.addProjectFolder', () => addProjectFolder()),
    vscode.commands.registerCommand('multiRunner.refresh', () => broadcastState())
  );

  // Auto-Run al abrir para proyectos configurados
  for (const { rootPath } of getAllManagedRoots()) {
    const cfg = readConfig(rootPath);
    if (['dev', 'test', 'start'].includes(cfg.autoRunMode) && cfg.projects.length > 0) {
      runProject(rootPath, cfg.autoRunMode, true);
    }
  }
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
