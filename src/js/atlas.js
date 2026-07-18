const atlasElement = document.querySelector("#atlas-data");
const atlas = atlasElement ? JSON.parse(atlasElement.textContent) : null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function setupReadingProgress() {
  const indicator = document.querySelector("[data-reading-progress]");
  if (!indicator) return;

  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    indicator.style.transform = `scaleX(${clamp(progress, 0, 1)})`;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}

function setupReveals() {
  const items = [...document.querySelectorAll(".reveal")];
  if (!items.length) return;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const revealVisible = () => {
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.08 && rect.bottom > 0) {
        item.classList.add("is-visible");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -7%", threshold: 0.06 }
  );

  items.forEach((item) => observer.observe(item));
  revealVisible();
  window.addEventListener("scroll", revealVisible, { passive: true, once: true });
}

function setupSectionNavigation() {
  const links = [...document.querySelectorAll(".section-nav a")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!links.length || !sections.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;

      links.forEach((link) => {
        const active = link.getAttribute("href") === `#${visible.target.id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-18% 0px -68%", threshold: [0, 0.2, 0.5] }
  );

  sections.forEach((section) => observer.observe(section));
}

function hashCipher(value, salt) {
  let seed = Math.abs(Math.trunc(Number(value) || 0)) + salt * 977 + 0x9e3779b9;
  const chunks = [];
  for (let index = 0; index < 3; index += 1) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    chunks.push((seed >>> 0).toString(16).padStart(8, "0").slice(-4));
  }
  return chunks.join("·");
}

function setupCipherDemo() {
  const demo = document.querySelector("[data-cipher-demo]");
  if (!demo) return;

  const stage = demo.querySelector("[data-demo-stage]");
  const inputA = demo.querySelector("[data-demo-a]");
  const inputB = demo.querySelector("[data-demo-b]");
  const cipherA = demo.querySelector("[data-cipher-a]");
  const cipherB = demo.querySelector("[data-cipher-b]");
  const cipherResult = demo.querySelector("[data-cipher-result]");
  const status = demo.querySelector("[data-server-status]");
  const result = demo.querySelector("[data-demo-result]");
  const evaluate = demo.querySelector("[data-evaluate]");
  const decrypt = demo.querySelector("[data-decrypt]");
  const operationButtons = [...demo.querySelectorAll("[data-demo-op]")];
  let operation = "add";
  let currentResult = null;
  let timer = null;

  const values = () => ({
    a: clamp(Number(inputA.value) || 0, -99, 99),
    b: clamp(Number(inputB.value) || 0, -99, 99)
  });

  const resetEvaluation = () => {
    window.clearTimeout(timer);
    const { a, b } = values();
    cipherA.textContent = hashCipher(a, 11);
    cipherB.textContent = hashCipher(b, 23);
    cipherResult.textContent = "••••·••••·••••";
    status.textContent = "Waiting for ciphertexts";
    result.textContent = "Result remains sealed.";
    result.classList.remove("is-revealed");
    stage.dataset.demoStage = "ready";
    decrypt.disabled = true;
    evaluate.disabled = false;
    currentResult = null;
  };

  operationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      operation = button.dataset.demoOp;
      operationButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
      resetEvaluation();
    });
  });

  [inputA, inputB].forEach((input) => input.addEventListener("input", resetEvaluation));

  evaluate.addEventListener("click", () => {
    const { a, b } = values();
    currentResult = operation === "multiply" ? a * b : a + b;
    stage.dataset.demoStage = "evaluating";
    status.textContent = operation === "multiply" ? "Evaluating ct(A) × ct(B)" : "Evaluating ct(A) + ct(B)";
    cipherResult.textContent = "e7••·••5a·3•••";
    result.textContent = "The server is computing without the plaintexts.";
    result.classList.remove("is-revealed");
    evaluate.disabled = true;
    decrypt.disabled = true;

    timer = window.setTimeout(() => {
      cipherResult.textContent = hashCipher(currentResult, operation === "multiply" ? 47 : 41);
      status.textContent = "Encrypted result returned";
      stage.dataset.demoStage = "complete";
      result.textContent = "Evaluation complete. The answer is still sealed.";
      decrypt.disabled = false;
      evaluate.disabled = false;
    }, reducedMotion ? 20 : 920);
  });

  decrypt.addEventListener("click", () => {
    if (currentResult === null) return;
    const { a, b } = values();
    const symbol = operation === "multiply" ? "×" : "+";
    result.textContent = `Local decryption: ${a} ${symbol} ${b} = ${currentResult}`;
    result.classList.add("is-revealed");
  });

  resetEvaluation();
}

function setupTimeline() {
  const events = [...document.querySelectorAll("[data-era]")];
  const eraButtons = [...document.querySelectorAll("[data-era-filter]")];
  const featuredButton = document.querySelector("[data-featured-filter]");
  const allButton = document.querySelector('[data-era-filter="all"]');
  const count = document.querySelector("[data-history-count]");
  const viewport = document.querySelector("[data-timeline-viewport]");
  if (!events.length || !eraButtons.length) return;

  let selectedEra = "all";
  let featuredOnly = false;

  const apply = () => {
    let visible = 0;
    events.forEach((event) => {
      const eraMatches = selectedEra === "all" || event.dataset.era === selectedEra;
      const featuredMatches = !featuredOnly || event.dataset.featured === "true";
      event.hidden = !(eraMatches && featuredMatches);
      if (!event.hidden) visible += 1;
    });

    eraButtons.forEach((button) => {
      const active = button.dataset.eraFilter === selectedEra;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    featuredButton?.classList.toggle("is-active", featuredOnly);
    featuredButton?.setAttribute("aria-pressed", String(featuredOnly));
    if (count) count.textContent = String(visible);
    if (viewport) viewport.scrollTo({ left: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  eraButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedEra = button.dataset.eraFilter;
      apply();
    });
  });

  featuredButton?.addEventListener("click", () => {
    featuredOnly = !featuredOnly;
    if (featuredOnly && selectedEra === "all") allButton?.classList.add("is-active");
    apply();
  });

  if (viewport) {
    let dragging = false;
    let startX = 0;
    let startScroll = 0;

    viewport.addEventListener("pointerdown", (event) => {
      if (event.target.closest("a, button")) return;
      dragging = true;
      startX = event.clientX;
      startScroll = viewport.scrollLeft;
      viewport.setPointerCapture(event.pointerId);
    });

    viewport.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      viewport.scrollLeft = startScroll - (event.clientX - startX);
    });

    viewport.addEventListener("pointerup", () => { dragging = false; });
    viewport.addEventListener("pointercancel", () => { dragging = false; });
  }

  apply();
}

const svgNamespace = "http://www.w3.org/2000/svg";
const svgElement = (name, attributes = {}) => {
  const element = document.createElementNS(svgNamespace, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
};

function setupGenealogy() {
  const svg = document.querySelector("[data-genealogy]");
  if (!svg || !atlas?.graph) return;

  const title = document.querySelector("[data-graph-title]");
  const year = document.querySelector("[data-graph-year]");
  const description = document.querySelector("[data-graph-description]");
  const nodeById = new Map(atlas.graph.nodes.map((node) => [node.id, node]));
  const edgeElements = [];
  const nodeElements = new Map();

  const descriptions = {
    rad: "The original specification: preserve useful operations across an encryption boundary.",
    gm: "A probabilistic bit-encryption scheme whose ciphertext multiplication preserves XOR.",
    paillier: "A durable additive scheme for encrypted totals, counts, and votes.",
    bgn: "Arbitrarily many additions plus one multiplication makes circuit depth visible.",
    lwe: "Small errors turn linear equations into a lattice-hard security foundation.",
    gentry: "Bootstrapping closes the 1978 problem by evaluating decryption while encrypted.",
    dghv: "An integer construction that makes the noisy near-multiple idea easy to inspect.",
    rlwe: "Polynomial-ring structure makes LWE arithmetic compact and transform-friendly.",
    bgv: "A modulus chain spends levels to evaluate a known circuit depth.",
    bfv: "Exact modular arithmetic, batching, and relinearization for integer workloads.",
    gsw: "Ciphertexts shaped like operators make multiplication conceptually direct.",
    fhew: "Gate bootstrapping reorganized around fast Fourier transforms.",
    tfhe: "Fast torus-based, programmable refresh for Boolean and integer logic.",
    ckks: "Approximate packed arithmetic for statistics, vectors, and machine learning.",
    production: "Narrow private lookup and matching protocols reach consumer systems."
  };

  const defs = svgElement("defs");
  const marker = svgElement("marker", {
    id: "graph-arrow",
    viewBox: "0 0 8 8",
    refX: "7",
    refY: "4",
    markerWidth: "5",
    markerHeight: "5",
    orient: "auto-start-reverse"
  });
  marker.append(svgElement("path", { d: "M0 0L8 4L0 8Z", fill: "#a6b1bc" }));
  defs.append(marker);
  svg.append(defs);

  const edgesGroup = svgElement("g", { class: "graph-edges" });
  atlas.graph.edges.forEach((edge, index) => {
    const from = nodeById.get(edge.from);
    const to = nodeById.get(edge.to);
    if (!from || !to) return;

    const bend = Math.abs(to.y - from.y) < 20 ? (index % 2 ? -18 : 18) : 0;
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2 + bend;
    const path = svgElement("path", {
      class: "graph-edge",
      d: `M${from.x},${from.y} Q${midX},${midY} ${to.x},${to.y}`,
      "marker-end": "url(#graph-arrow)",
      "data-from": edge.from,
      "data-to": edge.to
    });
    edgesGroup.append(path);
    edgeElements.push({ edge, element: path });

    if ([0, 3, 5, 8, 11, 13, 14, 15].includes(index)) {
      const label = svgElement("text", {
        class: "graph-edge-label",
        x: String(midX),
        y: String(midY - 7),
        "text-anchor": "middle"
      });
      label.textContent = edge.label;
      edgesGroup.append(label);
    }
  });
  svg.append(edgesGroup);

  const nodesGroup = svgElement("g", { class: "graph-nodes" });
  atlas.graph.nodes.forEach((node) => {
    const group = svgElement("g", {
      class: "graph-node",
      transform: `translate(${node.x} ${node.y})`,
      tabindex: "0",
      role: "button",
      "aria-label": `${node.label}, ${node.year}`,
      "data-node": node.id,
      "data-kind": node.kind
    });
    group.append(svgElement("circle", { class: "node-hit", r: "22" }));
    group.append(svgElement("circle", { r: "8" }));
    group.append(svgElement("circle", { class: "node-core", r: "2.4" }));

    const label = svgElement("text", { class: "node-label", x: "0", y: "-17", "text-anchor": "middle" });
    label.textContent = node.label;
    group.append(label);

    const nodeYear = svgElement("text", { class: "node-year", x: "0", y: "25", "text-anchor": "middle" });
    nodeYear.textContent = node.year;
    group.append(nodeYear);

    nodesGroup.append(group);
    nodeElements.set(node.id, group);
  });
  svg.append(nodesGroup);

  const select = (node) => {
    const connected = new Set([node.id]);
    edgeElements.forEach(({ edge, element }) => {
      const isConnected = edge.from === node.id || edge.to === node.id;
      element.classList.toggle("is-connected", isConnected);
      if (isConnected) {
        connected.add(edge.from);
        connected.add(edge.to);
      }
    });
    nodeElements.forEach((element, id) => {
      element.classList.toggle("is-selected", id === node.id);
      element.classList.toggle("is-connected", connected.has(id));
    });
    svg.classList.add("has-selection");
    if (year) year.textContent = node.year;
    if (title) title.textContent = node.label;
    if (description) description.textContent = descriptions[node.id] || "A marker in the homomorphic encryption lineage.";
  };

  atlas.graph.nodes.forEach((node) => {
    const element = nodeElements.get(node.id);
    element.addEventListener("click", () => select(node));
    element.addEventListener("focus", () => select(node));
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(node);
      }
    });
  });
}

function setupSchemeFilters() {
  const buttons = [...document.querySelectorAll("[data-scheme-filter]")];
  const rows = [...document.querySelectorAll("[data-scheme-row]")];
  const count = document.querySelector("[data-scheme-count]");
  if (!buttons.length || !rows.length) return;

  const matches = (row, filter) => {
    if (filter === "all") return true;
    if (filter === "partial") return row.dataset.class.includes("partial");
    if (filter === "exact") return row.dataset.values.includes("exact");
    if (filter === "approx") return row.dataset.values.includes("approximate");
    if (filter === "gate") return row.dataset.accent === "gate";
    return true;
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.schemeFilter;
      let visible = 0;
      buttons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
      rows.forEach((row) => {
        row.hidden = !matches(row, filter);
        if (!row.hidden) visible += 1;
      });
      if (count) count.textContent = String(visible);
    });
  });
}

function setupNoiseLab() {
  const lab = document.querySelector("[data-noise-lab]");
  if (!lab) return;

  const wave = lab.querySelector("[data-noise-wave]");
  const bar = lab.querySelector("[data-budget-bar]");
  const budgetValue = lab.querySelector("[data-budget-value]");
  const depthValue = lab.querySelector("[data-depth-value]");
  const status = lab.querySelector("[data-noise-status]");
  const log = lab.querySelector("[data-noise-log]");
  const operationButtons = [...lab.querySelectorAll("[data-noise-op]")];
  const resetButton = lab.querySelector("[data-noise-reset]");
  let noise = 12;
  let depth = 0;
  let operationIndex = 0;

  const drawWave = () => {
    const points = [];
    const center = 131 - noise * 0.73;
    const amplitude = 2.2 + noise * 0.25;
    for (let index = 0; index <= 64; index += 1) {
      const x = index * 10;
      const harmonic = Math.sin(index * 0.78 + operationIndex * 0.7) * 0.55
        + Math.sin(index * 1.91 + 1.4) * 0.28
        + Math.sin(index * 3.17 + operationIndex) * 0.17;
      const y = clamp(center + harmonic * amplitude, 14, 148);
      points.push(`${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    wave.setAttribute("d", points.join(" "));
  };

  const update = () => {
    const budget = clamp(100 - noise, 0, 100);
    bar.style.setProperty("--budget", `${budget}%`);
    budgetValue.textContent = String(budget);
    depthValue.textContent = String(depth);
    lab.classList.toggle("is-warning", noise >= 67 && noise < 96);
    lab.classList.toggle("is-failed", noise >= 96);

    if (noise >= 96) status.innerHTML = "<i></i> decoding failure";
    else if (noise >= 67) status.innerHTML = "<i></i> thin margin";
    else status.innerHTML = "<i></i> healthy margin";

    operationButtons.forEach((button) => {
      button.disabled = noise >= 96 && button.dataset.noiseOp !== "bootstrap";
    });
    drawWave();
  };

  const addLog = (symbol, name) => {
    const item = document.createElement("li");
    const ciphertext = document.createElement("code");
    const label = document.createElement("span");
    const value = document.createElement("b");
    ciphertext.textContent = `ct${symbol}${operationIndex}`;
    label.textContent = name;
    value.textContent = `${noise} noise`;
    item.append(ciphertext, label, value);
    log.prepend(item);
    while (log.children.length > 4) log.lastElementChild.remove();
  };

  operationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const operation = button.dataset.noiseOp;
      operationIndex += 1;

      if (operation === "add") {
        noise = clamp(noise + 4, 0, 100);
        addLog("+", "homomorphic addition");
      }
      if (operation === "multiply") {
        depth += 1;
        noise = clamp(noise + 15 + depth * 5, 0, 100);
        addLog("×", "homomorphic multiplication");
      }
      if (operation === "rotate") {
        noise = clamp(noise + 6, 0, 100);
        addLog("↻", "slot rotation / key switch");
      }
      if (operation === "bootstrap") {
        noise = 10;
        depth = 0;
        lab.classList.add("is-bootstrapping");
        window.setTimeout(() => lab.classList.remove("is-bootstrapping"), reducedMotion ? 20 : 720);
        addLog("⌁", "bootstrap → fresh ciphertext");
      }
      update();
    });
  });

  resetButton?.addEventListener("click", () => {
    noise = 12;
    depth = 0;
    operationIndex = 0;
    log.innerHTML = "<li><code>ct₀</code><span>fresh encryption</span><b>12 noise</b></li>";
    update();
  });

  update();
}

function setupPaperCanon() {
  const shell = document.querySelector("[data-paper-canon]");
  const grid = shell?.querySelector("[data-paper-grid]");
  const cards = [...(shell?.querySelectorAll("[data-paper-card]") || [])];
  const resolutionButtons = [...(shell?.querySelectorAll("[data-paper-resolution]") || [])];
  const trackButtons = [...(shell?.querySelectorAll("[data-paper-track]") || [])];
  const sortButtons = [...(shell?.querySelectorAll("[data-paper-sort]") || [])];
  const count = shell?.querySelector("[data-paper-count]");
  if (!shell || !grid || !cards.length) return;

  let selectedTrack = "all";
  let selectedSort = "canon";

  const sortCards = () => {
    const direction = selectedSort === "newest" ? -1 : 1;
    const sorted = [...cards].sort((a, b) => {
      if (selectedSort === "canon") return Number(a.dataset.canon) - Number(b.dataset.canon);
      const yearDifference = (Number(a.dataset.year) - Number(b.dataset.year)) * direction;
      return yearDifference || Number(a.dataset.canon) - Number(b.dataset.canon);
    });
    sorted.forEach((card) => grid.append(card));
  };

  const filterCards = () => {
    let visible = 0;
    cards.forEach((card) => {
      card.hidden = selectedTrack !== "all" && card.dataset.track !== selectedTrack;
      if (!card.hidden) visible += 1;
    });
    if (count) count.textContent = String(visible);
  };

  resolutionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      shell.dataset.resolution = button.dataset.paperResolution;
      resolutionButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
    });
  });

  trackButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedTrack = button.dataset.paperTrack;
      trackButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
      filterCards();
    });
  });

  sortButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedSort = button.dataset.paperSort;
      sortButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
      sortCards();
    });
  });

  filterCards();
}

function setupSoundtrack() {
  const shell = document.querySelector("[data-soundtrack-player]");
  const embed = shell?.querySelector("[data-soundtrack-embed]");
  const toggle = shell?.querySelector("[data-soundtrack-toggle]");
  const previous = shell?.querySelector("[data-soundtrack-previous]");
  const next = shell?.querySelector("[data-soundtrack-next]");
  const queueToggle = shell?.querySelector("[data-soundtrack-queue-toggle]");
  const queue = shell?.querySelector("[data-soundtrack-queue]");
  const queueSymbol = shell?.querySelector("[data-soundtrack-queue-symbol]");
  const position = shell?.querySelector("[data-soundtrack-position]");
  const kicker = shell?.querySelector("[data-soundtrack-kicker]");
  const title = shell?.querySelector("[data-soundtrack-title]");
  const status = shell?.querySelector("[data-soundtrack-status]");
  const trackButtons = [...(shell?.querySelectorAll("[data-soundtrack-track]") || [])];

  if (!shell || !embed || !toggle || !previous || !next || !queueToggle || !queue
    || !queueSymbol || !position || !kicker || !title || !status || !trackButtons.length) return;

  const tracks = trackButtons.map((button) => ({
    button,
    videoId: button.dataset.videoId,
    title: button.dataset.title,
    credit: button.dataset.credit
  }));
  const trackStorageKey = "fhe-intro-cipher-radio-track";
  let currentIndex = 0;
  let player = null;
  let ready = false;
  let wantsMusic = false;
  let blockedTimer = 0;
  let errorSkips = 0;

  try {
    const storedIndex = Number.parseInt(sessionStorage.getItem(trackStorageKey), 10);
    if (Number.isInteger(storedIndex) && storedIndex >= 0 && storedIndex < tracks.length) {
      currentIndex = storedIndex;
    }
  } catch {
    // Strict privacy modes can disable storage; the radio remains fully usable.
  }

  const currentTrack = () => tracks[currentIndex];

  const rememberTrack = () => {
    try {
      sessionStorage.setItem(trackStorageKey, String(currentIndex));
    } catch {
      // Track selection can remain in memory for this page view.
    }
  };

  const paintTrack = () => {
    const track = currentTrack();
    position.textContent = `Signal ${String(currentIndex + 1).padStart(2, "0")} / ${String(tracks.length).padStart(2, "0")}`;
    title.textContent = track.title;
    trackButtons.forEach((button, index) => {
      const active = index === currentIndex;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };

  const paint = (state) => {
    const track = currentTrack();
    const states = {
      ready: {
        kicker: "Cipher Radio · AI soundtrack",
        label: `Play ${track.title}`,
        announcement: `Cipher Radio ready on ${track.title}. Press play to connect to YouTube.`
      },
      loading: {
        kicker: "Cipher Radio · Acquiring signal",
        label: `Loading ${track.title}`,
        announcement: `Connecting to ${track.title} on YouTube.`
      },
      playing: {
        kicker: `Now playing · AI-composed by ${track.credit}`,
        label: `Pause ${track.title}`,
        announcement: `${track.title} is playing.`
      },
      paused: {
        kicker: `Paused · AI-composed by ${track.credit}`,
        label: `Play ${track.title}`,
        announcement: `${track.title} is paused.`
      },
      blocked: {
        kicker: "Signal primed · Press play again",
        label: `Play ${track.title}`,
        announcement: "The browser held the first playback request. Press play again to begin."
      },
      error: {
        kicker: "Cipher Radio · Signal unavailable",
        label: "Cipher Radio unavailable",
        announcement: "The YouTube playlist could not be loaded."
      }
    };
    const stateCopy = states[state];
    shell.classList.toggle("is-playing", state === "playing");
    shell.classList.toggle("is-blocked", state === "blocked");
    shell.classList.toggle("is-error", state === "error");
    kicker.textContent = stateCopy.kicker;
    toggle.setAttribute("aria-label", stateCopy.label);
    toggle.setAttribute("aria-pressed", String(state === "playing"));
    toggle.disabled = state === "error";
    status.textContent = stateCopy.announcement;
    paintTrack();
  };

  const checkPlayback = () => {
    window.clearTimeout(blockedTimer);
    blockedTimer = window.setTimeout(() => {
      if (!player || !wantsMusic || player.getPlayerState() === window.YT.PlayerState.PLAYING) return;
      paint("blocked");
    }, 1900);
  };

  const ensureYouTubeApi = () => {
    if (window.YT?.Player) return Promise.resolve();
    if (window.__fheCanonYouTubeApiPromise) return window.__fheCanonYouTubeApiPromise;

    window.__fheCanonYouTubeApiPromise = new Promise((resolve, reject) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousReady === "function") previousReady();
        resolve();
      };

      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (existing) {
        existing.addEventListener("error", reject, { once: true });
        return;
      }

      const api = document.createElement("script");
      api.src = "https://www.youtube.com/iframe_api";
      api.async = true;
      api.addEventListener("error", reject, { once: true });
      document.head.append(api);
    });

    return window.__fheCanonYouTubeApiPromise;
  };

  const selectTrack = (index, { announce = true } = {}) => {
    currentIndex = (index + tracks.length) % tracks.length;
    errorSkips = 0;
    rememberTrack();
    paintTrack();
    if (announce) status.textContent = `Selected ${currentTrack().title}.`;
    if (!ready || !player) return;

    player.pauseVideo();
    if (wantsMusic) {
      paint("loading");
      player.loadVideoById(currentTrack().videoId);
      checkPlayback();
    } else {
      player.cueVideoById(currentTrack().videoId);
      paint("paused");
    }
  };

  const createPlayer = () => {
    if (player || !window.YT?.Player) return;
    const playerHost = document.createElement("div");
    embed.replaceChildren(playerHost);
    player = new window.YT.Player(playerHost, {
      host: "https://www.youtube-nocookie.com",
      videoId: currentTrack().videoId,
      playerVars: {
        autoplay: wantsMusic ? 1 : 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: (event) => {
          ready = true;
          event.target.setVolume(42);
          const iframe = event.target.getIframe();
          iframe.tabIndex = -1;
          iframe.title = "Cipher Radio YouTube audio player";
          if (wantsMusic) {
            event.target.playVideo();
            checkPlayback();
          } else {
            paint("paused");
          }
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            window.clearTimeout(blockedTimer);
            errorSkips = 0;
            wantsMusic = true;
            paint("playing");
          } else if (event.data === window.YT.PlayerState.PAUSED && !wantsMusic) {
            window.clearTimeout(blockedTimer);
            paint("paused");
          } else if (event.data === window.YT.PlayerState.ENDED) {
            wantsMusic = true;
            selectTrack(currentIndex + 1);
          }
        },
        onError: () => {
          if (errorSkips < tracks.length - 1) {
            errorSkips += 1;
            currentIndex = (currentIndex + 1) % tracks.length;
            rememberTrack();
            paintTrack();
            if (wantsMusic) player.loadVideoById(currentTrack().videoId);
            else player.cueVideoById(currentTrack().videoId);
          } else {
            paint("error");
          }
        }
      }
    });
  };

  const beginPlayback = () => {
    wantsMusic = true;
    paint("loading");
    ensureYouTubeApi()
      .then(createPlayer)
      .catch(() => paint("error"));
  };

  toggle.addEventListener("click", () => {
    if (!ready || !player) {
      beginPlayback();
      return;
    }

    if (player.getPlayerState() === window.YT.PlayerState.PLAYING) {
      wantsMusic = false;
      player.pauseVideo();
      paint("paused");
    } else {
      wantsMusic = true;
      player.playVideo();
      checkPlayback();
    }
  });

  previous.addEventListener("click", () => selectTrack(currentIndex - 1));
  next.addEventListener("click", () => selectTrack(currentIndex + 1));

  trackButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      selectTrack(index);
      queue.hidden = true;
      shell.classList.remove("is-queue-open");
      queueToggle.setAttribute("aria-expanded", "false");
      queueSymbol.textContent = "+";
    });
  });

  queueToggle.addEventListener("click", () => {
    const opening = queue.hidden;
    queue.hidden = !opening;
    shell.classList.toggle("is-queue-open", opening);
    queueToggle.setAttribute("aria-expanded", String(opening));
    queueSymbol.textContent = opening ? "−" : "+";
    if (opening) currentTrack().button.scrollIntoView({ block: "nearest" });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || queue.hidden) return;
    queue.hidden = true;
    shell.classList.remove("is-queue-open");
    queueToggle.setAttribute("aria-expanded", "false");
    queueSymbol.textContent = "+";
    queueToggle.focus();
  });

  paint("ready");
}

setupReadingProgress();
setupReveals();
setupSectionNavigation();
setupCipherDemo();
setupTimeline();
setupGenealogy();
setupSchemeFilters();
setupNoiseLab();
setupPaperCanon();
setupSoundtrack();
