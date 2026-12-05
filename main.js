/* Portfolio interactions. Vanilla JS, no dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* ---------- year + clock ---------- */
  $("#year").textContent = new Date().getFullYear();
  const tick = () => {
    const t = new Date().toLocaleTimeString("en-US", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hour12: false });
    $("#clock").textContent = `SF ${t}`;
  };
  tick(); setInterval(tick, 15000);

  /* ---------- split headings into words ---------- */
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  };
  $$(".split").forEach((el) => {
    splitWords(el);
    $$(".w > span", el).forEach((s, i) => (s.style.transitionDelay = `${i * 45}ms`));
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .split, .tl").forEach((el, i) => {
    if (el.classList.contains("reveal") && el.parentElement.matches(".work-grid, .why-grid, .consult-grid"))
      el.style.transitionDelay = `${(Array.from(el.parentElement.children).indexOf(el) % 3) * 90}ms`;
    io.observe(el);
  });

  /* ---------- manifesto: words light up as you scroll ---------- */
  const scrub = $("[data-scrub]");
  if (scrub) {
    // wrap words; keep <em> wrappers
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) return frag.appendChild(document.createTextNode(p));
            const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(scrub);
  }
  const scrubWords = scrub ? $$(".w", scrub) : [];

  /* ---------- count-up stats ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, dur = reduce ? 0 : 1600, t0 = performance.now();
      const fmt = (v) => v >= 1000 ? Math.round(v).toLocaleString("en-US") : Math.round(v);
      const step = (t) => {
        const p = dur ? Math.min(1, (t - t0) / dur) : 1;
        el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step); countIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- scroll-driven: progress, nav, scrub, timeline ---------- */
  const bar = $(".progress span"), nav = $(".nav"), timeline = $(".timeline");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h ? y / h : 0})`;
    nav.classList.toggle("hide", y > lastY && y > 400 && !document.body.classList.contains("menu-open"));
    lastY = y;

    if (scrub) {
      const r = scrub.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const lit = Math.floor(p * scrubWords.length);
      scrubWords.forEach((w, i) => w.classList.toggle("lit", i < lit));
    }
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      timeline.style.setProperty("--tl", `${p * 100}%`);
    }
    // active nav link
    let current = "";
    $$("main section[id]").forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
    $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  /* ---------- terminal typewriter ---------- */
  const term = $("#term");
  const lines = [
    ["p", "$ ", "whoami"],
    ["", "", "suvijay · engineer → founder → GTM"],
    ["p", "$ ", "ls ./shipped --live"],
    ["ok", "✓ ", "setu  fairscreen  kapsul  athera  ventura  if-study"],
    ["p", "$ ", "cat now.txt"],
    ["", "", "building Bhejo · outbound for AI startups · UC Berkeley SCET"],
    ["c", "# ", "open to founding / FDE / GTM roles → scroll down"],
  ];
  const typeLines = async () => {
    for (const [cls, prefix, text] of lines) {
      const row = document.createElement("div");
      const pre = document.createElement("span"); pre.className = cls === "c" ? "c" : cls || ""; pre.textContent = prefix;
      const body = document.createElement("span"); if (cls === "ok" || cls === "c") body.className = cls;
      row.append(pre, body); term.appendChild(row);
      if (reduce) { body.textContent = text; continue; }
      const caret = document.createElement("span"); caret.className = "caret"; row.appendChild(caret);
      for (const ch of text) { body.textContent += ch; await new Promise((r) => setTimeout(r, prefix === "$ " ? 38 : 12)); }
      caret.remove();
      await new Promise((r) => setTimeout(r, prefix === "$ " ? 260 : 380));
    }
    const end = document.createElement("div"); end.innerHTML = '<span class="p">$ </span><span class="caret"></span>'; term.appendChild(end);
  };
  const termIO = new IntersectionObserver((e) => { if (e[0].isIntersecting) { typeLines(); termIO.disconnect(); } }, { threshold: 0.3 });
  if (term) termIO.observe(term);

  /* ---------- skills explorer ---------- */
  const skills = {
    "AI & LLM": ["LLM apps", "AI agents", "Tool calling", "RAG", "Evals", "Guardrails", "Prompt-injection defence", "Groq", "Mistral", "Gemini", "Claude", "Prompt engineering"],
    "Voice AI": ["Bolna voice agents", "Sarvam STT (Saaras)", "Sarvam TTS (Bulbul)", "Twilio", "Kokoro TTS", "Hindi conversational design"],
    "Languages": ["Python", "TypeScript", "JavaScript", "Java", "C++", "Swift", "HTML / CSS", "SQL"],
    "Frameworks": ["Next.js", "React", "FastAPI", "Node.js", "Vite", "Tailwind CSS", "i18next"],
    "Data & Cloud": ["Supabase", "PostgreSQL", "Supabase Realtime", "Vercel", "Render", "Stripe", "Resend", "REST APIs"],
    "IoT & Systems": ["IoT & intelligent systems", "Data structures & algorithms", "Machine learning", "Data science"],
    "GTM & Sales": ["Outbound at volume", "ICP research", "List scraping", "Cold email", "Apollo", "Clay", "LinkedIn Sales Navigator", "Discovery calls", "Demo booking"],
    "Product & Strategy": ["Customer discovery", "Berkeley Method", "Rapid prototyping", "Pitching", "Negotiation", "Market research", "EU AI Act", "Content strategy"],
  };
  const tabs = $(".skill-tabs"), grid = $(".skill-grid");
  const total = Object.values(skills).flat().length;
  const render = (key) => {
    grid.innerHTML = "";
    const entries = key === "All" ? Object.entries(skills) : [[key, skills[key]]];
    entries.forEach(([name, list], i) => {
      const card = document.createElement("div"); card.className = "skill-card"; card.style.animationDelay = `${i * 60}ms`;
      card.innerHTML = `<h4>${name}<span>${String(list.length).padStart(2, "0")}</span></h4><ul>${list.map((s) => `<li>${s}</li>`).join("")}</ul>`;
      grid.appendChild(card);
    });
    $$("button", tabs).forEach((b) => b.classList.toggle("on", b.dataset.k === key));
  };
  ["All", ...Object.keys(skills)].forEach((k) => {
    const b = document.createElement("button"); b.type = "button"; b.dataset.k = k;
    b.textContent = k === "All" ? `All · ${total}` : k; b.addEventListener("click", () => render(k)); tabs.appendChild(b);
  });
  render("All");

  /* ---------- pointer effects (desktop only) ---------- */
  if (fine && !reduce) {
    const glow = $(".cursor-glow");
    addEventListener("pointermove", (e) => { glow.style.opacity = 1; glow.style.left = `${e.clientX}px`; glow.style.top = `${e.clientY}px`; }, { passive: true });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.32}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });

    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (!card.classList.contains("in")) return;
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1100px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });

    $$(".why").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
  }

  /* ---------- background: a slow network of nodes (agents talking) ---------- */
  const cv = $("#field"), ctx = cv.getContext("2d");
  let W, H, nodes = [], mouse = { x: -999, y: -999 }, dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const n = Math.round(Math.min(70, (innerWidth * innerHeight) / 26000));
    nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.22 * dpr, vy: (Math.random() - 0.5) * 0.22 * dpr, r: (Math.random() * 1.4 + 0.6) * dpr, hot: Math.random() < 0.12 }));
  };
  resize(); addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; }, { passive: true });
  let pulse = 0;
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const link = 150 * dpr; pulse += 0.012;
    for (const a of nodes) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1;
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 160 * dpr) { a.x += (a.x - mouse.x) * 0.004; a.y += (a.y - mouse.y) * 0.004; }
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < link) {
        const o = (1 - d / link) * 0.22;
        ctx.strokeStyle = a.hot || b.hot ? `rgba(255,122,26,${o * 1.4})` : `rgba(238,234,226,${o * 0.55})`;
        ctx.lineWidth = dpr * 0.6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    for (const a of nodes) {
      ctx.fillStyle = a.hot ? `rgba(255,140,50,${0.65 + Math.sin(pulse * 3 + a.x) * 0.3})` : "rgba(238,234,226,.35)";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.hot ? a.r * 1.6 : a.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  draw();

  /* ---------- mobile menu ---------- */
  $(".menu-btn").addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $$(".mobile-menu a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* ---------- copy email ---------- */
  const toast = $(".toast");
  $("#copy-email").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("sammahendru2002@gmail.com"); toast.textContent = "Email copied ✓"; }
    catch { toast.textContent = "sammahendru2002@gmail.com"; }
    toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2200);
  });
})();
