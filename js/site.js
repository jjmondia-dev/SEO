(function () {
  const config = window.PCONE_CONFIG || {};
  const siteUrl = config.siteOrigin ? new URL(config.siteOrigin) : null;
  const siteBasePath = siteUrl ? siteUrl.pathname.replace(/\/$/, "") : "";
  const siteBase = siteUrl ? siteUrl.origin + siteBasePath : "";
  function siteHref(path) {
    const relativePath =
      siteBasePath && path.startsWith(siteBasePath)
        ? path.slice(siteBasePath.length)
        : path;
    return (
      siteBase +
      (relativePath.startsWith("/") ? relativePath : "/" + relativePath)
    );
  }
  const pagePath = location.pathname.endsWith("/")
    ? location.pathname
    : location.pathname + "/";
  document.querySelectorAll("[data-canonical]").forEach((el) => {
    if (siteBase) el.href = siteHref(el.dataset.canonical);
  });
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && siteBase) canonical.href = siteHref(pagePath);
  const crumbs = document.querySelector(".crumbs");
  if (crumbs && siteBase) {
    const items = [...crumbs.querySelectorAll("a")].map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: a.textContent.trim(),
      item: siteHref(a.getAttribute("href")),
    }));
    const current = crumbs.textContent.split("/").pop().trim();
    items.push({
      "@type": "ListItem",
      position: items.length + 1,
      name: current,
      item: siteHref(pagePath),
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
