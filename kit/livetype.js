(function() {
  const fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.getElementById("lt-css")) {
    const st = document.createElement("style");
    st.id = "lt-css";
    st.textContent = ".lt-w{display:inline-block;white-space:nowrap}.lt{display:inline-block;transform-origin:50% 80%}.lt-foil .lt{background:var(--lt-foil);background-size:calc(var(--lt-w,300px) * 3) 100%;background-repeat:repeat-x;background-position:calc(-1 * var(--lt-x,0px) - var(--lt-w,300px) * 2 * var(--fx,.5) + var(--lt-sh,0px)) 0;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}";
    document.head.appendChild(st);
  }
  function mount(el, o) {
    o = Object.assign({ lift: 0.16, lean: 8, reach: 2.2, k: 190, d: 15 }, o || {});
    let L = [], raf = 0, last = 0, ptr = null, fs = 16, measured = false;
    const api = {};
    function split() {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      el.setAttribute("aria-label", text);
      el.innerHTML = text.split(" ").map((w) => '<span class="lt-w" aria-hidden="true">' + [...w].map((ch) => '<span class="lt">' + ch.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>").join("") + "</span>").join(" ");
      L = [...el.querySelectorAll(".lt")].map((e) => ({ e, y: 0, r: 0, vy: 0, vr: 0, ty: 0, tr: 0, iy: 0, o: 1, w: "" }));
      measured = false;
      measure();
    }
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    function measure() {
      if (!L.length || !el.offsetWidth) return;
      fs = parseFloat(getComputedStyle(el).fontSize) || 16;
      let x0 = 1e9, x1 = -1e9;
      L.forEach((l) => {
        const e = l.e;
        l.x = e.offsetLeft;
        l.cx = e.offsetLeft + e.offsetWidth / 2;
        l.cy = e.offsetTop + e.offsetHeight / 2;
        x0 = Math.min(x0, l.x);
        x1 = Math.max(x1, l.x + e.offsetWidth);
      });
      el.style.setProperty("--lt-w", (x1 - x0).toFixed(1) + "px");
      L.forEach((l) => {
        l.e.style.setProperty("--lt-x", (l.x - x0).toFixed(1) + "px");
      });
      measured = true;
    }
    function write(l) {
      const y = l.y + l.iy, s = Math.abs(y) < 0.05 && Math.abs(l.r) < 0.05 ? "" : "translate3d(0," + y.toFixed(2) + "px,0) rotate(" + l.r.toFixed(2) + "deg)";
      if (s !== l.w) {
        l.e.style.transform = s;
        l.w = s;
      }
    }
    function frame(now) {
      const dt = Math.min(0.033, (now - last) / 1e3 || 0.016);
      last = now;
      let busy = false;
      if (ptr) {
        const r = el.getBoundingClientRect(), R = fs * o.reach;
        L.forEach((l) => {
          const dx = ptr.x - (r.left + l.cx), dy = ptr.y - (r.top + l.cy), d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / R);
          l.ty = -o.lift * fs * f * f;
          l.tr = -Math.max(-1, Math.min(1, dx / R)) * o.lean * f;
        });
      }
      for (const l of L) {
        l.vy += ((l.ty - l.y) * o.k - l.vy * o.d) * dt;
        l.y += l.vy * dt;
        l.vr += ((l.tr - l.r) * o.k - l.vr * o.d) * dt;
        l.r += l.vr * dt;
        if (Math.abs(l.vy) > 0.01 || Math.abs(l.ty - l.y) > 0.02 || Math.abs(l.vr) > 0.01 || Math.abs(l.tr - l.r) > 0.02) busy = true;
        else {
          l.y = l.ty;
          l.r = l.tr;
          l.vy = l.vr = 0;
        }
        write(l);
      }
      raf = busy || api._intro ? requestAnimationFrame(frame) : 0;
    }
    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    api.split = split;
    api.measure = measure;
    api.live = function() {
      if (fine) {
        let pend = null, chk = 0, box = null, boxAt = 0;
        const check = () => {
          chk = 0;
          const e = pend;
          if (!e) return;
          const now = performance.now();
          if (!box || now - boxAt > 300) {
            box = el.getBoundingClientRect();
            boxAt = now;
          }
          const r = box, pad = fs * o.reach;
          const near = r.width && e.x > r.left - pad && e.x < r.right + pad && e.y > r.top - pad && e.y < r.bottom + pad;
          if (near) {
            ptr = e;
            kick();
          } else if (ptr) {
            ptr = null;
            L.forEach((l) => {
              l.ty = 0;
              l.tr = 0;
            });
            kick();
          }
        };
        addEventListener("pointermove", (e) => {
          if (e.pointerType !== "mouse") return;
          pend = { x: e.clientX, y: e.clientY };
          if (!chk) chk = requestAnimationFrame(check);
        }, { passive: true });
        document.addEventListener("pointerleave", () => {
          if (ptr) {
            ptr = null;
            L.forEach((l) => {
              l.ty = 0;
              l.tr = 0;
            });
            kick();
          }
        });
      }
      el.addEventListener("pointerdown", (e) => {
        api.hit(e.clientX, e.clientY, 1);
        if (o.onTap) o.onTap(e);
      });
      return api;
    };
    api.hit = function(x, y, force) {
      if (!measured) measure();
      const r = el.getBoundingClientRect(), R = fs * 3;
      L.forEach((l) => {
        const d = Math.hypot(x - (r.left + l.cx), y - (r.top + l.cy)), f = Math.max(0, 1 - d / R);
        l.vy -= fs * 9 * f * (force || 1);
        l.vr += (Math.random() - 0.5) * 120 * f;
      });
      kick();
    };
    api.rear = function(p) {
      p = p || 1;
      L.forEach((l, i) => setTimeout(() => {
        l.vy -= fs * 7 * p;
        l.vr += (i % 2 ? 1 : -1) * 40 * p;
        kick();
      }, i * 38));
    };
    api.shimmer = function() {
      if (!window.gsap) return;
      const w = el.getBoundingClientRect().width || 300;
      gsap.fromTo(el, { "--lt-sh": -w * 1.2 + "px" }, { "--lt-sh": w * 1.2 + "px", duration: 1.3, ease: "power2.inOut", onComplete: () => el.style.removeProperty("--lt-sh") });
    };
    api.intro = function(delay) {
      if (!measured) measure();
      if (reduce || !window.gsap) {
        L.forEach((l) => {
          l.iy = 0;
          l.e.style.opacity = "";
          write(l);
        });
        return api;
      }
      L.forEach((l) => {
        l.iy = fs * 0.55;
        l.e.style.opacity = 0;
        write(l);
      });
      api._intro = true;
      kick();
      L.forEach((l, i) => gsap.to(l, {
        iy: 0,
        duration: 0.95,
        delay: (delay || 0) + i * 0.045,
        ease: "back.out(1.7)",
        onStart() {
          gsap.to(l.e, { opacity: 1, duration: 0.45, onComplete: () => {
            l.e.style.opacity = "";
          } });
        },
        onComplete() {
          if (i === L.length - 1) {
            api._intro = false;
            measure();
          }
        }
      }));
      return api;
    };
    split();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    addEventListener("resize", () => {
      measured = false;
      requestAnimationFrame(measure);
    });
    return api;
  }
  window.LiveType = { mount };
})();
