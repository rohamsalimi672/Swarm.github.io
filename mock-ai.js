/* ==========================================================================
   Mock AI Adapter (Replace these methods with real API calls later)
   ========================================================================== */

(function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function buildReasoning(model, prompt) {
    const short = prompt.trim().slice(0, 80);
    return [
      `• Reading your question: "${short}${prompt.length > 80 ? "…" : ""}"`,
      `• Breaking it into clear, easy-to-follow steps.`,
      `• Picking the simplest helpful answer as ${model.name}.`
    ].join("\n");
  }

  function buildReply(model, prompt, hasAttachments) {
    const p = prompt.toLowerCase();
    const attachNote = hasAttachments
      ? `> *Got your picture preview.* When your API is connected, ${model.name} will look at it directly.\n\n`
      : "";

    if (/black hole/.test(p)) {
      return `${attachNote}Imagine a trampoline with a bowling ball in the middle — it bends the fabric down sharply. A **black hole** is like that, except *way* heavier packed into a tiny spot.

It pulls so strongly that nothing nearby can climb back out — not even a beam of light. That's why it looks completely dark!

- **Edge of no return:** That border is called the *event horizon*.
- **Fun fact:** If the Earth were squeezed down to the size of a peanut, it would become a black hole.

*Demo reply from **${model.name}** (${model.provider}).*`;
    }

    if (/side-project|project idea|weekend/.test(p)) {
      return `${attachNote}Here are **5 simple ideas** you could start this weekend:

1. **Daily mood + song log** — One sentence a day paired with the song you listened to.
2. **Grocery split helper** — Paste a receipt photo and see who owes what.
3. **One-page portfolio** — Clean glass card showing your top 3 projects and links.
4. **Flashcard quizzer** — Paste messy class notes and turn them into quick questions.
5. **Local coffee map** — Save favorite spots with Wi-Fi speed and outlet notes.

Want to build one of these? Switch to **Claude Sonnet 4.6** or **Qwen 3 Coder** right above and ask for a starter layout.

*Demo reply from **${model.name}** (${model.provider}).*`;
    }

    if (/thank|moving|friend|message/.test(p)) {
      return `${attachNote}Here's a short, warm message you can send:

> Hey! Thank you so much for helping me move today — seriously couldn't have done it without you. Let me grab dinner or coffee for you this week to say thanks!

*Demo reply from **${model.name}** (${model.provider}).*`;
    }

    if (/chinese|china|deepseek|qwen|kimi|glm|doubao|minimax|kling|hailuo|wan/.test(p)) {
      return `${attachNote}You're chatting with **${model.name}** (*${model.provider}*, China) — part of the 28 Chinese models built into the picker.

- **For smart thinking:** DeepSeek R1, QwQ 32B, Kimi k1.5
- **For everyday chat:** Qwen 3 Max, Doubao 1.6 Pro, GLM-4.7, MiniMax M2
- **For pictures & videos:** Seedream 4, Qwen-Image, Kling 2.1 Pro, Hailuo 02, Wan 2.2

*Demo reply — swap \`mock-ai.js\` for your real API later.*`;
    }

    if (/^(hi|hello|hey|yo|sup)\b/.test(p.trim())) {
      return `${attachNote}Hey! I'm running as **${model.name}** right now.

Ask me anything, switch to another AI at the top anytime, or tap **Picture** or **Video** below to try making visuals with credits.`;
    }

    return `${attachNote}Here's a quick demo answer from **${model.name}** (${model.provider}${model.origin === "China" ? " · China" : ""}):

You asked: *"${prompt.trim().slice(0, 140)}${prompt.length > 140 ? "…" : ""}"*

1. This test version automatically replies so you can try switching models and spending credits right away.
2. When you plug in your real API inside \`mock-ai.js\`, live responses from **${model.name}** will stream right here.
3. Try switching to **Picture** or **Video** below to preview media generation too.`;
  }

  window.AppAPI = {
    async sendChat({ model, prompt, attachments, signal, onReasoning, onToken }) {
      const isThinking = model.category === "reasoning";
      const reasoning = isThinking ? buildReasoning(model, prompt) : "";

      if (isThinking && onReasoning) {
        let out = "";
        for (const word of reasoning.split(" ")) {
          if (signal && signal.aborted) break;
          out += (out ? " " : "") + word;
          onReasoning(out);
          await sleep(22);
        }
        await sleep(140);
      } else {
        await sleep(200);
      }

      const full = buildReply(model, prompt, attachments && attachments.length > 0);
      const tokens = full.match(/\S+\s*/g) || [full];
      let built = "";
      for (const tok of tokens) {
        if (signal && signal.aborted) return { text: built, reasoning, aborted: true };
        built += tok;
        if (onToken) onToken(built);
        await sleep(18 + Math.random() * 14);
      }
      return { text: full, reasoning, aborted: false };
    },

    async generateImage({ model, prompt, aspect, style, signal, onProgress }) {
      const steps = [
        [25, `Creating with ${model.name}…`],
        [60, "Blending light and color…"],
        [92, "Finishing picture…"]
      ];
      for (const [pct, text] of steps) {
        if (signal && signal.aborted) return { aborted: true };
        if (onProgress) onProgress(pct, text);
        await sleep(360);
      }
      return { prompt, aspect, style, seed: window.MediaGen.hashString(`${prompt}-${Date.now()}`) };
    },

    async generateVideo({ model, prompt, aspect, duration, resolution, signal, onProgress }) {
      const steps = [
        [20, `Starting ${model.name}…`],
        [52, "Animating frames…"],
        [86, `Rendering ${duration}s clip…`]
      ];
      for (const [pct, text] of steps) {
        if (signal && signal.aborted) return { aborted: true };
        if (onProgress) onProgress(pct, text);
        await sleep(460);
      }
      return { prompt, aspect, duration, resolution, seed: window.MediaGen.hashString(`${prompt}-${Date.now()}`) };
    },

    async purchasePack(pack) {
      await sleep(260);
      return { ok: true, pack };
    }
  };
})();
