(() => {
  "use strict";

  const SIZE = 720;
  const RADIUS = 48;

  const MOODS = [
    {
      id: "happy",
      name: "开心",
      en: "HAPPY",
      accent: "#ffb703",
      filter: "brightness(1.16) saturate(1.4) contrast(1.04)",
      overlay: "rgba(255, 194, 71, 0.20)",
      overlayMode: "overlay",
      caption: "今天也要元气满满",
      stickers: [
        { e: "✨", x: 90, y: 120, s: 74, r: -12 },
        { e: "⭐", x: 620, y: 96, s: 66, r: 14 },
        { e: "🎉", x: 604, y: 300, s: 72, r: 10 },
        { e: "☀️", x: 108, y: 320, s: 68, r: -8 },
      ],
    },
    {
      id: "sad",
      name: "emo",
      en: "SAD",
      accent: "#4361ee",
      filter: "brightness(0.94) saturate(0.68) contrast(1.02)",
      overlay: "rgba(40, 78, 170, 0.32)",
      overlayMode: "multiply",
      caption: "眼泪不值钱",
      stickers: [
        { e: "💧", x: 150, y: 330, s: 64, r: -10 },
        { e: "🌧️", x: 590, y: 130, s: 72, r: 8 },
        { e: "🥀", x: 606, y: 318, s: 64, r: 12 },
      ],
    },
    {
      id: "angry",
      name: "生气",
      en: "ANGRY",
      accent: "#e63946",
      filter: "brightness(1.02) saturate(1.35) contrast(1.16)",
      overlay: "rgba(214, 40, 40, 0.26)",
      overlayMode: "multiply",
      caption: "别惹我，正在气头上",
      stickers: [
        { e: "💢", x: 586, y: 300, s: 82, r: 0 },
        { e: "🔥", x: 96, y: 300, s: 74, r: -8 },
        { e: "⚡", x: 606, y: 116, s: 64, r: 12 },
      ],
    },
    {
      id: "surprised",
      name: "震惊",
      en: "WOW",
      accent: "#ff9f1c",
      filter: "brightness(1.1) saturate(1.15) contrast(1.05)",
      overlay: "rgba(255, 159, 28, 0.18)",
      overlayMode: "overlay",
      caption: "我没听错吧",
      stickers: [
        { e: "❗", x: 596, y: 120, s: 74, r: 10 },
        { e: "❓", x: 106, y: 300, s: 66, r: -12 },
        { e: "💥", x: 604, y: 312, s: 70, r: 0 },
      ],
    },
    {
      id: "shy",
      name: "害羞",
      en: "SHY",
      accent: "#ff7eb6",
      filter: "brightness(1.12) saturate(1.18) contrast(0.98)",
      overlay: "rgba(255, 126, 182, 0.24)",
      overlayMode: "soft-light",
      caption: "别看我啦",
      stickers: [
        { e: "🌸", x: 108, y: 128, s: 70, r: -12 },
        { e: "💗", x: 600, y: 300, s: 68, r: 12 },
        { e: "😳", x: 596, y: 118, s: 60, r: 8 },
      ],
    },
    {
      id: "cool",
      name: "酷",
      en: "COOL",
      accent: "#2ec4b6",
      filter: "brightness(1.0) saturate(1.1) contrast(1.12)",
      overlay: "rgba(20, 120, 120, 0.28)",
      overlayMode: "multiply",
      caption: "全场最靓的仔",
      stickers: [
        { e: "😎", x: 600, y: 300, s: 68, r: 8 },
        { e: "⚡", x: 108, y: 300, s: 70, r: -10 },
        { e: "🔥", x: 596, y: 118, s: 62, r: 12 },
      ],
    },
    {
      id: "speechless",
      name: "无语",
      en: "MEH",
      accent: "#6c757d",
      filter: "brightness(1.0) saturate(0.12) contrast(1.04)",
      overlay: "rgba(60, 64, 72, 0.16)",
      overlayMode: "multiply",
      caption: "我无话可说",
      stickers: [
        { e: "😑", x: 600, y: 300, s: 66, r: 6 },
        { e: "💬", x: 108, y: 128, s: 64, r: -10 },
        { e: "…", x: 590, y: 118, s: 76, r: 0, text: true },
      ],
    },
    {
      id: "love",
      name: "心动",
      en: "LOVE",
      accent: "#ff4d6d",
      filter: "brightness(1.1) saturate(1.3) contrast(1.0)",
      overlay: "rgba(255, 77, 109, 0.26)",
      overlayMode: "soft-light",
      caption: "是心动的感觉",
      stickers: [
        { e: "❤️", x: 96, y: 128, s: 70, r: -12 },
        { e: "💕", x: 600, y: 300, s: 70, r: 10 },
        { e: "💘", x: 596, y: 116, s: 62, r: 8 },
      ],
    },
  ];

  const els = {
    fileInput: document.getElementById("fileInput"),
    uploadTrigger: document.getElementById("uploadTrigger"),
    uploader: document.getElementById("uploader"),
    uploadError: document.getElementById("uploadError"),
    studio: document.getElementById("studio"),
    previewCanvas: document.getElementById("previewCanvas"),
    moodGrid: document.getElementById("moodGrid"),
    moodCount: document.getElementById("moodCount"),
    downloadCurrent: document.getElementById("downloadCurrent"),
    downloadAll: document.getElementById("downloadAll"),
    reupload: document.getElementById("reupload"),
  };

  const state = {
    image: null,
    selectedId: MOODS[0].id,
  };

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img) {
    const scale = Math.max(SIZE / img.width, SIZE / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (SIZE - dw) / 2;
    const dy = (SIZE - dh) * 0.4;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawSticker(ctx, sticker) {
    ctx.save();
    ctx.translate(sticker.x, sticker.y);
    ctx.rotate((sticker.r * Math.PI) / 180);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (sticker.text) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${sticker.s}px ${getFontFamily()}`;
      ctx.shadowColor = "rgba(20,22,30,0.45)";
      ctx.shadowBlur = 10;
      ctx.fillText(sticker.e, 0, 0);
    } else {
      ctx.font = `${sticker.s}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.shadowColor = "rgba(20,22,30,0.28)";
      ctx.shadowBlur = 12;
      ctx.fillText(sticker.e, 0, 0);
    }
    ctx.restore();
  }

  function getFontFamily() {
    return '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif';
  }

  function drawCaption(ctx, mood) {
    const grad = ctx.createLinearGradient(0, SIZE - 250, 0, SIZE);
    grad.addColorStop(0, "rgba(16,18,26,0)");
    grad.addColorStop(1, "rgba(16,18,26,0.72)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, SIZE - 250, SIZE, 250);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.font = `800 24px ${getFontFamily()}`;
    ctx.fillText(mood.en, 48, SIZE - 118);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 68px ${getFontFamily()}`;
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 14;
    ctx.fillText(mood.name, 46, SIZE - 54);
    ctx.shadowBlur = 0;

    ctx.font = `600 26px ${getFontFamily()}`;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillText(mood.caption, 48 + measure(ctx, mood.name, `900 68px ${getFontFamily()}`) + 24, SIZE - 58);
  }

  function measure(ctx, text, font) {
    const prev = ctx.font;
    ctx.font = font;
    const w = ctx.measureText(text).width;
    ctx.font = prev;
    return w;
  }

  function drawFrame(ctx, mood) {
    ctx.save();
    ctx.lineJoin = "round";
    roundRectPath(ctx, 10, 10, SIZE - 20, SIZE - 20, RADIUS + 4);
    ctx.lineWidth = 22;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    roundRectPath(ctx, 24, 24, SIZE - 48, SIZE - 48, RADIUS - 6);
    ctx.lineWidth = 4;
    ctx.strokeStyle = mood.accent;
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  function drawMeme(ctx, img, mood) {
    ctx.clearRect(0, 0, SIZE, SIZE);

    ctx.save();
    roundRectPath(ctx, 0, 0, SIZE, SIZE, RADIUS);
    ctx.clip();

    ctx.filter = mood.filter;
    drawCoverImage(ctx, img);
    ctx.filter = "none";

    ctx.globalCompositeOperation = mood.overlayMode;
    ctx.fillStyle = mood.overlay;
    ctx.fillRect(0, 0, SIZE, SIZE);

    const vignette = ctx.createRadialGradient(SIZE / 2, SIZE / 2, SIZE * 0.35, SIZE / 2, SIZE / 2, SIZE * 0.72);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, SIZE, SIZE);

    for (const sticker of mood.stickers) {
      drawSticker(ctx, sticker);
    }

    drawCaption(ctx, mood);
    ctx.restore();

    drawFrame(ctx, mood);
  }

  function renderMeme(canvas, img, mood) {
    const ctx = canvas.getContext("2d");
    canvas.width = SIZE;
    canvas.height = SIZE;
    drawMeme(ctx, img, mood);
  }

  function showError(message) {
    els.uploadError.hidden = false;
    els.uploadError.textContent = message;
  }

  function clearError() {
    els.uploadError.hidden = true;
    els.uploadError.textContent = "";
  }

  function loadImageFile(file) {
    clearError();
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      showError("请选择图片文件（JPG / PNG / WEBP）。");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showError("图片过大，请上传 20MB 以内的图片。");
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (!img.width || !img.height) {
        showError("图片解析失败，请换一张试试。");
        return;
      }
      startStudio(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showError("图片加载失败，请确认格式后重试。");
    };
    img.src = url;
  }

  function startStudio(img) {
    state.image = img;
    buildMoodGrid();
    els.uploader.hidden = true;
    els.studio.hidden = false;
    selectMood(state.selectedId);
    els.studio.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function buildMoodGrid() {
    els.moodGrid.innerHTML = "";

    const frag = document.createDocumentFragment();
    for (const mood of MOODS) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mood-card";
      card.dataset.moodId = mood.id;
      card.style.setProperty("--mood-accent", mood.accent);

      const thumb = document.createElement("div");
      thumb.className = "mood-card__thumb";
      const canvas = document.createElement("canvas");
      canvas.width = 260;
      canvas.height = 260;
      thumb.appendChild(canvas);

      const meta = document.createElement("div");
      meta.className = "mood-card__meta";
      const nameEl = document.createElement("span");
      nameEl.className = "mood-card__name";
      nameEl.textContent = mood.name;
      const enEl = document.createElement("span");
      enEl.className = "mood-card__en";
      enEl.textContent = mood.en;
      meta.append(nameEl, enEl);

      const badge = document.createElement("span");
      badge.className = "mood-card__badge";
      badge.textContent = "✓";
      badge.setAttribute("aria-hidden", "true");

      card.append(thumb, meta, badge);
      card.addEventListener("click", () => selectMood(mood.id));
      frag.appendChild(card);

      const tctx = canvas.getContext("2d");
      const scale = canvas.width / SIZE;
      tctx.save();
      tctx.scale(scale, scale);
      drawMeme(tctx, state.image, mood);
      tctx.restore();
    }

    els.moodGrid.appendChild(frag);
    els.moodCount.textContent = `${MOODS.length} 种情绪`;
  }

  function selectMood(id) {
    const mood = MOODS.find((m) => m.id === id) || MOODS[0];
    state.selectedId = mood.id;

    for (const card of els.moodGrid.querySelectorAll(".mood-card")) {
      card.classList.toggle("is-active", card.dataset.moodId === mood.id);
    }

    if (state.image) {
      renderMeme(els.previewCanvas, state.image, mood);
    }
  }

  function getSelectedMood() {
    return MOODS.find((m) => m.id === state.selectedId) || MOODS[0];
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  async function downloadMood(mood) {
    if (!state.image) return;
    const canvas = document.createElement("canvas");
    renderMeme(canvas, state.image, mood);
    const blob = await canvasToBlob(canvas);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `emomeme-${mood.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function downloadAll() {
    for (let i = 0; i < MOODS.length; i++) {
      await downloadMood(MOODS[i]);
      await new Promise((r) => setTimeout(r, 320));
    }
  }

  function openPicker() {
    els.fileInput.click();
  }

  els.uploadTrigger.addEventListener("click", openPicker);
  els.reupload.addEventListener("click", openPicker);
  els.downloadCurrent.addEventListener("click", () => downloadMood(getSelectedMood()));
  els.downloadAll.addEventListener("click", downloadAll);
  els.fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) loadImageFile(file);
  });

  const dropZone = els.uploadTrigger;
  ["dragenter", "dragover"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.add("is-dragover");
    });
  });
  ["dragleave", "dragend"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZone.classList.remove("is-dragover");
    });
  });
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("is-dragover");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadImageFile(file);
  });

  document.addEventListener("paste", (e) => {
    if (!els.studio.hidden) return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          loadImageFile(file);
          break;
        }
      }
    }
  });
})();
