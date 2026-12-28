(function () {
  const products = window.PCONE_PRODUCTS || [];
  const money = (n) => "₱" + Number(n).toLocaleString("en-PH");
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const card = (p) =>
    `<article class="product-card"><a href="/SEO/products/${p.id}/" data-product-select="${p.id}"><div class="product-art"><img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" width="1200" height="900" loading="lazy"></div><div class="product-info"><span class="tag">${esc(p.type)}</span><h3>${esc(p.name)}</h3><p>${esc(p.short)}</p><div class="product-meta"><span><span class="sample-price">${money(p.price)}</span><span class="demo-label">Demo product</span></span><span class="card-link">View details →</span></div></div></a></article>`;
  document.querySelectorAll("[data-product-grid]").forEach((grid) => {
    const category = grid.dataset.productGrid;
    let list = products.filter((p) => !category || p.category === category);
    const filter = document.querySelector("[data-filter]"),
      sort = document.querySelector("[data-sort]");
    function render() {
      let out = list.slice();
      if (filter && filter.value)
        out = out.filter((p) => p.type === filter.value);
      if (sort && sort.value === "price-low")
        out.sort((a, b) => a.price - b.price);
      if (sort && sort.value === "price-high")
        out.sort((a, b) => b.price - a.price);
      grid.innerHTML = out.length
        ? out.map(card).join("")
        : '<p class="disclosure">No fictional samples match this filter. Choose another category option.</p>';
      grid
        .querySelectorAll("[data-product-select]")
        .forEach((a) =>
          a.addEventListener("click", () =>
            window.PCONE_track("select_item", {
              item_list_name: category || "featured",
              items: [
                {
                  item_id: a.dataset.productSelect,
                  item_name: products.find(
                    (p) => p.id === a.dataset.productSelect,
                  )?.name,
                },
              ],
            }),
          ),
        );
    }
    if (filter)
      filter.addEventListener("change", () => {
        render();
        window.PCONE_track("filter_products", {
          item_list_name: category,
          filter_type: "category",
          filter_value: filter.value || "all",
        });
      });
    if (sort) sort.addEventListener("change", render);
    render();
    window.PCONE_track("view_item_list", {
      item_list_name: category || "featured",
      items: list.map((p) => ({ item_id: p.id, item_name: p.name })),
    });
  });
  const detail = document.querySelector("[data-product-detail]");
  if (detail) {
    const id = detail.dataset.productDetail,
      p = products.find((x) => x.id === id);
    if (p) {
      detail.innerHTML = `<div class="product-large-art"><img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" width="1200" height="900"></div><div><span class="tag">${esc(p.type)}</span><h1>${esc(p.name)}</h1><p><span class="sample-price">${money(p.price)}</span><span class="demo-label">Demo product</span></p><p>${esc(p.description)}</p><h2>Sample details</h2><ul class="spec-list">${p.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul><label for="quantity">Quantity</label><div class="qty-row"><input id="quantity" type="number" min="1" max="99" value="1"><button type="button" data-add="${p.id}">Add to demo cart</button></div><p><a href="/SEO/${p.category}/">Browse more ${p.category === "desktops" ? "desktop PCs" : p.category}</a></p></div>`;
      window.PCONE_track("view_item", {
        currency: "PHP",
        value: p.price,
        items: [
          {
            item_id: p.id,
            item_name: p.name,
            item_category: p.category,
            price: p.price,
          },
        ],
      });
      detail
        .querySelector("[data-add]")
        .addEventListener("click", () =>
          add(p, Number(detail.querySelector("#quantity").value)),
        );
    } else detail.innerHTML = "<p>Sample product not found.</p>";
  }
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem("pcone_demo_cart") || "[]");
    } catch {
      return [];
    }
  }
  function save(c) {
    localStorage.setItem("pcone_demo_cart", JSON.stringify(c));
    window.PCONE_updateCartCount?.();
  }
  function add(p, q) {
    q = Math.max(1, Math.min(99, Math.floor(q || 1)));
    const c = getCart(),
      item = c.find((x) => x.id === p.id);
    if (item) item.quantity = Math.min(99, item.quantity + q);
    else c.push({ id: p.id, quantity: q });
    save(c);
    window.PCONE_track("add_to_cart", {
      currency: "PHP",
      value: p.price * q,
      items: [
        { item_id: p.id, item_name: p.name, price: p.price, quantity: q },
      ],
    });
    toast(`${p.name} added to the demo cart.`);
  }
  window.PCONE_addToCart = add;
  const cartRoot = document.querySelector("[data-cart-view]");
  if (cartRoot) {
    window.PCONE_track("view_cart");
    function draw() {
      const c = getCart(),
        valid = c
          .map((x) => ({ ...x, p: products.find((p) => p.id === x.id) }))
          .filter((x) => x.p);
      if (!valid.length) {
        cartRoot.innerHTML =
          '<div class="empty-state"><h2>Your demo cart is empty</h2><p>Add a fictional sample product to try the cart.</p><a class="button" href="/SEO/laptops/">Browse catalog</a></div>';
        return;
      }
      const total = valid.reduce((s, x) => s + x.p.price * x.quantity, 0);
      cartRoot.innerHTML = `<div class="table-scroll"><table class="cart-table"><thead><tr><th>Sample item</th><th>Sample price</th><th>Quantity</th><th>Subtotal</th><th><span class="sr-only">Remove item</span></th></tr></thead><tbody>${valid.map((x) => `<tr><td><a href="/SEO/products/${x.p.id}/"><strong>${esc(x.p.name)}</strong></a><br><small>Fictional product</small></td><td>${money(x.p.price)}</td><td><label class="sr-only" for="q-${x.p.id}">Quantity for ${esc(x.p.name)}</label><input id="q-${x.p.id}" type="number" min="1" max="99" value="${x.quantity}" data-qty="${x.p.id}"></td><td>${money(x.p.price * x.quantity)}</td><td><button class="secondary" data-remove="${x.p.id}" aria-label="Remove ${esc(x.p.name)}">Remove</button></td></tr>`).join("")}</tbody></table></div><div class="cart-total"><p>Simulated subtotal</p><strong>${money(total)}</strong><p>Demonstration only. No order or payment will be made.</p></div><div class="cart-actions"><button data-clear>Clear demo cart</button><a class="button" href="/SEO/checkout/">Continue to demo checkout</a><a class="button secondary" href="/SEO/laptops/">Continue browsing</a></div>`;
      cartRoot.querySelectorAll("[data-qty]").forEach((input) =>
        input.addEventListener("change", () => {
          const q = Math.max(1, Math.min(99, Number(input.value) || 1)),
            c = getCart(),
            item = c.find((x) => x.id === input.dataset.qty);
          if (item) item.quantity = q;
          save(c);
          draw();
          window.PCONE_track("change_cart_quantity", {
            item_id: input.dataset.qty,
            quantity: q,
          });
        }),
      );
      cartRoot.querySelectorAll("[data-remove]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const p = products.find((x) => x.id === btn.dataset.remove);
          save(getCart().filter((x) => x.id !== btn.dataset.remove));
          window.PCONE_track("remove_from_cart", {
            items: [{ item_id: p.id, item_name: p.name }],
          });
          draw();
        }),
      );
      cartRoot.querySelector("[data-clear]").addEventListener("click", () => {
        localStorage.removeItem("pcone_demo_cart");
        window.PCONE_updateCartCount?.();
        window.PCONE_track("clear_demo_cart");
        draw();
      });
    }
    draw();
  }
  const checkout = document.querySelector("[data-checkout]");
  if (checkout) {
    const c = getCart(),
      valid = c
        .map((x) => ({ ...x, p: products.find((p) => p.id === x.id) }))
        .filter((x) => x.p);
    if (!valid.length) {
      checkout.innerHTML =
        '<div class="empty-state"><h2>There are no items to review</h2><p>Your demo cart is empty.</p><a class="button" href="/SEO/laptops/">Browse fictional products</a></div>';
    } else {
      const total = valid.reduce((s, x) => s + x.p.price * x.quantity, 0);
      checkout.innerHTML = `<div class="checkout-box"><div class="disclosure"><strong>Demonstration checkout only.</strong> This screen does not accept payment, place an order, or collect personal information.</div><div class="steps"><span>1. Demo cart</span><span aria-current="step">2. Review</span><span>3. No purchase</span></div><h2>Review sample items</h2><ul>${valid.map((x) => `<li>${esc(x.p.name)} × ${x.quantity} — ${money(x.p.price * x.quantity)}</li>`).join("")}</ul><p><strong>Simulated subtotal: ${money(total)}</strong></p><p>There is no submit-order action in this demonstration.</p><a class="button secondary" href="/SEO/cart/">Return to demo cart</a></div>`;
      window.PCONE_track("begin_checkout", {
        currency: "PHP",
        value: total,
        items: valid.map((x) => ({
          item_id: x.p.id,
          item_name: x.p.name,
          price: x.p.price,
          quantity: x.quantity,
        })),
      });
    }
  }
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
      document.body.append(t);
    }
    t.textContent = msg;
    setTimeout(() => t.remove(), 2600);
  }
})();
