var StoreKitPlugin = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // sketch/plugin.js
  var plugin_exports = {};
  __export(plugin_exports, {
    android: () => android,
    ios: () => ios
  });

  // frame.ts
  function layout(store, w, h) {
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h < w)
      throw Error("Select one portrait screen");
    const ios2 = store === "ios", width = ios2 ? 1320 : 1080, height = ios2 ? 2868 : 1920;
    const scale = Math.min(width * 0.84 / w, height * 0.84 / h);
    const sw = Math.round(w * scale), sh = Math.round(h * scale);
    const x = Math.round((width - sw) / 2), y = Math.round((height - sh) / 2);
    const radius = Math.round(sw * 0.08), rim = Math.round(sw * 0.025);
    return {
      name: ios2 ? "App Store" : "Google Play",
      width,
      height,
      color: ios2 ? "#E1EBFF" : "#DDF7EF",
      screen: { name: "Screen", x, y, width: sw, height: sh, radius },
      shell: {
        name: "Bezel",
        x: x - rim,
        y: y - rim,
        width: sw + 2 * rim,
        height: sh + 2 * rim,
        radius: radius + rim
      }
    };
  }

  // sketch/plugin.js
  var sketch = __require("sketch");
  function place(store) {
    const doc = sketch.getSelectedDocument();
    if (!doc || doc.selectedLayers.length !== 1)
      return sketch.UI.message("Select one portrait screen.");
    const layer = doc.selectedLayers.layers[0];
    let board;
    try {
      const plan = layout(store, layer.frame.width, layer.frame.height);
      const data = sketch.export(layer, {
        formats: "png",
        output: false,
        scales: String(plan.screen.width / layer.frame.width)
      });
      const page = doc.selectedPage;
      const x = page.layers.reduce(
        (edge, item) => Math.max(edge, item.frame.x + item.frame.width),
        0
      ) + 80;
      board = new sketch.Group({
        parent: page,
        name: "AppLaunchFlow \xB7 " + plan.name,
        frame: new sketch.Rectangle(x, 0, plan.width, plan.height)
      });
      new sketch.ShapePath({
        parent: board,
        name: "Background",
        frame: new sketch.Rectangle(0, 0, plan.width, plan.height),
        style: { fills: [plan.color], borders: [] }
      });
      const { shell, screen } = plan;
      const rect = (p) => new sketch.Rectangle(p.x, p.y, p.width, p.height);
      const bezel = new sketch.ShapePath({
        parent: board,
        name: shell.name,
        frame: rect(shell),
        style: { fills: ["#111827"], borders: [] }
      });
      bezel.points.forEach((p) => p.cornerRadius = shell.radius);
      const image = new sketch.Image({
        parent: board,
        name: screen.name,
        image: data,
        frame: rect(screen)
      });
      image.frame = rect(screen);
      board.exportFormats = [{ fileFormat: "png", size: "1x" }];
      doc.selectedLayers.clear();
      board.selected = true;
      sketch.UI.message(
        "Store screenshot ready. Export the selected group at 1\xD7."
      );
    } catch (e) {
      if (board) board.remove();
      sketch.UI.message(
        "Could not frame this selection. Select one portrait screen and retry."
      );
    }
  }
  function ios() {
    place("ios");
  }
  function android() {
    place("android");
  }
  return __toCommonJS(plugin_exports);
})();
function ios(){ StoreKitPlugin.ios() }
function android(){ StoreKitPlugin.android() }
