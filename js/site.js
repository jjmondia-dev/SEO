(function () {
  const config = window.PCONE_CONFIG || {};
  const origin = (config.siteOrigin || "").replace(/\/$/, "");
  document.querySelectorAll("[data-canonical]").forEach((el) => {
    if (origin && !origin.includes("https://jjmondia-dev.github.io/SEO/"))
      el.href = origin + el.dataset.canonical;
  });
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && origin && !origin.includes("https://jjmondia-dev.github.io/SEO/"))
    canonical.href =
      origin +
      (location.pathname.endsWith("/")
        ? location.pathname
        : location.pathname + "/");
  const crumbs = document.querySelector(".crumbs");
  if (crumbs && origin && !origin.includes("https://jjmondia-dev.github.io/SEO/")) {
    const items = [...crumbs.querySelectorAll("a")].map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: a.textContent.trim(),
      item: origin + a.getAttribute("href"),
    }));
    const current = crumbs.textContent.split("/").pop().trim();
    items.push({
      "@type": "ListItem",
      position: items.length + 1,
      name: current,
      item:
        origin +
        (location.pathname.endsWith("/")
          ? location.pathname
          : location.pathname + "/"),
    });
    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items,
    });
    document.head.appendChild(schema);
  }
  const toggle = document.querySelector(".menu-toggle"),
    nav = document.querySelector(".nav");
  if (toggle && nav)
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  const count = document.querySelectorAll("[data-cart-count]");
  function updateCount() {
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem("pcone_demo_cart") || "[]");
    } catch {}
    const n = cart.reduce((s, x) => s + Number(x.quantity || 0), 0);
    count.forEach((el) => (el.textContent = String(n)));
  }
  window.PCONE_updateCartCount = updateCount;
  updateCount();
  const id = config.ga4MeasurementId || "";
  if (id && /^G-[A-Z0-9]+$/.test(id) && !id.includes("X")) {
    const s = document.createElement("script");
    s.async = true;
    s.src =
      "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      dataLayer.push(arguments);
    };
    gtag("js", new Date());
    gtag("config", id);
    window.PCONE_track = (name, params) => gtag("event", name, params || {});
  } else window.PCONE_track = () => {};
})();
