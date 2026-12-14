import { render } from 'html2figma/render';

figma.showUI(__html__, { width: 460, height: 720, themeColors: true });

const pageCache = new Map();
let pagesLoaded = false;
let currentPageId = null;

async function ensurePages() {
  if (pagesLoaded) return;
  await figma.loadAllPagesAsync();
  pagesLoaded = true;
}

async function getPage(group) {
  await ensurePages();
  if (pageCache.has(group)) return pageCache.get(group);

  let page = figma.root.children.find(p => p.name === group);
  if (!page) {
    page = figma.createPage();
    page.name = group;
  }
  pageCache.set(group, page);
  return page;
}

function base64ToBytes(base64) {
  if (typeof figma.base64Decode === 'function') return figma.base64Decode(base64);
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

figma.ui.onmessage = async msg => {
  // ---------- mode 1: screenshot PNG (UI final) ----------
  if (msg.type === 'render-image') {
    const item = msg.item;
    try {
      const page = await getPage(item.group);
      if (currentPageId !== page.id) {
        await figma.setCurrentPageAsync(page);
        currentPageId = page.id;
      }

      const bytes = base64ToBytes(item.base64);
      const image = figma.createImage(bytes);

      const frame = figma.createFrame();
      frame.name = item.label || item.name;
      frame.resize(item.width, item.height);
      frame.x = item.x;
      frame.y = item.y;
      frame.clipsContent = true;
      frame.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FILL' }];

      figma.ui.postMessage({ type: 'item-done', id: item.id, warnings: 0 });
    } catch (err) {
      figma.ui.postMessage({
        type: 'item-error',
        id: item?.id,
        message: String((err && err.message) || err),
      });
    }
    return;
  }

  // ---------- mode 2: JSON hasil capture HTML ----------
  if (msg.type === 'render-item') {
    const item = msg.item;
    try {
      const page = await getPage(item.group);
      const result = await render(item.doc, {
        parent: page,
        x: item.x,
        y: item.y,
        loadFonts: true,
      });
      result.root.name = item.label || item.name;
      result.root.x = item.x;
      result.root.y = item.y;

      figma.ui.postMessage({
        type: 'item-done',
        id: item.id,
        warnings: result.warnings.length,
      });
    } catch (err) {
      figma.ui.postMessage({
        type: 'item-error',
        id: item?.id,
        message: String((err && err.message) || err),
      });
    }
    return;
  }

  if (msg.type === 'all-done') {
    figma.notify(`Selesai: ${msg.count} layar diimpor (${msg.failed} gagal).`, {
      timeout: 6000,
      error: msg.failed > 0,
    });
    return;
  }

  if (msg.type === 'close') figma.closePlugin();
};
