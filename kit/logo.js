(function() {
  const NS = "http://www.w3.org/2000/svg";
  const DATA = window.DECA_LOGO;
  const GROUPS = {
    full: null,
    mark: ["head", "stripe", "mane", "horn", "ear", "fore", "eye", "base", "col"],
    word: ["pre", "letter"],
    lockup: ["pre", "letter", "head", "stripe", "mane", "horn", "ear", "fore", "eye", "base", "col"]
  };
  const GOLD = { head: 1, stripe: 1, mane: 1, horn: 1, ear: 1, fore: 1, eye: 1, base: 1, col: 1 };
  const SPARK_D = DATA.find((p) => p.r === "spark").d;
  const SPARK_B = DATA.find((p) => p.r === "spark").b;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.getElementById("deca-logo-css")) {
    const st = document.createElement("style");
    st.id = "deca-logo-css";
    st.textContent = ".deca-logo{display:block;overflow:visible;width:100%;height:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.deca-logo .lg{transform-box:fill-box;transform-origin:50% 50%}.deca-logo .lg-c{fill:var(--lg-cream,#EEE7D5)}.deca-logo .lg-g{fill:var(--lg-gold,#E4AA59)}.deca-logo .lg-spark,.deca-logo .lg-dot{fill:var(--lg-spark,var(--lg-cream,#EEE7D5))}.deca-logo .lg-hit{fill:transparent;cursor:pointer}.deca-logo .lg-fly{fill:var(--lg-fly,var(--lg-gold,#E4AA59));pointer-events:none;transform-box:fill-box;transform-origin:50% 50%}";
    document.head.appendChild(st);
  }
  function mount(host, opts) {
    opts = opts || {};
    const want = Array.isArray(opts.show) ? opts.show : GROUPS[opts.show || "full"];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "deca-logo");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Decacorn Cup");
    const parts = [];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const gMain = document.createElementNS(NS, "g");
    const gUni = document.createElementNS(NS, "g");
    gUni.setAttribute("class", "lg-uni");
    DATA.forEach((p, i) => {
      if (want && want.indexOf(p.r) < 0) return;
      let el;
      if (p.d) {
        el = document.createElementNS(NS, "path");
        el.setAttribute("d", p.d);
      } else {
        el = document.createElementNS(NS, "circle");
        el.setAttribute("cx", p.c[0]);
        el.setAttribute("cy", p.c[1]);
        el.setAttribute("r", p.c[2]);
      }
      el.setAttribute("class", "lg lg-" + p.r + (GOLD[p.r] ? " lg-g" : p.r === "spark" || p.r === "dot" ? "" : " lg-c"));
      el.dataset.i = i;
      (GOLD[p.r] ? gUni : gMain).appendChild(el);
      const b = p.b;
      x0 = Math.min(x0, b[0]);
      y0 = Math.min(y0, b[1]);
      x1 = Math.max(x1, b[2]);
      y1 = Math.max(y1, b[3]);
      parts.push({
        el,
        r: p.r,
        i,
        cx: (b[0] + b[2]) / 2,
        cy: (b[1] + b[3]) / 2,
        w: b[2] - b[0],
        h: b[3] - b[1],
        x: 0,
        y: 0,
        a: 0,
        s: 1,
        o: 1,
        vx: 0,
        vy: 0,
        va: 0,
        vs: 0,
        tx: 0,
        ty: 0,
        ta: 0,
        ts: 1,
        to: 1,
        hold: 0,
        glow: 0
      });
    });
    gMain.appendChild(gUni);
    svg.appendChild(gMain);
    const gFly = document.createElementNS(NS, "g");
    svg.appendChild(gFly);
    const pad = opts.pad == null ? 4 : opts.pad;
    const vb = [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
    svg.setAttribute("viewBox", vb.join(" "));
    host.appendChild(svg);
    const horn = parts.filter((p) => p.r === "horn").sort((a, b) => a.cx - b.cx);
    const stripes = parts.filter((p) => p.r === "stripe" || p.r === "head");
    const mane = parts.filter((p) => p.r === "mane");
    const letters = parts.filter((p) => p.r === "letter");
    const sparks = parts.filter((p) => p.r === "spark" || p.r === "dot");
    const hasMark = stripes.length > 0;
    const tip = horn.length ? { x: horn[horn.length - 1].cx + 3, y: horn[horn.length - 1].cy - 2.5 } : { x: (x0 + x1) / 2, y: y0 };
    const pivot = { x: 124.6, y: 184 };
    const S = { ptr: null, t: 0, last: 0, running: false, rearA: 0, rearV: 0, rearT: 0, wave: 0, waveT: -9, shimmer: -9, flies: [], amp: reduce ? 0.35 : 1, lively: 0, lean: 0, seen: true, shimT: 0 };
    function toSvg(cx, cy) {
      const m = svg.getScreenCTM();
      if (!m) return null;
      const pt = svg.createSVGPoint();
      pt.x = cx;
      pt.y = cy;
      const q = pt.matrixTransform(m.inverse());
      return { x: q.x, y: q.y };
    }
    function toScreen(x, y) {
      const m = svg.getScreenCTM();
      const pt = svg.createSVGPoint();
      pt.x = x;
      pt.y = y;
      const q = pt.matrixTransform(m);
      return { x: q.x, y: q.y };
    }
    function burst(x, y, n, power) {
      n = n || 10;
      power = power || 1;
      for (let k = 0; k < n; k++) {
        const el = document.createElementNS(NS, "path");
        el.setAttribute("d", SPARK_D);
        el.setAttribute("class", "lg-fly");
        gFly.appendChild(el);
        const a = Math.random() * Math.PI * 2, sp = (18 + Math.random() * 52) * power;
        S.flies.push({
          el,
          x: x - (SPARK_B[0] + SPARK_B[2]) / 2,
          y: y - (SPARK_B[1] + SPARK_B[3]) / 2,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 22 * power,
          s: 0.18 + Math.random() * 0.5,
          rot: Math.random() * 90,
          vr: (Math.random() - 0.5) * 300,
          life: 0,
          max: 0.6 + Math.random() * 0.7
        });
      }
      wake();
    }
    function rear(power) {
      if (!hasMark) return;
      power = power || 1;
      S.rearV -= 95 * power;
      S.rearT = S.t;
      S.wave = 1;
      S.waveT = S.t;
      S.shimmer = S.t;
      setTimeout(() => burst(tip.x, tip.y, Math.round(12 * power), power), 150);
      mane.forEach((p, k) => {
        p.va += (40 + k * 14) * power;
      });
      wake();
    }
    function kick(p, fx, fy, spin) {
      p.vx += fx;
      p.vy += fy;
      p.va += spin || 0;
      p.vs += 1.4;
      wake();
    }
    function hit(cx, cy, force) {
      const q = toSvg(cx, cy);
      if (!q) return 0;
      force = force || 1;
      let n = 0;
      parts.forEach((p) => {
        const dx = p.cx - q.x, dy = p.cy - q.y, d = Math.hypot(dx, dy), R = 26;
        if (d < R) {
          const k = (1 - d / R) * 120 * force, inv = 1 / (d || 1);
          kick(p, dx * inv * k, dy * inv * k, (Math.random() - 0.5) * 240 * force);
          p.glow = 1;
          n++;
        }
      });
      if (n) burst(q.x, q.y, 5, 0.6 * force);
      return n;
    }
    function step(now) {
      if (!S.running) return;
      const dt = Math.min(0.033, (now - S.last) / 1e3 || 0.016);
      S.last = now;
      S.t += dt;
      const t = S.t, P = S.ptr, A = S.amp;
      S.lively += ((P ? 1 : 0) - S.lively) * Math.min(1, dt * 4);
      const L = S.lively;
      let active = S.flies.length > 0 || Math.abs(S.rearA) > 0.02 || Math.abs(S.rearV) > 0.02 || L > 0.01;
      S.rearV += (-S.rearA * 150 - S.rearV * 9) * dt;
      S.rearA += S.rearV * dt;
      if (hasMark) {
        const lean = P ? Math.max(-1, Math.min(1, (P.x - 124) / 90)) * 2.2 * A : 0;
        S.lean += (lean - S.lean) * Math.min(1, dt * 8);
        const tr = "rotate(" + (S.rearA + S.lean).toFixed(2) + " " + pivot.x + " " + pivot.y + ")";
        if (tr !== S._tr) {
          gUni.setAttribute("transform", tr);
          S._tr = tr;
        }
        if (Math.abs(S.lean - lean) > 0.01) active = true;
      }
      const waveAge = t - S.waveT, shimAge = t - S.shimmer;
      if (waveAge < 1.6 || shimAge < 1.3) active = true;
      for (let n = 0; n < parts.length; n++) {
        const p = parts[n];
        let tx = 0, ty = 0, ta = 0, ts = 1;
        const dx = P ? p.cx - P.x : 999, dy = P ? p.cy - P.y : 999, d = Math.hypot(dx, dy);
        if (p.r === "letter") {
          const R = 34;
          if (d < R) {
            const k = Math.pow(1 - d / R, 1.6);
            tx = dx / (d || 1) * k * 7 * A;
            ty = dy / (d || 1) * k * 9 * A - k * 2;
            ta = dx / R * k * 16 * A;
            ts = 1 + k * 0.1;
          }
        } else if (p.r === "pre") {
          if (d < 40) {
            ty = -(1 - d / 40) * 1.6 * A;
          }
        } else if (p.r === "stripe" || p.r === "head") {
          const idx = stripes.indexOf(p);
          const near = P ? Math.max(0, 1 - Math.hypot(P.x - 124, P.y - 108) / 70) : 0;
          const breathe = Math.sin(t * 1.6 - idx * 0.7) * 0.5 * A * L;
          const w = waveAge < 1.6 ? Math.sin(waveAge * 9 - idx * 1.1) * Math.exp(-waveAge * 2.4) * 5 * A : 0;
          const slide = near * 3.2 * A * Math.sin(t * 5 - idx * 1.3) + breathe + w;
          if (p.r === "head") {
            tx = slide * 0.35;
            ty = -Math.abs(slide) * 0.2;
          } else {
            tx = slide * 0.94;
            ty = slide * 0.34;
          }
        } else if (p.r === "mane") {
          const idx = mane.indexOf(p);
          ta = Math.sin(t * 2.2 + idx * 0.9) * 2.4 * A * L + (P ? Math.max(0, 1 - d / 46) * 14 * A : 0);
        } else if (p.r === "horn") {
          const idx = horn.indexOf(p);
          const near = P ? Math.max(0, 1 - Math.hypot(P.x - 152, P.y - 68) / 34) : 0;
          const run = shimAge >= 0 && shimAge < 1.2 ? Math.max(0, 1 - Math.abs(shimAge * 9 - idx * 1.2) / 1.6) : 0;
          ts = 1 + (run * 0.42 + near * 0.16 * (0.5 + 0.5 * Math.sin(t * 9 - idx * 1.4))) * A;
          tx = run * 1.2;
          ty = -run * 0.9;
          p.glow = Math.max(p.glow, run, near * 0.5);
        } else if (p.r === "spark" || p.r === "dot") {
          const idx = sparks.indexOf(p);
          ts = 1 + Math.sin(t * (1.7 + idx * 0.37) + idx * 2.1) * 0.22 * A * L;
          ta = Math.sin(t * 0.8 + idx) * 14 * A * L;
          if (P) {
            tx = -(P.x - p.cx) * 0.045 * A;
            ty = -(P.y - p.cy) * 0.045 * A;
            if (d < 22) {
              ts += (1 - d / 22) * 0.7;
              ta += (1 - d / 22) * 70;
            }
          }
        }
        if (p.hold > t) {
          tx = p.hx;
          ty = p.hy;
          ta = p.ha;
          ts = p.hs;
          active = true;
        }
        const K = p.r === "letter" ? 190 : 150, D = p.r === "letter" ? 13 : 12;
        p.vx += ((tx - p.x) * K - p.vx * D) * dt;
        p.x += p.vx * dt;
        p.vy += ((ty - p.y) * K - p.vy * D) * dt;
        p.y += p.vy * dt;
        p.va += ((ta - p.a) * K - p.va * D) * dt;
        p.a += p.va * dt;
        p.vs += ((ts - p.s) * 210 - p.vs * 14) * dt;
        p.s += p.vs * dt;
        p.o += (p.to - p.o) * Math.min(1, dt * 9);
        p.glow *= Math.pow(0.02, dt);
        const tf = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px) rotate(" + p.a.toFixed(1) + "deg) scale(" + p.s.toFixed(3) + ")";
        if (tf !== p._t) {
          p.el.style.transform = tf;
          p._t = tf;
        }
        if (p._o !== (p._o = p.o.toFixed(2))) p.el.style.opacity = p._o;
        if (p.r === "horn") {
          const g = p.glow > 0.03 ? "brightness(" + (1 + p.glow * 0.55).toFixed(2) + ")" : "";
          if (p._g !== g) {
            p.el.style.filter = g;
            p._g = g;
          }
        }
        if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.va) + Math.abs(p.vs) * 20 > 0.25 || Math.abs(p.o - p.to) > 0.01 || p.glow > 0.03) active = true;
      }
      for (let k = S.flies.length - 1; k >= 0; k--) {
        const f = S.flies[k];
        f.life += dt;
        f.vy += 60 * dt;
        f.vx *= 0.985;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        const u = f.life / f.max;
        if (u >= 1) {
          f.el.remove();
          S.flies.splice(k, 1);
          continue;
        }
        const sc = f.s * (u < 0.15 ? u / 0.15 : 1 - Math.pow((u - 0.15) / 0.85, 2));
        f.el.style.transform = "translate(" + f.x.toFixed(2) + "px," + f.y.toFixed(2) + "px) rotate(" + f.rot.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
      }
      if (!active) {
        S.running = false;
        planShimmer();
        return;
      }
      S.raf = requestAnimationFrame(step);
    }
    function planShimmer() {
      clearTimeout(S.shimT);
      if (!hasMark || reduce || !S.seen) return;
      S.shimT = setTimeout(() => {
        S.shimmer = S.t + 1e-3;
        wake();
      }, 5500);
    }
    function wake() {
      if (!S.running && S.seen) {
        S.running = true;
        S.last = performance.now();
        S.raf = requestAnimationFrame(step);
      }
    }
    function sleep() {
      S.running = false;
      cancelAnimationFrame(S.raf);
      clearTimeout(S.shimT);
    }
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => {
      for (const e of es) {
        S.seen = e.isIntersecting;
        if (S.seen) wake();
        else sleep();
      }
    }).observe(svg);
    function intro(delay) {
      delay = delay || 0;
      parts.forEach((p) => {
        p.o = 0;
        p.to = 0;
        p.el.style.opacity = 0;
        p._o = "0.00";
        let at = 0;
        if (p.r === "letter") {
          at = 0.25 + (p.i - 1) * 0.045;
          p.y = -26;
          p.a = (p.i % 2 ? -1 : 1) * 14;
          p.s = 1.25;
        } else if (p.r === "pre") {
          at = 0.1;
          p.y = 6;
        } else if (p.r === "base") {
          at = 0 + (30 - p.i) * 0.07;
          p.y = 14;
        } else if (p.r === "col") {
          at = 0.16 + (p.i - 31) * 0.05;
          p.y = 16;
          p.s = 0.8;
        } else if (p.r === "stripe" || p.r === "head") {
          const k = stripes.indexOf(p);
          at = 0.36 + (stripes.length - 1 - k) * 0.075;
          p.x = -30;
          p.y = -11;
        } else if (p.r === "mane") {
          at = 0.86 + mane.indexOf(p) * 0.05;
          p.a = 70;
          p.s = 0.2;
        } else if (p.r === "ear" || p.r === "fore" || p.r === "eye") {
          at = 0.84;
          p.s = 0.2;
        } else if (p.r === "horn") {
          at = 0.92 + horn.indexOf(p) * 0.06;
          p.s = 0.1;
          p.x = -5;
          p.y = 4;
        } else {
          at = 1.15 + sparks.indexOf(p) * 0.08;
          p.s = 0.01;
          p.a = -120;
        }
        p.hold = S.t + delay + at;
        p.hx = p.x;
        p.hy = p.y;
        p.ha = p.a;
        p.hs = p.s;
        setTimeout(() => {
          p.to = 1;
          wake();
        }, (delay + at) * 1e3);
      });
      setTimeout(() => {
        S.shimmer = S.t;
        burst(tip.x, tip.y, 8, 0.8);
      }, (delay + 1.25) * 1e3);
      wake();
    }
    function live(o) {
      o = o || {};
      const target = o.area || svg;
      const move = (e) => {
        if (e.pointerType && e.pointerType !== "mouse") {
          if (S.ptr) leave();
          return;
        }
        const q = toSvg(e.clientX, e.clientY);
        if (q) {
          S.ptr = q;
          wake();
        }
      };
      const leave = () => {
        S.ptr = null;
        wake();
      };
      svg.addEventListener("pointercancel", leave);
      svg.addEventListener("pointerup", (e) => {
        if (e.pointerType !== "mouse") leave();
      });
      const down = (e) => {
        const q = toSvg(e.clientX, e.clientY);
        if (!q) return;
        const el = e.target.closest ? e.target.closest(".lg") : null;
        const p = el ? parts.find((z) => z.el === el) : null;
        if (p && p.r === "letter") {
          kick(p, (Math.random() - 0.5) * 60, -150, (Math.random() - 0.5) * 520);
          p.glow = 1;
          burst(p.cx, p.cy - 8, 4, 0.5);
        } else if (p && GOLD[p.r]) {
          rear(1);
        } else if (p && (p.r === "spark" || p.r === "dot")) {
          p.vs += 9;
          p.va += 900;
          burst(p.cx, p.cy, 7, 0.7);
        } else if (hasMark && Math.hypot(q.x - 124, q.y - 118) < 46) {
          rear(0.8);
        }
        if (o.onTap) o.onTap(p ? p.r : null, q);
      };
      (o.area ? window : svg).addEventListener("pointermove", move, { passive: true });
      svg.addEventListener("pointerleave", leave);
      svg.addEventListener("pointerdown", down);
      svg.style.cursor = "pointer";
      wake();
      return api;
    }
    const api = {
      svg,
      parts,
      tip,
      toSvg,
      toScreen,
      burst,
      rear,
      hit,
      intro,
      live,
      wake,
      sleep,
      point(cx, cy) {
        if (cx == null) {
          S.ptr = null;
          wake();
          return;
        }
        const q = toSvg(cx, cy);
        if (q) {
          S.ptr = q;
          wake();
        }
      },
      shimmer() {
        S.shimmer = S.t;
        S.wave = 1;
        S.waveT = S.t;
        wake();
      },
      tipScreen() {
        return toScreen(tip.x, tip.y);
      }
    };
    wake();
    return api;
  }
  window.DecaLogo = { mount, data: DATA, sparkPath: SPARK_D };
})();
