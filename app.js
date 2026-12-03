(function () {
  "use strict";

  const S = 1000;

  const DEFAULT_FONT = '"Microsoft YaHei", "PingFang SC", sans-serif';

  const templates = [
    { id: "sunset", name: "晚霞", colors: ["#ff9a9e", "#fad0c4"], emoji: "🌅" },
    { id: "dream", name: "紫梦", colors: ["#a18cd1", "#fbc2eb"], emoji: "🔮" },
    { id: "lemon", name: "柠檬", colors: ["#f6d365", "#fda085"], emoji: "🍋" },
    { id: "sky", name: "晴空", colors: ["#89f7fe", "#66a6ff"], emoji: "☁️" },
    { id: "night", name: "暗夜", colors: ["#232526", "#414345"], emoji: "🌙" },
    { id: "sakura", name: "樱花", colors: ["#ffdde1", "#ee9ca7"], emoji: "🌸" },
    { id: "lime", name: "青柠", colors: ["#d4fc79", "#96e6a1"], emoji: "🍀" },
    { id: "coffee", name: "拿铁", colors: ["#c79081", "#dfa579"], emoji: "☕" },
    { id: "neon", name: "电光", colors: ["#4facfe", "#00f2fe"], emoji: "⚡" },
    { id: "rose", name: "玫瑰", colors: ["#f78ca0", "#f9748f"], emoji: "🌹" },
    { id: "grape", name: "葡萄", colors: ["#6a11cb", "#2575fc"], emoji: "🍇" },
    { id: "mint", name: "薄荷", colors: ["#43e97b", "#38f9d7"], emoji: "🌿" },
  ];

  const stage = document.getElementById("stage");
  const bgCanvas = document.getElementById("bgCanvas");
  const textLayerContainer = document.getElementById("textLayerContainer");
  const layerList = document.getElementById("layerList");
  const layerCount = document.getElementById("layerCount");
  const templateGrid = document.getElementById("templateGrid");
  const fileInput = document.getElementById("fileInput");
  const toast = document.getElementById("toast");
  const textEditor = document.getElementById("textEditor");
  const emptyTextTip = document.getElementById("emptyTextTip");

  const controls = {
    text: document.getElementById("textInput"),
    font: document.getElementById("fontSelect"),
    size: document.getElementById("fontSize"),
    sizeOut: document.getElementById("fontSizeOut"),
    color: document.getElementById("textColor"),
    strokeColor: document.getElementById("strokeColor"),
    strokeWidth: document.getElementById("strokeWidth"),
    strokeWidthOut: document.getElementById("strokeWidthOut"),
    bold: document.getElementById("boldToggle"),
    shadow: document.getElementById("shadowToggle"),
    uppercase: document.getElementById("uppercaseToggle"),
    rotation: document.getElementById("rotation"),
    rotationOut: document.getElementById("rotationOut"),
  };

  const filterControls = {
    brightness: document.getElementById("filterBrightness"),
    contrast: document.getElementById("filterContrast"),
    saturation: document.getElementById("filterSaturation"),
    blur: document.getElementById("filterBlur"),
    grayscale: document.getElementById("filterGrayscale"),
  };
  const filterOutputs = {
    brightness: document.getElementById("filterBrightnessOut"),
    contrast: document.getElementById("filterContrastOut"),
    saturation: document.getElementById("filterSaturationOut"),
    blur: document.getElementById("filterBlurOut"),
    grayscale: document.getElementById("filterGrayscaleOut"),
  };

  const state = {
    background: { type: "none", templateId: null, image: null },
    filter: { brightness: 100, contrast: 100, saturation: 100, blur: 0, grayscale: 0 },
    layers: [],
    selectedId: null,
    nextId: 1,
  };

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function getSelected() {
    return state.layers.find((l) => l.id === state.selectedId) || null;
  }

  function getTemplate(id) {
    return templates.find((t) => t.id === id) || null;
  }

  function filterString() {
    const f = state.filter;
    return (
      "brightness(" + f.brightness + "%) " +
      "contrast(" + f.contrast + "%) " +
      "saturate(" + f.saturation + "%) " +
      "blur(" + f.blur + "px) " +
      "grayscale(" + f.grayscale + "%)"
    );
  }

  /* ---------- Canvas drawing ---------- */

  function drawImageCover(ctx, img, size) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(size / iw, size / ih);
    const w = iw * scale;
    const h = ih * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  }

  function drawTemplate(ctx, t, size) {
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, t.colors[0]);
    g.addColorStop(1, t.colors[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.font =
      size * 0.3 + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.92;
    ctx.fillText(t.emoji, size * 0.79, size * 0.82);
    ctx.restore();
  }

  function renderBackground() {
    const ctx = bgCanvas.getContext("2d");
    ctx.clearRect(0, 0, S, S);
    const bg = state.background;
    if (bg.type === "image" && bg.image) {
      drawImageCover(ctx, bg.image, S);
    } else if (bg.type === "template") {
      const t = getTemplate(bg.templateId);
      if (t) drawTemplate(ctx, t, S);
    }
    bgCanvas.style.filter = filterString();
    updateTemplateActive();
  }

  function drawLayerToCtx(ctx, layer) {
    const text = layer.uppercase ? layer.text.toUpperCase() : layer.text;
    if (!text) return;
    const lines = text.split("\n");
    const lineHeight = layer.size * 1.15;

    ctx.save();
    ctx.translate(layer.x, layer.y);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font =
      (layer.bold ? "800 " : "400 ") + layer.size + "px " + layer.font;
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;

    if (layer.shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = layer.size * 0.12;
      ctx.shadowOffsetY = layer.size * 0.04;
    }

    const total = lineHeight * lines.length;
    const startY = -total / 2 + lineHeight / 2;

    lines.forEach((line, i) => {
      const y = startY + i * lineHeight;
      if (layer.strokeWidth > 0) {
        ctx.strokeStyle = layer.strokeColor;
        ctx.lineWidth = layer.strokeWidth;
        ctx.strokeText(line, 0, y);
      }
      ctx.fillStyle = layer.color;
      ctx.fillText(line, 0, y);
    });

    ctx.restore();
  }

  function exportCanvas() {
    const out = document.createElement("canvas");
    out.width = S;
    out.height = S;
    const ctx = out.getContext("2d");
    const bg = state.background;

    if (bg.type === "none") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, S, S);
    }

    ctx.save();
    ctx.filter = filterString();
    if (bg.type === "image" && bg.image) {
      drawImageCover(ctx, bg.image, S);
    } else if (bg.type === "template") {
      const t = getTemplate(bg.templateId);
      if (t) drawTemplate(ctx, t, S);
    }
    ctx.restore();

    state.layers.forEach((layer) => drawLayerToCtx(ctx, layer));
    return out;
  }

  /* ---------- Template grid ---------- */

  function buildTemplates() {
    templateGrid.innerHTML = "";
    templates.forEach((t) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "template-item";
      el.dataset.id = t.id;
      el.title = t.name;
      el.style.background =
        "linear-gradient(135deg, " + t.colors[0] + ", " + t.colors[1] + ")";
      const emoji = document.createElement("span");
      emoji.className = "tpl-emoji";
      emoji.textContent = t.emoji;
      el.appendChild(emoji);
      el.addEventListener("click", () => {
        state.background = { type: "template", templateId: t.id, image: null };
        renderBackground();
      });
      templateGrid.appendChild(el);
    });
  }

  function updateTemplateActive() {
    const bg = state.background;
    templateGrid.querySelectorAll(".template-item").forEach((el) => {
      const on = bg.type === "template" && el.dataset.id === bg.templateId;
      el.classList.toggle("active", on);
    });
  }

  /* ---------- Text layers ---------- */

  function createLayer(text, x, y) {
    return {
      id: state.nextId++,
      text: text,
      font: DEFAULT_FONT,
      size: 90,
      color: "#ffffff",
      strokeColor: "#111111",
      strokeWidth: 6,
      bold: true,
      shadow: false,
      uppercase: false,
      rotation: 0,
      x: x,
      y: y,
    };
  }

  function applyTextStyles(el, layer, scale) {
    el.style.fontFamily = layer.font;
    el.style.fontSize = layer.size * scale + "px";
    el.style.fontWeight = layer.bold ? "800" : "400";
    el.style.color = layer.color;
    const sw = layer.strokeWidth * scale;
    el.style.webkitTextStroke = sw > 0 ? sw + "px " + layer.strokeColor : "";
    el.style.paintOrder = "stroke fill";
    el.style.textShadow = layer.shadow
      ? "0 " + 3 * scale + "px " + 10 * scale + "px rgba(0,0,0,0.55)"
      : "none";
    el.style.transform =
      "translate(-50%, -50%) rotate(" + layer.rotation + "deg)";
    el.style.left = (layer.x / S) * 100 + "%";
    el.style.top = (layer.y / S) * 100 + "%";
  }

  function renderLayers() {
    textLayerContainer.innerHTML = "";
    const scale = stage.clientWidth / S || 1;
    state.layers.forEach((layer) => {
      const el = document.createElement("div");
      el.className = "text-layer";
      el.dataset.id = String(layer.id);
      el.style.zIndex = layer.id === state.selectedId ? "2" : "1";
      if (layer.id === state.selectedId) el.classList.add("selected");
      el.textContent = layer.uppercase ? layer.text.toUpperCase() : layer.text;
      applyTextStyles(el, layer, scale);
      attachLayerEvents(el, layer);
      textLayerContainer.appendChild(el);
    });
    updateLayerList();
  }

  function updateLayerDom(layer) {
    const el = textLayerContainer.querySelector(
      '.text-layer[data-id="' + layer.id + '"]'
    );
    if (!el) return;
    const scale = stage.clientWidth / S || 1;
    el.textContent = layer.uppercase ? layer.text.toUpperCase() : layer.text;
    applyTextStyles(el, layer, scale);
  }

  function attachLayerEvents(el, layer) {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      selectLayer(layer.id);
      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {}
      el.classList.add("dragging");
      const rect = stage.getBoundingClientRect();
      const perPx = S / rect.width;
      const startX = layer.x;
      const startY = layer.y;
      const px = e.clientX;
      const py = e.clientY;

      const onMove = (ev) => {
        layer.x = clamp(startX + (ev.clientX - px) * perPx, -60, S + 60);
        layer.y = clamp(startY + (ev.clientY - py) * perPx, -60, S + 60);
        el.style.left = (layer.x / S) * 100 + "%";
        el.style.top = (layer.y / S) * 100 + "%";
      };
      const onUp = () => {
        el.classList.remove("dragging");
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    });

    el.addEventListener("dblclick", (e) => {
      e.preventDefault();
      controls.text.focus();
      controls.text.select();
    });
  }

  function addLayer() {
    const count = state.layers.length;
    let y = 500;
    if (count === 0) y = 260;
    else if (count === 1) y = 760;
    else y = 500 + ((count % 3) - 1) * 90;
    const layer = createLayer("输入文字", S / 2, y);
    state.layers.push(layer);
    state.selectedId = layer.id;
    renderLayers();
    syncEditor();
    controls.text.focus();
    controls.text.select();
  }

  function selectLayer(id) {
    state.selectedId = id;
    textLayerContainer.querySelectorAll(".text-layer").forEach((el) => {
      const on = Number(el.dataset.id) === id;
      el.classList.toggle("selected", on);
      el.style.zIndex = on ? "2" : "1";
    });
    syncEditor();
    updateLayerList();
  }

  function deleteLayer(id) {
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    state.layers.splice(idx, 1);
    if (state.selectedId === id) {
      state.selectedId = state.layers.length
        ? state.layers[Math.min(idx, state.layers.length - 1)].id
        : null;
    }
    renderLayers();
    syncEditor();
  }

  function duplicateLayer() {
    const src = getSelected();
    if (!src) {
      showToast("请先选择一个文字层");
      return;
    }
    const copy = Object.assign({}, src, {
      id: state.nextId++,
      x: clamp(src.x + 40, 0, S),
      y: clamp(src.y + 40, 0, S),
    });
    state.layers.push(copy);
    state.selectedId = copy.id;
    renderLayers();
    syncEditor();
  }

  /* ---------- Layer list ---------- */

  function contrastColor(hex) {
    const c = String(hex).replace("#", "");
    if (c.length < 6) return "#fff";
    const r = parseInt(c.substr(0, 2), 16);
    const g = parseInt(c.substr(2, 2), 16);
    const b = parseInt(c.substr(4, 2), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62 ? "#222" : "#fff";
  }

  function updateLayerList() {
    layerCount.textContent = state.layers.length;
    if (state.layers.length === 0) {
      layerList.innerHTML = '<div class="layer-empty">暂无文字图层</div>';
      return;
    }
    layerList.innerHTML = "";
    state.layers
      .slice()
      .reverse()
      .forEach((layer) => {
        const item = document.createElement("div");
        item.className =
          "layer-item" + (layer.id === state.selectedId ? " active" : "");

        const sw = document.createElement("div");
        sw.className = "layer-swatch";
        sw.style.background = layer.color;
        sw.style.color = contrastColor(layer.color);
        sw.textContent = "T";

        const name = document.createElement("div");
        name.className = "layer-name";
        name.textContent = layer.text.trim()
          ? layer.text.replace(/\n/g, " ")
          : "空文字";

        const del = document.createElement("button");
        del.type = "button";
        del.className = "layer-del";
        del.title = "删除";
        del.textContent = "×";
        del.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteLayer(layer.id);
        });

        item.appendChild(sw);
        item.appendChild(name);
        item.appendChild(del);
        item.addEventListener("click", () => selectLayer(layer.id));
        layerList.appendChild(item);
      });
  }

  /* ---------- Editor sync ---------- */

  function syncEditor() {
    const layer = getSelected();
    if (!layer) {
      textEditor.classList.add("is-hidden");
      emptyTextTip.classList.remove("is-hidden");
      return;
    }
    textEditor.classList.remove("is-hidden");
    emptyTextTip.classList.add("is-hidden");

    controls.text.value = layer.text;
    controls.font.value = layer.font;
    controls.size.value = layer.size;
    controls.sizeOut.textContent = layer.size;
    controls.color.value = layer.color;
    controls.strokeColor.value = layer.strokeColor;
    controls.strokeWidth.value = layer.strokeWidth;
    controls.strokeWidthOut.textContent = layer.strokeWidth;
    controls.bold.checked = layer.bold;
    controls.shadow.checked = layer.shadow;
    controls.uppercase.checked = layer.uppercase;
    controls.rotation.value = layer.rotation;
    controls.rotationOut.textContent = layer.rotation + "°";
  }

  function editSelected(mutator) {
    const layer = getSelected();
    if (!layer) return;
    mutator(layer);
    updateLayerDom(layer);
  }

  function bindEditorEvents() {
    controls.text.addEventListener("input", () => {
      editSelected((l) => {
        l.text = controls.text.value;
      });
      updateLayerList();
    });
    controls.font.addEventListener("change", () => {
      editSelected((l) => {
        l.font = controls.font.value;
      });
    });
    controls.size.addEventListener("input", () => {
      editSelected((l) => {
        l.size = Number(controls.size.value);
      });
      controls.sizeOut.textContent = controls.size.value;
    });
    controls.color.addEventListener("input", () => {
      editSelected((l) => {
        l.color = controls.color.value;
      });
    });
    controls.strokeColor.addEventListener("input", () => {
      editSelected((l) => {
        l.strokeColor = controls.strokeColor.value;
      });
    });
    controls.strokeWidth.addEventListener("input", () => {
      editSelected((l) => {
        l.strokeWidth = Number(controls.strokeWidth.value);
      });
      controls.strokeWidthOut.textContent = controls.strokeWidth.value;
    });
    controls.bold.addEventListener("change", () => {
      editSelected((l) => {
        l.bold = controls.bold.checked;
      });
    });
    controls.shadow.addEventListener("change", () => {
      editSelected((l) => {
        l.shadow = controls.shadow.checked;
      });
    });
    controls.uppercase.addEventListener("change", () => {
      editSelected((l) => {
        l.uppercase = controls.uppercase.checked;
      });
      updateLayerList();
    });
    controls.rotation.addEventListener("input", () => {
      editSelected((l) => {
        l.rotation = Number(controls.rotation.value);
      });
      controls.rotationOut.textContent = controls.rotation.value + "°";
    });
  }

  /* ---------- Filters ---------- */

  function updateFilterOutputs() {
    filterOutputs.brightness.textContent = state.filter.brightness + "%";
    filterOutputs.contrast.textContent = state.filter.contrast + "%";
    filterOutputs.saturation.textContent = state.filter.saturation + "%";
    filterOutputs.blur.textContent = state.filter.blur + "px";
    filterOutputs.grayscale.textContent = state.filter.grayscale + "%";
  }

  function bindFilterEvents() {
    Object.keys(filterControls).forEach((key) => {
      const input = filterControls[key];
      input.addEventListener("input", () => {
        state.filter[key] = Number(input.value);
        updateFilterOutputs();
        bgCanvas.style.filter = filterString();
      });
    });
  }

  function resetFilters() {
    state.filter = {
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0,
      grayscale: 0,
    };
    filterControls.brightness.value = 100;
    filterControls.contrast.value = 100;
    filterControls.saturation.value = 100;
    filterControls.blur.value = 0;
    filterControls.grayscale.value = 0;
    updateFilterOutputs();
    bgCanvas.style.filter = filterString();
  }

  /* ---------- IO ---------- */

  function download() {
    exportCanvas().toBlob((blob) => {
      if (!blob) {
        showToast("导出失败，请重试");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "meme-" + Date.now() + ".png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("表情包已下载");
    }, "image/png");
  }

  async function copyImage() {
    try {
      const blob = await new Promise((resolve) =>
        exportCanvas().toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("no blob");
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      showToast("已复制到剪贴板");
    } catch (err) {
      showToast("当前环境不支持复制，请使用下载");
    }
  }

  function loadImageFile(file) {
    if (!file) return;
    if (!file.type || file.type.indexOf("image/") !== 0) {
      showToast("请选择图片文件");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.background = { type: "image", templateId: null, image: img };
        renderBackground();
        showToast("图片已添加到画布");
      };
      img.onerror = () => showToast("图片加载失败");
      img.src = reader.result;
    };
    reader.onerror = () => showToast("文件读取失败");
    reader.readAsDataURL(file);
  }

  /* ---------- Misc ---------- */

  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  function resetAll() {
    state.layers = [];
    state.selectedId = null;
    state.background = { type: "none", templateId: null, image: null };
    resetFilters();
    renderBackground();
    renderLayers();
    syncEditor();
    showToast("已重置画布");
  }

  /* ---------- Init ---------- */

  function bindGlobal() {
    document.getElementById("uploadBtn").addEventListener("click", () => {
      fileInput.click();
    });
    fileInput.addEventListener("change", () => {
      loadImageFile(fileInput.files && fileInput.files[0]);
      fileInput.value = "";
    });
    document.getElementById("addTextBtn").addEventListener("click", addLayer);
    document.getElementById("downloadBtn").addEventListener("click", download);
    document.getElementById("copyBtn").addEventListener("click", copyImage);
    document.getElementById("resetBtn").addEventListener("click", resetAll);
    document
      .getElementById("clearBgBtn")
      .addEventListener("click", () => {
        state.background = { type: "none", templateId: null, image: null };
        renderBackground();
        showToast("背景已清除");
      });
    document
      .getElementById("resetFilterBtn")
      .addEventListener("click", resetFilters);
    document
      .getElementById("duplicateTextBtn")
      .addEventListener("click", duplicateLayer);
    document
      .getElementById("deleteTextBtn")
      .addEventListener("click", () => {
        const layer = getSelected();
        if (layer) deleteLayer(layer.id);
        else showToast("请先选择一个文字层");
      });

    stage.addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".text-layer")) selectLayer(null);
    });

    let raf = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        state.layers.forEach((l) => updateLayerDom(l));
      });
    });
  }

  function init() {
    buildTemplates();
    bindGlobal();
    bindEditorEvents();
    bindFilterEvents();
    renderBackground();
    updateFilterOutputs();

    const first = createLayer("输入文字 ✨", S / 2, 280);
    state.layers.push(first);
    state.selectedId = first.id;
    renderLayers();
    syncEditor();
  }

  init();
})();
