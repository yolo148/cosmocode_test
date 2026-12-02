(function () {
  "use strict";

  const S = 360;
  const PAD = 18;
  const INNER_R = 28;
  const OUTER_R = 40;
  const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif';

  const state = {
    img: null,
    objectUrl: null,
    results: [],
    lightboxIndex: -1,
    generating: false,
  };

  const el = {
    fileInput: document.getElementById("fileInput"),
    dropZone: document.getElementById("dropZone"),
    previewImg: document.getElementById("previewImg"),
    generateBtn: document.getElementById("generateBtn"),
    resetBtn: document.getElementById("resetBtn"),
    gallery: document.getElementById("gallery"),
    emptyState: document.getElementById("emptyState"),
    downloadAllBtn: document.getElementById("downloadAllBtn"),
    downloadSheetBtn: document.getElementById("downloadSheetBtn"),
    tiltRange: document.getElementById("tiltRange"),
    tiltValue: document.getElementById("tiltValue"),
    zoomRange: document.getElementById("zoomRange"),
    zoomValue: document.getElementById("zoomValue"),
    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxName: document.getElementById("lightboxName"),
    lightboxClose: document.getElementById("lightboxClose"),
    lightboxDownload: document.getElementById("lightboxDownload"),
    toast: document.getElementById("toast"),
  };

  const TILT_FACTOR = [0, 1, 1.7];

  // ---------- Canvas helpers ----------

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawCover(ctx, img, x, y, w, h, zoom) {
    const ir = img.width / img.height;
    const br = w / h;
    let sw;
    let sh;
    if (ir > br) {
      sh = img.height;
      sw = sh * br;
    } else {
      sw = img.width;
      sh = sw / br;
    }
    sw /= zoom;
    sh /= zoom;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function emoji(ctx, char, x, y, size) {
    ctx.save();
    ctx.font = size + "px " + FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(char, x, y);
    ctx.restore();
  }

  // ---------- Emotion recipes ----------

  const EMOTIONS = [
    {
      id: "happy",
      name: "开心",
      badge: "😄",
      caption: "笑到打鸣",
      filter: "saturate(1.2) brightness(1.06) contrast(1.04)",
      bg: ["#ffd166", "#ff8fab"],
      tilt: -3,
      zoom: 1.0,
      draw(ctx) {
        emoji(ctx, "✨", 300, 78, 34);
        emoji(ctx, "✨", 62, 296, 28);
      },
    },
    {
      id: "angry",
      name: "生气",
      badge: "😡",
      caption: "气到冒烟",
      filter: "saturate(1.5) contrast(1.12) hue-rotate(-8deg)",
      bg: ["#ff4d5e", "#7c0f1d"],
      tilt: 4,
      zoom: 1.08,
      tint: { color: "#ff2b2b", alpha: 0.16 },
      draw(ctx) {
        emoji(ctx, "💢", 298, 82, 40);
        emoji(ctx, "💢", 56, 250, 24);
      },
    },
    {
      id: "shock",
      name: "惊讶",
      badge: "😲",
      caption: "什么？！",
      filter: "contrast(1.1) brightness(1.08) saturate(1.12)",
      bg: ["#4facfe", "#00c6fb"],
      tilt: -2,
      zoom: 1.12,
      draw(ctx) {
        ctx.save();
        ctx.font = "900 96px " + FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 8;
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.strokeText("!", 300, 96);
        ctx.fillStyle = "#fff";
        ctx.fillText("!", 300, 96);
        ctx.restore();
        emoji(ctx, "⚡", 60, 270, 30);
      },
    },
    {
      id: "sad",
      name: "悲伤",
      badge: "😭",
      caption: "呜呜呜呜",
      filter: "saturate(0.85) brightness(0.95) hue-rotate(8deg)",
      bg: ["#5b7cfa", "#22306b"],
      tilt: 3,
      zoom: 1.02,
      tint: { color: "#2b4bff", alpha: 0.12 },
      draw(ctx) {
        emoji(ctx, "💧", 118, 248, 26);
        emoji(ctx, "💧", 244, 258, 22);
        emoji(ctx, "💧", 182, 288, 18);
      },
    },
    {
      id: "confused",
      name: "疑惑",
      badge: "🤔",
      caption: "啊这……",
      filter: "saturate(0.82) contrast(0.98)",
      bg: ["#a18cd1", "#54407d"],
      tilt: -4,
      zoom: 1.0,
      draw(ctx) {
        const marks = [
          ["?", 300, 88, 40],
          ["?", 268, 140, 26],
          ["?", 318, 150, 20],
        ];
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        marks.forEach(function (m) {
          ctx.font = "800 " + m[3] + "px " + FONT;
          ctx.fillText(m[0], m[1], m[2]);
        });
        ctx.restore();
      },
    },
    {
      id: "smug",
      name: "得意",
      badge: "😏",
      caption: "就这？",
      filter: "saturate(1.15) brightness(1.04) sepia(0.08)",
      bg: ["#f6d365", "#fda085"],
      tilt: -5,
      zoom: 1.02,
      draw(ctx) {
        emoji(ctx, "✨", 296, 84, 32);
        emoji(ctx, "😎", 66, 288, 28);
      },
    },
    {
      id: "shy",
      name: "害羞",
      badge: "😳",
      caption: "别说了啦",
      filter: "saturate(1.25) brightness(1.06)",
      bg: ["#ff9a9e", "#fecfef"],
      tilt: 2,
      zoom: 1.0,
      draw(ctx) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 92, 140, 0.32)";
        ctx.beginPath();
        ctx.ellipse(118, 232, 30, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(242, 232, 30, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        emoji(ctx, "🌸", 300, 78, 30);
      },
    },
    {
      id: "speechless",
      name: "无语",
      badge: "😑",
      caption: "我裂开了",
      filter: "saturate(0.55) brightness(0.98)",
      bg: ["#8e9eab", "#333c4c"],
      tilt: 0,
      zoom: 1.0,
      draw(ctx) {
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 42px " + FONT;
        ctx.fillText("…", 296, 92);
        ctx.restore();
        emoji(ctx, "💧", 70, 236, 30);
      },
    },
    {
      id: "crazy",
      name: "抓狂",
      badge: "🤯",
      caption: "啊啊啊啊",
      filter: "saturate(1.6) contrast(1.18) hue-rotate(6deg)",
      bg: ["#ff0844", "#ffb199"],
      tilt: 6,
      zoom: 1.14,
      draw(ctx) {
        emoji(ctx, "💥", 294, 86, 44);
        emoji(ctx, "💥", 62, 272, 30);
      },
    },
    {
      id: "love",
      name: "花痴",
      badge: "😍",
      caption: "爱了爱了",
      filter: "saturate(1.3) brightness(1.08) hue-rotate(-6deg)",
      bg: ["#ff758c", "#ff7eb3"],
      tilt: -3,
      zoom: 1.04,
      draw(ctx) {
        emoji(ctx, "💗", 298, 80, 30);
        emoji(ctx, "💕", 58, 260, 28);
        emoji(ctx, "💖", 300, 220, 22);
      },
    },
    {
      id: "sleepy",
      name: "困困",
      badge: "😴",
      caption: "我麻了……",
      filter: "saturate(0.7) brightness(0.9)",
      bg: ["#606c88", "#333d58"],
      tilt: 4,
      zoom: 1.0,
      draw(ctx) {
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 26px " + FONT;
        ctx.fillText("Z", 296, 90);
        ctx.font = "800 34px " + FONT;
        ctx.fillText("Z", 314, 68);
        ctx.font = "800 18px " + FONT;
        ctx.fillText("z", 278, 62);
        ctx.restore();
      },
    },
    {
      id: "lol",
      name: "爆笑",
      badge: "😂",
      caption: "哈哈哈哈哈",
      filter: "saturate(1.35) brightness(1.1) contrast(1.05)",
      bg: ["#f7b733", "#fc4a1a"],
      tilt: -6,
      zoom: 1.08,
      draw(ctx) {
        emoji(ctx, "💦", 292, 84, 30);
        emoji(ctx, "✨", 62, 276, 26);
      },
    },
  ];

  // ---------- Rendering ----------

  function renderSticker(emotion, img, tiltLevel, zoomFactor) {
    const canvas = document.createElement("canvas");
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext("2d");

    ctx.save();
    roundRect(ctx, 0, 0, S, S, OUTER_R);
    ctx.clip();

    const bg = ctx.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, emotion.bg[0]);
    bg.addColorStop(1, emotion.bg[1]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    // Photo block
    ctx.save();
    roundRect(ctx, PAD, PAD, S - PAD * 2, S - PAD * 2, INNER_R);
    ctx.clip();
    ctx.translate(S / 2, S / 2);
    const rot = (emotion.tilt * TILT_FACTOR[tiltLevel] * Math.PI) / 180;
    ctx.rotate(rot);
    const cover = S - PAD * 2 + 70;
    const zoom = emotion.zoom * zoomFactor;
    ctx.filter = emotion.filter;
    drawCover(ctx, img, -cover / 2, -cover / 2, cover, cover, zoom);
    ctx.filter = "none";

    if (emotion.tint) {
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = emotion.tint.alpha;
      ctx.fillStyle = emotion.tint.color;
      ctx.fillRect(-cover / 2, -cover / 2, cover, cover);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();

    // Inner ring
    ctx.save();
    roundRect(ctx, PAD, PAD, S - PAD * 2, S - PAD * 2, INNER_R);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.stroke();
    ctx.restore();

    // Accessories
    if (typeof emotion.draw === "function") {
      emotion.draw(ctx, S);
    }

    // Caption band
    const capGrad = ctx.createLinearGradient(0, 214, 0, S);
    capGrad.addColorStop(0, "rgba(0,0,0,0)");
    capGrad.addColorStop(1, "rgba(0,0,0,0.74)");
    ctx.fillStyle = capGrad;
    ctx.fillRect(0, 214, S, S - 214);

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 29px " + FONT;
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.strokeText(emotion.caption, S / 2, 302);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(emotion.caption, S / 2, 302);
    ctx.restore();

    // Badge
    ctx.save();
    ctx.beginPath();
    ctx.arc(50, 50, 28, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fill();
    ctx.font = "30px " + FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emotion.badge, 50, 52);
    ctx.restore();

    ctx.restore();

    return canvas;
  }

  // ---------- File handling ----------

  function loadFile(file) {
    if (!file || !/^image\//.test(file.type)) {
      showToast("请选择图片文件");
      return;
    }
    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = null;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function () {
      state.img = img;
      state.objectUrl = url;
      el.previewImg.src = url;
      el.dropZone.classList.add("has-image");
      el.generateBtn.disabled = false;
      showToast("图片已加载，点击生成吧");
    };
    img.onerror = function () {
      showToast("图片读取失败，请换一张试试");
    };
    img.src = url;
  }

  // ---------- Generate ----------

  function generate() {
    if (!state.img || state.generating) return;
    state.generating = true;
    el.generateBtn.classList.add("loading");
    el.generateBtn.querySelector(".btn-label").textContent = "生成中…";

    const tiltLevel = Number(el.tiltRange.value);
    const zoomFactor = 1 + (Number(el.zoomRange.value) - 1) * 0.5;

    setTimeout(function () {
      state.results = EMOTIONS.map(function (emotion) {
        const canvas = renderSticker(emotion, state.img, tiltLevel, zoomFactor);
        return {
          emotion: emotion,
          canvas: canvas,
          dataURL: canvas.toDataURL("image/png"),
        };
      });
      renderGallery();
      state.generating = false;
      el.generateBtn.classList.remove("loading");
      el.generateBtn.querySelector(".btn-label").textContent = "重新生成";
      showToast("已生成 " + state.results.length + " 张情绪贴纸");
    }, 380);
  }

  function renderGallery() {
    el.emptyState.hidden = true;
    el.gallery.hidden = false;
    el.gallery.innerHTML = "";

    state.results.forEach(function (item, index) {
      const card = document.createElement("div");
      card.className = "sticker-card";
      card.style.animationDelay = index * 0.04 + "s";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", item.emotion.name + " 情绪贴纸");

      const img = document.createElement("img");
      img.src = item.dataURL;
      img.alt = item.emotion.name + " 表情包";
      img.loading = "lazy";

      const label = document.createElement("div");
      label.className = "sticker-label";
      label.textContent = item.emotion.name + " · " + item.emotion.caption;

      card.appendChild(img);
      card.appendChild(label);

      card.addEventListener("click", function () {
        openLightbox(index);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(index);
        }
      });

      el.gallery.appendChild(card);
    });

    el.downloadAllBtn.disabled = false;
    el.downloadSheetBtn.disabled = false;
  }

  // ---------- Lightbox ----------

  function openLightbox(index) {
    const item = state.results[index];
    if (!item) return;
    state.lightboxIndex = index;
    el.lightboxImg.src = item.dataURL;
    el.lightboxName.textContent = item.emotion.name + " · " + item.emotion.caption;
    el.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    el.lightbox.hidden = true;
    state.lightboxIndex = -1;
    document.body.style.overflow = "";
  }

  // ---------- Downloads ----------

  function triggerDownload(dataURL, filename) {
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadOne() {
    const item = state.results[state.lightboxIndex];
    if (!item) return;
    triggerDownload(item.dataURL, "emoji-" + item.emotion.id + ".png");
  }

  function downloadAll() {
    if (!state.results.length) return;
    showToast("开始下载 " + state.results.length + " 张，请允许浏览器多文件下载");
    state.results.forEach(function (item, i) {
      setTimeout(function () {
        triggerDownload(item.dataURL, "emoji-" + item.emotion.id + ".png");
      }, i * 380);
    });
  }

  function downloadSheet() {
    if (!state.results.length) return;
    const cols = 4;
    const rows = Math.ceil(state.results.length / cols);
    const gap = 10;
    const cell = S;
    const canvas = document.createElement("canvas");
    canvas.width = cols * cell + (cols + 1) * gap;
    canvas.height = rows * cell + (rows + 1) * gap;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0e1020";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    state.results.forEach(function (item, i) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = gap + c * (cell + gap);
      const y = gap + r * (cell + gap);
      ctx.drawImage(item.canvas, x, y);
    });

    triggerDownload(canvas.toDataURL("image/png"), "emoji-sheet.png");
    showToast("拼图已生成");
  }

  // ---------- UI wiring ----------

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    requestAnimationFrame(function () {
      el.toast.classList.add("show");
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.classList.remove("show");
      setTimeout(function () {
        el.toast.hidden = true;
      }, 250);
    }, 2400);
  }

  function updateZoomLabel() {
    const v = Number(el.zoomRange.value);
    el.zoomValue.textContent = v < 1.25 ? "标准" : v < 1.6 ? "近景" : "特写";
  }

  function updateTiltLabel() {
    el.tiltValue.textContent = ["无", "中", "强"][Number(el.tiltRange.value)];
  }

  function resetAll() {
    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = null;
    }
    state.img = null;
    state.results = [];
    el.fileInput.value = "";
    el.previewImg.removeAttribute("src");
    el.dropZone.classList.remove("has-image");
    el.gallery.innerHTML = "";
    el.gallery.hidden = true;
    el.emptyState.hidden = false;
    el.generateBtn.disabled = true;
    el.generateBtn.classList.remove("loading");
    el.generateBtn.querySelector(".btn-label").textContent = "生成表情包";
    el.downloadAllBtn.disabled = true;
    el.downloadSheetBtn.disabled = true;
    closeLightbox();
    showToast("已重置");
  }

  el.fileInput.addEventListener("change", function (e) {
    if (e.target.files && e.target.files[0]) {
      loadFile(e.target.files[0]);
    }
  });

  ["dragenter", "dragover"].forEach(function (evt) {
    el.dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      e.stopPropagation();
      el.dropZone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(function (evt) {
    el.dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      e.stopPropagation();
      el.dropZone.classList.remove("dragover");
    });
  });

  el.dropZone.addEventListener("drop", function (e) {
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files[0]) {
      loadFile(files[0]);
    }
  });

  document.addEventListener("paste", function (e) {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") === 0) {
        const file = items[i].getAsFile();
        if (file) {
          loadFile(file);
          showToast("已从剪贴板粘贴图片");
        }
        break;
      }
    }
  });

  el.generateBtn.addEventListener("click", generate);
  el.resetBtn.addEventListener("click", resetAll);
  el.downloadAllBtn.addEventListener("click", downloadAll);
  el.downloadSheetBtn.addEventListener("click", downloadSheet);
  el.tiltRange.addEventListener("input", updateTiltLabel);
  el.zoomRange.addEventListener("input", updateZoomLabel);
  el.lightboxClose.addEventListener("click", closeLightbox);
  el.lightboxDownload.addEventListener("click", downloadOne);
  el.lightbox.addEventListener("click", function (e) {
    if (e.target === el.lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !el.lightbox.hidden) closeLightbox();
  });

  updateTiltLabel();
  updateZoomLabel();
})();
