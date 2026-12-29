// GarageTech Moldova landing page settings
// Replace these values with your real contacts.
const SITE_CONFIG = window.GT_CONFIG || {whatsappNumber:"",phoneDisplay:"",phoneHref:"",email:"",eurToMdl:20};

const i18n = {
  ru: {
    whatsappLeadTitle: "Заявка с сайта GarageTech Moldova",
    roiPaybackMonths: "мес.",
    roiApprox: "≈",
    formFallbackName: "Не указано",
    formFallbackCity: "Не указан",
    formFallbackMessage: "Без комментария"
  },
  ro: {
    whatsappLeadTitle: "Cerere de pe site-ul GarageTech Moldova",
    roiPaybackMonths: "luni",
    roiApprox: "≈",
    formFallbackName: "Nu este indicat",
    formFallbackCity: "Nu este indicat",
    formFallbackMessage: "Fără comentariu"
  }
};

let currentLang = "ru";

const formatMdl = (value) => new Intl.NumberFormat(currentLang === "ro" ? "ro-MD" : "ru-MD", { maximumFractionDigits: 0 }).format(value) + " MDL";

function setContacts() {
  const phoneLink = document.getElementById("phoneLink");
  const mailLink = document.getElementById("mailLink");
  const whatsappQuick = document.getElementById("whatsappQuick");

  if (phoneLink) {
    phoneLink.hidden = !SITE_CONFIG.phoneHref;
    phoneLink.textContent = SITE_CONFIG.phoneDisplay;
    phoneLink.href = `tel:${SITE_CONFIG.phoneHref}`;
  }
  if (mailLink) {
    mailLink.hidden = !SITE_CONFIG.email;
    mailLink.textContent = SITE_CONFIG.email;
    mailLink.href = `mailto:${SITE_CONFIG.email}`;
  }
  if (whatsappQuick) {
    whatsappQuick.hidden = !/^373\d{8}$/.test(SITE_CONFIG.whatsappNumber);
    whatsappQuick.href = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(i18n[currentLang].whatsappLeadTitle)}`;
  }
}

function calculateRoi() {
  const carsPerDay = Number(document.getElementById("carsPerDay")?.value || 0);
  const avgTicket = Number(document.getElementById("avgTicket")?.value || 0);
  const workDays = Number(document.getElementById("workDays")?.value || 0);
  const equipmentCostEur = Number(document.getElementById("equipmentCost")?.value || 0);
  const monthlyRevenue = carsPerDay * avgTicket * workDays;
  const equipmentCostMdl = equipmentCostEur * SITE_CONFIG.eurToMdl;
  const margin = Number(document.getElementById("profitMargin")?.value || 0) / 100;
  const monthlyProfit = monthlyRevenue * margin;
  const valid = [...document.querySelectorAll("#roiForm input")].every(el => el.checkValidity());
  const payback = valid && monthlyProfit > 0 ? equipmentCostMdl / monthlyProfit : null;
  const profitEl = document.getElementById("monthlyProfit");
  if (profitEl) profitEl.textContent = valid ? formatMdl(monthlyProfit) : "—";

  const monthlyEl = document.getElementById("monthlyRevenue");
  const paybackEl = document.getElementById("payback");
  if (monthlyEl) monthlyEl.textContent = valid ? formatMdl(monthlyRevenue) : "—";
  if (paybackEl) paybackEl.textContent = payback === null ? "—" : `${i18n[currentLang].roiApprox} ${payback.toLocaleString(currentLang === "ro" ? "ro-MD" : "ru-MD", {minimumFractionDigits: 1, maximumFractionDigits: 1})} ${i18n[currentLang].roiPaybackMonths}`;
}

function initTabs() {
  const buttons = document.querySelectorAll(".tab-button");
  const panels = document.querySelectorAll(".tab-panel");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => btn.classList.remove("active"));
      panels.forEach((panel) => panel.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(`panel-${button.dataset.target}`)?.classList.add("active");
    });
  });
}

function initLeadForm() {
  const form = document.getElementById("leadForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get("name") || i18n[currentLang].formFallbackName;
    const phone = data.get("phone") || "";
    const city = data.get("city") || i18n[currentLang].formFallbackCity;
    const need = data.get("need") || "";
    const message = data.get("message") || i18n[currentLang].formFallbackMessage;

    const labels = currentLang === "ro"
      ? ["Nume", "Telefon", "Oraș", "Interes", "Comentariu"]
      : ["Имя", "Телефон", "Город", "Интерес", "Комментарий"];
    const fields = [name, phone, city, need, message];
    const lines = fields.map((value, index) => `${labels[index]}: ${value}`);
    const text = [i18n[currentLang].whatsappLeadTitle, "", ...lines].join("\n");
    const status = document.getElementById("leadStatus");
    if (!/^373\d{8}$/.test(SITE_CONFIG.whatsappNumber)) {
      if (status) status.textContent = currentLang === "ro" ? "Contactul WhatsApp nu este încă configurat. Cererea nu a fost trimisă." : "WhatsApp ещё не настроен. Заявка не отправлена.";
      return;
    }
    if (status) status.textContent = currentLang === "ro" ? "Confirmați trimiterea în WhatsApp." : "Подтвердите отправку в WhatsApp.";
    document.dispatchEvent(new Event("gt:quote-whatsapp"));
    window.open(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  });
}

function initNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    document.body.classList.toggle("nav-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(el=>el.classList.add("visible")); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((item) => observer.observe(item));
}

function initLanguageToggle() {
  const key = "garagetech-language";
  const current = document.documentElement.lang;
  const switches = [...document.querySelectorAll(".gt-switch a, a.lang-toggle")];
  const languageOf = link => link.hreflang || link.textContent.trim().toLowerCase();

  const heading = document.querySelector(".gt-hero h1[data-ru][data-ro]");
  function showHeading(language) {
    if (!heading) return;
    heading.textContent = heading.dataset[language];
    heading.lang = language;
  }

  function updateLinks() {
    for (const link of switches) {
      const url = new URL(link.href);
      url.search = location.search;
      url.hash = location.hash;
      link.href = url.href;
    }
  }

  function followPreference() {
    showHeading(current);
    let preferred;
    try {
      preferred = localStorage.getItem(key);
    } catch {
      return;
    }
    if (preferred === current || !["ru", "ro"].includes(preferred)) return;
    const link = switches.find(item => languageOf(item) === preferred);
    if (!link) return;
    updateLinks();
    showHeading(preferred);
    location.replace(link.href);
  }

  for (const link of switches) {
    link.addEventListener("click", event => {
      updateLinks();
      const language = languageOf(link);
      if (event.defaultPrevented || !["ru", "ro"].includes(language)) return;
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        showHeading(language);
      }
      try {
        localStorage.setItem(key, language);
      } catch {
        return; // The ordinary link still works with storage disabled.
      }
      if (language === current) event.preventDefault();
    });
  }
  window.addEventListener("hashchange", updateLinks);
  window.addEventListener("pageshow", followPreference);
  window.addEventListener("storage", event => {
    if (event.key === key) followPreference();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) followPreference();
  });
  updateLinks();
  followPreference();
}

function localizeCatalog(translations) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const source = node.data.trim();
    if (!Object.hasOwn(translations, source)) continue;
    if (node.parentElement.closest("script, style, textarea, [contenteditable]")) continue;
    node.data = node.data.replace(source, translations[source]);
    if (node.parentElement.lang === "ru") node.parentElement.lang = "ro";
  }
  for (const attribute of ["aria-label", "placeholder", "alt", "title"]) {
    for (const element of document.querySelectorAll(`[${attribute}]`)) {
      const source = element.getAttribute(attribute);
      if (Object.hasOwn(translations, source)) {
        element.setAttribute(attribute, translations[source]);
      }
    }
  }
  document.querySelectorAll(".hunter-brochure-intro, .hunter-brochure-gallery").forEach(section => {
    section.lang = "ro";
  });
}

function rememberPanel() {
  const buttons = [...document.querySelectorAll(".tab-button")];
  if (!buttons.length) return;
  const key = "garagetech-panel";
  try {
    const selected = sessionStorage.getItem(key);
    buttons.find(button => button.dataset.target === selected)?.click();
    for (const button of buttons) {
      button.addEventListener("click", () => {
        try { sessionStorage.setItem(key, button.dataset.target); } catch {}
      });
    }
  } catch {}
}

async function translateTechnicalDetails() {
  const main = document.querySelector(".maha-detail-main, .hunter-product-main");
  if (!main || currentLang !== "ro") return;
  const russian = /[а-яё]/i;
  const entries = new Map();
  function register(source, apply) {
    if (!source || !russian.test(source)) return;
    if (!entries.has(source)) entries.set(source, []);
    entries.get(source).push(apply);
  }

  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest("script, style, textarea, input, [contenteditable]")) continue;
    register(node.data.trim(), value => { node.data = value; });
  }
  for (const image of main.querySelectorAll("img[alt]")) {
    register(image.alt, value => { image.alt = value; });
  }
  if (!entries.size) return;
  const notice = document.createElement("p");
  notice.className = "gt-language-note";
  notice.setAttribute("role", "status");
  main.querySelector("#brochure, .maha-detail-main > section:nth-of-type(2)")?.before(notice);
  if (!notice.isConnected) main.append(notice);
  const fallback = "Unele detalii tehnice sunt disponibile în limba rusă.";
  notice.textContent = fallback;
  if (!window.Translator) return;
  const options = { sourceLanguage: "ru", targetLanguage: "ro" };
  async function translate() {
    let translator;
    try {
      notice.textContent = "Se traduc detaliile tehnice…";
      translator = await Translator.create(options);
      for (const [source, applyAll] of entries) {
        const value = await translator.translate(source);
        if (!value.trim() || russian.test(value)) continue;
        for (const apply of applyAll) apply(value);
        entries.delete(source);
      }
      if (entries.size) notice.textContent = fallback;
      else notice.remove();
    } catch {
      notice.textContent = fallback;
    } finally {
      translator?.destroy();
    }
  }
  try {
    const status = await Translator.availability(options);
    if (status === "available") await translate();
    else if (status === "downloadable" || status === "downloading") {
      const button = document.createElement("button");
      button.className = "btn btn-primary";
      button.textContent = "Descarcă pachetul de limbă și tradu detaliile";
      button.addEventListener("click", translate, { once: true });
      notice.replaceChildren(button);
    }
  } catch {
    notice.textContent = fallback;
  }
}

// The shared script follows the navigation markup on every page.
const appScriptUrl = document.currentScript.src;
initLanguageToggle();

document.addEventListener("DOMContentLoaded", () => {
  currentLang = document.documentElement.lang === "ro" ? "ro" : "ru";
  setContacts();
  initNavigation();
  initTabs();
  initLeadForm();
  initReveal();
  rememberPanel();
  if (currentLang === "ro") {
    const catalog = document.createElement("script");
    catalog.src = new URL("catalog-ro.js", appScriptUrl).href;
    catalog.onload = () => {
      document.querySelector(".gt-language-note")?.remove();
      localizeCatalog(romanianCatalog);
      translateTechnicalDetails();
    };
    document.head.append(catalog);
  }
  const params = new URLSearchParams(window.location.search);
  const requestedModel = params.get("model");
  const allowedBrands = ["Hunter", "MAHA", "MZB", "Trommelberg", "YOKISTAR"];
  const brand = params.get("brand");
  const requestedBrand = allowedBrands.includes(brand) ? brand : "Ceegos";
  const message = document.querySelector("#leadForm textarea[name='message']");
  if (requestedModel && message && !message.value) {
    const model = requestedModel.slice(0, 180).replace(new RegExp('^' + requestedBrand + '\\s+', 'i'), '');
    message.value = `${requestedBrand} — ${model}`;
  }
  if (requestedModel || allowedBrands.includes(brand)) {
    const brandOption = document.querySelector(`#leadForm option[data-brand="${requestedBrand}"]`);
    if (brandOption) brandOption.selected = true;
  }
  ["carsPerDay", "avgTicket", "workDays", "equipmentCost", "profitMargin"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", calculateRoi);
  });
  document.getElementById("roiForm")?.addEventListener("submit", e=>e.preventDefault());
  calculateRoi();
});


// Give product pages a common route from the overview to details, quote and catalogue.
function productNavigation() {
  const main = document.querySelector('.maha-detail-main, .hunter-product-main');
  if (!main) return;
  const ro = document.documentElement.lang === 'ro';
  const end = main.querySelector('.maha-detail-bottom, .hunter-product-return');
  const quote = main.querySelector('a[href*="model="][href$="#contact"]');
  if (end && quote && main.querySelectorAll('a[href*="model="][href$="#contact"]').length === 1) {
    const repeat = document.createElement('a');
    repeat.className = 'gt-quote-again';
    repeat.href = quote.href;
    repeat.textContent = ro ? 'Solicită prețul' : 'Запросить цену';
    end.classList.add('gt-product-end');
    end.append(repeat);
  }
  const intro = main.querySelector('.maha-detail-intro, .hunter-product-intro');
  if (!intro) return;
  const sections = main.querySelectorAll('.maha-detail-content > section,.hunter-product-content > div > section,.hunter-brochure-intro');
  const nav = document.createElement('nav');
  nav.className = 'gt-section-jump';
  nav.setAttribute('aria-label',ro ? 'Secțiuni produs' : 'Разделы модели');
  sections.forEach((section,i) => {
    const heading = section.querySelector('h2,h3');
    if (!heading) return;
    section.id ||= 'gt-details-'+i;
    const link = document.createElement('a');
    link.href = '#'+section.id;
    link.textContent = section.matches('.hunter-brochure-intro') ? (ro ? 'Broșură' : 'Брошюра') : heading.textContent.trim();
    nav.append(link);
  });
  if (nav.children.length) intro.after(nav);
}
window.addEventListener('load', productNavigation, { once:true });

// If a remote thumbnail is unavailable, the same product's local image remains available.
function localProductImage(image) {
  if (!(image instanceof HTMLImageElement) || !image.closest('.hunter-product-main')) return;
  if (!image.src.startsWith('https://') || new URL(image.src).origin === location.origin) return;
  const hero = document.querySelector('.xl-hero img, .hunter-product-intro img');
  if (!hero || hero === image || new URL(hero.src).origin !== location.origin) return;
  image.alt = image.closest('button') ? '' : hero.alt;
  image.src = hero.src;
  image.style.objectFit = 'contain';
}
document.addEventListener('error', event => localProductImage(event.target), true);
for (const image of document.images) {
  if (image.complete && !image.naturalWidth) localProductImage(image);
}
