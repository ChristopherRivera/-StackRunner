# Guía de Publicación (GitHub + VS Code Marketplace + Open VSX)

Para que cualquier desarrollador pueda instalar **StackRunner** directamente desde su editor, existen 3 canales complementarios:

---

## 1. Subir a GitHub (Código Fuente + Releases `.vsix`)

1. Repositorio en GitHub: `https://github.com/ChristopherRivera/-StackRunner`.
2. Desde la carpeta `tools/vscode-multi-runner`, inicializa y sube el código:
   ```bash
   git init
   git add .
   git commit -m "feat: initial release v1.3.1"
   git branch -M main
   git remote add origin https://github.com/ChristopherRivera/-StackRunner.git
   git push -u origin main
   ```
3. Genera el `.vsix`:
   ```bash
   npx @vscode/vsce package
   ```
4. En GitHub ➔ **Releases** ➔ **Create a new release** (`v1.3.1`) y adjunta el archivo `stack-runner-1.3.1.vsix`.

---

## 2. Publicar en Visual Studio Marketplace (VS Code Oficial)

1. Crea una cuenta gratuita en [Azure DevOps](https://dev.azure.com/) y crea un **Personal Access Token (PAT)**:
   - Organization: **All accessible organizations**
   - Scopes: **Marketplace ➔ Manage**
2. Crea tu **Publisher** en [marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage) (el ID debe coincidir con `"publisher"` en `package.json`, actualmente `"ChristopherRivera"`).
3. Inicia sesión y publica desde terminal:
   ```bash
   npx @vscode/vsce login ChristopherRivera
   npx @vscode/vsce publish
   ```

---

## 3. Publicar en Open VSX Registry (Antigravity, VSCodium, Cursor, Windsurf)

Los editores basados en Code-OSS / forks de VS Code (como **Antigravity** y **VSCodium**) buscan extensiones en **Open VSX**:

1. Entra a [open-vsx.org](https://open-vsx.org/) e inicia sesión con tu cuenta de **GitHub**.
2. Acepta el *Publisher Agreement* y genera un **Access Token** en *Settings ➔ Access Tokens*.
3. Crea tu namespace y publica el `.vsix`:
   ```bash
   npx ovsx create-namespace ChristopherRivera -p TU_TOKEN_OVSX
   npx ovsx publish stack-runner-1.3.1.vsix -p TU_TOKEN_OVSX
   ```

¡Con esos dos registros (**VS Code Marketplace** + **Open VSX**), tu plugin aparecerá automáticamente en el buscador de extensiones de prácticamente todos los editores modernos!
