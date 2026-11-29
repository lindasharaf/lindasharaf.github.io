// Linda Sharaf portfolio: small, readable behaviours.
document.documentElement.classList.remove("no-js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Nav gets a blurred background once you scroll.
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// 2. Rotating words in the hero.
const roles = ["front-end developer", "full-stack developer", "AI-assisted builder", "startup founder in the making"];
const roleEl = document.getElementById("role");
if (roleEl && !reduceMotion) {
  let i = 0;
  setInterval(() => {
    roleEl.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % roles.length;
      roleEl.textContent = roles[i];
      roleEl.classList.remove("out");
    }, 350);
  }, 2600);
}

// 3. Sections fade in as they scroll into view (once).
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("in"));
}

// 4. Hero background: a slowly drifting network of glowing nodes
//    (a nod to my wireless sensor network research).
const canvas = document.getElementById("hero-net");
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext("2d");
  let w, h, nodes, running = true;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function setup() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * DPR; canvas.height = h * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(70, (w * h) / 22000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.8,
      p: Math.random() * Math.PI * 2,
    }));
  }

  function frame(t) {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    const maxDist = 150;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxDist) {
          ctx.strokeStyle = `rgba(255, 179, 138, ${0.16 * (1 - d / maxDist)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      const glow = 0.5 + 0.5 * Math.sin(t / 900 + n.p);
      ctx.fillStyle = `rgba(255, 217, 194, ${0.35 + glow * 0.5})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + glow * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  setup();
  requestAnimationFrame(frame);
  window.addEventListener("resize", setup);

  // Pause the animation when the hero is off screen, to save battery.
  new IntersectionObserver(([entry]) => {
    const wasRunning = running;
    running = entry.isIntersecting;
    if (running && !wasRunning) requestAnimationFrame(frame);
  }).observe(canvas);
}

// 5. Contact form sends through FormSubmit without leaving the page.
//    If JavaScript is off, the form still works as a normal POST.
const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Sending...";
    statusEl.className = "form-status";
    statusEl.textContent = "";
    try {
      const response = await fetch("https://formsubmit.co/ajax/lindasharaf@hotmail.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === "false" || result.success === false) throw new Error("failed");
      form.reset();
      statusEl.classList.add("ok");
      statusEl.textContent = "Message sent. I'll reply to the email you gave.";
    } catch (error) {
      statusEl.classList.add("err");
      statusEl.innerHTML = 'The message could not be sent. Email me directly at <a href="mailto:lindasharaf@hotmail.com">lindasharaf@hotmail.com</a>.';
    } finally {
      button.disabled = false;
      button.textContent = "Send message";
    }
  });
}
