/**
 * Local Font Access API (window.queryLocalFonts) + IndexedDB local font file storage.
 * Works across both Tampermonkey userscripts (including unsafeWindow) and Chrome/Edge extensions.
 */

const DB_NAME = 'xhs_typo_font_db';
const DB_VERSION = 1;
const STORE_NAME = 'fonts';
const RECORD_KEY = 'active_local_font';

const CJK_FONT_HINT_RE =
  /[\u4e00-\u9fff]|YaHei|PingFang|Hiragino|Noto\s*(Sans|Serif)\s*(CJK|SC|TC)|Source\s*Han|WenKai|HarmonyOS|MiSans|SimSun|SimHei|KaiTi|FangSong|STSong|STKaiti|STHeiti|DengXian|YouYuan|Lantinghei|Heiti|Songti|Kaiti/i;

export function isLocalFontApiSupported() {
  const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  return Boolean(
    (win && typeof win.queryLocalFonts === 'function') ||
      (typeof window !== 'undefined' && typeof window.queryLocalFonts === 'function')
  );
}

/**
 * Query OS installed fonts using Chromium's Local Font Access API.
 * Must be invoked from a user gesture in a secure context (HTTPS).
 */
export async function scanInstalledLocalFonts() {
  const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const queryFn =
    (win && typeof win.queryLocalFonts === 'function' && win.queryLocalFonts.bind(win)) ||
    (typeof window !== 'undefined' &&
      typeof window.queryLocalFonts === 'function' &&
      window.queryLocalFonts.bind(window));

  if (!queryFn) {
    return {
      ok: false,
      reason: 'unsupported',
      message: '当前浏览器不支持 Local Font Access API（建议使用桌面版 Chrome / Edge 103+），你可以手动输入字体名或直接导入本地字体文件。',
      fonts: [],
    };
  }

  try {
    const fontDataList = await queryFn();
    const map = new Map();
    for (const item of fontDataList) {
      const family = (item.family || '').trim();
      if (!family || family.startsWith('.')) continue;
      if (!map.has(family)) {
        map.set(family, {
          family,
          isCjk: CJK_FONT_HINT_RE.test(family) || CJK_FONT_HINT_RE.test(item.fullName || ''),
        });
      }
    }

    const fonts = Array.from(map.values()).sort((a, b) => {
      if (a.isCjk !== b.isCjk) return a.isCjk ? -1 : 1;
      return a.family.localeCompare(b.family, 'zh-CN');
    });

    if (fonts.length === 0) {
      return {
        ok: false,
        reason: 'empty',
        message: '未读取到字体列表（可能权限被拒绝），请检查浏览器地址栏左侧的“字体”权限，或使用手动输入 / 导入字体文件。',
        fonts: [],
      };
    }

    return { ok: true, fonts };
  } catch (err) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
    return {
      ok: false,
      reason: denied ? 'denied' : 'error',
      message: denied
        ? '未授予“本地字体”读取权限。你可以在地址栏权限设置中允许，或直接导入本地 .ttf/.otf/.woff2 字体文件。'
        : `读取本机字体失败：${err?.message || err}`,
      fonts: [],
    };
  }
}

export function inferFontFormat(fileName = '') {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.woff2')) return 'woff2';
  if (lower.endsWith('.woff')) return 'woff';
  if (lower.endsWith('.otf')) return 'opentype';
  if (lower.endsWith('.ttf')) return 'truetype';
  return '';
}

export function readFontFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('未选择文件'));
      return;
    }
    if (file.size > 35 * 1024 * 1024) {
      reject(new Error('字体文件超过 35MB，建议改用裁剪版或 woff2 格式'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        name: file.name,
        dataUrl: String(reader.result || ''),
        format: inferFontFormat(file.name),
      });
    };
    reader.onerror = () => reject(new Error('读取字体文件失败'));
    reader.readAsDataURL(file);
  });
}

function openFontDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveLocalFontRecord(record) {
  const db = await openFontDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({
      id: RECORD_KEY,
      name: record.name,
      dataUrl: record.dataUrl,
      format: record.format || inferFontFormat(record.name),
      updatedAt: Date.now(),
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadLocalFontRecord() {
  try {
    const db = await openFontDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function clearLocalFontRecord() {
  try {
    const db = await openFontDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // ignore
  }
}
