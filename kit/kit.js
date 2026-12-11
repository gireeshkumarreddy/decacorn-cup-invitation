(function() {
  const SPONSOR = "";
  const SPONSOR_LOGO = "assets/brand/sponsor-logo.png", SPONSOR_ALT = "Tokyu Land Corporation";
  const REGISTER = "https://decacorn-git-dev-taido-1693s-projects.vercel.app/register";
  const SITE_OF = { "1-invitation": "invitation", "3-cup": "cup", "5-pass": "pass" };
  function regHref() {
    const t = new URLSearchParams(location.search).get("t"), tq = t ? "t=" + encodeURIComponent(t) : "";
    if (window.DECA_STANDALONE) return "/register" + (tq ? "?" + tq : "");
    const m = location.pathname.match(/\/(\d-[a-z]+)\//);
    return "../register/index.html?s=" + (m && SITE_OF[m[1]] || "cup") + (tq ? "&" + tq : "");
  }
  const reg = {};
  const OPTIONS = [
    { n: 1, dir: "1-invitation", ja: "封蝋の招待状", en: "The Sealed Invitation" },
    { n: 2, dir: "2-court", ja: "センターコート", en: "Centre Court" },
    { n: 3, dir: "3-cup", ja: "ザ・カップ", en: "The Cup" },
    { n: 4, dir: "4-shibuya", ja: "渋谷の夜", en: "Shibuya Night" },
    { n: 5, dir: "5-pass", ja: "プレーヤーパス", en: "The Player Pass" }
  ];
  const T = {
    ja: {
      title: "DECACORN CUP",
      date: "2027年3月9日",
      dateShort: "2027年3月9日",
      dow: "火",
      place: "東京",
      register: "参加登録はこちら",
      presented: "PRESENTED BY",
      play: "ピックルに参加",
      watch: "観覧",
      invited: "ご招待",
      invitedLine: "Decacorn Cup へご招待いたします",
      langBtn: "EN"
    },
    en: {
      title: "DECACORN CUP",
      date: "March 9, 2027",
      dateShort: "March 9, 2027",
      dow: "TUE",
      place: "Tokyo, Japan",
      register: "REGISTER NOW",
      presented: "PRESENTED BY",
      play: "Play",
      watch: "Spectate",
      invited: "You are invited",
      invitedLine: "You are invited to the Decacorn Cup",
      langBtn: "日本語"
    }
  };
  let lang = "ja";
  try {
    lang = localStorage.getItem("deca-lang") || "ja";
  } catch (e) {
  }
  const subs = [];
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    document.querySelectorAll("[data-t]").forEach((el) => {
      const v = T[lang][el.dataset.t];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll("[data-ja]").forEach((el) => {
      el.textContent = lang === "ja" ? el.dataset.ja : el.dataset.en;
    });
    document.querySelectorAll("[data-ja-ph]").forEach((el) => {
      el.placeholder = lang === "ja" ? el.dataset.jaPh : el.dataset.enPh;
    });
    document.querySelectorAll("[data-ja-label]").forEach((el) => {
      el.setAttribute("aria-label", lang === "ja" ? el.dataset.jaLabel : el.dataset.enLabel);
    });
    document.querySelectorAll("a[data-register]").forEach((a) => {
      a.href = regHref();
      a.removeAttribute("target");
      a.removeAttribute("rel");
    });
    document.querySelectorAll("[data-sponsor]").forEach((el) => {
      if (SPONSOR_LOGO) {
        if (!el.querySelector("img")) {
          const x = el.parentNode.querySelector("img:not(.sp-logo)");
          el.innerHTML = '<i class="sp-div" aria-hidden="true"></i><img class="sp-logo" alt="' + SPONSOR_ALT + '" src="' + SPONSOR_LOGO + '">';
          const img = el.querySelector("img"), div = el.querySelector("i");
          const par = el.parentNode, lab = par.querySelector("span");
          const fit = () => {
            if (!x) return;
            const cs = getComputedStyle(x), h = x.offsetHeight || parseFloat(cs.height) || 16;
            img.style.cssText = "display:block;flex:none;max-width:none;width:auto;height:" + (h * 0.92).toFixed(1) + "px;filter:" + cs.filter + ";opacity:" + cs.opacity;
            div.style.cssText = "display:block;flex:none;width:1px;height:" + (h * 1.1).toFixed(1) + "px;margin:0 " + Math.max(8, h * 0.6).toFixed(0) + "px;background:currentColor;opacity:.45";
            el.style.cssText = "display:inline-flex;align-items:center;flex:none";
            par.style.flexWrap = "";
            par.style.rowGap = "";
            const lh = lab ? parseFloat(getComputedStyle(lab).lineHeight) || lab.offsetHeight : 0;
            const tight = par.scrollWidth > par.clientWidth + 1 || el.getBoundingClientRect().right > par.getBoundingClientRect().right + 1 || lab && lh && lab.offsetHeight > lh * 1.5;
            if (tight) {
              const pc = getComputedStyle(par), centred = pc.justifyContent === "center" || pc.textAlign === "center";
              el.style.cssText = "display:flex;align-items:center;flex:0 0 100%;width:100%;margin-top:" + Math.max(6, h * 0.45).toFixed(0) + "px;justify-content:" + (centred ? "center" : pc.justifyContent === "flex-end" || pc.textAlign === "right" ? "flex-end" : "flex-start");
              div.style.display = "none";
              par.style.flexWrap = "wrap";
            }
          };
          img.addEventListener("load", fit, { once: true });
          setTimeout(fit, 2600);
          if (x && !x.complete) x.addEventListener("load", fit, { once: true });
          fit();
          addEventListener("resize", fit);
        }
        el.hidden = false;
      } else {
        el.textContent = SPONSOR ? "& " + SPONSOR : "";
        el.hidden = !SPONSOR;
      }
    });
    subs.forEach((f) => f(lang));
  }
  function setLang(l) {
    lang = l;
    try {
      localStorage.setItem("deca-lang", l);
    } catch (e) {
    }
    apply();
  }
  function nav(current) {
    const el = document.createElement("nav");
    el.className = "opt-nav";
    el.setAttribute("aria-label", "Design options");
    el.innerHTML = '<a class="opt-home" href="../index.html" title="All five options">Options</a>' + OPTIONS.map((o) => '<a href="../' + o.dir + '/index.html"' + (o.n === current ? ' class="on" aria-current="page"' : "") + ' title="' + o.en + '">' + o.n + "</a>").join("");
    document.body.appendChild(el);
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function spring(v, o) {
    o = o || {};
    const s = {
      v,
      t: v,
      vel: 0,
      k: o.k || 170,
      d: o.d || 18,
      to(x) {
        s.t = x;
        return s;
      },
      set(x) {
        s.v = s.t = x;
        s.vel = 0;
        return s;
      },
      kick(x) {
        s.vel += x;
        return s;
      },
      tick(dt) {
        s.vel += ((s.t - s.v) * s.k - s.vel * s.d) * dt;
        s.v += s.vel * dt;
        return s.v;
      },
      idle() {
        return Math.abs(s.t - s.v) < 5e-4 && Math.abs(s.vel) < 5e-4;
      }
    };
    return s;
  }
  function sparkles(o) {
    o = o || {};
    const c = document.createElement("canvas");
    c.className = "fx-sparkles";
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:" + (o.z || 60);
    document.body.appendChild(c);
    const g = c.getContext("2d");
    let W = 0, H = 0, dpr = 1, list = [], raf = 0, last = 0;
    const colors = o.colors || ["#E4AA59", "#F6D79A", "#FFF3D6", "#C98A34"];
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      c.width = W * dpr;
      c.height = H * dpr;
    }
    size();
    addEventListener("resize", size);
    function star(x, y, r, rot) {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.24 : r;
        g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g.closePath();
      g.fill();
    }
    function loop(now) {
      const dt = Math.min(0.033, (now - last) / 1e3 || 0.016);
      last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life > p.max) {
          list.splice(i, 1);
          continue;
        }
        p.vy += p.g * dt;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const u = p.life / p.max, a = u < 0.1 ? u / 0.1 : 1 - Math.pow((u - 0.1) / 0.9, 1.6);
        g.globalAlpha = a;
        g.fillStyle = p.c;
        if (p.kind === 1) {
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.rot);
          g.scale(1, Math.cos(p.life * p.flip));
          g.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
          g.restore();
        } else star(p.x, p.y, p.r * (0.6 + 0.4 * Math.sin(p.life * 14 + p.rot)), p.rot);
      }
      g.globalAlpha = 1;
      raf = list.length ? requestAnimationFrame(loop) : 0;
    }
    function burst(x, y, n, power, opt) {
      opt = opt || {};
      power = power || 1;
      for (let i = 0; i < (n || 24); i++) {
        const a = opt.cone ? opt.cone[0] + Math.random() * opt.cone[1] : Math.random() * Math.PI * 2, sp = (80 + Math.random() * 420) * power;
        list.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 120 * power,
          g: opt.g == null ? 520 : opt.g,
          r: (opt.r || 5) * (0.5 + Math.random()),
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 9,
          life: 0,
          max: (opt.life || 1.1) * (0.6 + Math.random() * 0.8),
          c: colors[Math.random() * colors.length | 0],
          kind: opt.confetti && Math.random() < 0.6 ? 1 : 0,
          flip: 8 + Math.random() * 10
        });
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    return { burst, canvas: c };
  }
  function lightbox(src, alt, from) {
    let box = document.querySelector(".deca-lb");
    if (!box) {
      box = document.createElement("div");
      box.className = "deca-lb";
      box.innerHTML = '<img alt=""><button type="button" aria-label="Close">×</button>';
      document.body.appendChild(box);
      const close = () => {
        box.classList.remove("on");
      };
      box.addEventListener("click", close);
      addEventListener("keydown", (e) => {
        if (e.key === "Escape") close();
      });
    }
    const img = box.querySelector("img");
    img.src = src;
    img.alt = alt || "";
    if (from) {
      const r = from.getBoundingClientRect();
      box.style.setProperty("--ox", r.left + r.width / 2 + "px");
      box.style.setProperty("--oy", r.top + r.height / 2 + "px");
    }
    requestAnimationFrame(() => box.classList.add("on"));
  }
  const PHOTOS = [
    { src: "assets/real/stage.jpg", ja: "ステージ ・ 2026", en: "On stage · 2026" },
    { src: "assets/real/on-court-2026.jpg", ja: "コートにて ・ 2026", en: "On court · 2026" },
    { src: "assets/real/talk.jpg", ja: "トークセッション ・ 2026", en: "Talk session · 2026" },
    { src: "assets/real/message.jpg", ja: "ビデオメッセージ ・ 2026", en: "Video message · 2026" }
  ];
  window.Deca = {
    REGISTER,
    SPONSOR,
    OPTIONS,
    T,
    PHOTOS,
    reg,
    clamp,
    lerp,
    fine,
    reduce,
    spring,
    sparkles,
    lightbox,
    nav,
    setLang,
    get lang() {
      return lang;
    },
    t(k) {
      return T[lang][k];
    },
    onLang(f) {
      subs.push(f);
    },
    init(current) {
      apply();
      document.querySelectorAll("[data-lang-toggle]").forEach((b) => b.addEventListener("click", () => setLang(lang === "ja" ? "en" : "ja")));
      document.addEventListener("click", (e) => {
        if (e.target.closest && e.target.closest("a[data-register]")) try {
          sessionStorage.setItem("deca-reg", JSON.stringify(reg));
        } catch (_) {
        }
      }, true);
      if (current && !window.DECA_STANDALONE) nav(current);
    }
  };
})();
