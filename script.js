// ---------- Mobile menu ----------
const header = document.querySelector(".header");
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");
const backdrop = document.querySelector(".nav-backdrop");
const isOpen = () => navLinks.classList.contains("open");

function openMenu() {
  navLinks.classList.add("open");
  document.body.classList.add("nav-open");
  menuBtn.setAttribute("aria-expanded", "true");
  menuBtn.setAttribute("aria-label", "Close menu");
}

function closeMenu({ returnFocus = false } = {}) {
  if (!isOpen()) return;
  navLinks.classList.remove("open");
  document.body.classList.remove("nav-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open menu");
  if (returnFocus) menuBtn.focus();
}

menuBtn.addEventListener("click", (e) => {
  if (isOpen()) return closeMenu();
  openMenu();
  // Opened with the keyboard: move focus into the menu
  if (e.detail === 0) navLinks.querySelector("a").focus();
});

// Close when a link is chosen, when tapping outside the menu, or on the backdrop
navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));
backdrop.addEventListener("click", () => closeMenu());
document.addEventListener("click", (e) => {
  if (isOpen() && !navLinks.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
});

// Escape closes; Tab stays inside the open menu
document.addEventListener("keydown", (e) => {
  if (!isOpen()) return;
  if (e.key === "Escape") return closeMenu({ returnFocus: true });
  if (e.key === "Tab") {
    const items = [menuBtn, ...navLinks.querySelectorAll("a")];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// Switching to the desktop layout closes the mobile menu
window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => { if (e.matches) closeMenu(); });

// Header gets a soft shadow once the page scrolls
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Highlight the nav link for the section currently in view
const navMap = new Map();
navLinks.querySelectorAll('a[href^="#"]').forEach((a) => {
  const section = document.querySelector(a.getAttribute("href"));
  if (section) navMap.set(section, a);
});
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const link = navMap.get(entry.target);
      if (entry.isIntersecting) {
        navMap.forEach((a) => a.classList.remove("active"));
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
navMap.forEach((_, section) => spy.observe(section));

// Fade-in on scroll
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));


// Keep each project's tags on a single row: shrink the text until the row fits.
function fitTags() {
  document.querySelectorAll(".tags").forEach((row) => {
    row.style.fontSize = "";
    let size = parseFloat(getComputedStyle(row).fontSize);
    while (row.scrollWidth > row.clientWidth && size > 6) {
      size -= 0.25;
      row.style.fontSize = size + "px";
    }
  });
}
fitTags();
document.fonts.ready.then(fitTags);
window.addEventListener("resize", fitTags);


// ---------- "Let's talk" ----------
// Email links open a small dialog (copy the address, or write in Gmail in a new tab)
// so visitors aren't sent out of the browser to a mail app. Without JS they stay mailto links.
const talk = document.getElementById("talk");
if (talk && typeof talk.showModal === "function") {
  const copyBtn = talk.querySelector("[data-copy]");
  const copyLabel = copyBtn.querySelector(".name");
  const close = () => talk.close();

  document.querySelectorAll("[data-talk]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const email = decodeURIComponent(link.getAttribute("href").replace(/^mailto:/, "").split("?")[0]);
      if (!email) return;
      e.preventDefault();
      talk.querySelector("[data-email]").textContent = email;
      talk.querySelector("[data-gmail]").href =
        "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email);
      talk.querySelector("[data-mailto]").href = "mailto:" + email;
      copyBtn.dataset.email = email;
      copyBtn.classList.remove("copied");
      copyLabel.textContent = "Copy email address";
      talk.showModal();
      document.body.classList.add("talk-open");
    });
  });

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const field = Object.assign(document.createElement("textarea"), { value: email });
      talk.appendChild(field); field.select(); document.execCommand("copy"); field.remove();
    }
    copyBtn.classList.add("copied");
    copyLabel.textContent = "Copied ✓";
  });

  talk.querySelector(".talk-close").addEventListener("click", close);
  talk.querySelectorAll("a.talk-opt").forEach((a) => a.addEventListener("click", close));
  // Click on the dimmed backdrop (outside the dialog box) closes it
  talk.addEventListener("click", (e) => {
    if (e.target !== talk) return;
    const r = talk.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  talk.addEventListener("close", () => document.body.classList.remove("talk-open"));
}
