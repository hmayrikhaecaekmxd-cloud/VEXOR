(() => {
  "use strict";
  const $$ = s => document.querySelectorAll(s);
  const config = window.VEXOR_CONFIG || {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toast = document.getElementById("toast");
  let timer;
  const say = text => {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  $$("[data-link]").forEach(el => {
    const url = config[el.dataset.link];
    if (/^https:\/\//.test(url || "")) {
      el.href = url; el.target = "_blank"; el.rel = "noopener noreferrer";
    } else {
      el.textContent = "SOON";
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-disabled", "true");
      const soon = () => say("ช่องทางนี้จะเปิดเร็ว ๆ นี้");
      el.addEventListener("click", soon);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); soon(); } });
    }
  });
  $$("[data-status]").forEach(el => {
    if (config[el.dataset.status]) { el.textContent = "ONLINE"; el.classList.add("on"); }
  });

  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add("in"); seen.unobserve(x.target); }
  }), { threshold: .1 });
  $$(".reveal").forEach(el => seen.observe(el));

  const veil = document.getElementById("veil");
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", () => {
    veil.classList.remove("go"); void veil.offsetWidth; veil.classList.add("go");
  }));

  const canvas = document.getElementById("stars"), ctx = canvas.getContext("2d");
  let dots = [], w, h;
  const size = () => {
    w = canvas.width = innerWidth; h = canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(110, w / 10) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .3, v: Math.random() * .35 + .08 }));
    draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d, i) => {
      if (!calm) d.y = d.y < 0 ? h : d.y - d.v;
      ctx.fillStyle = i % 4 ? "#8b5cff" : "#00c8ff";
      ctx.fillRect(d.x, d.y, d.r, d.r);
    });
  };
  addEventListener("resize", size);
  size();
  if (calm) return;
  const loop = () => { draw(); requestAnimationFrame(loop); };
  loop();

  const light = document.getElementById("light"), stage = document.querySelector(".stage");
  addEventListener("pointermove", e => {
    light.style.translate = `${e.clientX}px ${e.clientY}px`;
    stage.style.setProperty("--px", `${(e.clientX / innerWidth - .5) * -18}px`);
    stage.style.setProperty("--py", `${(e.clientY / innerHeight - .5) * -12}px`);
  }, { passive: true });

  if (!matchMedia("(pointer: fine)").matches) return;
  const offset = (el, e) => {
    const r = el.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5];
  };
  $$(".card").forEach(el => {
    el.addEventListener("pointermove", e => {
      const [x, y] = offset(el, e);
      el.style.setProperty("--rx", `${-y * 8}deg`);
      el.style.setProperty("--ry", `${x * 8}deg`);
    });
    el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
  });
  $$(".btn").forEach(el => {
    el.addEventListener("pointermove", e => {
      const [x, y] = offset(el, e);
      el.style.translate = `${x * 12}px ${y * 8}px`;
    });
    el.addEventListener("pointerleave", () => { el.style.translate = ""; });
  });
})();
