import fs from "node:fs/promises";

const BASE = "http://127.0.0.1:4188/";
const CDP_HTTP = "http://127.0.0.1:9238";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitFor(url, attempts = 80) {
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
    } catch {}
    await sleep(250);
  }
  throw new Error(`timeout waiting for ${url}`);
}

class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
  }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", event => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const pending = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error
          ? pending.reject(new Error(JSON.stringify(msg.error)))
          : pending.resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text || "evaluation failed");
    }
    return result.result.value;
  }
  close() {
    this.ws?.close();
  }
}

async function reloadAndWaitForHome(cdp, keyOperation) {
  const initialDocument = await cdp.eval("performance.timeOrigin");
  await cdp.eval(`${keyOperation}; location.reload(); true`);
  for (let i = 0; i < 80; i++) {
    if (
      await cdp.eval(
        `performance.timeOrigin !== ${initialDocument} && !!document.querySelector('[data-tamerian-sound]')`
      )
    )
      return;
    await sleep(125);
  }
  throw new Error("home controls did not mount after reload");
}

async function movePointerToHoverEnabledNavigation(cdp) {
  const point = await cdp.eval(`(() => {
    const element = document.querySelector('nav a[href="#tech"]');
    if (!element || element.getClientRects().length === 0) return null;
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`);
  if (!point)
    throw new Error("no visible Tamerian hover-enabled navigation target");
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: point.x,
    y: point.y,
  });
  return point;
}

await waitFor(BASE);
await waitFor(`${CDP_HTTP}/json/version`);
const targets = await (await fetch(`${CDP_HTTP}/json/list`)).json();
const target = targets.find(item => item.type === "page");
if (!target?.webSocketDebuggerUrl) throw new Error("no page target");
const cdp = new CDP(target.webSocketDebuggerUrl);
await cdp.open();

try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      const Native = window.AudioContext || window.webkitAudioContext;
      window.__tmAudioProbe = { contexts: 0, oscillators: 0 };
      if (Native) {
        const Wrapped = new Proxy(Native, {
          construct(Target, args) {
            const ctx = new Target(...args);
            window.__tmAudioProbe.contexts++;
            const nativeOscillator = ctx.createOscillator.bind(ctx);
            ctx.createOscillator = (...oscArgs) => {
              window.__tmAudioProbe.oscillators++;
              return nativeOscillator(...oscArgs);
            };
            return ctx;
          }
        });
        window.AudioContext = Wrapped;
        if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
      }
      const nativeRaf = window.requestAnimationFrame.bind(window);
      window.__tmMotionProbe = { callbacks: 0 };
      window.requestAnimationFrame = callback => nativeRaf(time => {
        window.__tmMotionProbe.callbacks++;
        return callback(time);
      });
    })();`,
  });

  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.send("Page.navigate", { url: BASE });
  const readIntro = () =>
    cdp.eval(`(() => ({
      url: location.href,
      intro: !!document.querySelector('[aria-label="Tamerian cinematic introduction"]'),
      audio: window.__tmAudioProbe,
      raf: window.__tmMotionProbe?.callbacks
    }))()`);
  // Page.navigate acknowledges navigation, not React hydration or dialog mount.
  // Keep the gesture-free interval, but measure animation only once the intro exists.
  let introProbe;
  for (let i = 0; i < 80; i++) {
    introProbe = await readIntro();
    if (introProbe.url === BASE && introProbe.intro) break;
    await sleep(125);
  }
  if (!introProbe?.intro || introProbe.url !== BASE) {
    throw new Error(`intro did not mount: ${JSON.stringify(introProbe)}`);
  }
  await sleep(950);
  const introAfter = await readIntro();
  const introRafAfter = introAfter.raf;
  if (
    !introProbe.intro ||
    introProbe.audio.contexts !== 0 ||
    introProbe.audio.oscillators !== 0 ||
    !introAfter.intro ||
    introAfter.audio.contexts !== 0 ||
    introAfter.audio.oscillators !== 0 ||
    !(introRafAfter > introProbe.raf)
  ) {
    throw new Error(
      `intro consent/motion contract failed ${JSON.stringify({ introProbe, introAfter })}`
    );
  }

  // The unconsumed intro is still mounted underneath the native World Portal.
  let portalReady = false;
  for (let i = 0; i < 35; i++) {
    portalReady = await cdp.eval(`(() => {
      const launch = document.querySelector('.trai-v5-launcher');
      if (!launch) return false;
      launch.focus();
      launch.click();
      return !!document.querySelector('dialog.trai-v5-dialog[open]');
    })()`);
    if (portalReady) break;
    await sleep(60);
  }
  if (!portalReady) throw new Error("World Portal did not open over the intro");

  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await sleep(100);
  const overlayFocus = await cdp.eval(`(() => ({
    portalClosed: !document.querySelector('dialog.trai-v5-dialog[open]'),
    introStillOpen: !!document.querySelector('[aria-label="Tamerian cinematic introduction"]'),
    introConsumed: sessionStorage.getItem('tamerian-intro-complete-v1') === 'true',
    returnedFocus: document.activeElement?.matches('.trai-v5-launcher'),
    silent: window.__tmAudioProbe.contexts === 0 && window.__tmAudioProbe.oscillators === 0,
  }))()`);
  if (
    !overlayFocus.portalClosed ||
    !overlayFocus.introStillOpen ||
    overlayFocus.introConsumed ||
    !overlayFocus.returnedFocus ||
    !overlayFocus.silent
  ) {
    throw new Error(
      `Portal Escape must not dismiss the intro: ${JSON.stringify(overlayFocus)}`
    );
  }
  console.log("TAMERIAN_INTRO_PORTAL_ESCAPE=PASS");

  await reloadAndWaitForHome(
    cdp,
    `sessionStorage.setItem('tamerian-intro-complete-v1','true')`
  );

  const rememberedOpening = await readIntro();
  if (
    !rememberedOpening.intro ||
    rememberedOpening.audio.contexts !== 0 ||
    rememberedOpening.audio.oscillators !== 0
  ) {
    throw new Error(
      `remembered visit must reopen silently: ${JSON.stringify(rememberedOpening)}`
    );
  }
  const skipPoint = await cdp.eval(`(() => {
    const dialog = document.querySelector('[aria-label="Tamerian cinematic introduction"]');
    const skip = [...dialog.querySelectorAll('button')].find(button =>
      button.textContent.trim() === 'Skip intro'
    );
    if (!skip) return null;
    const rect = skip.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`);
  if (!skipPoint) throw new Error("remembered opening has no Skip control");
  for (const type of ["mousePressed", "mouseReleased"]) {
    await cdp.send("Input.dispatchMouseEvent", {
      ...skipPoint,
      type,
      button: "left",
      clickCount: 1,
    });
  }
  for (let i = 0; i < 20; i++) {
    if (!(await readIntro()).intro) break;
    await sleep(120);
  }
  if ((await readIntro()).intro)
    throw new Error("Skip did not dismiss the opening");
  console.log("TAMERIAN_REMEMBERED_OPENING=PASS");

  async function verifyFilm(viewport, width, height) {
    const ids = ["origin", "transformation", "function", "application"];
    const captures = [];
    for (const id of ids) {
      const state = await cdp.eval(
        "(" +
          (async id => {
            const figure = document.querySelector(
              '[data-matter-chapter="' + id + '"]'
            );
            if (!figure) return null;
            const image = figure.querySelector("img");
            if (id === "origin") {
              window.scrollTo({ top: 0, behavior: "instant" });
            } else {
              image.scrollIntoView({ block: "center", behavior: "instant" });
            }
            await image.decode();
            const rect = image.getBoundingClientRect();
            const caption = figure.querySelector("figcaption");
            const captionRect = caption.getBoundingClientRect();
            const research = document.querySelector("[data-matter-research]");
            const position = research
              ? getComputedStyle(research).position
              : "";
            const fixed = [
              ...document.querySelectorAll(
                ".trai-v5-launcher,[data-tamerian-sound]"
              ),
            ];
            const overlaps = fixed.some(node => {
              const box = node.getBoundingClientRect();
              return (
                box.left < captionRect.right &&
                box.right > captionRect.left &&
                box.top < captionRect.bottom &&
                box.bottom > captionRect.top
              );
            });
            return {
              imageWidth: rect.width,
              imageHeight: rect.height,
              captionVisible:
                captionRect.top >= 0 && captionRect.bottom <= innerHeight,
              captionObscured: overlaps,
              researchInFlow: position === "relative",
              source: new URL(image.src).pathname,
              width: image.naturalWidth,
              height: image.naturalHeight,
              fits: rect.left >= -1 && rect.right <= innerWidth + 1,
              caption: caption.innerText,
              captionFits:
                captionRect.left >= -1 && captionRect.right <= innerWidth + 1,
              overflow: Math.max(
                0,
                document.documentElement.scrollWidth - innerWidth
              ),
              viewWidth: innerWidth,
              viewHeight: innerHeight,
            };
          }).toString() +
          ")(" +
          JSON.stringify(id) +
          ")"
      );
      const expectedFile =
        id === "origin"
          ? "01-origin-concept-r19.webp"
          : String(ids.indexOf(id) + 1).padStart(2, "0") + "-" + id + ".svg";
      const nativeWidth = id === "origin" ? 1672 : 3840;
      const nativeHeight = id === "origin" ? 941 : 2160;
      if (
        !state ||
        !state.source.endsWith("/cinematic/" + expectedFile) ||
        state.width !== nativeWidth ||
        state.height !== nativeHeight ||
        (id === "origin" &&
          !state.caption.includes(
            "AI-generated, not microscopy or measured data."
          )) ||
        Math.abs(
          state.imageHeight - (state.imageWidth * nativeHeight) / nativeWidth
        ) > 3 ||
        !state.fits ||
        !state.captionFits ||
        !state.captionVisible ||
        state.captionObscured ||
        !state.researchInFlow ||
        (viewport === "mobile" &&
          id === "origin" &&
          state.imageWidth < width * 0.85) ||
        (viewport === "desktop" &&
          id !== "origin" &&
          state.imageWidth < width * 0.5) ||
        !/Concept illustration|Speculative environment/.test(state.caption) ||
        state.overflow > 1 ||
        state.viewWidth !== width ||
        state.viewHeight !== height
      ) {
        throw new Error("Cinematic chapter contract: " + JSON.stringify(state));
      }
      await sleep(250);
      const screenshot = await cdp.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
        captureBeyondViewport: false,
      });
      const png = Buffer.from(screenshot.data, "base64");
      if (
        png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
        png.readUInt32BE(16) !== width ||
        png.readUInt32BE(20) !== height
      ) {
        throw new Error("Unexpected cinematic screenshot dimensions");
      }
      await fs.writeFile("matter-" + viewport + "-" + id + ".png", png);
      if (viewport === "desktop") {
        const raster = await cdp.eval(
          "(" +
            (async source => {
              const image = new Image();
              image.src = source;
              await image.decode();
              const canvas = document.createElement("canvas");
              canvas.width = image.naturalWidth;
              canvas.height = image.naturalHeight;
              canvas.getContext("2d").drawImage(image, 0, 0);
              return canvas.toDataURL("image/png").split(",")[1];
            }).toString() +
            ")(" +
            JSON.stringify(state.source) +
            ")"
        );
        const master = Buffer.from(raster, "base64");
        if (
          master.length < 10000 ||
          master.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
          master.readUInt32BE(16) !== nativeWidth ||
          master.readUInt32BE(20) !== nativeHeight
        ) {
          throw new Error("Invalid native-dimension artwork raster");
        }
        await fs.writeFile(
          id === "origin"
            ? "matter-native-origin.png"
            : "matter-4k-" + id + ".png",
          master
        );
      }
      captures.push({ id, ...state });
    }
    await cdp.eval("window.scrollTo({top:0,behavior:'instant'}); true");
    await sleep(250);
    console.log("TAMERIAN_FILM_" + viewport.toUpperCase() + "=PASS");
    return captures;
  }

  const cinematicDesktop = await verifyFilm("desktop", 1440, 1000);

  const initial = await cdp.eval(`(() => {
    const button = document.querySelector('[data-tamerian-sound]');
    return {
      state: button?.dataset.tamerianSound,
      pressed: button?.getAttribute('aria-pressed'),
      label: button?.getAttribute('aria-label'),
      probe: window.__tmAudioProbe,
      favicon: document.querySelector('link[rel~="icon"]')?.href || null
    };
  })()`);
  if (
    initial.state !== "off" ||
    initial.pressed !== "false" ||
    initial.label !== "Enable sounds"
  ) {
    throw new Error(
      `sound control not explicitly off: ${JSON.stringify(initial)}`
    );
  }
  if (initial.probe.contexts !== 0 || initial.probe.oscillators !== 0) {
    throw new Error(
      `audio initialized before opt-in: ${JSON.stringify(initial.probe)}`
    );
  }
  if (!initial.favicon) throw new Error("favicon missing");

  await cdp.eval(
    `document.querySelector('[data-tamerian-sound]')?.click(); true`
  );
  await sleep(450);
  const enabled = await cdp.eval(`(() => ({
    state: document.querySelector('[data-tamerian-sound]')?.dataset.tamerianSound,
    pressed: document.querySelector('[data-tamerian-sound]')?.getAttribute('aria-pressed'),
    label: document.querySelector('[data-tamerian-sound]')?.getAttribute('aria-label'),
    probe: window.__tmAudioProbe
  }))()`);
  if (
    enabled.state !== "on" ||
    enabled.pressed !== "true" ||
    enabled.label !== "Mute sounds" ||
    enabled.probe.contexts < 1 ||
    enabled.probe.oscillators < 1
  ) {
    throw new Error(
      `opt-in did not activate audio: ${JSON.stringify(enabled)}`
    );
  }

  const beforeHover = enabled.probe.oscillators;
  const hoverPoint = await movePointerToHoverEnabledNavigation(cdp);
  await sleep(250);
  const afterHover = await cdp.eval(`window.__tmAudioProbe.oscillators`);
  if (afterHover <= beforeHover) {
    throw new Error(`hover SFX not observed: ${beforeHover}->${afterHover}`);
  }

  await cdp.eval(
    `document.querySelector('[data-tamerian-sound]')?.click(); true`
  );
  await sleep(300);
  const mutedBefore = await cdp.eval(`window.__tmAudioProbe.oscillators`);
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: 1,
    y: 1,
  });
  await sleep(80);
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: hoverPoint.x,
    y: hoverPoint.y,
  });
  await sleep(250);
  const mutedAfter = await cdp.eval(`window.__tmAudioProbe.oscillators`);
  if (mutedAfter !== mutedBefore) {
    throw new Error(`mute failed: ${mutedBefore}->${mutedAfter}`);
  }

  const layout = await cdp.eval(`(() => ({
    broken: [...document.images]
      .filter(image => image.complete && image.naturalWidth === 0)
      .map(image => image.src),
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  }))()`);
  if (layout.broken.length) {
    throw new Error(`broken images: ${layout.broken.join(",")}`);
  }
  if (layout.overflow > 1) throw new Error(`overflow ${layout.overflow}px`);

  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await reloadAndWaitForHome(
    cdp,
    `sessionStorage.removeItem('tamerian-intro-complete-v1')`
  );
  const reduced = await cdp.eval(`(() => ({
    media: matchMedia('(prefers-reduced-motion: reduce)').matches,
    remembered: sessionStorage.getItem('tamerian-intro-complete-v1'),
    intro: !!document.querySelector('[aria-label="Tamerian cinematic introduction"]'),
    introCanvas: !!document.querySelector('[aria-label="Tamerian cinematic introduction"] canvas'),
    sound: document.querySelector('[data-tamerian-sound]')?.dataset.tamerianSound,
    probe: window.__tmAudioProbe,
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  }))()`);
  if (
    !reduced.media ||
    reduced.remembered !== null ||
    reduced.intro ||
    reduced.introCanvas ||
    reduced.sound !== "off" ||
    reduced.probe.contexts !== 0 ||
    reduced.probe.oscillators !== 0 ||
    reduced.overflow > 1
  ) {
    throw new Error(`reduced-motion failed: ${JSON.stringify(reduced)}`);
  }

  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  const cinematicMobile = await verifyFilm("mobile", 390, 844);
  const navigation = await cdp.eval(`(() => ({
    chapterLinks: [...document.querySelectorAll('nav[aria-label="Architecture of Matter chapters"] a')].map(a => a.getAttribute("href")),
    destinations: ["hero", "transformation", "function", "application"].every(id => !!document.getElementById(id)),
    researchInFlow: getComputedStyle(document.querySelector("[data-matter-research]")).position === "relative",
  }))()`);
  if (
    navigation.chapterLinks.join(",") !==
      "#hero,#transformation,#function,#application" ||
    !navigation.destinations ||
    !navigation.researchInFlow
  ) {
    throw new Error(
      "Cinematic navigation contract: " + JSON.stringify(navigation)
    );
  }

  async function verifyFooterLinks(mode) {
    const arrivals = [];
    for (const [label, id] of [
      ["Technology", "tech"],
      ["Patents", "ip"],
    ]) {
      const point = await cdp.eval(`(() => {
        const target = document.getElementById("${id}");
        const link = [...document.querySelectorAll("footer a")]
          .find(a => a.textContent.trim() === "${label}");
        if (!target || link?.getAttribute("href") !== "#${id}") return null;
        link.scrollIntoView({ block: "center", behavior: "instant" });
        if ("${mode}" === "keyboard") link.focus({ preventScroll: true });
        const r = link.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        return link.contains(document.elementFromPoint(x, y)) ? {x, y} : null;
      })()`);
      if (!point)
        throw new Error(`Footer ${label} is not a reachable #${id} link`);
      if (mode === "keyboard") {
        for (const type of ["rawKeyDown", "keyUp"]) {
          await cdp.send("Input.dispatchKeyEvent", {
            type,
            key: "Enter",
            code: "Enter",
            windowsVirtualKeyCode: 13,
          });
        }
      } else {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [point],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      }
      const state = await waitForFooterArrival(id);
      arrivals.push({ label, ...state });
    }
    return arrivals;
  }

  async function waitForFooterArrival(id) {
    let state;
    for (let i = 0; i < 30; i++) {
      state = await cdp.eval(`(() => {
        const heading = document.querySelector("#${id} h2");
        return {
          hash: location.hash,
          focus: !!heading && document.activeElement === heading,
          top: heading?.getBoundingClientRect().top,
          height: innerHeight,
          intro: !!document.querySelector('[aria-label="Tamerian cinematic introduction"]'),
        };
      })()`);
      if (
        state.hash === "#" + id &&
        state.focus &&
        state.top >= 0 &&
        state.top < state.height &&
        !state.intro
      )
        return state;
      await sleep(60);
    }
    throw new Error(
      `Footer #${id} did not focus its heading: ${JSON.stringify(state)}`
    );
  }

  async function verifyCompositionCoaching(mode) {
    const results = [];
    for (const [phase, cue] of [
      ["q", "tan fiber lines"],
      ["t", "teal faceted forms"],
      ["m", "violet crystalline forms"],
      ["p", "small gold particles"],
      ["c", "pink points"],
    ]) {
      const point = await cdp.eval(`(() => {
        const choice = document.querySelector('[data-phase-choice="${phase}"]');
        if (!choice) return null;
        choice.scrollIntoView({block:"center",behavior:"instant"});
        if ("${mode}" === "keyboard") { choice.focus({preventScroll:true}); if(document.activeElement!==choice)return null; }
        const r=choice.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        return choice.contains(document.elementFromPoint(x,y)) ? {x,y}:null;
      })()`);
      if (!point) throw new Error("Composition choice unreachable " + phase);
      if (mode === "keyboard") {
        for (const type of ["keyDown", "keyUp"]) {
          await cdp.send("Input.dispatchKeyEvent", {
            type,
            key: " ",
            code: "Space",
            windowsVirtualKeyCode: 32,
          });
        }
      } else {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [point],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      }
      let state;
      for (let i = 0; i < 30; i++) {
        state = await cdp.eval(`(() => {
          const label=document.querySelector('[data-visual-coach]');
          const choice=document.querySelector('[data-phase-choice="${phase}"]');
          const highlighted=document.querySelector('[data-material-phase="${phase}"]');
          return {
            active: label?.dataset.visualCoach,
            text:label?.textContent.includes("${cue}"),
            pressed:choice?.getAttribute("aria-pressed")==="true",
            highlighted:highlighted?.getAttribute("opacity")==="1",
            overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth
          };
        })()`);
        if (
          state.active === phase &&
          state.text &&
          state.pressed &&
          state.highlighted &&
          !state.overflow
        )
          break;
        await sleep(80);
      }
      if (
        state?.active !== phase ||
        !state.text ||
        !state.pressed ||
        !state.highlighted ||
        state.overflow
      )
        throw new Error(
          "Composition visual-cue mismatch " +
            phase +
            ": " +
            JSON.stringify(state)
        );
      results.push({ phase, ...state });
    }
    return results;
  }

  const compositionMobile = await verifyCompositionCoaching("touch");
  const footerMobile = await verifyFooterLinks("touch");
  await cdp.send("Page.navigate", { url: BASE + "?footer-audit=mobile#ip" });
  const footerMobileDirect = await waitForFooterArrival("ip");

  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  const compositionDesktop = await verifyCompositionCoaching("keyboard");
  const footerDesktop = await verifyFooterLinks("keyboard");
  await cdp.send("Page.navigate", {
    url: BASE + "?footer-audit=desktop#tech",
  });
  const footerDesktopDirect = await waitForFooterArrival("tech");

  // Exercise the actual built Express SPA fallback, not a static-server 404.
  // The client must offer explicit recovery instead of silently displaying Home.
  async function verifyNotFound(path, width, input) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: 844,
      deviceScaleFactor: 1,
      mobile: input === "touch",
    });
    await cdp.send("Emulation.setTouchEmulationEnabled", {
      enabled: input === "touch",
    });
    await cdp.send("Page.navigate", { url: BASE + path.slice(1) });
    let state = null;
    for (let attempt = 0; attempt < 80; attempt++) {
      try {
        state = await cdp.eval(`(() => {
          const main = document.querySelector('main[data-tm-not-found]');
          const heading = main?.querySelector('h1');
          const link = main?.querySelector('a[data-tm-home-recovery]');
          return {
            path: location.pathname,
            heading: heading?.getAttribute('aria-label') || heading?.textContent || null,
            recovery: link?.getAttribute('href') || null,
            overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          };
        })()`);
      } catch {}
      if (state?.path === path && state.heading?.includes("Page Not Found"))
        break;
      await sleep(125);
    }
    if (
      state?.path !== path ||
      !state.heading?.includes("Page Not Found") ||
      state.recovery !== "/" ||
      state.overflow > 1
    )
      throw new Error(
        "Missing-route recovery not rendered: " + JSON.stringify(state)
      );

    if (input === "keyboard") {
      const focused = await cdp.eval(`(() => {
        const link = document.querySelector('a[data-tm-home-recovery]');
        link.focus();
        return document.activeElement === link;
      })()`);
      if (!focused)
        throw new Error("Home recovery link could not receive focus");
      for (const type of ["rawKeyDown", "keyUp"])
        await cdp.send("Input.dispatchKeyEvent", {
          type,
          key: "Enter",
          code: "Enter",
          windowsVirtualKeyCode: 13,
        });
    } else {
      const point = await cdp.eval(`(() => {
        const r = document.querySelector('a[data-tm-home-recovery]').getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      })()`);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    let recovered = false;
    for (let attempt = 0; attempt < 80; attempt++) {
      try {
        recovered = await cdp.eval(`location.pathname === "/" &&
          !document.querySelector('[data-tm-not-found]') &&
          Boolean(document.querySelector('[data-tamerian-sound]'))`);
      } catch {}
      if (recovered) break;
      await sleep(125);
    }
    if (!recovered) throw new Error("Home recovery failed from " + path);
    return { path, width, input, ...state, recovered };
  }
  const notFoundRecovery = [
    await verifyNotFound("/404", 1440, "keyboard"),
    await verifyNotFound("/qa-unmatched-route", 390, "touch"),
  ];

  // Start an independent fresh-home portal audit after the original checks.
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  const companionHome = new URL("/", BASE).href;
  const companionNavigation = await cdp.send("Page.navigate", {
    url: companionHome,
  });
  if (companionNavigation?.errorText)
    throw new Error("Companion audit home navigation failed");
  let companionPortalReady = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      companionPortalReady = await cdp.eval(`(() => {
        if (location.href !== ${JSON.stringify(companionHome)}) return false;
        if (document.querySelector('dialog[open] .trai-v5-companions')) return true;
        const launcher = document.querySelector('.trai-v5-launcher');
        if (launcher && !document.querySelector('dialog[open]')) launcher.click();
        return !!document.querySelector('dialog[open] .trai-v5-companions');
      })()`);
    } catch {}
    if (companionPortalReady) break;
    await sleep(125);
  }
  if (!companionPortalReady)
    throw new Error("Companion audit portal did not open");
  // R01 companion links: exercise actual hosted Chromium DOM and native keyboard activation.
  // Deliberately prevent the final navigation in this audit only, after checking
  // whether application handlers intercepted it. No production endpoint is invoked.
  const companionExpected = [
    {
      id: "nu-ta-meri",
      label: "Nu Ta Meri · Meridian arrival",
      url: "https://heruahmose.github.io/trai-portfolio/nu-ta-meri/#meridian-arrival",
    },
    {
      id: "trai-coin",
      label: "TRAI Coin · Decision ledger",
      url: "https://heruahmose.github.io/trai-portfolio/trai-coin/#decision-ledger",
    },
    {
      id: "aether-public-lab",
      label: "Aether Genesis · Public resonance lab",
      url: "https://heruahmose.github.io/trai-portfolio/research/#aether-resonance-lab",
    },
    {
      id: "living-blueprint",
      label: "The Living Blueprint · Venture directory",
      url: "https://heruahmose.github.io/trai-portfolio/studio/index.html#ventures",
    },
  ];
  const companionResults = [];
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  for (const width of [320, 390, 1440]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: width === 320 ? 568 : width === 390 ? 844 : 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const links = await cdp.eval(
      `Array.from(document.querySelectorAll('dialog[open] .trai-v5-companions a')).map(a => ({id:a.dataset.traiEstateId,label:a.textContent,url:a.getAttribute('href')}))`
    );
    if (JSON.stringify(links) !== JSON.stringify(companionExpected))
      throw new Error(
        "Estate companion identity mismatch at " +
          width +
          ": " +
          JSON.stringify(links)
      );
    for (const item of companionExpected) {
      const rect = await cdp.eval(`(() => {
        const a = document.querySelector('dialog[open] .trai-v5-companions a[data-trai-estate-id="' + ${JSON.stringify(item.id)} + '"]');
        a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}); a.focus({preventScroll:true});
        const r = a.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        window.__companionActivation = null;
        a.addEventListener('click',event=>{
          window.__companionActivation={trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,href:a.getAttribute('href')};
          event.preventDefault();
        },{once:true});
        return {focus:document.activeElement===a,hit:hit===a||a.contains(hit),width:r.width,height:r.height,left:r.left,right:r.right,viewport:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth+2};
      })()`);
      if (
        !rect.focus ||
        !rect.hit ||
        rect.height < 43 ||
        rect.width <= 0 ||
        rect.left < -1 ||
        rect.right > rect.viewport + 2 ||
        rect.overflow
      )
        throw new Error(
          "Estate companion focus/reflow failure " +
            width +
            " " +
            item.id +
            ": " +
            JSON.stringify(rect)
        );
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      const activation = await cdp.eval(`window.__companionActivation`);
      if (
        !activation?.trusted ||
        activation.defaultPrevented ||
        activation.href !== item.url
      )
        throw new Error(
          "Estate companion native activation was intercepted: " +
            JSON.stringify(activation)
        );
      companionResults.push({ width, id: item.id, rect, activation });
    }
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "TRAI_COMPANION_NATIVE_LINKS=PASS (12 trusted keyboard activations; 320/390/1440; reduced motion)",
    JSON.stringify(companionResults)
  );

  // A fixed mobile menu must scroll independently of the page on short screens.
  // Exercise every visible menu control and trusted CTA inputs without navigating externally.
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await sleep(400);
  const menuResults = [];
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [740, 360],
  ]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    let toggle = null;
    let stableToggle = false;
    // The entrance nav has a real slide-in; wait only for its actual stable
    // hit target, not an arbitrary sleep or a skipped control.
    for (let attempt = 0; attempt < 48; attempt++) {
      const current = await cdp.eval(`(() => {
        if (document.querySelector('dialog[open]')) throw Error('Portal still open');
        const button = document.querySelector('button[aria-label="Menu"]');
        if (!button) return null;
        const r = button.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        return { x, y, open:button.getAttribute("aria-expanded")==="true",
          fit:r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,
          hit: button.contains(document.elementFromPoint(x,y)) };
      })()`);
      if (current?.open) throw Error("Mobile menu unexpectedly open " + width);
      if (
        current?.fit &&
        current.hit &&
        toggle?.fit &&
        toggle.hit &&
        Math.abs(current.x - toggle.x) < 0.5 &&
        Math.abs(current.y - toggle.y) < 0.5
      ) {
        toggle = current;
        stableToggle = true;
        break;
      }
      toggle = current;
      await sleep(125);
    }
    if (!stableToggle || !toggle?.hit || toggle.open)
      throw Error(
        "Mobile menu toggle initial hit/state failure " +
          width +
          ": " +
          JSON.stringify(toggle)
      );
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: toggle.x,
      y: toggle.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: toggle.x,
      y: toggle.y,
    });
    await sleep(950);
    if (
      !(await cdp.eval(
        `document.querySelector('button[aria-label="Menu"]').getAttribute("aria-expanded")==="true"`
      ))
    )
      throw Error("Mobile menu never opened " + width);
    const controls = await cdp.eval(`(() => {
      const menu = document.querySelector('button[aria-label="Menu"]').closest('nav').nextElementSibling;
      const targets = [...menu.querySelectorAll('a[href],button')];
      return targets.map(a => {
        a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        a.focus({preventScroll:true});
        const r = a.getBoundingClientRect();
        const hit = a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        return {label:a.innerText||a.getAttribute('aria-label'),href:a.getAttribute('href'),hit,
          focus:document.activeElement===a,visible:r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1};
      });
    })()`);
    if (
      controls.length !== 7 ||
      controls.some(c => !c.hit || !c.focus || !c.visible)
    )
      throw Error(
        "Mobile menu control clipping " +
          width +
          "x" +
          height +
          ": " +
          JSON.stringify(controls)
      );
    const ctaPoint = await cdp.eval(`(() => {
      const menu = document.querySelector('button[aria-label="Menu"]').closest('nav').nextElementSibling;
      const a = [...menu.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')==="#contact");
      a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      a.focus({preventScroll:true});
      const r = a.getBoundingClientRect();
      window.__menuCTA=[];
      a.addEventListener('click',event=>{
        window.__menuCTA.push({trusted:event.isTrusted,href:a.getAttribute('href')});
        event.preventDefault();
      });
      return {x:r.left+r.width/2,y:r.top+r.height/2};
    })()`);
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 13,
    });
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 13,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: ctaPoint.x,
      y: ctaPoint.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: ctaPoint.x,
      y: ctaPoint.y,
    });
    const activations = await cdp.eval("window.__menuCTA");
    if (
      activations.length !== 2 ||
      activations.some(a => !a.trusted || a.href !== "#contact")
    )
      throw Error(
        "Mobile menu CTA activation failure " +
          width +
          ": " +
          JSON.stringify(activations)
      );
    menuResults.push({ width, height, controls, activations });
    const closePoint = await cdp.eval(
      `(() => {const button=document.querySelector('button[aria-label="Menu"]');const r=button.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,open:button.getAttribute("aria-expanded")==="true"};})()`
    );
    if (!closePoint.open)
      throw Error("Menu closed unexpectedly before close control " + width);
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      button: "left",
      clickCount: 1,
      x: closePoint.x,
      y: closePoint.y,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      button: "left",
      clickCount: 1,
      x: closePoint.x,
      y: closePoint.y,
    });
    await sleep(500);
    if (
      !(await cdp.eval(
        `document.querySelector('button[aria-label="Menu"]').getAttribute("aria-expanded")==="false"`
      ))
    )
      throw Error("Menu close control did not close " + width);
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "MOBILE_MENU_CONTROL_REACHABILITY=PASS",
    JSON.stringify(menuResults)
  );

  // The desktop section rail must not expose invisible, offscreen tab stops.
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.eval(`window.scrollTo({top:0,behavior:'instant'})`);
  await sleep(500);
  if (await cdp.eval(`Boolean(document.querySelector('button[title="Hero"]'))`))
    throw new Error("Section navigation is mounted while hidden at the top");
  await cdp.eval(`window.scrollTo({top:700,behavior:'instant'})`);
  await sleep(500);
  const sectionRail = await cdp.eval(`(() => {
    const nav = document.querySelector('nav[aria-label="Section navigation"]');
    if (!nav) throw Error('Section navigation missing after scrolling');
    const buttons = [...nav.querySelectorAll('button')];
    return buttons.map(a => {
      const r=a.getBoundingClientRect();
      return {name:a.getAttribute('aria-label'),fit:r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,hit:a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
    });
  })()`);
  const expectedSectionNames = [
    "Hero",
    "Technology",
    "Material",
    "Energy",
    "Manufacturing",
    "Quantum",
    "Applications",
    "Patents",
    "About",
    "Contact",
  ];
  if (
    JSON.stringify(sectionRail.map(a => a.name)) !==
      JSON.stringify(expectedSectionNames) ||
    sectionRail.some(a => !a.fit || !a.hit)
  )
    throw new Error(
      "Section navigation control reachability failed: " +
        JSON.stringify(sectionRail)
    );
  await cdp.eval(
    `document.querySelector('nav[aria-label="Section navigation"] button').focus({preventScroll:true})`
  );
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Tab",
    code: "Tab",
    windowsVirtualKeyCode: 9,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Tab",
    code: "Tab",
    windowsVirtualKeyCode: 9,
  });
  await sleep(300);
  const railFocus = await cdp.eval(`(() => {
    const a=document.activeElement;
    return {name:a?.getAttribute('aria-label'),focusVisible:a?.matches(':focus-visible'),labelOpacity:getComputedStyle(a.querySelector('span')).opacity};
  })()`);
  if (
    railFocus.name !== "Technology" ||
    !railFocus.focusVisible ||
    railFocus.labelOpacity !== "1"
  )
    throw new Error(
      "Section navigation keyboard label failed: " + JSON.stringify(railFocus)
    );
  await cdp.eval(`(() => {
    const a=document.activeElement;
    window.__railActivation=null;
    a.addEventListener('click',event=>{
      window.__railActivation={trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,name:a.getAttribute('aria-label')};
    },{once:true});
  })()`);
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Enter",
    code: "Enter",
    text: "\r",
    unmodifiedText: "\r",
    windowsVirtualKeyCode: 13,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Enter",
    code: "Enter",
    windowsVirtualKeyCode: 13,
  });
  let railDestination;
  for (let attempt = 0; attempt < 32; attempt++) {
    railDestination = await cdp.eval(`(() => {
      const section=document.getElementById('tech');
      const r=section.getBoundingClientRect();
      return {activation:window.__railActivation,focused:section.contains(document.activeElement),active:document.activeElement?.outerHTML?.slice(0,160),top:r.top,visible:r.top>=-1&&r.top<innerHeight,scrollY};
    })()`);
    if (
      railDestination.activation?.trusted &&
      railDestination.focused &&
      railDestination.visible
    )
      break;
    await sleep(125);
  }
  if (
    !railDestination.activation?.trusted ||
    railDestination.activation.defaultPrevented ||
    railDestination.activation.name !== "Technology" ||
    !railDestination.focused ||
    !railDestination.visible
  )
    throw new Error(
      "Section navigation keyboard destination failed: " +
        JSON.stringify(railDestination)
    );
  await cdp.eval(`window.scrollTo({top:0,behavior:'instant'})`);
  await sleep(500);
  if (await cdp.eval(`Boolean(document.querySelector('button[title="Hero"]'))`))
    throw new Error(
      "Section navigation retained invisible controls after returning to top"
    );
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "SECTION_RAIL_KEYBOARD_REACHABILITY=PASS",
    JSON.stringify({ sectionRail, railFocus, railDestination })
  );

  // At the bottom of a short page, fixed controls must not cover a footer
  // link that can no longer be scrolled upward. Check all four actual links.
  const footerClearance = [];
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [740, 360],
    [1440, 900],
  ]) {
    const touch = width < 1024;
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: touch });
    for (const [label, id] of [
      ["Technology", "tech"],
      ["Patents", "ip"],
      ["About", "about"],
      ["Contact", "contact"],
    ]) {
      await cdp.eval(
        `window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})`
      );
      await sleep(500);
      const point = await cdp.eval(`(() => {
        const a=[...document.querySelectorAll('footer a')].find(a=>a.textContent.trim()===${JSON.stringify(label)});
        if(!a || a.getAttribute('href')!==('#'+${JSON.stringify(id)})) throw Error('Footer link identity mismatch');
        a.scrollIntoView({block:'center',behavior:'instant'});
        if(!${JSON.stringify(touch)}) a.focus({preventScroll:true});
        const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        const hit=document.elementFromPoint(x,y);
        window.__footerClearance=null;
        a.addEventListener('click',event=>{
          window.__footerClearance={trusted:event.isTrusted,href:a.getAttribute('href')};
        },{once:true});
        return {x,y,fit:r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,
          hit:a.contains(hit),focus:document.activeElement===a,blocker:hit?.closest('button')?.getAttribute('aria-label')||hit?.className?.toString()};
      })()`);
      if (!point.fit || !point.hit || (!touch && !point.focus))
        throw Error(
          "Footer control blocked " +
            width +
            "x" +
            height +
            " " +
            label +
            ": " +
            JSON.stringify(point)
        );
      if (touch) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: point.x, y: point.y }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      } else {
        await cdp.send("Input.dispatchKeyEvent", {
          type: "rawKeyDown",
          key: "Enter",
          code: "Enter",
          windowsVirtualKeyCode: 13,
        });
        await cdp.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Enter",
          code: "Enter",
          windowsVirtualKeyCode: 13,
        });
      }
      let arrival;
      for (let attempt = 0; attempt < 40; attempt++) {
        arrival = await cdp.eval(`(() => {
          const section=document.getElementById(${JSON.stringify(id)});
          const r=section.getBoundingClientRect();
          return {activation:window.__footerClearance,hash:location.hash,visible:r.bottom>0&&r.top<innerHeight,top:r.top};
        })()`);
        if (
          arrival.activation?.trusted &&
          arrival.hash === "#" + id &&
          arrival.visible
        )
          break;
        await sleep(125);
      }
      if (
        !arrival.activation?.trusted ||
        arrival.activation.href !== "#" + id ||
        arrival.hash !== "#" + id ||
        !arrival.visible
      )
        throw Error(
          "Footer native arrival failed " +
            width +
            " " +
            label +
            ": " +
            JSON.stringify(arrival)
        );
      footerClearance.push({ width, height, label, point, arrival });
    }
  }
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "FOOTER_FIXED_CONTROL_CLEARANCE=PASS",
    JSON.stringify(footerClearance)
  );

  const report = {
    footerClearance,
    sectionRail,
    railFocus,
    railDestination,
    menuResults,
    companionResults,
    notFoundRecovery,
    navigation,
    compositionMobile,
    compositionDesktop,
    cinematicDesktop,
    cinematicMobile,
    footerMobile,
    footerMobileDirect,
    footerDesktop,
    footerDesktopDirect,
    intro: { ...introProbe, rafAfter: introRafAfter },
    initial,
    enabled,
    hoverSfx: { before: beforeHover, after: afterHover },
    mutedSfx: { before: mutedBefore, after: mutedAfter },
    layout,
    reduced,
    failures: 0,
  };
  await fs.writeFile(
    "tamerian-experience-audit.json",
    JSON.stringify(report, null, 2)
  );
  console.log("TAMERIAN_EXPERIENCE_RUNTIME=PASS");
  console.log(JSON.stringify(report));
} finally {
  cdp.close();
}
