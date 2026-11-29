// Linda Sharaf portfolio: small, readable behaviours.
document.documentElement.classList.replace("no-js", "js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Nav gets a thin line under it once you scroll.
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// 2. The apricot hero tile rotates through what I do.
const roles = ["front-end developer", "full-stack developer", "AI-assisted builder", "startup founder"];
const roleEl = document.getElementById("role");
if (roleEl && !reduceMotion) {
  let i = 0;
  setInterval(() => {
    roleEl.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % roles.length;
      roleEl.textContent = roles[i];
      roleEl.classList.remove("out");
    }, 300);
  }, 2600);
}

// 3. Sections fade up once as they scroll into view.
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

// 4. Contact form sends through FormSubmit without leaving the page.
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
