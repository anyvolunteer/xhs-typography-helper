/**
 * Zero-dependency build script that compiles shared ES modules into:
 * 1. dist/xhs-typography-helper.user.js (Tampermonkey / Violentmonkey userscript)
 * 2. dist/xhs-typography-extension/ (Chrome / Edge Manifest V3 unpacked extension)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateExtensionIcons } from './generate-icons.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const EXT_DIST = path.join(DIST, 'xhs-typography-extension-guided');

function stripModuleSyntax(code, label) {
  // Remove import statements (single-line and multi-line)
  let out = code.replace(/^\s*import\s+(?:[\s\S]*?\s+from\s+)?['"][^'"]+['"];?\s*$/gm, '');
  // Remove leading "export " from declarations
  out = out.replace(/^\s*export\s+(?=(async\s+)?function\b|const\b|let\b|var\b|class\b)/gm, '');
  return `\n// --- ${label} ---\n${out.trim()}\n`;
}

function bundleIife(relPaths) {
  const chunks = relPaths.map((rel) => {
    const abs = path.join(SRC, rel);
    const content = fs.readFileSync(abs, 'utf8');
    return stripModuleSyntax(content, rel);
  });
  return `(function () {\n  'use strict';\n${chunks.join('\n')}\n})();\n`;
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  fs.mkdirSync(EXT_DIST, { recursive: true });

  // 1. Build Userscript
  const header = fs.readFileSync(path.join(SRC, 'userscript/header.txt'), 'utf8').trimEnd();
  const userscriptBody = bundleIife([
    'shared/config.js',
    'shared/cssBuilder.js',
    'shared/smartBreak.js',
    'shared/commentFilter.js',
    'shared/shareShortcuts.js',
    'shared/videoAudio.js',
    'shared/localFonts.js',
    'shared/panelUI.js',
    'shared/onboarding.js',
    'shared/runtime.js',
    'userscript/entry.js',
  ]);
  const userscriptOut = path.join(DIST, 'xhs-typography-helper-guided.user.js');
  fs.writeFileSync(userscriptOut, `${header}\n\n${userscriptBody}`, 'utf8');

  // 2. Build Extension content.js
  const contentJs = bundleIife([
    'shared/config.js',
    'shared/cssBuilder.js',
    'shared/smartBreak.js',
    'shared/commentFilter.js',
    'shared/shareShortcuts.js',
    'shared/videoAudio.js',
    'shared/localFonts.js',
    'shared/panelUI.js',
    'shared/onboarding.js',
    'shared/runtime.js',
    'extension/content-entry.js',
  ]);
  fs.writeFileSync(path.join(EXT_DIST, 'content.js'), contentJs, 'utf8');

  // 3. Build Extension popup.js
  const popupJs = bundleIife([
    'shared/config.js',
    'shared/localFonts.js',
    'extension/popup.js',
  ]);
  fs.writeFileSync(path.join(EXT_DIST, 'popup.js'), popupJs, 'utf8');

  // 4. Copy static extension files
  for (const file of ['manifest.json', 'popup.html', 'popup.css']) {
    fs.copyFileSync(path.join(SRC, 'extension', file), path.join(EXT_DIST, file));
  }

  // 5. Generate PNG icons
  generateExtensionIcons(path.join(EXT_DIST, 'icons'));

  console.log('Build complete:');
  console.log(' -', userscriptOut);
  console.log(' -', EXT_DIST);
}

build();
