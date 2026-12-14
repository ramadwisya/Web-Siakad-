(() => {
  // node_modules/html2figma/dist/convert.js
  function parseBackgroundImage(value) {
    const trimmed = value.trim();
    if (!trimmed || trimmed === "none") {
      return { kind: "none" };
    }
    if (hasTopLevelComma(trimmed)) {
      return { kind: "unsupported", reason: "multiple" };
    }
    if (/\b(?:linear|radial|conic)-gradient\(/i.test(trimmed)) {
      return { kind: "unsupported", reason: "gradient" };
    }
    const match = trimmed.match(/^url\(\s*(['"]?)(.*?)\1\s*\)$/i);
    if (match?.[2]) {
      return { kind: "url", url: match[2].trim() };
    }
    return { kind: "unsupported", reason: "unknown" };
  }
  function imageMimeType(source) {
    const embedded = /^data:(image\/[a-z0-9.+-]+)(?:;|,)/i.exec(source);
    if (embedded) return embedded[1].toLowerCase();
    const path = source.split("?")[0]?.toLowerCase() ?? "";
    if (path.endsWith(".png")) {
      return "image/png";
    }
    if (path.endsWith(".jpg") || path.endsWith(".jpeg")) {
      return "image/jpeg";
    }
    if (path.endsWith(".gif")) {
      return "image/gif";
    }
    if (path.endsWith(".webp")) {
      return "image/webp";
    }
    if (path.endsWith(".svg")) {
      return "image/svg+xml";
    }
    return void 0;
  }
  function hasTopLevelComma(value) {
    let depth = 0;
    for (const char of value) {
      if (char === "(") depth += 1;
      if (char === ")") depth = Math.max(0, depth - 1);
      if (char === "," && depth === 0) return true;
    }
    return false;
  }
  function createWarning(code, message, severity = "warning", extra = {}) {
    return {
      code,
      message,
      severity,
      ...extra
    };
  }
  function addImageResource(source, resources) {
    const id = `resource-${resources.length + 1}`;
    resources.push({ id, type: "image", source, mimeType: imageMimeType(source) });
    return id;
  }
  function serializeSvg(element, nodeId) {
    const warnings = [];
    const clone = element.cloneNode(true);
    for (const use of Array.from(clone.querySelectorAll("use"))) {
      const href = use.getAttribute("href") || use.getAttribute("xlink:href");
      if (!href?.startsWith("#")) {
        continue;
      }
      const symbol = element.ownerDocument.getElementById(href.slice(1));
      if (!symbol) {
        const warning = createWarning(
          "svg-use-unresolved",
          "SVG use reference could not be resolved",
          "warning",
          {
            nodeId,
            source: href
          }
        );
        warnings.push(warning);
        continue;
      }
      use.replaceWith(...Array.from(symbol.childNodes).map((child) => child.cloneNode(true)));
    }
    return { data: clone.outerHTML, warnings };
  }
  var PX_LENGTH_RE = /^(-?(?:\d+|\d*\.\d+))px$/i;
  function parsePx(value) {
    const match = value.trim().match(PX_LENGTH_RE);
    if (!match) {
      return void 0;
    }
    const parsed = Number(match[1]);
    return Number.isFinite(parsed) ? parsed : void 0;
  }
  function parseOptionalPx(value, fallback = 0) {
    return parsePx(value) ?? fallback;
  }
  function createTextNode(textNode, text, id, parentStyle, parentBounds, parentPath) {
    return {
      id,
      type: "text",
      name: "#text",
      text,
      bounds: readTextBounds(textNode, parentStyle, parentBounds),
      style: parentStyle,
      source: {
        tagName: "#text",
        path: `${parentPath} > #text`
      },
      warnings: [],
      children: []
    };
  }
  function readTextBounds(textNode, parentStyle, fallbackBounds) {
    const document = textNode.ownerDocument;
    if (!document) {
      return fallbackBounds;
    }
    const range = document.createRange();
    range.selectNodeContents(textNode);
    const rects = Array.from(range.getClientRects()).filter(
      (rect2) => rect2.width > 0 && rect2.height > 0
    );
    const rect = rects.length > 0 ? unionRects(rects) : range.getBoundingClientRect();
    range.detach();
    if (rect.width === 0 || rect.height === 0) {
      return fallbackBounds;
    }
    let y = rect.y;
    let height = rect.height;
    const parent = textNode.parentElement;
    const lineHeight = parentStyle.text?.lineHeight;
    let usesBlockLineBox = false;
    if (parent && parent.children.length === 0 && lineHeight !== void 0) {
      const computed = window.getComputedStyle(parent);
      const textNodes = Array.from(parent.childNodes).filter(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
      );
      if (computed.display === "block" && textNodes.length === 1) {
        y = fallbackBounds.y + parseOptionalPx(computed.paddingTop, 0) + parseOptionalPx(computed.borderTopWidth, 0);
        height = lineHeight * Math.max(1, new Set(rects.map((line) => line.y)).size);
        usesBlockLineBox = true;
      }
    }
    if (!usesBlockLineBox && lineHeight !== void 0 && rects.length === 1 && lineHeight > rect.height) {
      y -= (lineHeight - rect.height) / 2;
      height = lineHeight;
    }
    if (parentStyle.text?.textAlign === "center" || parentStyle.text?.textAlign === "right" || parentStyle.text?.textAlign === "justified") {
      return {
        x: fallbackBounds.x,
        y,
        width: fallbackBounds.width,
        height
      };
    }
    return {
      x: rect.x,
      y,
      width: hasElementSiblings(textNode) ? expandInlineTextWidth(rect.width, parentStyle, fallbackBounds, rect.x) : Math.max(rect.width, fallbackBounds.x + fallbackBounds.width - rect.x),
      height
    };
  }
  function expandInlineTextWidth(width, parentStyle, fallbackBounds, x) {
    const fontSize = parentStyle.text?.fontSize ?? 16;
    const tolerance = Math.min(24, Math.max(8, fontSize * 0.35));
    return Math.min(width + tolerance, fallbackBounds.x + fallbackBounds.width - x);
  }
  function hasElementSiblings(textNode) {
    const parent = textNode.parentElement;
    return Boolean(parent && parent.children.length > 0);
  }
  function unionRects(rects) {
    let left = rects[0].left;
    let top = rects[0].top;
    let right = rects[0].right;
    let bottom = rects[0].bottom;
    for (const rect of rects.slice(1)) {
      left = Math.min(left, rect.left);
      top = Math.min(top, rect.top);
      right = Math.max(right, rect.right);
      bottom = Math.max(bottom, rect.bottom);
    }
    return {
      x: left,
      y: top,
      width: right - left,
      height: bottom - top
    };
  }
  function createBorderRectangleBounds(side, bounds, weight) {
    switch (side) {
      case "top":
        return { x: bounds.x, y: bounds.y, width: bounds.width, height: weight };
      case "right":
        return {
          x: bounds.x + bounds.width - weight,
          y: bounds.y,
          width: weight,
          height: bounds.height
        };
      case "bottom":
        return {
          x: bounds.x,
          y: bounds.y + bounds.height - weight,
          width: bounds.width,
          height: weight
        };
      case "left":
        return { x: bounds.x, y: bounds.y, width: weight, height: bounds.height };
    }
  }
  function createBorderRectangleNode(parent, side, paint, id) {
    return {
      id,
      type: "rectangle",
      name: `#border-${side}`,
      bounds: createBorderRectangleBounds(side, parent.bounds, paint.weight),
      style: {
        fills: [{ type: "solid", color: paint.color, opacity: paint.opacity }]
      },
      source: {
        tagName: "#border",
        path: `${parent.source.path} > #border-${side}`
      },
      warnings: [],
      children: []
    };
  }
  function readBounds(element) {
    const rect = element.getBoundingClientRect();
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height
    };
  }
  function mapJustifyContent(value) {
    switch (value) {
      case "center":
        return "center";
      case "flex-end":
      case "end":
      case "right":
        return "max";
      case "space-between":
        return "space-between";
      default:
        return "min";
    }
  }
  function mapAlignItems(value) {
    switch (value) {
      case "center":
        return "center";
      case "flex-end":
      case "end":
        return "max";
      default:
        return "min";
    }
  }
  function readFlexLayout(element, style) {
    if (style.display !== "flex" && style.display !== "inline-flex") {
      return void 0;
    }
    if (!canPreserveFlexFlow(element, style)) {
      return void 0;
    }
    const layout = {
      mode: style.flexDirection === "row" ? "horizontal" : "vertical",
      gap: parseOptionalPx(style.flexDirection === "row" ? style.columnGap : style.rowGap, 0),
      padding: {
        // Figma padding is measured from the frame edge; CSS content starts
        // inside both padding and border, including transparent borders.
        top: parseOptionalPx(style.paddingTop, 0) + parseOptionalPx(style.borderTopWidth, 0),
        right: parseOptionalPx(style.paddingRight, 0) + parseOptionalPx(style.borderRightWidth, 0),
        bottom: parseOptionalPx(style.paddingBottom, 0) + parseOptionalPx(style.borderBottomWidth, 0),
        left: parseOptionalPx(style.paddingLeft, 0) + parseOptionalPx(style.borderLeftWidth, 0)
      },
      primaryAxisAlignItems: mapJustifyContent(style.justifyContent),
      counterAxisAlignItems: mapAlignItems(style.alignItems),
      wraps: false
    };
    return matchesMeasuredLayout(element, layout) ? layout : void 0;
  }
  function canPreserveFlexFlow(element, style) {
    if (!["row", "column"].includes(style.flexDirection) || style.flexWrap !== "nowrap" || style.direction !== "ltr" || style.writingMode !== "horizontal-tb" || style.transform !== "none" || !["normal", "flex-start", "start", "center", "flex-end", "end", "space-between"].includes(style.justifyContent) || !["normal", "stretch", "flex-start", "start", "center", "flex-end", "end"].includes(style.alignItems) || element.shadowRoot || Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())) {
      return false;
    }
    return Array.from(element.children).every((child) => {
      const childStyle = window.getComputedStyle(child);
      if (childStyle.display === "none") return true;
      return childStyle.position !== "absolute" && childStyle.position !== "fixed" && childStyle.visibility !== "hidden" && childStyle.display !== "contents" && childStyle.order === "0" && childStyle.transform === "none" && [childStyle.marginTop, childStyle.marginRight, childStyle.marginBottom, childStyle.marginLeft].every((value) => value === "0px");
    });
  }
  function matchesMeasuredLayout(element, layout) {
    const parent = element.getBoundingClientRect();
    const children = Array.from(element.children).filter((child) => window.getComputedStyle(child).display !== "none").map((child) => child.getBoundingClientRect());
    const horizontal = layout.mode === "horizontal";
    const start = horizontal ? layout.padding.left : layout.padding.top;
    const end = horizontal ? layout.padding.right : layout.padding.bottom;
    const crossStart = horizontal ? layout.padding.top : layout.padding.left;
    const crossEnd = horizontal ? layout.padding.bottom : layout.padding.right;
    const available = (horizontal ? parent.width : parent.height) - start - end;
    const crossAvailable = (horizontal ? parent.height : parent.width) - crossStart - crossEnd;
    const occupied = children.reduce((sum, child) => sum + (horizontal ? child.width : child.height), 0);
    const free = available - occupied - Math.max(0, children.length - 1) * layout.gap;
    let position = start + alignmentOffset(layout.primaryAxisAlignItems, free);
    const gap = layout.primaryAxisAlignItems === "space-between" && children.length > 1 ? layout.gap + Math.max(0, free) / (children.length - 1) : layout.gap;
    for (const child of children) {
      const expectedCross = crossStart + alignmentOffset(
        layout.counterAxisAlignItems,
        crossAvailable - (horizontal ? child.height : child.width)
      );
      const actualMain = horizontal ? child.x - parent.x : child.y - parent.y;
      const actualCross = horizontal ? child.y - parent.y : child.x - parent.x;
      if (Math.abs(actualMain - position) > 0.25 || Math.abs(actualCross - expectedCross) > 0.25) {
        return false;
      }
      position += (horizontal ? child.width : child.height) + gap;
    }
    return true;
  }
  function alignmentOffset(alignment, free) {
    return alignment === "center" ? free / 2 : alignment === "max" ? free : 0;
  }
  var RGB_FUNCTION_RE = /^rgba?\((.*)\)$/i;
  var NUMERIC_COMPONENT_RE = /^-?(?:\d+|\d*\.\d+)$/;
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }
  function normalizeChannel(value) {
    return clamp(value, 0, 255) / 255;
  }
  function parseCssColor(value) {
    const trimmed = value.trim();
    if (trimmed.toLowerCase() === "transparent") {
      return void 0;
    }
    const match = trimmed.match(RGB_FUNCTION_RE);
    if (!match) {
      return void 0;
    }
    const parts = match[1]?.split(",").map((part) => part.trim()) ?? [];
    if (parts.length !== 3 && parts.length !== 4) {
      return void 0;
    }
    if (!parts.every((part) => NUMERIC_COMPONENT_RE.test(part))) {
      return void 0;
    }
    const [red, green, blue] = parts.slice(0, 3).map(Number);
    const rawOpacity = parts[3] === void 0 ? 1 : Number(parts[3]);
    if (red === void 0 || green === void 0 || blue === void 0 || !Number.isFinite(red) || !Number.isFinite(green) || !Number.isFinite(blue) || !Number.isFinite(rawOpacity)) {
      return void 0;
    }
    const opacity = clamp(rawOpacity, 0, 1);
    if (opacity === 0) {
      return void 0;
    }
    return {
      color: {
        r: normalizeChannel(red),
        g: normalizeChannel(green),
        b: normalizeChannel(blue)
      },
      opacity
    };
  }
  var FONT_WEIGHT_KEYWORDS = {
    thin: 100,
    extralight: 200,
    "extra-light": 200,
    ultralight: 200,
    "ultra-light": 200,
    light: 300,
    normal: 400,
    regular: 400,
    medium: 500,
    semibold: 600,
    "semi-bold": 600,
    demibold: 600,
    "demi-bold": 600,
    bold: 700,
    extrabold: 800,
    "extra-bold": 800,
    ultrabold: 800,
    "ultra-bold": 800,
    black: 900,
    heavy: 900
  };
  function firstFontFamily(fontFamily) {
    const first = fontFamily.split(",")[0]?.trim() ?? "";
    return first.replace(/^["']|["']$/g, "");
  }
  function normalizeFontWeight(value) {
    const trimmed = value.trim().toLowerCase();
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric)) {
      return Math.min(1e3, Math.max(1, numeric));
    }
    return FONT_WEIGHT_KEYWORDS[trimmed] ?? 400;
  }
  var COLOR_FUNCTION_RE = /rgba?\([^)]*\)/i;
  function splitShadowList(value) {
    const shadows = [];
    let depth = 0;
    let start = 0;
    for (let index = 0; index < value.length; index += 1) {
      const character = value[index];
      if (character === "(") {
        depth += 1;
      } else if (character === ")") {
        depth = Math.max(0, depth - 1);
      } else if (character === "," && depth === 0) {
        shadows.push(value.slice(start, index).trim());
        start = index + 1;
      }
    }
    shadows.push(value.slice(start).trim());
    return shadows.filter(Boolean);
  }
  function parseSingleShadow(value) {
    if (/\binset\b/i.test(value)) {
      return void 0;
    }
    const colorMatch = value.match(COLOR_FUNCTION_RE);
    if (!colorMatch) {
      return void 0;
    }
    const parsedColor = parseCssColor(colorMatch[0]);
    if (!parsedColor) {
      return void 0;
    }
    const valueWithoutColor = value.replace(colorMatch[0], " ");
    const lengthTokens = valueWithoutColor.trim().split(/\s+/).filter(Boolean);
    const lengths = lengthTokens.map(parsePx);
    if (lengths.some((length) => length === void 0)) {
      return void 0;
    }
    if (lengths.length < 2) {
      return void 0;
    }
    return {
      type: "drop-shadow",
      color: parsedColor.color,
      opacity: parsedColor.opacity,
      offsetX: lengths[0] ?? 0,
      offsetY: lengths[1] ?? 0,
      blur: lengths[2] ?? 0,
      spread: lengths[3] ?? 0
    };
  }
  function parseBoxShadow(value) {
    if (value.trim().toLowerCase() === "none") {
      return [];
    }
    return splitShadowList(value).flatMap((shadow) => {
      const parsed = parseSingleShadow(shadow);
      return parsed ? [parsed] : [];
    });
  }
  function readStyle(element, nodeId, resources) {
    const computedStyle = window.getComputedStyle(element);
    const style = {};
    const warnings = [];
    const background = parseCssColor(computedStyle.backgroundColor);
    if (background) {
      style.fills = [
        {
          type: "solid",
          color: background.color,
          opacity: background.opacity
        }
      ];
    }
    const backgroundImage = parseBackgroundImage(computedStyle.backgroundImage);
    if (backgroundImage.kind === "url") {
      const resourceId = addImageResource(backgroundImage.url, resources);
      style.fills = [
        ...style.fills ?? [],
        {
          type: "image",
          resourceId,
          opacity: 1,
          scaleMode: computedStyle.backgroundSize === "contain" ? "fit" : "fill"
        }
      ];
    } else if (backgroundImage.kind === "unsupported") {
      warnings.push(
        createWarning(
          "unsupported-background-image",
          "CSS background image is not supported",
          "warning",
          {
            nodeId,
            cssProperty: "background-image",
            source: computedStyle.backgroundImage
          }
        )
      );
    }
    const borderSides = readBorderSides(computedStyle, nodeId, warnings);
    const uniformStroke = readUniformBorderStroke(borderSides);
    if (uniformStroke) {
      style.strokes = [uniformStroke];
    }
    style.cornerRadius = {
      topLeft: parseOptionalPx(computedStyle.borderTopLeftRadius, 0),
      topRight: parseOptionalPx(computedStyle.borderTopRightRadius, 0),
      bottomRight: parseOptionalPx(computedStyle.borderBottomRightRadius, 0),
      bottomLeft: parseOptionalPx(computedStyle.borderBottomLeftRadius, 0)
    };
    const opacity = Number(computedStyle.opacity);
    if (Number.isFinite(opacity) && opacity < 1) {
      style.opacity = opacity;
    }
    const effects = parseBoxShadow(computedStyle.boxShadow);
    if (effects.length > 0) {
      style.effects = effects;
    }
    style.text = readTextStyle(computedStyle);
    const layout = readFlexLayout(element, computedStyle);
    if (layout) {
      style.layout = layout;
    } else if (computedStyle.display === "flex" || computedStyle.display === "inline-flex") {
      warnings.push(createWarning(
        "flex-layout-fallback",
        "Flex layout uses measured absolute positions",
        "warning",
        { nodeId, cssProperty: "display", source: computedStyle.flexDirection }
      ));
    }
    if (computedStyle.display === "grid" || computedStyle.display === "inline-grid") {
      warnings.push(
        createWarning("unsupported-css-grid", "CSS grid layout is not supported", "warning", {
          nodeId,
          cssProperty: "display",
          source: computedStyle.display
        })
      );
    }
    if (computedStyle.transform !== "none") {
      warnings.push(
        createWarning("unsupported-transform", "CSS transforms are not supported", "warning", {
          nodeId,
          cssProperty: "transform",
          source: computedStyle.transform
        })
      );
    }
    return {
      style,
      warnings,
      borderSides: style.strokes ? [] : borderSides
    };
  }
  function readBorderSides(style, nodeId, warnings) {
    return BORDER_SIDES.map((side) => readBorderSide(style, side, nodeId, warnings)).filter((side) => Boolean(side));
  }
  function readBorderSide(style, side, nodeId, warnings) {
    const weight = parseOptionalPx(readBorderSideProperty(style, side, "Width"), 0);
    const borderStyle = readBorderSideProperty(style, side, "Style");
    if (weight <= 0 || borderStyle === "none" || borderStyle === "hidden") {
      return void 0;
    }
    const color = parseCssColor(readBorderSideProperty(style, side, "Color"));
    if (!color) {
      return void 0;
    }
    if (borderStyle !== "solid") {
      warnings.push(
        createWarning(
          "unsupported-border-style",
          "Only solid CSS border styles are supported",
          "warning",
          {
            nodeId,
            cssProperty: `border-${side}-style`,
            source: borderStyle
          }
        )
      );
      return void 0;
    }
    return {
      side,
      color: color.color,
      opacity: color.opacity,
      weight
    };
  }
  function readBorderSideProperty(style, side, property) {
    return style[`border${capitalize(side)}${property}`];
  }
  function readUniformBorderStroke(borderSides) {
    if (borderSides.length !== BORDER_SIDES.length) {
      return void 0;
    }
    const [first, ...rest] = borderSides;
    if (!first || !rest.every((side) => equalBorderPaint(side, first))) {
      return void 0;
    }
    return borderPaintToStroke(first);
  }
  function equalBorderPaint(a, b) {
    return a.weight === b.weight && a.opacity === b.opacity && a.color.r === b.color.r && a.color.g === b.color.g && a.color.b === b.color.b;
  }
  function borderPaintToStroke(border) {
    return {
      color: border.color,
      opacity: border.opacity,
      weight: border.weight,
      align: "inside"
    };
  }
  function capitalize(value) {
    return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
  }
  function readTextStyle(style) {
    const color = parseCssColor(style.color);
    const textStyle = {
      fontFamily: firstFontFamily(style.fontFamily),
      fontSize: parseOptionalPx(style.fontSize, 0),
      fontWeight: normalizeFontWeight(style.fontWeight)
    };
    if (style.fontStyle === "italic") {
      textStyle.fontStyle = "italic";
    } else if (style.fontStyle === "normal") {
      textStyle.fontStyle = "normal";
    }
    const lineHeight = parseOptionalPx(style.lineHeight, Number.NaN);
    if (Number.isFinite(lineHeight)) {
      textStyle.lineHeight = lineHeight;
    }
    const letterSpacing = parseOptionalPx(style.letterSpacing, Number.NaN);
    if (Number.isFinite(letterSpacing)) {
      textStyle.letterSpacing = letterSpacing;
    }
    textStyle.textAlign = mapTextAlign(style.textAlign);
    textStyle.textDecoration = mapTextDecoration(style.textDecorationLine);
    textStyle.textCase = mapTextTransform(style.textTransform);
    if (color) {
      textStyle.color = color.color;
    }
    return textStyle;
  }
  var BORDER_SIDES = ["top", "right", "bottom", "left"];
  function mapTextAlign(value) {
    switch (value) {
      case "center":
      case "right":
        return value;
      case "justify":
        return "justified";
      default:
        return "left";
    }
  }
  function mapTextDecoration(value) {
    if (value.includes("line-through")) {
      return "strikethrough";
    }
    if (value.includes("underline")) {
      return "underline";
    }
    return "none";
  }
  function mapTextTransform(value) {
    switch (value) {
      case "uppercase":
        return "upper";
      case "lowercase":
        return "lower";
      case "capitalize":
        return "title";
      default:
        return void 0;
    }
  }
  function convertElement(element, context, depth = 0, shadowRootPath) {
    if (element instanceof HTMLSourceElement) {
      return void 0;
    }
    if (context.options.maxDepth !== void 0 && depth > context.options.maxDepth) {
      return void 0;
    }
    const computedStyle = window.getComputedStyle(element);
    if (context.options.includeHidden !== true && (computedStyle.display === "none" || computedStyle.visibility === "hidden")) {
      return void 0;
    }
    const id = nextNodeId(context);
    const bounds = readBounds(element);
    const source = readSource(element, shadowRootPath);
    const { style, warnings, borderSides } = readStyle(element, id, context.resources);
    context.warnings.push(...warnings);
    if (element instanceof HTMLVideoElement && element.poster) {
      warnUnsupportedBorderChildren(context, warnings, id, borderSides, "video poster");
      const resourceId = addImageResource(element.poster, context.resources);
      return {
        id,
        name: readableName(element),
        bounds,
        style,
        source,
        warnings,
        children: [],
        type: "image",
        resourceId
      };
    }
    if (element instanceof HTMLCanvasElement) {
      warnUnsupportedBorderChildren(context, warnings, id, borderSides, "canvas");
      try {
        const resourceId = addImageResource(element.toDataURL("image/png"), context.resources);
        return {
          id,
          name: readableName(element),
          bounds,
          style: { ...style, fills: [
            ...style.fills ?? [],
            { type: "image", resourceId, opacity: 1, scaleMode: "fill" }
          ] },
          source,
          warnings,
          children: [],
          type: "image",
          resourceId
        };
      } catch {
        const warning = createWarning(
          "canvas-export-failed",
          "Canvas pixels could not be exported",
          "warning",
          { nodeId: id, source: source.path }
        );
        context.warnings.push(warning);
        warnings.push(warning);
      }
    }
    const children = convertChildren(
      element,
      context,
      depth,
      style,
      bounds,
      source.path,
      shadowRootPath
    );
    if (element instanceof HTMLPictureElement && children.length === 0) {
      return void 0;
    }
    const baseNode = {
      id,
      name: readableName(element),
      bounds,
      style,
      source,
      warnings,
      children
    };
    if (element instanceof HTMLVideoElement) {
      const warning = createWarning(
        "video-poster-missing",
        "Video poster is missing; rendering video as a frame",
        "warning",
        {
          nodeId: id,
          source: source.path
        }
      );
      context.warnings.push(warning);
      baseNode.warnings.push(warning);
    }
    if (element instanceof HTMLImageElement) {
      warnUnsupportedBorderChildren(context, baseNode.warnings, id, borderSides, "image");
      const resourceId = addImageResource(element.currentSrc || element.src, context.resources);
      return {
        ...baseNode,
        style: { ...style, fills: [
          ...style.fills ?? [],
          {
            type: "image",
            resourceId,
            opacity: 1,
            scaleMode: computedStyle.objectFit === "contain" ? "fit" : "fill"
          }
        ] },
        type: "image",
        resourceId,
        alt: element.alt || void 0
      };
    }
    if (element instanceof SVGElement && element.ownerSVGElement === null) {
      warnUnsupportedBorderChildren(context, baseNode.warnings, id, borderSides, "svg");
      const resourceId = `resource-${context.resources.length + 1}`;
      const svg = serializeSvg(element, id);
      context.warnings.push(...svg.warnings);
      baseNode.warnings.push(...svg.warnings);
      context.resources.push({
        id: resourceId,
        type: "svg",
        source: cssPath(element),
        data: svg.data,
        mimeType: "image/svg+xml"
      });
      return {
        ...baseNode,
        type: "svg",
        resourceId
      };
    }
    if (!style.layout && children.length === 0 && hasVisualBox(style) && borderSides.length === 0) {
      return {
        ...baseNode,
        type: "rectangle"
      };
    }
    const node = {
      ...baseNode,
      type: "frame"
    };
    node.children.push(
      ...borderSides.map(
        (paint) => createBorderRectangleNode(node, paint.side, paint, nextNodeId(context))
      )
    );
    return node;
  }
  function warnUnsupportedBorderChildren(context, nodeWarnings, nodeId, borderSides, nodeType) {
    if (borderSides.length === 0) {
      return;
    }
    const warning = createWarning(
      "unsupported-border-style",
      `Asymmetric border helpers cannot be attached to ${nodeType} nodes`,
      "warning",
      {
        nodeId,
        cssProperty: "border",
        source: nodeType
      }
    );
    context.warnings.push(warning);
    nodeWarnings.push(warning);
  }
  function convertChildren(element, context, depth, parentStyle, parentBounds, parentPath, shadowRootPath) {
    const children = [];
    for (const child of Array.from(element.childNodes)) {
      const childDepth = depth + 1;
      if (child.nodeType === Node.TEXT_NODE) {
        if (context.options.maxDepth !== void 0 && childDepth > context.options.maxDepth) {
          continue;
        }
        const text = collapseText(child.textContent ?? "");
        if (text) {
          children.push(createTextNode(child, text, nextNodeId(context), parentStyle, parentBounds, parentPath));
        }
        continue;
      }
      if (child instanceof Element) {
        const childNode = convertElement(child, context, childDepth, shadowRootPath);
        if (childNode) {
          children.push(childNode);
        }
      }
    }
    if (element.shadowRoot) {
      const rootPath = `${parentPath}::shadow`;
      for (const child of Array.from(element.shadowRoot.childNodes)) {
        const childDepth = depth + 1;
        if (child.nodeType === Node.TEXT_NODE) {
          if (context.options.maxDepth !== void 0 && childDepth > context.options.maxDepth) {
            continue;
          }
          const text = collapseText(child.textContent ?? "");
          if (text) {
            children.push(createTextNode(child, text, nextNodeId(context), parentStyle, parentBounds, rootPath));
          }
          continue;
        }
        if (child instanceof Element) {
          const childNode = convertElement(child, context, childDepth, rootPath);
          if (childNode) {
            children.push(childNode);
          }
        }
      }
    }
    return children;
  }
  function nextNodeId(context) {
    const id = `node-${context.nextId}`;
    context.nextId += 1;
    return id;
  }
  function hasVisualBox(style) {
    return Boolean(
      style.fills?.length || style.strokes?.length || style.effects?.length || style.cornerRadius && Object.values(style.cornerRadius).some((radius) => radius > 0)
    );
  }
  function collapseText(text) {
    return text.replace(/\s+/g, " ").trim();
  }
  function readableName(element) {
    const tagName = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : "";
    const className = Array.from(element.classList).map((name) => `.${name}`).join("");
    return `${tagName}${id}${className}`;
  }
  function readSource(element, shadowRootPath) {
    return {
      tagName: element.tagName.toLowerCase(),
      path: shadowRootPath ? shadowCssPath(element, shadowRootPath) : cssPath(element)
    };
  }
  function shadowCssPath(element, rootPath) {
    const parts = [];
    let current = element;
    while (current) {
      parts.unshift(readableName(current));
      current = current.parentElement;
    }
    return `${rootPath} > ${parts.join(" > ")}`;
  }
  function cssPath(element) {
    const parts = [];
    let current = element;
    while (current) {
      const tagName = current.tagName.toLowerCase();
      const id = current.id ? `#${current.id}` : "";
      const className = Array.from(current.classList).map((name) => `.${name}`).join("");
      const sameTagSiblings = current.parentElement ? Array.from(current.parentElement.children).filter(
        (sibling) => sibling.tagName === current?.tagName
      ) : [];
      const index = sameTagSiblings.length > 1 ? `:nth-of-type(${sameTagSiblings.indexOf(current) + 1})` : "";
      parts.unshift(`${tagName}${id}${className}${index}`);
      current = current.parentElement;
    }
    return parts.join(" > ");
  }
  function convert(input, options = {}) {
    const rootElement = input instanceof Document ? input.documentElement : input;
    const context = {
      options,
      resources: [],
      warnings: [],
      nextId: 1
    };
    const root = convertElement(rootElement, context);
    if (!root) {
      throw new Error("Unable to convert root element");
    }
    return {
      version: 1,
      root,
      resources: context.resources,
      warnings: context.warnings,
      metadata: {
        sourceUrl: window.location.href,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        },
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    };
  }

  // browser-entry.js
  window.__h2fConvert = (el, opts) => convert(el, opts);
})();
