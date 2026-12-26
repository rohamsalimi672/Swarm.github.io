/* ==========================================================================
   Model Catalog & Credit Packs (Plain-English, Easy to Scan)
   Extend this list or load it from your API later.
   ========================================================================== */

window.AI_MODELS = [
  // ---------- ChatGPT (OpenAI) ----------
  {
    id: "gpt-5-2",
    name: "GPT-5.2",
    provider: "OpenAI",
    family: "ChatGPT (OpenAI)",
    avatar: "O",
    gradient: "linear-gradient(135deg, #6d28d9, #a78bfa)",
    category: "chat",
    origin: "global",
    cost: 2,
    description: "Great all-around helper for writing, answers, and coding."
  },
  {
    id: "gpt-5-2-mini",
    name: "GPT-5.2 Mini",
    provider: "OpenAI",
    family: "ChatGPT (OpenAI)",
    avatar: "O",
    gradient: "linear-gradient(135deg, #581c87, #8b5cf6)",
    category: "chat",
    origin: "global",
    cost: 1,
    description: "Fast and cheap for quick everyday questions."
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    family: "ChatGPT (OpenAI)",
    avatar: "O",
    gradient: "linear-gradient(135deg, #7e22ce, #c084fc)",
    category: "chat",
    origin: "global",
    cost: 2,
    description: "Natural chat that also understands pictures."
  },
  {
    id: "o3-pro",
    name: "o3-pro",
    provider: "OpenAI",
    family: "ChatGPT (OpenAI)",
    avatar: "o3",
    gradient: "linear-gradient(135deg, #3730a3, #8b5cf6)",
    category: "reasoning",
    origin: "global",
    cost: 6,
    description: "Thinks step by step for hard math, science, and big plans."
  },

  // ---------- Gemini (Google) ----------
  {
    id: "gemini-3-pro",
    name: "Gemini 3 Pro",
    provider: "Google",
    family: "Gemini (Google)",
    avatar: "G",
    gradient: "linear-gradient(135deg, #4f46e5, #c084fc)",
    category: "chat",
    origin: "global",
    cost: 2,
    description: "Strong at long documents, research, and clear summaries."
  },
  {
    id: "gemini-3-flash",
    name: "Gemini 3 Flash",
    provider: "Google",
    family: "Gemini (Google)",
    avatar: "G",
    gradient: "linear-gradient(135deg, #4338ca, #818cf8)",
    category: "chat",
    origin: "global",
    cost: 1,
    description: "Super fast replies for everyday tasks."
  },
  {
    id: "gemini-2-5-pro-think",
    name: "Gemini 2.5 Pro Think",
    provider: "Google",
    family: "Gemini (Google)",
    avatar: "G",
    gradient: "linear-gradient(135deg, #6366f1, #d8b4fe)",
    category: "reasoning",
    origin: "global",
    cost: 4,
    description: "Extra thinking power for tough technical problems."
  },

  // ---------- Claude (Anthropic) ----------
  {
    id: "claude-opus-4-6",
    name: "Claude Opus 4.6",
    provider: "Anthropic",
    family: "Claude (Anthropic)",
    avatar: "C",
    gradient: "linear-gradient(135deg, #7e22ce, #e879f9)",
    category: "reasoning",
    origin: "global",
    cost: 5,
    description: "Deep, thoughtful answers for important writing and strategy."
  },
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    family: "Claude (Anthropic)",
    avatar: "C",
    gradient: "linear-gradient(135deg, #6d28d9, #c084fc)",
    category: "chat",
    origin: "global",
    cost: 3,
    description: "Favorite for natural writing and clean coding."
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    family: "Claude (Anthropic)",
    avatar: "C",
    gradient: "linear-gradient(135deg, #5b21b6, #a855f7)",
    category: "chat",
    origin: "global",
    cost: 1,
    description: "Instant lightweight replies and quick edits."
  },

  // ---------- Chinese AI Models ----------
  {
    id: "deepseek-v3-2",
    name: "DeepSeek V3.2",
    provider: "DeepSeek",
    family: "Chinese AI",
    avatar: "DS",
    gradient: "linear-gradient(135deg, #3730a3, #9333ea)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Very smart at coding and math for just 1 credit."
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek R1",
    provider: "DeepSeek",
    family: "Chinese AI",
    avatar: "R1",
    gradient: "linear-gradient(135deg, #1e1b4b, #7c3aed)",
    category: "reasoning",
    origin: "China",
    cost: 2,
    description: "Shows its step-by-step thinking before answering."
  },
  {
    id: "qwen-3-max",
    name: "Qwen 3 Max",
    provider: "Alibaba",
    family: "Chinese AI",
    avatar: "Q",
    gradient: "linear-gradient(135deg, #6b21a8, #a78bfa)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Great in English, Chinese, and dozens of other languages."
  },
  {
    id: "qwen-3-coder",
    name: "Qwen 3 Coder",
    provider: "Alibaba",
    family: "Chinese AI",
    avatar: "QC",
    gradient: "linear-gradient(135deg, #4c1d95, #6366f1)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Built specifically for writing and fixing code."
  },
  {
    id: "qwq-32b",
    name: "QwQ 32B",
    provider: "Alibaba",
    family: "Chinese AI",
    avatar: "Qw",
    gradient: "linear-gradient(135deg, #3b0764, #818cf8)",
    category: "reasoning",
    origin: "China",
    cost: 1,
    description: "Affordable thinking model for puzzles and logic."
  },
  {
    id: "qwen-2-5-vl",
    name: "Qwen 2.5 VL",
    provider: "Alibaba",
    family: "Chinese AI",
    avatar: "QV",
    gradient: "linear-gradient(135deg, #6d28d9, #e879f9)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Reads screenshots, charts, and photos easily."
  },
  {
    id: "kimi-k2",
    name: "Kimi K2",
    provider: "Moonshot AI",
    family: "Chinese AI",
    avatar: "K",
    gradient: "linear-gradient(135deg, #701a75, #a855f7)",
    category: "chat",
    origin: "China",
    cost: 2,
    description: "Built to handle huge files and long conversations."
  },
  {
    id: "kimi-k1-5",
    name: "Kimi k1.5",
    provider: "Moonshot AI",
    family: "Chinese AI",
    avatar: "K1",
    gradient: "linear-gradient(135deg, #4a044e, #c084fc)",
    category: "reasoning",
    origin: "China",
    cost: 2,
    description: "Strong visual and step-by-step reasoning."
  },
  {
    id: "glm-4-7",
    name: "GLM-4.7",
    provider: "Zhipu AI",
    family: "Chinese AI",
    avatar: "Z",
    gradient: "linear-gradient(135deg, #4338ca, #9333ea)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Reliable everyday model for writing and code."
  },
  {
    id: "glm-4-5-air",
    name: "GLM-4.5 Air",
    provider: "Zhipu AI",
    family: "Chinese AI",
    avatar: "Z",
    gradient: "linear-gradient(135deg, #312e81, #a78bfa)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Light, fast answers at a low credit price."
  },
  {
    id: "doubao-1-6-pro",
    name: "Doubao 1.6 Pro",
    provider: "ByteDance",
    family: "Chinese AI",
    avatar: "DB",
    gradient: "linear-gradient(135deg, #5b21b6, #818cf8)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Friendly, snappy chat and creative brainstorming."
  },
  {
    id: "doubao-1-6-thinking",
    name: "Doubao 1.6 Thinking",
    provider: "ByteDance",
    family: "Chinese AI",
    avatar: "DT",
    gradient: "linear-gradient(135deg, #4338ca, #c084fc)",
    category: "reasoning",
    origin: "China",
    cost: 2,
    description: "Thinks carefully through plans and analysis."
  },
  {
    id: "minimax-m2",
    name: "MiniMax M2",
    provider: "MiniMax",
    family: "Chinese AI",
    avatar: "MM",
    gradient: "linear-gradient(135deg, #86198f, #e879f9)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Natural, expressive conversation and helpful tasks."
  },
  {
    id: "minimax-text-01",
    name: "MiniMax Text-01",
    provider: "MiniMax",
    family: "Chinese AI",
    avatar: "M1",
    gradient: "linear-gradient(135deg, #581c87, #c084fc)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Built for very long texts, stories, and notes."
  },
  {
    id: "yi-lightning",
    name: "Yi Lightning",
    provider: "01.AI",
    family: "Chinese AI",
    avatar: "Yi",
    gradient: "linear-gradient(135deg, #4c1d95, #a78bfa)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Near-instant direct replies."
  },
  {
    id: "yi-large",
    name: "Yi-Large",
    provider: "01.AI",
    family: "Chinese AI",
    avatar: "Yi",
    gradient: "linear-gradient(135deg, #3b0764, #9333ea)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Strong for translation and clear summaries."
  },
  {
    id: "ernie-4-5-turbo",
    name: "ERNIE 4.5 Turbo",
    provider: "Baidu",
    family: "Chinese AI",
    avatar: "ER",
    gradient: "linear-gradient(135deg, #3730a3, #7c3aed)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Fast general knowledge and Chinese culture."
  },
  {
    id: "ernie-x1",
    name: "ERNIE X1",
    provider: "Baidu",
    family: "Chinese AI",
    avatar: "X1",
    gradient: "linear-gradient(135deg, #312e81, #a855f7)",
    category: "reasoning",
    origin: "China",
    cost: 2,
    description: "Structured thinking for complex questions."
  },
  {
    id: "step-2",
    name: "Step-2",
    provider: "StepFun",
    family: "Chinese AI",
    avatar: "ST",
    gradient: "linear-gradient(135deg, #701a75, #8b5cf6)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Strong creative writing and everyday help."
  },
  {
    id: "hunyuan-turbos",
    name: "Hunyuan TurboS",
    provider: "Tencent",
    family: "Chinese AI",
    avatar: "HY",
    gradient: "linear-gradient(135deg, #4c1d95, #60a5fa)",
    category: "chat",
    origin: "China",
    cost: 1,
    description: "Quick, concise answers from Tencent."
  },

  // ---------- Other Models ----------
  {
    id: "grok-4",
    name: "Grok 4",
    provider: "xAI",
    family: "More Models",
    avatar: "X",
    gradient: "linear-gradient(135deg, #2e1065, #7c3aed)",
    category: "chat",
    origin: "global",
    cost: 3,
    description: "Direct, witty answers and quick breakdowns."
  },
  {
    id: "llama-4-maverick",
    name: "Llama 4 Maverick",
    provider: "Meta",
    family: "More Models",
    avatar: "L4",
    gradient: "linear-gradient(135deg, #3730a3, #9333ea)",
    category: "chat",
    origin: "global",
    cost: 1,
    description: "Fast open-weights model for daily chat."
  },
  {
    id: "mistral-large-3",
    name: "Mistral Large 3",
    provider: "Mistral",
    family: "More Models",
    avatar: "M",
    gradient: "linear-gradient(135deg, #581c87, #7c3aed)",
    category: "chat",
    origin: "global",
    cost: 2,
    description: "Clean, multilingual European assistant."
  },

  // ---------- Picture Generation ----------
  {
    id: "gpt-image-1-5",
    name: "GPT Image 1.5",
    provider: "OpenAI",
    family: "Pictures",
    avatar: "IM",
    gradient: "linear-gradient(135deg, #86198f, #c084fc)",
    category: "image",
    origin: "global",
    cost: 12,
    description: "Realistic pictures with sharp text inside images."
  },
  {
    id: "imagen-4",
    name: "Imagen 4",
    provider: "Google",
    family: "Pictures",
    avatar: "I4",
    gradient: "linear-gradient(135deg, #6d28d9, #e879f9)",
    category: "image",
    origin: "global",
    cost: 10,
    description: "Rich lighting and crisp photo-style scenes."
  },
  {
    id: "midjourney-v7",
    name: "Midjourney v7",
    provider: "Midjourney",
    family: "Pictures",
    avatar: "MJ",
    gradient: "linear-gradient(135deg, #581c87, #d946ef)",
    category: "image",
    origin: "global",
    cost: 18,
    description: "Artistic, magazine-quality style and mood."
  },
  {
    id: "flux-1-pro",
    name: "FLUX.1 Pro",
    provider: "Black Forest Labs",
    family: "Pictures",
    avatar: "FX",
    gradient: "linear-gradient(135deg, #4c1d95, #d946ef)",
    category: "image",
    origin: "global",
    cost: 8,
    description: "Sharp, fast photos and clean product shots."
  },
  {
    id: "seedream-4",
    name: "Seedream 4",
    provider: "ByteDance",
    family: "Pictures",
    avatar: "SD",
    gradient: "linear-gradient(135deg, #6b21a8, #f0abfc)",
    category: "image",
    origin: "China",
    cost: 6,
    description: "Stylish fast images at a low credit price."
  },
  {
    id: "qwen-image",
    name: "Qwen-Image",
    provider: "Alibaba",
    family: "Pictures",
    avatar: "QI",
    gradient: "linear-gradient(135deg, #7e22ce, #c084fc)",
    category: "image",
    origin: "China",
    cost: 6,
    description: "Great for posters, graphics, and clean layouts."
  },
  {
    id: "kolors-2",
    name: "Kolors 2",
    provider: "Kuaishou",
    family: "Pictures",
    avatar: "KL",
    gradient: "linear-gradient(135deg, #5b21b6, #e879f9)",
    category: "image",
    origin: "China",
    cost: 5,
    description: "Vibrant portraits and art for just 5 credits."
  },

  // ---------- Video Generation ----------
  {
    id: "veo-3",
    name: "Veo 3",
    provider: "Google",
    family: "Videos",
    avatar: "V3",
    gradient: "linear-gradient(135deg, #3730a3, #a78bfa)",
    category: "video",
    origin: "global",
    cost: 80,
    description: "Smooth movie-like clips with sound."
  },
  {
    id: "sora-2",
    name: "Sora 2",
    provider: "OpenAI",
    family: "Videos",
    avatar: "S2",
    gradient: "linear-gradient(135deg, #1e1b4b, #a855f7)",
    category: "video",
    origin: "global",
    cost: 90,
    description: "Realistic motion and creative video scenes."
  },
  {
    id: "kling-2-1-pro",
    name: "Kling 2.1 Pro",
    provider: "Kuaishou",
    family: "Videos",
    avatar: "KG",
    gradient: "linear-gradient(135deg, #4338ca, #c084fc)",
    category: "video",
    origin: "China",
    cost: 65,
    description: "Natural motion and clean cinematic shots."
  },
  {
    id: "hailuo-02",
    name: "Hailuo 02",
    provider: "MiniMax",
    family: "Videos",
    avatar: "HL",
    gradient: "linear-gradient(135deg, #4f46e5, #d8b4fe)",
    category: "video",
    origin: "China",
    cost: 55,
    description: "Dynamic, expressive video scenes."
  },
  {
    id: "wan-2-2",
    name: "Wan 2.2",
    provider: "Alibaba",
    family: "Videos",
    avatar: "WN",
    gradient: "linear-gradient(135deg, #4c1d95, #818cf8)",
    category: "video",
    origin: "China",
    cost: 50,
    description: "Consistent, affordable video generation."
  },
  {
    id: "seedance-pro",
    name: "Seedance Pro",
    provider: "ByteDance",
    family: "Videos",
    avatar: "SN",
    gradient: "linear-gradient(135deg, #5b21b6, #6366f1)",
    category: "video",
    origin: "China",
    cost: 60,
    description: "Fluid camera movement and moody lighting."
  },
  {
    id: "vidu-q2",
    name: "Vidu Q2",
    provider: "Shengshu",
    family: "Videos",
    avatar: "VD",
    gradient: "linear-gradient(135deg, #312e81, #a78bfa)",
    category: "video",
    origin: "China",
    cost: 45,
    description: "Fast, stylized clips at the lowest video cost."
  }
];

window.CREDIT_PACKS = [
  { id: "starter", name: "Starter", credits: 500, price: "$5", description: "Great for trying chats and a few pictures." },
  { id: "creator", name: "Creator", credits: 1500, price: "$12", popular: true, description: "Best mix for chats, pictures, and short videos." },
  { id: "studio", name: "Studio", credits: 4000, price: "$29", description: "Plenty of room for frequent videos." },
  { id: "max", name: "Max", credits: 10000, price: "$65", description: "Lowest price per credit across every AI." }
];

window.STARTER_ACTIONS = {
  chat: [
    { icon: "✦", label: "Explain something simply", prompt: "Explain how black holes work like I'm ten years old." },
    { icon: "◈", label: "Try a Chinese AI", modelId: "deepseek-r1", prompt: "Give me 5 creative side-project ideas I can start this weekend." },
    { icon: "✎", label: "Write a quick message", prompt: "Write a short, friendly message thanking a friend for helping me move." }
  ],
  image: [
    { icon: "◐", label: "Moon over water", prompt: "A glowing purple moon reflecting over calm black water beneath mountain peaks" },
    { icon: "◈", label: "Night rooftop", prompt: "Cozy futuristic Tokyo rooftop at night with soft violet neon lights and rain" },
    { icon: "◉", label: "Studio object", prompt: "Sleek black glass sphere floating in soft purple studio lighting" }
  ],
  video: [
    { icon: "▷", label: "Aurora sky", prompt: "Soft purple aurora ribbons slowly glowing above dark peaks and still water" },
    { icon: "▷", label: "Floating ink", prompt: "Liquid violet and silver ink swirling slowly inside dark water" },
    { icon: "▷", label: "City lights", prompt: "Slow camera glide over a quiet purple-lit skyline at night with falling rain" }
  ]
};
