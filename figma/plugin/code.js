(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // node_modules/html2figma/dist/render.js
  function createWarning(code, message, severity = "warning", extra = {}) {
    return __spreadValues({
      code,
      message,
      severity
    }, extra);
  }
  function uniqueWarnings(warnings) {
    const seen = /* @__PURE__ */ new Set();
    return warnings.filter((warning) => {
      const key = JSON.stringify([
        warning.code,
        warning.message,
        warning.severity,
        warning.nodeId,
        warning.cssProperty,
        warning.source
      ]);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function applyBaseProperties(target, source) {
    target.name = source.name;
    target.x = source.bounds.x;
    target.y = source.bounds.y;
    if (typeof target.resize === "function") {
      target.resize(source.bounds.width, source.bounds.height);
    } else {
      target.width = source.bounds.width;
      target.height = source.bounds.height;
    }
    if (source.type !== "text") {
      applyStyle(target, source.style);
    }
  }
  function applyStyle(target, style) {
    var _a, _b;
    if (style.fills) {
      target.fills = style.fills.map((fill) => {
        if (fill.type === "solid") {
          return {
            type: "SOLID",
            color: toFigmaRgb(fill.color),
            opacity: fill.opacity
          };
        }
        return {
          type: "IMAGE",
          imageHash: fill.resourceId,
          scaleMode: { fill: "FILL", fit: "FIT", crop: "CROP", tile: "TILE" }[fill.scaleMode],
          opacity: fill.opacity
        };
      });
    } else if ("fills" in target || target.type === "FRAME" || target.type === "RECTANGLE") {
      target.fills = [];
    }
    if (style.strokes) {
      target.strokes = style.strokes.map((stroke) => ({
        type: "SOLID",
        color: toFigmaRgb(stroke.color),
        opacity: stroke.opacity
      }));
      target.strokeWeight = (_b = (_a = style.strokes[0]) == null ? void 0 : _a.weight) != null ? _b : 0;
      target.strokeAlign = style.strokes[0] ? { inside: "INSIDE", center: "CENTER", outside: "OUTSIDE" }[style.strokes[0].align] : "INSIDE";
    }
    if (style.effects) {
      target.effects = style.effects.map(toFigmaEffect);
    }
    if (style.cornerRadius) {
      target.topLeftRadius = style.cornerRadius.topLeft;
      target.topRightRadius = style.cornerRadius.topRight;
      target.bottomRightRadius = style.cornerRadius.bottomRight;
      target.bottomLeftRadius = style.cornerRadius.bottomLeft;
    }
    if (style.opacity !== void 0) {
      target.opacity = style.opacity;
    }
    if (style.layout) {
      applyLayout(target, style.layout);
    }
  }
  function applyLayout(target, layout) {
    target.layoutMode = layout.mode === "horizontal" ? "HORIZONTAL" : "VERTICAL";
    target.primaryAxisSizingMode = "FIXED";
    target.counterAxisSizingMode = "FIXED";
    target.itemSpacing = layout.gap;
    target.paddingTop = layout.padding.top;
    target.paddingRight = layout.padding.right;
    target.paddingBottom = layout.padding.bottom;
    target.paddingLeft = layout.padding.left;
    target.primaryAxisAlignItems = mapPrimaryAxisAlign(layout.primaryAxisAlignItems);
    target.counterAxisAlignItems = mapCounterAxisAlign(layout.counterAxisAlignItems);
    target.layoutWrap = layout.wraps ? "WRAP" : "NO_WRAP";
  }
  function mapPrimaryAxisAlign(value) {
    return { "space-between": "SPACE_BETWEEN", min: "MIN", center: "CENTER", max: "MAX" }[value];
  }
  function mapCounterAxisAlign(value) {
    return { min: "MIN", center: "CENTER", max: "MAX" }[value];
  }
  function toFigmaEffect(effect) {
    return {
      type: "DROP_SHADOW",
      color: toFigmaRgba(effect.color, effect.opacity),
      offset: {
        x: effect.offsetX,
        y: effect.offsetY
      },
      radius: effect.blur,
      spread: effect.spread,
      visible: true,
      blendMode: "NORMAL"
    };
  }
  function toFigmaRgb(color) {
    return {
      r: toFigmaColorChannel(color.r),
      g: toFigmaColorChannel(color.g),
      b: toFigmaColorChannel(color.b)
    };
  }
  function toFigmaRgba(color, opacity) {
    const rgb = toFigmaRgb(color);
    return {
      r: rgb.r,
      g: rgb.g,
      b: rgb.b,
      a: opacity
    };
  }
  function toFigmaColorChannel(value) {
    const normalized = value > 1 ? value / 255 : value;
    return Math.min(1, Math.max(0, normalized));
  }
  async function renderWithAdapter(document, adapter, options = {}) {
    var _a, _b, _c;
    const context = {
      adapter,
      document,
      options,
      warnings: document.warnings.slice(),
      nodes: [],
      createdNodes: []
    };
    const rootBounds = __spreadProps(__spreadValues({}, document.root.bounds), {
      x: (_a = options.x) != null ? _a : document.root.bounds.x,
      y: (_b = options.y) != null ? _b : document.root.bounds.y
    });
    try {
      const root = await createRenderableNode(document.root, context, rootBounds);
      adapter.appendChild((_c = options.parent) != null ? _c : adapter.currentPage, root);
      return { root, nodes: context.nodes, warnings: uniqueWarnings(context.warnings) };
    } catch (error) {
      const cleanupErrors = [];
      for (const node of context.createdNodes.reverse()) {
        try {
          adapter.removeNode(node);
        } catch (cleanupError) {
          cleanupErrors.push(cleanupError);
        }
      }
      if (cleanupErrors.length) {
        throw new AggregateError([error, ...cleanupErrors], "Render failed and could not remove all created nodes");
      }
      throw error;
    }
  }
  async function createRenderableNode(source, context, bounds) {
    const node = await createAdapterNode(source, context);
    context.createdNodes.push(node);
    const styledSource = await withResolvedImageFills(source, context);
    applyBaseProperties(node, __spreadProps(__spreadValues({}, styledSource), {
      bounds
    }));
    context.nodes.push(node);
    context.warnings.push.apply(context.warnings, source.warnings);
    if (source.type === "text") {
      await applyTextProperties(node, source, context);
    }
    for (const child of source.children) {
      const childBounds = source.style.layout && !isBorderHelperNode(child) ? autoLayoutChildBounds(child.bounds) : relativeBounds(child.bounds, source.bounds);
      const childNode = await createRenderableNode(child, context, childBounds);
      context.adapter.appendChild(node, childNode);
      if (source.style.layout && isBorderHelperNode(child)) {
        applyAbsoluteLayoutItemProperties(childNode);
        childNode.x = childBounds.x;
        childNode.y = childBounds.y;
      } else if (source.style.layout) {
        applyAutoLayoutItemProperties(childNode);
      }
    }
    return node;
  }
  function applyAutoLayoutItemProperties(node) {
    node.layoutPositioning = "AUTO";
    node.layoutSizingHorizontal = "FIXED";
    node.layoutSizingVertical = "FIXED";
  }
  function applyAbsoluteLayoutItemProperties(node) {
    node.layoutPositioning = "ABSOLUTE";
    node.layoutSizingHorizontal = "FIXED";
    node.layoutSizingVertical = "FIXED";
  }
  function isBorderHelperNode(node) {
    return node.source.tagName === "#border" || node.name.startsWith("#border-");
  }
  function autoLayoutChildBounds(bounds) {
    return {
      x: 0,
      y: 0,
      width: bounds.width,
      height: bounds.height
    };
  }
  function relativeBounds(bounds, parentBounds) {
    return {
      x: bounds.x - parentBounds.x,
      y: bounds.y - parentBounds.y,
      width: bounds.width,
      height: bounds.height
    };
  }
  async function createAdapterNode(source, context) {
    switch (source.type) {
      case "frame":
        return context.adapter.createFrame();
      case "rectangle":
      case "image":
        return context.adapter.createRectangle();
      case "text":
        return context.adapter.createText();
      case "svg": {
        const resource = findResource(context.document, source.resourceId);
        if (resource == null ? void 0 : resource.data) {
          return context.adapter.createNodeFromSvg(resource.data);
        }
        context.warnings.push(
          createWarning("missing-svg-resource", "SVG resource data is missing", "warning", {
            nodeId: source.id,
            source: source.resourceId
          })
        );
        return context.adapter.createFrame();
      }
    }
  }
  async function withResolvedImageFills(source, context) {
    var _a;
    if (source.type === "text") {
      return source;
    }
    let style = source.style;
    if (style.fills) {
      const fills = await Promise.all(
        style.fills.map((fill) => resolveImageFill(fill, context))
      );
      style = __spreadProps(__spreadValues({}, style), {
        fills: fills.filter((fill) => Boolean(fill))
      });
    }
    if (source.type === "image" && !hasOwnImageFill(source)) {
      const imageHash = await createImageHash(source.resourceId, context);
      if (imageHash) {
        const fills = ((_a = style.fills) != null ? _a : []).concat({
          type: "image",
          resourceId: imageHash,
          opacity: 1,
          scaleMode: "fill"
        });
        style = __spreadProps(__spreadValues({}, style), {
          fills
        });
      }
    }
    return __spreadProps(__spreadValues({}, source), {
      style
    });
  }
  function hasOwnImageFill(source) {
    var _a;
    return Boolean(
      (_a = source.style.fills) == null ? void 0 : _a.some(
        (fill) => fill.type === "image" && fill.resourceId === source.resourceId
      )
    );
  }
  async function resolveImageFill(fill, context) {
    if (fill.type !== "image") {
      return fill;
    }
    const imageHash = await createImageHash(fill.resourceId, context);
    return imageHash ? __spreadProps(__spreadValues({}, fill), { resourceId: imageHash }) : void 0;
  }
  async function createImageHash(resourceId, context) {
    const resource = findResource(context.document, resourceId);
    if (!resource) {
      context.warnings.push(
        createWarning("missing-image-resource", "Image resource is missing", "warning", {
          source: resourceId
        })
      );
      return void 0;
    }
    try {
      return await context.adapter.createImageAsync(resource.source);
    } catch (error) {
      context.warnings.push(
        createWarning("image-load-failed", "Image resource failed to load", "warning", {
          source: resource.source
        })
      );
      return void 0;
    }
  }
  async function applyTextProperties(target, source, context) {
    const textStyle = source.style.text;
    const fontName = toFontName(textStyle);
    let loadedFontName = fontName;
    if (context.options.loadFonts !== false) {
      loadedFontName = await loadFont(fontName, source, context);
    }
    target.fontName = loadedFontName;
    target.characters = source.text;
    if ((textStyle == null ? void 0 : textStyle.fontSize) !== void 0) {
      target.fontSize = textStyle.fontSize;
    }
    if ((textStyle == null ? void 0 : textStyle.lineHeight) !== void 0) {
      target.lineHeight = {
        unit: "PIXELS",
        value: textStyle.lineHeight
      };
    }
    if ((textStyle == null ? void 0 : textStyle.letterSpacing) !== void 0) {
      target.letterSpacing = {
        unit: "PIXELS",
        value: textStyle.letterSpacing
      };
    }
    if (textStyle == null ? void 0 : textStyle.textAlign) {
      target.textAlignHorizontal = mapTextAlign(textStyle.textAlign);
    }
    if (textStyle == null ? void 0 : textStyle.textDecoration) {
      target.textDecoration = { none: "NONE", underline: "UNDERLINE", strikethrough: "STRIKETHROUGH" }[textStyle.textDecoration];
    }
    if (textStyle == null ? void 0 : textStyle.textCase) {
      target.textCase = mapTextCase(textStyle.textCase);
    }
    if (textStyle == null ? void 0 : textStyle.color) {
      target.fills = [
        {
          type: "SOLID",
          color: toFigmaRgb(textStyle.color),
          opacity: 1
        }
      ];
    }
  }
  async function loadFont(fontName, source, context) {
    try {
      await context.adapter.loadFontAsync(fontName);
      return fontName;
    } catch (error) {
      const fallbackFontName = { family: "Inter", style: "Regular" };
      context.warnings.push(
        createWarning("font-load-failed", "Font failed to load; using fallback", "warning", {
          nodeId: source.id,
          source: `${fontName.family} ${fontName.style}`
        })
      );
      await context.adapter.loadFontAsync(fallbackFontName);
      return fallbackFontName;
    }
  }
  function toFontName(textStyle) {
    return {
      family: (textStyle == null ? void 0 : textStyle.fontFamily) || "Inter",
      style: fontStyleName(textStyle)
    };
  }
  function fontStyleName(textStyle) {
    var _a;
    if ((textStyle == null ? void 0 : textStyle.fontStyle) === "italic") {
      return textStyle.fontWeight >= 700 ? "Bold Italic" : "Italic";
    }
    if (((_a = textStyle == null ? void 0 : textStyle.fontWeight) != null ? _a : 400) >= 700) {
      return "Bold";
    }
    return "Regular";
  }
  function mapTextAlign(value) {
    switch (value) {
      case "center":
        return "CENTER";
      case "right":
        return "RIGHT";
      case "justified":
        return "JUSTIFIED";
      default:
        return "LEFT";
    }
  }
  function mapTextCase(value) {
    switch (value) {
      case "upper":
        return "UPPER";
      case "lower":
        return "LOWER";
      case "title":
        return "TITLE";
    }
  }
  function findResource(document, resourceId) {
    return document.resources.find((resource) => resource.id === resourceId);
  }
  function createFigmaAdapter(pluginApi = figma) {
    return {
      currentPage: pluginApi.currentPage,
      createFrame: () => pluginApi.createFrame(),
      createRectangle: () => pluginApi.createRectangle(),
      createText: () => pluginApi.createText(),
      createNodeFromSvg: (svg) => pluginApi.createNodeFromSvg(svg),
      appendChild: (parent, child) => {
        parent.appendChild(child);
      },
      removeNode: (node) => {
        node.remove();
      },
      loadFontAsync: (fontName) => pluginApi.loadFontAsync(fontName),
      createImageAsync: async (source) => {
        const embedded = /^data:[^,]*;base64,([\s\S]*)$/i.exec(source);
        const bytes = embedded ? pluginApi.base64Decode(decodeURIComponent(embedded[1])) : await fetchImageBytes(source);
        return pluginApi.createImage(bytes).hash;
      }
    };
  }
  async function fetchImageBytes(source) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`Image request failed: ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  }
  async function render(document, options = {}) {
    const result = await renderWithAdapter(document, createFigmaAdapter(), __spreadProps(__spreadValues({}, options), {
      parent: options.parent
    }));
    return result;
  }

  // plugin/main.js
  figma.showUI(__html__, { width: 460, height: 720, themeColors: true });
  var pageCache = /* @__PURE__ */ new Map();
  var pagesLoaded = false;
  var currentPageId = null;
  async function ensurePages() {
    if (pagesLoaded) return;
    await figma.loadAllPagesAsync();
    pagesLoaded = true;
  }
  async function getPage(group) {
    await ensurePages();
    if (pageCache.has(group)) return pageCache.get(group);
    let page = figma.root.children.find((p) => p.name === group);
    if (!page) {
      page = figma.createPage();
      page.name = group;
    }
    pageCache.set(group, page);
    return page;
  }
  function base64ToBytes(base64) {
    if (typeof figma.base64Decode === "function") return figma.base64Decode(base64);
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  figma.ui.onmessage = async (msg) => {
    if (msg.type === "render-image") {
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
        frame.fills = [{ type: "IMAGE", imageHash: image.hash, scaleMode: "FILL" }];
        figma.ui.postMessage({ type: "item-done", id: item.id, warnings: 0 });
      } catch (err) {
        figma.ui.postMessage({
          type: "item-error",
          id: item == null ? void 0 : item.id,
          message: String(err && err.message || err)
        });
      }
      return;
    }
    if (msg.type === "render-item") {
      const item = msg.item;
      try {
        const page = await getPage(item.group);
        const result = await render(item.doc, {
          parent: page,
          x: item.x,
          y: item.y,
          loadFonts: true
        });
        result.root.name = item.label || item.name;
        result.root.x = item.x;
        result.root.y = item.y;
        figma.ui.postMessage({
          type: "item-done",
          id: item.id,
          warnings: result.warnings.length
        });
      } catch (err) {
        figma.ui.postMessage({
          type: "item-error",
          id: item == null ? void 0 : item.id,
          message: String(err && err.message || err)
        });
      }
      return;
    }
    if (msg.type === "all-done") {
      figma.notify(`Selesai: ${msg.count} layar diimpor (${msg.failed} gagal).`, {
        timeout: 6e3,
        error: msg.failed > 0
      });
      return;
    }
    if (msg.type === "close") figma.closePlugin();
  };
})();
