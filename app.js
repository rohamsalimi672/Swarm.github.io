/* ==========================================================================
   App Controller — Liquid Glass Motion, Sliding Pills, Smooth Modals
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "ai_studio_glass_v2";
  const MODELS = window.AI_MODELS;
  const PACKS = window.CREDIT_PACKS;

  const modelById = (id) => MODELS.find((m) => m.id === id) || MODELS[0];
  const uid = (p) => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const modeOf = (cat) => (cat === "image" ? "image" : cat === "video" ? "video" : "chat");

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function seedState() {
    const now = Date.now();
    return {
      credits: 1250,
      favorites: ["gpt-5-2", "gemini-3-pro", "claude-sonnet-4-6", "deepseek-r1", "kling-2-1-pro"],
      selectedModelId: "gpt-5-2",
      lastByMode: { chat: "gpt-5-2", image: "flux-1-pro", video: "kling-2-1-pro" },
      imageOptions: { aspect: "1:1", style: "Photo" },
      videoOptions: { aspect: "16:9", duration: "5", resolution: "1080p" },
      activeChatId: null,
      ledger: [
        { id: uid("tx"), title: "Starter credits", sub: "Test balance", delta: 1250, ts: now - 3600000 * 3 }
      ],
      chats: [
        {
          id: "sample_media",
          title: "Picture & video examples",
          mode: "video",
          updatedAt: now - 3600000,
          messages: [
            {
              id: "sm_1",
              role: "user",
              text: "A glowing purple moon reflecting over calm black water beneath mountain peaks",
              meta: "16:9 · Photo",
              ts: now - 3600000 - 40000
            },
            {
              id: "sm_2",
              role: "assistant",
              modelId: "flux-1-pro",
              cost: 8,
              media: {
                type: "image",
                prompt: "A glowing purple moon reflecting over calm black water beneath mountain peaks",
                aspect: "16:9",
                style: "Photo",
                seed: 781234
              },
              ts: now - 3600000 - 30000
            },
            {
              id: "sm_3",
              role: "user",
              text: "Soft purple aurora ribbons slowly glowing above dark peaks and still water",
              meta: "16:9 · 5s · 1080p",
              ts: now - 3600000 - 10000
            },
            {
              id: "sm_4",
              role: "assistant",
              modelId: "kling-2-1-pro",
              cost: 65,
              media: {
                type: "video",
                prompt: "Soft purple aurora ribbons slowly glowing above dark peaks and still water",
                aspect: "16:9",
                duration: "5",
                resolution: "1080p",
                seed: 441902
              },
              ts: now - 3600000
            }
          ]
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedState();
      return Object.assign(seedState(), JSON.parse(raw));
    } catch {
      return seedState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  let state = loadState();
  let displayedCredits = state.credits;
  let currentMode = modeOf(modelById(state.selectedModelId).category);
  let pickerFilter = "all";
  let pickerFocusIdx = 0;
  let pickerVisible = [];
  let attachments = [];
  let busy = false;
  let abortCtrl = null;
  let lbPlayer = null;

  const $ = (id) => document.getElementById(id);
  const appShell = $("appShell");
  const chatViewport = $("chatViewport");
  const welcomeState = $("welcomeState");
  const welcomeTitle = $("welcomeTitle");
  const welcomeSubtitle = $("welcomeSubtitle");
  const starterRow = $("starterRow");
  const messagesContainer = $("messagesContainer");
  const chatHistory = $("chatHistory");
  const mediaOptions = $("mediaOptions");
  const attachmentsRow = $("attachmentsRow");
  const attachBtn = $("attachBtn");
  const fileInput = $("fileInput");
  const promptInput = $("promptInput");
  const sendBtn = $("sendBtn");
  const composerCostTag = $("composerCostTag");

  const modelPickerOverlay = $("modelPickerOverlay");
  const modelPickerTrigger = $("modelPickerTrigger");
  const modelSearchInput = $("modelSearchInput");
  const pickerModelList = $("pickerModelList");
  const pickerResultCount = $("pickerResultCount");

  const creditsModalOverlay = $("creditsModalOverlay");
  const packGrid = $("packGrid");
  const ledgerList = $("ledgerList");

  const lightboxOverlay = $("lightboxOverlay");
  const lightboxStage = $("lightboxStage");
  const lightboxMeta = $("lightboxMeta");

  const toastStack = $("toastStack");

  // ---------- Smooth Animated Credit Counter ----------
  let creditAnimId = null;
  function animateCreditsTo(target) {
    if (creditAnimId) cancelAnimationFrame(creditAnimId);
    const start = displayedCredits;
    const diff = target - start;
    if (diff === 0) {
      updateCreditEls(target);
      return;
    }
    const t0 = performance.now();
    const dur = 420;
    function step(ts) {
      const p = Math.min(1, (ts - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      displayedCredits = Math.round(start + diff * eased);
      updateCreditEls(displayedCredits);
      if (p < 1) creditAnimId = requestAnimationFrame(step);
      else displayedCredits = target;
    }
    creditAnimId = requestAnimationFrame(step);
  }

  function updateCreditEls(val) {
    const s = fmt(val);
    $("sidebarCreditsValue").textContent = s;
    $("topCreditsValue").textContent = s;
    $("modalCreditsValue").textContent = s;
  }

  function spend(amount, title, sub) {
    state.credits = Math.max(0, state.credits - amount);
    state.ledger.unshift({ id: uid("tx"), title, sub, delta: -amount, ts: Date.now() });
    if (state.ledger.length > 50) state.ledger.length = 50;
    saveState();
    animateCreditsTo(state.credits);
    updateCostDisplay();
  }

  function addCredits(amount, title, sub) {
    state.credits += amount;
    state.ledger.unshift({ id: uid("tx"), title, sub, delta: amount, ts: Date.now() });
    if (state.ledger.length > 50) state.ledger.length = 50;
    saveState();
    animateCreditsTo(state.credits);
    updateCostDisplay();
  }

  function estimateCost(model) {
    if (model.category === "image") return state.imageOptions.style === "HD" ? model.cost + 3 : model.cost;
    if (model.category === "video") {
      let m = 1;
      if (state.videoOptions.duration === "8") m *= 1.4;
      if (state.videoOptions.duration === "10") m *= 1.75;
      if (state.videoOptions.resolution === "1080p") m *= 1.25;
      return Math.round(model.cost * m);
    }
    return model.cost;
  }

  function updateCostDisplay() {
    const model = modelById(state.selectedModelId);
    const cost = estimateCost(model);
    $("pickerMeta").textContent = `${cost} ${cost === 1 ? "credit" : "credits"}`;
    composerCostTag.textContent = `${cost} cr`;
    composerCostTag.classList.toggle("warn", state.credits < cost);
  }

  // ---------- Sliding Liquid Glass Segmented Thumb ----------
  function moveThumb(container, thumbEl, activeBtn) {
    if (!container || !thumbEl || !activeBtn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    if (!bRect.width) return;
    const left = bRect.left - cRect.left + container.scrollLeft;
    thumbEl.style.width = `${bRect.width}px`;
    thumbEl.style.transform = `translateX(${left - 4}px)`;
  }

  function syncFilterThumb() {
    const bar = $("pickerFilterTabs");
    const active = bar.querySelector(".filter-btn.active");
    const thumb = $("filterThumb");
    if (!bar || !active || !thumb) return;
    const bRect = active.getBoundingClientRect();
    const cRect = bar.getBoundingClientRect();
    if (!bRect.width) return;
    const left = bRect.left - cRect.left + bar.scrollLeft;
    thumb.style.width = `${bRect.width}px`;
    thumb.style.transform = `translateX(${left - 3}px)`;
  }

  function syncModeThumb() {
    const seg = $("modeSegmented");
    const active = seg.querySelector(".seg-btn.active");
    moveThumb(seg, $("modeThumb"), active);
  }

  function syncCreditsThumb() {
    const seg = $("creditsSegmented");
    const active = seg.querySelector(".seg-btn.active");
    moveThumb(seg, $("creditsThumb"), active);
  }

  // ---------- Animated Glass Modal Open/Close ----------
  function openOverlay(el, onAfterOpen) {
    el.classList.remove("hidden", "closing");
    requestAnimationFrame(() => onAfterOpen && onAfterOpen());
  }

  function closeOverlay(el, onAfterClose) {
    if (el.classList.contains("hidden") || el.classList.contains("closing")) return;
    el.classList.add("closing");
    setTimeout(() => {
      el.classList.add("hidden");
      el.classList.remove("closing");
      if (onAfterClose) onAfterClose();
    }, 190);
  }

  // ---------- Toast ----------
  function toast(msg, variant) {
    const el = document.createElement("div");
    el.className = `toast ${variant || ""}`;
    el.textContent = msg;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px) scale(0.95)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  // ---------- Safe Markdown ----------
  function inlineMd(raw) {
    let s = esc(raw);
    const tokens = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => {
      tokens.push(`<code>${c}</code>`);
      return `\u0000I${tokens.length - 1}\u0000`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return s.replace(/\u0000I(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  }

  function renderMd(md) {
    if (!md) return "";
    const blocks = [];
    const text = String(md).replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const i = blocks.length;
      blocks.push(
        `<div class="code-block"><div class="code-block-header"><span>${esc(lang || "code")}</span><button type="button" class="copy-code-btn" data-cp="${i}">Copy</button></div><pre><code data-raw="${i}">${esc(code.replace(/\n$/, ""))}</code></pre></div>`
      );
      return `\n\u0000B${i}\u0000\n`;
    });
    const lines = text.split("\n");
    let html = "";
    let ul = false;
    let ol = false;
    const endLists = () => {
      if (ul) { html += "</ul>"; ul = false; }
      if (ol) { html += "</ol>"; ol = false; }
    };
    for (const line of lines) {
      const t = line.trim();
      const m = t.match(/^\u0000B(\d+)\u0000$/);
      if (m) { endLists(); html += blocks[Number(m[1])]; continue; }
      if (!t) { endLists(); continue; }
      if (/^#{2,3}\s+/.test(t)) { endLists(); html += `<h3>${inlineMd(t.replace(/^#{2,3}\s+/, ""))}</h3>`; }
      else if (/^>\s+/.test(t)) { endLists(); html += `<blockquote>${inlineMd(t.replace(/^>\s+/, ""))}</blockquote>`; }
      else if (/^[-*]\s+/.test(t)) {
        if (ol) { html += "</ol>"; ol = false; }
        if (!ul) { html += "<ul>"; ul = true; }
        html += `<li>${inlineMd(t.replace(/^[-*]\s+/, ""))}</li>`;
      } else if (/^\d+\.\s+/.test(t)) {
        if (ul) { html += "</ul>"; ul = false; }
        if (!ol) { html += "<ol>"; ol = true; }
        html += `<li>${inlineMd(t.replace(/^\d+\.\s+/, ""))}</li>`;
      } else { endLists(); html += `<p>${inlineMd(t)}</p>`; }
    }
    endLists();
    return html;
  }

  // ---------- Active Model & Mode ----------
  function renderModel() {
    const model = modelById(state.selectedModelId);
    $("pickerName").textContent = model.name;
    $("pickerDot").style.background = model.gradient;

    document.querySelectorAll("#modeSegmented .seg-btn").forEach((b) => {
      const act = b.dataset.mode === currentMode;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    requestAnimationFrame(syncModeThumb);

    if (currentMode === "image") {
      welcomeTitle.textContent = "Describe your picture.";
      welcomeSubtitle.textContent = "Pick any image model above, choose a shape, and watch it appear.";
      promptInput.placeholder = "Describe the picture you want...";
      attachBtn.classList.add("hidden");
      renderMediaOpts();
    } else if (currentMode === "video") {
      welcomeTitle.textContent = "Describe your video.";
      welcomeSubtitle.textContent = "Pick Kling, Veo, Sora, Hailuo, or Wan and generate a clip.";
      promptInput.placeholder = "Describe the scene and movement...";
      attachBtn.classList.add("hidden");
      renderMediaOpts();
    } else {
      welcomeTitle.textContent = "Ask anything.";
      welcomeSubtitle.textContent = "Pick ChatGPT, Gemini, Claude, or Chinese AIs — or make pictures and videos with one simple credit balance.";
      promptInput.placeholder = `Ask ${model.name} anything...`;
      attachBtn.classList.remove("hidden");
      mediaOptions.classList.add("hidden");
    }

    updateCostDisplay();
    renderStarters();
  }

  function renderMediaOpts() {
    mediaOptions.classList.remove("hidden");
    if (currentMode === "image") {
      mediaOptions.innerHTML = `
        <select class="opt-select" id="imgAspect">
          ${["1:1", "16:9", "9:16", "4:3"].map((a) => `<option value="${a}" ${state.imageOptions.aspect === a ? "selected" : ""}>${a}</option>`).join("")}
        </select>
        <select class="opt-select" id="imgStyle">
          ${["Photo", "HD", "Anime", "Art"].map((s) => `<option value="${s}" ${state.imageOptions.style === s ? "selected" : ""}>${s === "HD" ? "HD (+3 cr)" : s}</option>`).join("")}
        </select>
      `;
      $("imgAspect").onchange = (e) => { state.imageOptions.aspect = e.target.value; saveState(); };
      $("imgStyle").onchange = (e) => { state.imageOptions.style = e.target.value; saveState(); updateCostDisplay(); };
    } else {
      mediaOptions.innerHTML = `
        <select class="opt-select" id="vidAspect">
          ${["16:9", "9:16", "1:1"].map((a) => `<option value="${a}" ${state.videoOptions.aspect === a ? "selected" : ""}>${a}</option>`).join("")}
        </select>
        <select class="opt-select" id="vidDur">
          ${["5", "8", "10"].map((d) => `<option value="${d}" ${state.videoOptions.duration === d ? "selected" : ""}>${d}s</option>`).join("")}
        </select>
        <select class="opt-select" id="vidRes">
          ${["720p", "1080p"].map((r) => `<option value="${r}" ${state.videoOptions.resolution === r ? "selected" : ""}>${r}</option>`).join("")}
        </select>
      `;
      $("vidAspect").onchange = (e) => { state.videoOptions.aspect = e.target.value; saveState(); };
      $("vidDur").onchange = (e) => { state.videoOptions.duration = e.target.value; saveState(); updateCostDisplay(); };
      $("vidRes").onchange = (e) => { state.videoOptions.resolution = e.target.value; saveState(); updateCostDisplay(); };
    }
  }

  function renderStarters() {
    const items = window.STARTER_ACTIONS[currentMode] || window.STARTER_ACTIONS.chat;
    starterRow.innerHTML = items
      .map(
        (s, i) => `
        <button type="button" class="starter-pill" data-st="${i}">
          <span class="starter-icon">${s.icon}</span>
          <span>${esc(s.label)}</span>
        </button>`
      )
      .join("");
    starterRow.querySelectorAll("[data-st]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = items[Number(btn.dataset.st)];
        if (s.modelId) selectModel(s.modelId, true);
        promptInput.value = s.prompt;
        resizeInput();
        handleSend();
      });
    });
  }

  function selectModel(id, silent) {
    const m = modelById(id);
    state.selectedModelId = m.id;
    currentMode = modeOf(m.category);
    state.lastByMode[currentMode] = m.id;
    saveState();
    renderModel();
    if (!silent) toast(`Using ${m.name}`);
  }

  function switchMode(mode) {
    if (mode === currentMode) return;
    currentMode = mode;
    const target = state.lastByMode[mode] || (mode === "image" ? "flux-1-pro" : mode === "video" ? "kling-2-1-pro" : "gpt-5-2");
    state.selectedModelId = modelById(target).id;
    saveState();
    renderModel();
  }

  // ---------- History ----------
  function renderHistory() {
    const list = [...state.chats].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!list.length) {
      chatHistory.innerHTML = `<div class="history-empty">No chats yet</div>`;
      return;
    }
    chatHistory.innerHTML = `<div class="history-label">Recent</div>` + list
      .map((c) => `
        <div class="history-item ${c.id === state.activeChatId ? "active" : ""}" data-cid="${c.id}">
          <span class="history-title">${esc(c.title)}</span>
          <button type="button" class="history-del" data-del="${c.id}" aria-label="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>`)
      .join("");

    chatHistory.querySelectorAll(".history-item").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-del]")) return;
        openChat(el.dataset.cid);
        if (window.innerWidth <= 820) appShell.classList.add("sidebar-collapsed");
      });
    });
    chatHistory.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.chats = state.chats.filter((c) => c.id !== btn.dataset.del);
        if (state.activeChatId === btn.dataset.del) state.activeChatId = null;
        saveState();
        renderHistory();
        renderActiveChat();
      });
    });
  }

  const getChat = () => state.chats.find((c) => c.id === state.activeChatId) || null;
  function openChat(id) {
    if (busy) stopGen();
    state.activeChatId = id;
    saveState();
    renderHistory();
    renderActiveChat();
  }
  function newChat() {
    if (busy) stopGen();
    state.activeChatId = null;
    saveState();
    renderHistory();
    renderActiveChat();
    promptInput.focus();
    if (window.innerWidth <= 820) appShell.classList.add("sidebar-collapsed");
  }

  // ---------- Messages ----------
  function scrollEnd(smooth) {
    chatViewport.scrollTo({ top: chatViewport.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }

  function downloadCanvas(canvas, name) {
    try {
      const a = document.createElement("a");
      a.download = name;
      a.href = canvas.toDataURL("image/png");
      a.click();
      toast("Saved picture");
    } catch {
      toast("Could not save picture", "warn");
    }
  }

  function buildMediaCard(media, model) {
    const card = document.createElement("div");
    card.className = `media-card ${media.aspect === "16:9" ? "wide" : media.aspect === "9:16" ? "tall" : ""}`;

    if (media.type === "image") {
      const canvas = document.createElement("canvas");
      window.MediaGen.renderImageToCanvas(canvas, { ...media, maxSide: 900 });
      canvas.onclick = () => openLightbox(media, model);
      const foot = document.createElement("div");
      foot.className = "media-footer";
      foot.innerHTML = `<span>${esc(media.aspect)} · ${esc(media.style || "Photo")}</span><div class="media-btns"><button type="button" class="media-btn" data-dl="1">Save</button><button type="button" class="media-btn" data-var="1">New version</button></div>`;
      foot.querySelector("[data-dl]").onclick = () => downloadCanvas(canvas, `image-${media.seed}.png`);
      foot.querySelector("[data-var]").onclick = () => !busy && sendMedia(media.prompt, "image", { aspect: media.aspect, style: media.style });
      card.append(canvas, foot);
    } else {
      const stage = document.createElement("div");
      stage.className = "video-stage";
      const canvas = document.createElement("canvas");
      canvas.onclick = () => openLightbox(media, model);
      const pill = document.createElement("div");
      pill.className = "video-pill";
      pill.textContent = `${media.resolution || "1080p"} · ${media.duration || "5"}s`;
      stage.append(canvas, pill);

      const ctrls = document.createElement("div");
      ctrls.className = "video-controls";
      ctrls.innerHTML = `<button type="button" class="video-play-btn" aria-label="Play"></button><input type="range" class="video-scrubber" min="0" max="1000" value="0" aria-label="Seek"/><span class="video-time">0:00 / 0:0${media.duration || "5"}</span>`;

      const foot = document.createElement("div");
      foot.className = "media-footer";
      foot.innerHTML = `<span>Preview clip</span><div class="media-btns"><button type="button" class="media-btn" data-dl="1">Save frame</button><button type="button" class="media-btn" data-var="1">New version</button></div>`;
      foot.querySelector("[data-dl]").onclick = () => downloadCanvas(canvas, `video-frame-${media.seed}.png`);
      foot.querySelector("[data-var]").onclick = () => !busy && sendMedia(media.prompt, "video", { aspect: media.aspect, duration: media.duration, resolution: media.resolution });
      card.append(stage, ctrls, foot);

      requestAnimationFrame(() => {
        window.MediaGen.attachVideoPlayer(
          canvas,
          { playBtn: ctrls.querySelector(".video-play-btn"), scrubber: ctrls.querySelector(".video-scrubber"), timeEl: ctrls.querySelector(".video-time") },
          { ...media, maxSide: 760 }
        );
      });
    }
    return card;
  }

  function buildMsgEl(msg) {
    const row = document.createElement("div");
    row.className = `message-row ${msg.role}`;

    if (msg.role === "user") {
      const wrap = document.createElement("div");
      wrap.className = "user-bubble-wrap";
      if (msg.attachments && msg.attachments.length) {
        const at = document.createElement("div");
        at.className = "user-attachments";
        msg.attachments.forEach((src) => {
          const im = document.createElement("img");
          im.src = src;
          im.className = "user-attach-thumb";
          at.appendChild(im);
        });
        wrap.appendChild(at);
      }
      const b = document.createElement("div");
      b.className = "user-bubble";
      b.textContent = msg.text;
      wrap.appendChild(b);
      if (msg.meta) {
        const mt = document.createElement("span");
        mt.className = "user-meta-text";
        mt.textContent = msg.meta;
        wrap.appendChild(mt);
      }
      row.appendChild(wrap);
      return row;
    }

    const m = modelById(msg.modelId);
    const dot = document.createElement("div");
    dot.className = "ai-dot";
    dot.style.background = m.gradient;
    dot.textContent = m.avatar;

    const col = document.createElement("div");
    col.className = "ai-col";
    col.innerHTML = `<div class="ai-head"><span class="ai-name">${esc(m.name)}</span><span class="ai-sub">${msg.cost ? `${msg.cost} cr` : ""}</span></div>`;

    if (msg.reasoning) {
      const rBox = document.createElement("div");
      rBox.className = "reasoning-box";
      rBox.innerHTML = `<button type="button" class="reasoning-toggle"><span>Show thinking</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="reasoning-content"><div class="reasoning-inner"><div class="reasoning-body">${esc(msg.reasoning)}</div></div></div>`;
      rBox.querySelector(".reasoning-toggle").onclick = () => rBox.classList.toggle("open");
      col.appendChild(rBox);
    }

    if (msg.media) {
      col.appendChild(buildMediaCard(msg.media, m));
    } else {
      const body = document.createElement("div");
      body.className = "ai-markdown";
      body.innerHTML = renderMd(msg.text);
      col.appendChild(body);

      const acts = document.createElement("div");
      acts.className = "ai-actions";
      acts.innerHTML = `<button type="button" class="msg-action-btn" data-cp="1">Copy</button><button type="button" class="msg-action-btn" data-re="1">Ask ${esc(modelById(state.selectedModelId).name)}</button>`;
      acts.querySelector("[data-cp]").onclick = () => {
        navigator.clipboard?.writeText(msg.text || "");
        toast("Copied");
      };
      acts.querySelector("[data-re]").onclick = () => rerunFrom(msg.id);
      col.appendChild(acts);
    }

    row.append(dot, col);
    return row;
  }

  function renderActiveChat() {
    const chat = getChat();
    if (!chat || !chat.messages.length) {
      welcomeState.classList.remove("hidden");
      messagesContainer.classList.add("hidden");
      messagesContainer.innerHTML = "";
      return;
    }
    welcomeState.classList.add("hidden");
    messagesContainer.classList.remove("hidden");
    messagesContainer.innerHTML = "";
    chat.messages.forEach((m) => messagesContainer.appendChild(buildMsgEl(m)));
    scrollEnd(false);
  }

  messagesContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cp]");
    if (!btn || !btn.closest(".code-block")) return;
    const code = btn.closest(".code-block").querySelector(`[data-raw="${btn.dataset.cp}"]`);
    if (code) {
      navigator.clipboard?.writeText(code.textContent || "");
      btn.textContent = "Copied";
      setTimeout(() => (btn.textContent = "Copy"), 1300);
    }
  });

  // ---------- Send / Stream ----------
  function ensureChat(prompt, mode) {
    let chat = getChat();
    if (!chat) {
      chat = { id: uid("c"), title: prompt.trim().slice(0, 40) || "New chat", mode, updatedAt: Date.now(), messages: [] };
      state.chats.unshift(chat);
      state.activeChatId = chat.id;
    } else {
      chat.updatedAt = Date.now();
      chat.mode = mode;
    }
    return chat;
  }

  function setBusy(on) {
    busy = on;
    sendBtn.querySelector(".icon-send").classList.toggle("hidden", on);
    sendBtn.querySelector(".icon-stop").classList.toggle("hidden", !on);
  }
  function stopGen() {
    if (abortCtrl) { abortCtrl.abort(); abortCtrl = null; }
    setBusy(false);
  }

  function hasCredits(cost) {
    if (state.credits < cost) {
      toast(`Need ${cost} credits — tap Buy to add more`, "warn");
      openCredits("buy");
      return false;
    }
    return true;
  }

  async function rerunFrom(msgId) {
    if (busy) return;
    const chat = getChat();
    if (!chat) return;
    const idx = chat.messages.findIndex((m) => m.id === msgId);
    for (let i = idx - 1; i >= 0; i--) {
      if (chat.messages[i].role === "user") {
        await sendChat(chat.messages[i].text, [], false);
        return;
      }
    }
  }

  async function handleSend() {
    if (busy) { stopGen(); return; }
    const prompt = promptInput.value.trim();
    if (!prompt && !attachments.length) return;
    const atts = [...attachments];
    promptInput.value = "";
    attachments = [];
    renderAtts();
    resizeInput();

    if (currentMode === "image") await sendMedia(prompt || "Glowing purple moon over black water", "image");
    else if (currentMode === "video") await sendMedia(prompt || "Soft purple aurora glowing over peaks", "video");
    else await sendChat(prompt, atts, true);
  }

  async function sendChat(prompt, atts, addUser) {
    const model = modelById(state.selectedModelId);
    const cost = estimateCost(model);
    if (!hasCredits(cost)) return;

    const chat = ensureChat(prompt, "chat");
    welcomeState.classList.add("hidden");
    messagesContainer.classList.remove("hidden");

    if (addUser) {
      const um = { id: uid("u"), role: "user", text: prompt, attachments: atts.length ? atts.map((a) => a.preview) : undefined, ts: Date.now() };
      chat.messages.push(um);
      messagesContainer.appendChild(buildMsgEl(um));
    }

    spend(cost, model.name, chat.title);
    renderHistory();

    const row = document.createElement("div");
    row.className = "message-row assistant";
    const dot = document.createElement("div");
    dot.className = "ai-dot";
    dot.style.background = model.gradient;
    dot.textContent = model.avatar;
    const col = document.createElement("div");
    col.className = "ai-col";
    col.innerHTML = `<div class="ai-head"><span class="ai-name">${esc(model.name)}</span><span class="ai-sub">${cost} cr</span></div>`;

    let rBody = null;
    if (model.category === "reasoning") {
      const rBox = document.createElement("div");
      rBox.className = "reasoning-box open";
      rBox.innerHTML = `<button type="button" class="reasoning-toggle"><span>Thinking…</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="reasoning-content"><div class="reasoning-inner"><div class="reasoning-body"></div></div></div>`;
      rBox.querySelector(".reasoning-toggle").onclick = () => rBox.classList.toggle("open");
      rBody = rBox.querySelector(".reasoning-body");
      col.appendChild(rBox);
    }

    const mdEl = document.createElement("div");
    mdEl.className = "ai-markdown";
    mdEl.innerHTML = `<span class="streaming-cursor"></span>`;
    col.appendChild(mdEl);
    row.append(dot, col);
    messagesContainer.appendChild(row);
    scrollEnd(true);

    setBusy(true);
    abortCtrl = new AbortController();
    try {
      const res = await window.AppAPI.sendChat({
        model,
        prompt,
        attachments: atts,
        signal: abortCtrl.signal,
        onReasoning: (r) => { if (rBody) { rBody.textContent = r; scrollEnd(false); } },
        onToken: (p) => { mdEl.innerHTML = renderMd(p) + `<span class="streaming-cursor"></span>`; scrollEnd(false); }
      });
      const aiMsg = { id: uid("a"), role: "assistant", modelId: model.id, cost, reasoning: res.reasoning || "", text: res.text || "(Stopped)", ts: Date.now() };
      chat.messages.push(aiMsg);
      chat.updatedAt = Date.now();
      saveState();
      row.replaceWith(buildMsgEl(aiMsg));
      scrollEnd(true);
    } finally {
      abortCtrl = null;
      setBusy(false);
    }
  }

  async function sendMedia(prompt, mode, override) {
    let model = modelById(state.selectedModelId);
    if (modeOf(model.category) !== mode) model = modelById(state.lastByMode[mode] || (mode === "video" ? "kling-2-1-pro" : "flux-1-pro"));
    const cost = estimateCost(model);
    if (!hasCredits(cost)) return;

    const opts = mode === "image"
      ? { aspect: override?.aspect || state.imageOptions.aspect, style: override?.style || state.imageOptions.style }
      : { aspect: override?.aspect || state.videoOptions.aspect, duration: override?.duration || state.videoOptions.duration, resolution: override?.resolution || state.videoOptions.resolution };

    const chat = ensureChat(prompt, mode);
    welcomeState.classList.add("hidden");
    messagesContainer.classList.remove("hidden");

    const um = {
      id: uid("u"),
      role: "user",
      text: prompt,
      meta: mode === "image" ? `${opts.aspect} · ${opts.style}` : `${opts.aspect} · ${opts.duration}s · ${opts.resolution}`,
      ts: Date.now()
    };
    chat.messages.push(um);
    messagesContainer.appendChild(buildMsgEl(um));
    spend(cost, `${model.name} (${mode === "video" ? "Video" : "Picture"})`, chat.title);
    renderHistory();

    const row = document.createElement("div");
    row.className = "message-row assistant";
    const dot = document.createElement("div");
    dot.className = "ai-dot";
    dot.style.background = model.gradient;
    dot.textContent = model.avatar;
    const col = document.createElement("div");
    col.className = "ai-col";
    col.innerHTML = `<div class="ai-head"><span class="ai-name">${esc(model.name)}</span><span class="ai-sub">${cost} cr</span></div>`;

    const card = document.createElement("div");
    card.className = `media-card ${opts.aspect === "16:9" ? "wide" : opts.aspect === "9:16" ? "tall" : ""}`;
    card.innerHTML = `<div class="media-skeleton"><div class="skeleton-orb"></div><div class="skeleton-label">Starting…</div><div class="skeleton-bar"><div class="skeleton-bar-fill" style="width:12%"></div></div></div>`;
    col.appendChild(card);
    row.append(dot, col);
    messagesContainer.appendChild(row);
    scrollEnd(true);

    setBusy(true);
    abortCtrl = new AbortController();
    try {
      const fn = mode === "video" ? window.AppAPI.generateVideo : window.AppAPI.generateImage;
      const res = await fn({
        model,
        prompt,
        ...opts,
        signal: abortCtrl.signal,
        onProgress: (pct, lbl) => {
          card.querySelector(".skeleton-label").textContent = lbl;
          card.querySelector(".skeleton-bar-fill").style.width = `${pct}%`;
        }
      });
      if (res.aborted) { row.remove(); return; }
      const aiMsg = { id: uid("a"), role: "assistant", modelId: model.id, cost, media: { type: mode, prompt, ...opts, seed: res.seed }, ts: Date.now() };
      chat.messages.push(aiMsg);
      chat.updatedAt = Date.now();
      saveState();
      row.replaceWith(buildMsgEl(aiMsg));
      scrollEnd(true);
    } finally {
      abortCtrl = null;
      setBusy(false);
    }
  }

  // ---------- Attachments ----------
  function renderAtts() {
    if (!attachments.length) { attachmentsRow.classList.add("hidden"); attachmentsRow.innerHTML = ""; return; }
    attachmentsRow.classList.remove("hidden");
    attachmentsRow.innerHTML = attachments.map((a, i) => `<div class="attach-chip"><img src="${a.preview}" alt=""/><button type="button" class="attach-remove" data-rm="${i}">×</button></div>`).join("");
    attachmentsRow.querySelectorAll("[data-rm]").forEach((b) => {
      b.onclick = () => { attachments.splice(Number(b.dataset.rm), 1); renderAtts(); };
    });
  }
  attachBtn.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    Array.from(fileInput.files || []).slice(0, 4).forEach((f) => {
      const r = new FileReader();
      r.onload = () => { attachments.push({ preview: r.result }); renderAtts(); };
      r.readAsDataURL(f);
    });
    fileInput.value = "";
  };

  // ---------- Model Picker ----------
  function openPicker() {
    modelPickerTrigger.setAttribute("aria-expanded", "true");
    modelSearchInput.value = "";
    pickerFocusIdx = 0;
    renderPickerList();
    openOverlay(modelPickerOverlay, () => {
      syncFilterThumb();
      modelSearchInput.focus();
    });
  }
  function closePicker() {
    modelPickerTrigger.setAttribute("aria-expanded", "false");
    closeOverlay(modelPickerOverlay);
  }

  function matchModel(m, q) {
    if (pickerFilter === "favorites" && !state.favorites.includes(m.id)) return false;
    if (pickerFilter === "chat" && m.category !== "chat" && m.category !== "reasoning") return false;
    if (pickerFilter === "chinese" && m.origin !== "China") return false;
    if (pickerFilter === "image" && m.category !== "image") return false;
    if (pickerFilter === "video" && m.category !== "video") return false;
    if (!q) return true;
    return [m.name, m.provider, m.family, m.description, m.origin === "China" ? "china chinese" : ""].join(" ").toLowerCase().includes(q);
  }

  function renderPickerList() {
    const q = modelSearchInput.value.trim().toLowerCase();
    const list = MODELS.filter((m) => matchModel(m, q));
    pickerVisible = list;
    pickerResultCount.textContent = `${list.length} ${list.length === 1 ? "model" : "models"}`;

    if (!list.length) {
      pickerModelList.innerHTML = `<div class="picker-empty">Nothing matched "${esc(modelSearchInput.value)}"</div>`;
      return;
    }

    const groups = new Map();
    list.forEach((m) => {
      const k = pickerFilter === "favorites" ? "Saved" : m.family;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(m);
    });

    let i = 0;
    let html = "";
    groups.forEach((items, name) => {
      html += `<div class="group-heading">${esc(name)}</div>`;
      items.forEach((m) => {
        const sel = m.id === state.selectedModelId;
        const fav = state.favorites.includes(m.id);
        const foc = i === pickerFocusIdx;
        const chip = m.origin === "China"
          ? `<span class="model-chip china">China</span>`
          : m.category === "image"
          ? `<span class="model-chip pic">Picture</span>`
          : m.category === "video"
          ? `<span class="model-chip vid">Video</span>`
          : m.category === "reasoning"
          ? `<span class="model-chip">Thinking</span>`
          : "";
        html += `
          <div class="model-row ${sel ? "selected" : ""} ${foc ? "focused" : ""}" data-mid="${m.id}">
            <div class="model-avatar" style="background:${m.gradient}">${esc(m.avatar)}</div>
            <div class="model-info">
              <div class="model-top">
                <span class="model-name">${esc(m.name)}</span>
                <span class="model-provider">${esc(m.provider)}</span>
                ${chip}
              </div>
              <div class="model-desc">${esc(m.description)}</div>
            </div>
            <div class="model-right">
              <span class="model-cost">${m.cost} cr</span>
              <button type="button" class="star-btn ${fav ? "active" : ""}" data-star="${m.id}" aria-label="Save">${fav ? "★" : "☆"}</button>
            </div>
          </div>`;
        i++;
      });
    });

    pickerModelList.innerHTML = html;
    pickerModelList.querySelectorAll(".model-row").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-star]")) return;
        selectModel(el.dataset.mid);
        closePicker();
        promptInput.focus();
      };
    });
    pickerModelList.querySelectorAll("[data-star]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.star;
        state.favorites = state.favorites.includes(id)
          ? state.favorites.filter((x) => x !== id)
          : [...state.favorites, id];
        saveState();
        renderPickerList();
      };
    });
  }

  modelPickerTrigger.onclick = openPicker;
  $("closeModelPickerBtn").onclick = closePicker;
  modelPickerOverlay.onclick = (e) => e.target === modelPickerOverlay && closePicker();
  modelSearchInput.oninput = () => { pickerFocusIdx = 0; renderPickerList(); };
  modelSearchInput.onkeydown = (e) => {
    if (!pickerVisible.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      pickerFocusIdx = (pickerFocusIdx + 1) % pickerVisible.length;
      renderPickerList();
      pickerModelList.querySelector(".model-row.focused")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      pickerFocusIdx = (pickerFocusIdx - 1 + pickerVisible.length) % pickerVisible.length;
      renderPickerList();
      pickerModelList.querySelector(".model-row.focused")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (pickerVisible[pickerFocusIdx]) {
        selectModel(pickerVisible[pickerFocusIdx].id);
        closePicker();
        promptInput.focus();
      }
    }
  };

  $("pickerFilterTabs").querySelectorAll(".filter-btn").forEach((btn) => {
    btn.onclick = () => {
      pickerFilter = btn.dataset.filter;
      $("pickerFilterTabs").querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      pickerFocusIdx = 0;
      syncFilterThumb();
      renderPickerList();
    };
  });

  // ---------- Credits Modal ----------
  function openCredits(tab) {
    renderPacks();
    renderLedger();
    switchCreditsTab(tab || "buy");
    updateCreditEls(state.credits);
    openOverlay(creditsModalOverlay, syncCreditsThumb);
  }
  function closeCredits() { closeOverlay(creditsModalOverlay); }

  function switchCreditsTab(tab) {
    $("creditsSegmented").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.creditsTab === tab));
    $("creditsBuyPane").classList.toggle("hidden", tab !== "buy");
    $("creditsUsagePane").classList.toggle("hidden", tab !== "usage");
    requestAnimationFrame(syncCreditsThumb);
  }

  function renderPacks() {
    packGrid.innerHTML = PACKS.map((p) => `
      <button type="button" class="pack-card ${p.popular ? "popular" : ""}" data-pid="${p.id}">
        ${p.popular ? '<span class="pack-badge">Popular</span>' : ""}
        <span class="pack-name">${esc(p.name)}</span>
        <div class="pack-credits">${fmt(p.credits)} <span>credits</span></div>
        <div class="pack-desc">${esc(p.description)}</div>
        <div class="pack-foot">
          <span class="pack-price">${esc(p.price)}</span>
          <span class="pack-cta">Add →</span>
        </div>
      </button>`).join("");

    packGrid.querySelectorAll("[data-pid]").forEach((card) => {
      card.onclick = async () => {
        const pack = PACKS.find((x) => x.id === card.dataset.pid);
        if (!pack) return;
        card.disabled = true;
        await window.AppAPI.purchasePack(pack);
        card.disabled = false;
        addCredits(pack.credits, `${pack.name} pack`, `Test purchase (${pack.price})`);
        renderLedger();
        toast(`+${fmt(pack.credits)} credits added`);
      };
    });
  }

  function renderLedger() {
    if (!state.ledger.length) {
      ledgerList.innerHTML = `<div class="history-empty">No history yet</div>`;
      return;
    }
    ledgerList.innerHTML = state.ledger.map((tx) => {
      const plus = tx.delta >= 0;
      return `<div class="ledger-row"><div><div>${esc(tx.title)}</div><div class="ledger-sub">${esc(tx.sub || "")}</div></div><span class="ledger-delta ${plus ? "plus" : "minus"}">${plus ? "+" : ""}${fmt(tx.delta)} cr</span></div>`;
    }).join("");
  }

  $("sidebarBuyBtn").onclick = () => openCredits("buy");
  $("topCreditsBtn").onclick = () => openCredits("buy");
  $("closeCreditsModalBtn").onclick = closeCredits;
  creditsModalOverlay.onclick = (e) => e.target === creditsModalOverlay && closeCredits();
  $("creditsSegmented").querySelectorAll(".seg-btn").forEach((b) => {
    b.onclick = () => switchCreditsTab(b.dataset.creditsTab);
  });
  $("resetDemoBtn").onclick = () => {
    state = seedState();
    displayedCredits = state.credits;
    currentMode = modeOf(modelById(state.selectedModelId).category);
    saveState();
    updateCreditEls(state.credits);
    renderModel();
    renderHistory();
    renderActiveChat();
    closeCredits();
    toast("Demo reset");
  };

  // ---------- Lightbox ----------
  function openLightbox(media, model) {
    lightboxStage.innerHTML = "";
    if (lbPlayer) { lbPlayer.stop(); lbPlayer = null; }
    const canvas = document.createElement("canvas");
    lightboxStage.appendChild(canvas);
    if (media.type === "video") {
      lbPlayer = window.MediaGen.attachVideoPlayer(canvas, {}, { ...media, maxSide: 960 });
    } else {
      window.MediaGen.renderImageToCanvas(canvas, { ...media, maxSide: 1200 });
    }
    lightboxMeta.innerHTML = `<span><strong>${esc(model.name)}</strong> · ${esc(media.prompt)}</span><button type="button" class="media-btn" id="lbSave">Save PNG</button>`;
    $("lbSave").onclick = () => downloadCanvas(canvas, `preview-${media.seed}.png`);
    openOverlay(lightboxOverlay);
  }
  function closeLightbox() {
    closeOverlay(lightboxOverlay, () => {
      if (lbPlayer) { lbPlayer.stop(); lbPlayer = null; }
      lightboxStage.innerHTML = "";
    });
  }
  $("closeLightboxBtn").onclick = closeLightbox;
  lightboxOverlay.onclick = (e) => e.target === lightboxOverlay && closeLightbox();

  // ---------- Input & Shell Controls ----------
  function resizeInput() {
    promptInput.style.height = "auto";
    promptInput.style.height = `${Math.min(160, promptInput.scrollHeight)}px`;
  }
  promptInput.oninput = resizeInput;
  promptInput.onkeydown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };
  sendBtn.onclick = handleSend;

  $("modeSegmented").querySelectorAll(".seg-btn").forEach((b) => {
    b.onclick = () => switchMode(b.dataset.mode);
  });

  $("collapseSidebarBtn").onclick = () => appShell.classList.add("sidebar-collapsed");
  $("expandSidebarBtn").onclick = () => appShell.classList.remove("sidebar-collapsed");
  $("sidebarBackdrop").onclick = () => appShell.classList.add("sidebar-collapsed");
  $("newChatBtn").onclick = newChat;

  window.addEventListener("resize", () => {
    syncModeThumb();
    if (!modelPickerOverlay.classList.contains("hidden")) syncFilterThumb();
    if (!creditsModalOverlay.classList.contains("hidden")) syncCreditsThumb();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closePicker(); closeCredits(); closeLightbox(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      modelPickerOverlay.classList.contains("hidden") ? openPicker() : closePicker();
    }
  });

  // Start collapsed on narrow screens for maximum breathing room
  if (window.innerWidth <= 820) appShell.classList.add("sidebar-collapsed");

  // ---------- Boot ----------
  updateCreditEls(state.credits);
  renderModel();
  renderHistory();
  renderActiveChat();
  // Re-measure sliding pill after webfont paints
  setTimeout(syncModeThumb, 120);
})();
