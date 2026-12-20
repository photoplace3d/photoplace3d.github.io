/* Playroom tab of the dashboard: the layers of the lobby, the lamp mixer, the light table and the golf course. No libraries. */
(() => {
  const root = document.querySelector("#tab-playroom .pr");
  if (!root) return;
  const DIR = "assets/playroom/",
    $ = (s, e = root) => e.querySelector(s),
    el = (tag, attrs = {}, html = "") => {
      const e = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      e.innerHTML = html;
      return e;
    },
    soon = (e, f) => {
      const o = new IntersectionObserver((l) => l.some((q) => q.isIntersecting) && (o.disconnect(), f()), { rootMargin: "500px" });
      o.observe(e);
    };

  // ---------------------------------------------------------------- one view, six layers
  const box = $("[data-pr-layers]"),
    layers = [...box.children],
    show = (i) => {
      const n = layers.length,
        narrow = innerWidth < 820,
        thin = i < 0 ? 100 / n : narrow ? 9 : 8.5;
      let x = 0;
      layers.forEach((l, k) => {
        const w = k === i ? 100 - thin * (n - 1) : thin;
        l.style.setProperty("--a", `${x}%`);
        l.style.setProperty("--b", `${(x += w)}%`);
        l.classList.toggle("on", k === i);
      });
    };
  show(-1);
  layers.forEach((l, k) => {
    const b = $("button", l);
    b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show(k));
    b.addEventListener("focus", () => show(k));
    b.addEventListener("click", () => show(k));
  });
  box.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && show(-1));

  // ---------------------------------------------------------------- the light table
  const swap = $("[data-pr-swap]"),
    pics = [...swap.querySelectorAll("img")],
    chips = [...swap.querySelectorAll("button")];
  chips.forEach((c, k) =>
    c.addEventListener("click", () => {
      chips.forEach((q, j) => q.setAttribute("aria-pressed", j === k));
      pics.forEach((q, j) => (q.hidden = j !== k));
    }),
  );

  // ---------------------------------------------------------------- the network of the boxers
  const cells = $("#pr-net-cells"),
    lines = $("#pr-net-lines"),
    y = (i, n) => 18 + (i + 0.5) * (152 / n),
    svg = (t, a) => {
      const e = document.createElementNS("http://www.w3.org/2000/svg", t);
      for (const [k, v] of Object.entries(a)) e.setAttribute(k, v);
      return e;
    };
  for (const x of [215, 295]) for (let i = 0; i < 9; i++) cells.append(svg("circle", { cx: x, cy: y(i, 9), r: 4.4 }));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j += 2) lines.append(svg("line", { x1: 169, y1: 27 + 44 * i, x2: 210, y2: y(j, 9) }));
  for (let i = 0; i < 9; i++) for (let j = i % 2; j < 9; j += 3) lines.append(svg("line", { x1: 220, y1: y(i, 9), x2: 290, y2: y(j, 9) }));
  for (const t of [49, 125]) for (let j = 0; j < 9; j += 2) lines.append(svg("line", { x1: 300, y1: y(j, 9), x2: 351, y2: t }));

  // ---------------------------------------------------------------- the lamp mixer: the same sum as in the game (light.js)
  const mix = $("[data-pr-mixer]"),
    HOURS = { day: ["Day", [1, 1, 1], [1, 1, 1], 1], sunset: ["Sunset", [0.3, 0.235, 0.215], [1, 0.5, 0.26], 1.12], night: ["Night", [0.026, 0.034, 0.052], [0.02, 0.035, 0.085], 1.3] },
    COLOURS = ["#fff0da", "#ffb861", "#ff3d9a", "#35d0ff", "#8dff5a", "#b46bff"],
    linear = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  async function mixer() {
    const info = await (await fetch(`${DIR}mixer.json`)).json(),
      ids = ["day", "glass", "sunset", "moon", ...info.lamps.map((l) => l.id)],
      state = { hour: "night", on: new Set(["blue", "fire", "string"]), color: Object.fromEntries(info.lamps.map((l) => [l.id, l.color])) },
      level = Object.fromEntries(info.lamps.map((l) => [l.id, 0])),
      now = { day: [...HOURS.night[1]], glass: [...HOURS.night[2]], sunset: 0, moon: 1, e: 1 },
      own = (id) => id === "tv" || id === "fire", // their colour is the colour of the picture on them
      canvas = $("canvas", mix),
      gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < ids.length) return; // the still picture stays
    const hours = $(".pr-hours", mix),
      row = $(".pr-lamps", mix);
    for (const [h, [name]] of Object.entries(HOURS)) {
      const b = el("button", { type: "button", role: "radio", "aria-checked": h === state.hour }, name);
      b.onclick = () => {
        state.hour = h;
        hours.querySelectorAll("button").forEach((q) => q.setAttribute("aria-checked", q === b));
        run();
      };
      hours.append(b);
    }
    for (const l of info.lamps) {
      const d = el("div"),
        b = el("button", { type: "button", class: "l", "aria-pressed": state.on.has(l.id) }, `<img src="${DIR}mix_${l.id}.webp" alt=""><span>${l.name}</span>`);
      b.onclick = () => {
        state.on.has(l.id) ? state.on.delete(l.id) : state.on.add(l.id);
        b.setAttribute("aria-pressed", state.on.has(l.id));
        run();
      };
      d.append(b);
      const dots = el("div", { class: "pr-dots" });
      if (!own(l.id))
        for (const c of [l.color, ...COLOURS.filter((c) => c !== l.color)].slice(0, 4)) {
          const q = el("button", { type: "button", style: `background:${c}`, "aria-label": `${l.name}: colour ${c}`, "aria-pressed": c === l.color });
          q.onclick = () => {
            state.color[l.id] = c;
            dots.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === q));
            if (!state.on.has(l.id)) b.click();
            run();
          };
          dots.append(q);
        }
      d.append(dots);
      row.append(d);
    }
    const sh = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
        return o;
      },
      pr = gl.createProgram(),
      n = ids.length;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(
      pr,
      sh(
        gl.FRAGMENT_SHADER,
        `precision highp float;varying vec2 u;uniform vec3 k[${n}];uniform float e;${ids.map((_, i) => `uniform sampler2D t${i};`).join("")}
         vec3 L(sampler2D t){return pow(texture2D(t,u).rgb,vec3(2.2));}
         void main(){vec3 c=vec3(0.);${ids.map((_, i) => `c+=L(t${i})*k[${i}];`).join("")}c*=e;
         vec3 x=exp(2.*clamp((c-.75)/.45,0.,9.));c=mix(c,.75+(x-1.)/(x+1.)*.25,step(.75,c)); /* the game's curve: bright lamps do not burn out */
         c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
         gl_FragColor=vec4(mix(vec3(1.),c,texture2D(t0,u).a),1.);}`,
      ),
    );
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    await Promise.all(
      ids.map(async (id, i) => {
        const im = new Image();
        im.src = `${DIR}mix_${id}.webp`;
        await im.decode();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        for (const [a, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
        gl.uniform1i(gl.getUniformLocation(pr, `t${i}`), i);
      }),
    );
    [canvas.width, canvas.height] = info.size;
    gl.viewport(0, 0, ...info.size);
    const K = new Float32Array(3 * n);
    let frame = 0,
      last = 0;
    const goal = () => {
      const [, day, , ex] = HOURS[state.hour];
      let mean = day[1] * info.mean.day + (state.hour === "sunset" ? info.mean.sunset : 0) + (state.hour === "night" ? info.mean.moon : 0);
      for (const id of state.on) mean += info.mean[id] * (own(id) ? 1 : linear(state.color[id])[1]);
      return state.hour === "day" ? Math.min(1, ((info.dayMean * 1.12) / mean) ** 0.8) : ex * Math.min(1, ((info.dayMean * 0.55) / mean) ** 0.62);
    };
    const draw = (t) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016,
        [, day, glass] = HOURS[state.hour],
        e = goal(),
        f = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1 - Math.exp(-dt * 6);
      last = t;
      let rest = 0;
      const to = (a, b) => ((rest = Math.max(rest, Math.abs(b - a))), a + (b - a) * f);
      now.day = now.day.map((v, i) => to(v, day[i]));
      now.glass = now.glass.map((v, i) => to(v, glass[i]));
      now.sunset = to(now.sunset, state.hour === "sunset" ? 1 : 0);
      now.moon = to(now.moon, state.hour === "night" ? 1 : 0);
      now.e = to(now.e, e);
      ids.forEach((id, i) => {
        let c;
        if (id === "day" || id === "glass") c = now[id];
        else if (id === "sunset" || id === "moon") c = [now[id], now[id], now[id]];
        else {
          level[id] = to(level[id], state.on.has(id) ? 1 : 0);
          c = (own(id) ? [1, 1, 1] : linear(state.color[id])).map((v) => v * level[id]);
        }
        for (let q = 0; q < 3; q++) K[3 * i + q] = c[q] * info.peak[id];
      });
      gl.uniform3fv(gl.getUniformLocation(pr, "k"), K);
      gl.uniform1f(gl.getUniformLocation(pr, "e"), now.e);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = rest > 0.0015 ? requestAnimationFrame(draw) : 0;
      if (!frame) last = 0;
    };
    function run() {
      const on = info.lamps.filter((l) => state.on.has(l.id)).map((l) => l.name.toLowerCase().replace(/^tv$/, "TV"));
      $(".pr-sum", mix).innerHTML = `Picture = <b>${{ day: "daylight", sunset: "evening sun and sky", night: "moonlight" }[state.hour]}</b>${on.map((q) => ` + <b>${q}</b>`).join("")}, then brightness &times; ${goal().toFixed(2)} ${state.hour === "day" && goal() > 0.99 ? "" : goal() > 1 ? "because the eye opens up in the dark" : "because the eye gets used to the light"}`;
      if (!frame) frame = requestAnimationFrame(draw);
    }
    $("img", $(".pr-stage", mix)).hidden = true;
    canvas.hidden = false;
    run();
  }
  soon(mix, () => mixer().catch((e) => console.warn("lamp mixer:", e)));

  // ---------------------------------------------------------------- the golf course
  const golf = $("[data-pr-golf]");
  async function course() {
    const g = await (await fetch(`${DIR}golf.json`)).json(),
      c = $("canvas", golf),
      s = $("svg", golf),
      holes = $("[data-pr-holes]"),
      free = Uint8Array.from(atob(g.free), (q) => q.charCodeAt(0)),
      open = (k) => (free[k >> 3] >> (k & 7)) & 1,
      at = (k) => [g.x0 + ((k % g.nx) + 0.5) * g.sx, g.y0 + (Math.floor(k / g.nx) + 0.5) * g.sy];
    [c.width, c.height] = g.size;
    s.setAttribute("viewBox", `0 0 ${g.size.join(" ")}`);
    const pick = (h) => {
      const H = g.holes[h],
        D = new Float32Array(g.nx * g.ny).fill(1e9),
        q = [H.start],
        x = c.getContext("2d");
      D[H.start] = 0;
      for (let i = 0; i < q.length; i++) {
        const k = q[i],
          u = k % g.nx;
        for (const [a, b, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]) {
          const m = k + a + b * g.nx;
          if (u + a < 0 || u + a >= g.nx || m < 0 || m >= D.length || !open(m) || (a && b && (!open(k + a) || !open(k + b * g.nx)))) continue;
          if (D[k] + l * 0.1 < D[m] - 1e-4) {
            D[m] = D[k] + l * 0.1;
            q.push(m);
          }
        }
      }
      const far = Math.max(...D.filter((d) => d < 1e8)),
        w = Math.abs(g.sx) * c.width,
        hh = Math.abs(g.sy) * c.height;
      x.clearRect(0, 0, c.width, c.height);
      for (let k = 0; k < D.length; k++)
        if (D[k] < 1e8) {
          const f = D[k] / far,
            [px, py] = at(k);
          x.fillStyle = `rgba(${Math.round(219 - 190 * f)},${Math.round(234 - 156 * f)},${Math.round(254 - 38 * f)},0.86)`; // pale to deep blue: one colour for one quantity
          x.fillRect(px * c.width - w / 2, py * c.height - hh / 2, w - 1.5, hh - 1.5);
        }
      const P = (p) => p.map((v, i) => v * g.size[i]),
        pts = H.way.map((p) => P(p).map((v) => v.toFixed(1)).join(",")).join(" "),
        [tx, ty] = P(H.tee),
        [cx, cy] = P(H.cup);
      s.innerHTML = `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts}" fill="none" stroke="#0f172a" stroke-width="7" stroke-dasharray="2 17" stroke-linecap="round"/>
        <circle cx="${tx}" cy="${ty}" r="17" fill="#fff" stroke="#0f172a" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="17" fill="#0f172a" stroke="#fff" stroke-width="5"/><path d="M${cx} ${cy}V${cy - 74}l46 17-46 17" fill="#e11d48" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/>`;
      holes.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === h));
      holes.querySelector("span").textContent = `${H.len.toFixed(1)} m, par ${H.par}`;
    };
    g.holes.forEach((_, i) => {
      const b = el("button", { type: "button" }, String(i + 1));
      b.setAttribute("aria-label", `Hole ${i + 1}`);
      b.onclick = () => pick(i);
      holes.append(b);
    });
    holes.append(el("span", { class: "pr-note", style: "align-self:center" }));
    pick(Math.min(4, g.holes.length - 1));
  }
  soon(golf, () => course().catch((e) => console.warn("golf course:", e)));
})();
