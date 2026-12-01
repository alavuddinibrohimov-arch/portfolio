"use strict";

// Navigation also remains usable when JavaScript is disabled.
const menuToggle = document.querySelector("#menu-toggle");
const menuLinks = document.querySelector("#asosiy-menyu");
const navigation = document.querySelector("nav");
const phoneViewport = window.matchMedia("(max-width: 760px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function closeMenu() {
  if (!menuToggle || !menuLinks) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Menyuni ochish");
  menuLinks.classList.remove("is-open");
}

if (menuToggle && menuLinks && navigation) {
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Menyuni yopish" : "Menyuni ochish");
    menuLinks.classList.toggle("is-open", open);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      closeMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!navigation.contains(event.target)) closeMenu();
  });

  function updateMenuLayout() {
    const focusWasInMenu = menuLinks.contains(document.activeElement);
    closeMenu();
    menuToggle.hidden = !phoneViewport.matches;
    if (phoneViewport.matches && focusWasInMenu) menuToggle.focus();
  }

  phoneViewport.addEventListener("change", updateMenuLayout);
  document.documentElement.classList.add("js");
  updateMenuLayout();
}

// Close the mobile menu before measuring the sticky header's final height.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute("href");
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    closeMenu();
    const headerHeight = document.querySelector("header")?.getBoundingClientRect().height || 0;
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerHeight - 16);
    window.scrollTo({ top, behavior: reducedMotion.matches ? "auto" : "smooth" });
    if (window.location.hash !== hash) {
      try {
        window.history.pushState(null, "", hash);
      } catch {
        // Some local-file contexts restrict history; scrolling still works.
      }
    }
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
});

// Demo only: validate locally and show feedback. No message is transmitted.
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
if (contactForm && formStatus) {
  const fields = [...contactForm.querySelectorAll("input, textarea")];

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      field.setCustomValidity("");
      formStatus.hidden = true;
      formStatus.textContent = "";
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    fields.forEach((field) => {
      field.setCustomValidity(field.value.trim() ? "" : "Iltimos, bu maydonni to'ldiring.");
    });
    if (!contactForm.reportValidity()) return;

    formStatus.textContent = "Rahmat! Forma tekshirildi. Bu demo: xabar serverga yuborilmadi.";
    formStatus.hidden = false;
    const feedback = formStatus.getBoundingClientRect();
    if (feedback.bottom > window.innerHeight - 24) {
      window.scrollBy({
        top: feedback.bottom - window.innerHeight + 24,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }
  });

  // Without JavaScript the controls stay disabled, so personal data cannot
  // accidentally be submitted by the browser's default form navigation.
  contactForm.querySelector("fieldset").disabled = false;
}
