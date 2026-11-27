(() => {
  "use strict";

  const ROASTERY_WA_NUMBER = "6281260004589";
  const STORAGE_KEY = "kopi_nusantara_cart_v1";

  const PRODUCTS = [
    {
      id: "gayo-honey-250",
      name: "Gayo Pantan Musara Honey",
      category: "Arabika",
      roast: "Medium",
      origin: "Aceh Gayo • 1.550 mdpl",
      notes: "Gula aren, jeruk mandarin, body seimbang",
      weight: "250g",
      price: 88000,
      image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "kintamani-washed-250",
      name: "Kintamani Full Washed",
      category: "Arabika",
      roast: "Light-Medium",
      origin: "Bali Kintamani • 1.400 mdpl",
      notes: "Jeruk nipis, bunga jeruk, aftertaste bersih",
      weight: "250g",
      price: 92000,
      image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "toraja-sapan-250",
      name: "Toraja Sapan Reserve",
      category: "Arabika",
      roast: "Medium-Dark",
      origin: "Sulawesi Selatan • 1.600 mdpl",
      notes: "Cokelat hitam, rempah hangat, tekstur kental",
      weight: "250g",
      price: 95000,
      image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "temanggung-fine-250",
      name: "Temanggung Fine Robusta",
      category: "Robusta",
      roast: "Medium-Dark",
      origin: "Jawa Tengah • 1.150 mdpl",
      notes: "Kacang panggang, karamel pahit manis, crema tebal",
      weight: "250g",
      price: 64000,
      image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "nusantara-blend-500",
      name: "Nusantara House Blend",
      category: "House Blend",
      roast: "Medium",
      origin: "Gayo Arabika &amp; Lampung Robusta",
      notes: "Cokelat susu, kacang sangrai, cocok untuk susu",
      weight: "500g",
      price: 125000,
      image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "flores-manggarai-250",
      name: "Flores Manggarai Natural",
      category: "Arabika",
      roast: "Medium",
      origin: "NTT Flores • 1.500 mdpl",
      notes: "Buah beri kering, cokelat, manis bertahan lama",
      weight: "250g",
      price: 90000,
      image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80"
    }
  ];

  const GRIND_OPTIONS = ["Whole Bean", "Giling Kasar", "Giling Sedang", "Giling Halus"];

  const state = {
    category: "Semua",
    roast: "Semua",
    search: "",
    cart: []
  };

  const els = {
    catalogGrid: document.getElementById("catalogGrid"),
    emptyCatalogState: document.getElementById("emptyCatalogState"),
    searchInput: document.getElementById("searchInput"),
    roastFilter: document.getElementById("roastFilter"),
    categoryButtons: Array.from(document.querySelectorAll(".cat-btn")),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    cartToggleBtn: document.getElementById("cartToggleBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartDrawerBackdrop: document.getElementById("cartDrawerBackdrop"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    cartBadge: document.getElementById("cartBadge"),
    cartTotalText: document.getElementById("cartTotalText"),
    checkoutForm: document.getElementById("checkoutForm"),
    customerName: document.getElementById("customerName"),
    customerAddress: document.getElementById("customerAddress"),
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    mobileMenu: document.getElementById("mobileMenu"),
    toastContainer: document.getElementById("toastContainer"),
    yearSpan: document.getElementById("yearSpan")
  };

  function decodeEntities(str) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(str, "text/html");
    return doc.documentElement.textContent || "";
  }

  function sanitizeText(input, maxLen = 160) {
    if (typeof input !== "string") return "";
    return input.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
  }

  function formatRupiah(amount) {
    const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
    return "Rp" + safeAmount.toLocaleString("id-ID");
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast-item";
    toast.setAttribute("role", "status");
    toast.textContent = sanitizeText(message, 120);
    els.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, 2800);
  }

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.id);
          if (!product) return null;
          const grind = GRIND_OPTIONS.includes(item.grind) ? item.grind : GRIND_OPTIONS[0];
          const qty = Number.isInteger(item.qty) && item.qty > 0 ? Math.min(item.qty, 99) : 1;
          return { id: product.id, grind, qty };
        })
        .filter(Boolean);
    } catch (_err) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_err) {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }
  }

  function getFilteredProducts() {
    const q = state.search.toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchCategory = state.category === "Semua" || product.category === state.category;
      const matchRoast = state.roast === "Semua" || product.roast === state.roast;
      const searchable = [
        product.name,
        product.category,
        product.roast,
        decodeEntities(product.origin),
        product.notes
      ]
        .join(" ")
        .toLowerCase();
      const matchSearch = !q || searchable.includes(q);
      return matchCategory && matchRoast && matchSearch;
    });
  }

  function createProductCard(product) {
    const article = document.createElement("article");
    article.className = "flex flex-col justify-between overflow-hidden rounded-3xl border border-[#5C6B4B]/20 bg-white/85 shadow-sm transition hover:shadow-md";

    const topWrapper = document.createElement("div");

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    img.className = "h-48 w-full object-cover";
    topWrapper.appendChild(img);

    const body = document.createElement("div");
    body.className = "p-5";

    const badgeRow = document.createElement("div");
    badgeRow.className = "flex items-center justify-between gap-2";

    const catBadge = document.createElement("span");
    catBadge.className = "rounded-full bg-[#5C6B4B]/15 px-3 py-1 text-xs font-bold text-[#5C6B4B]";
    catBadge.textContent = product.category;

    const roastBadge = document.createElement("span");
    roastBadge.className = "rounded-full bg-[#D87355]/15 px-3 py-1 text-xs font-bold text-[#D87355]";
    roastBadge.textContent = product.roast;

    badgeRow.appendChild(catBadge);
    badgeRow.appendChild(roastBadge);
    body.appendChild(badgeRow);

    const title = document.createElement("h3");
    title.className = "mt-3 font-serif text-xl font-bold text-[#262A1E]";
    title.textContent = product.name;
    body.appendChild(title);

    const origin = document.createElement("p");
    origin.className = "mt-1 text-xs font-semibold text-[#5C6B4B]";
    origin.textContent = decodeEntities(product.origin) + " • " + product.weight;
    body.appendChild(origin);

    const notes = document.createElement("p");
    notes.className = "mt-2 text-sm text-[#464D3B]";
    notes.textContent = "Notes: " + product.notes;
    body.appendChild(notes);

    const grindLabel = document.createElement("label");
    grindLabel.className = "mt-4 block text-xs font-bold uppercase tracking-wide text-[#464D3B]";
    grindLabel.textContent = "Profil Gilingan";

    const grindSelect = document.createElement("select");
    grindSelect.className = "mt-1 min-h-[42px] w-full rounded-xl border border-[#5C6B4B]/30 bg-[#F6F1E9] px-3 py-2 text-xs font-semibold text-[#262A1E] focus:border-[#D87355] focus:outline-none sm:text-sm";
    GRIND_OPTIONS.forEach((opt) => {
      const optionEl = document.createElement("option");
      optionEl.value = opt;
      optionEl.textContent = opt;
      grindSelect.appendChild(optionEl);
    });
    grindLabel.appendChild(grindSelect);
    body.appendChild(grindLabel);

    topWrapper.appendChild(body);
    article.appendChild(topWrapper);

    const footer = document.createElement("div");
    footer.className = "flex items-center justify-between gap-3 border-t border-[#5C6B4B]/15 bg-[#F6F1E9]/65 px-5 py-4";

    const priceText = document.createElement("span");
    priceText.className = "font-serif text-lg font-bold text-[#262A1E]";
    priceText.textContent = formatRupiah(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#5C6B4B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#49563B] focus:outline-none focus:ring-2 focus:ring-[#D87355] sm:text-sm";
    addBtn.textContent = "+ Keranjang";
    addBtn.addEventListener("click", () => {
      addToCart(product.id, grindSelect.value);
    });

    footer.appendChild(priceText);
    footer.appendChild(addBtn);
    article.appendChild(footer);

    return article;
  }

  function renderCatalog() {
    const items = getFilteredProducts();
    els.catalogGrid.replaceChildren();

    if (items.length === 0) {
      els.emptyCatalogState.classList.remove("hidden");
      return;
    }

    els.emptyCatalogState.classList.add("hidden");
    const fragment = document.createDocumentFragment();
    items.forEach((product) => {
      fragment.appendChild(createProductCard(product));
    });
    els.catalogGrid.appendChild(fragment);
  }

  function addToCart(productId, grind) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const validGrind = GRIND_OPTIONS.includes(grind) ? grind : GRIND_OPTIONS[0];

    const existing = state.cart.find((item) => item.id === productId && item.grind === validGrind);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      state.cart.push({ id: productId, grind: validGrind, qty: 1 });
    }

    saveCart();
    renderCart();
    showToast(product.name + " ditambahkan ke keranjang.");
  }

  function updateQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      state.cart.splice(index, 1);
    } else {
      item.qty = Math.min(99, nextQty);
    }
    saveCart();
    renderCart();
  }

  function removeCartItem(index) {
    if (index < 0 || index >= state.cart.length) return;
    state.cart.splice(index, 1);
    saveCart();
    renderCart();
  }

  function renderCart() {
    els.cartItemsContainer.replaceChildren();

    let totalQty = 0;
    let totalPrice = 0;

    if (state.cart.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "rounded-2xl border border-dashed border-[#5C6B4B]/30 bg-white/60 p-6 text-center text-sm text-[#464D3B]";
      emptyBox.textContent = "Keranjang masih kosong. Pilih biji kopi favorit Anda di katalog.";
      els.cartItemsContainer.appendChild(emptyBox);
    } else {
      state.cart.forEach((item, index) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        if (!product) return;

        const subtotal = product.price * item.qty;
        totalQty += item.qty;
        totalPrice += subtotal;

        const row = document.createElement("div");
        row.className = "rounded-2xl border border-[#5C6B4B]/20 bg-white p-3.5 shadow-2xs";

        const top = document.createElement("div");
        top.className = "flex items-start justify-between gap-2";

        const info = document.createElement("div");
        const nameEl = document.createElement("p");
        nameEl.className = "font-serif text-sm font-bold text-[#262A1E]";
        nameEl.textContent = product.name;

        const metaEl = document.createElement("p");
        metaEl.className = "text-xs text-[#464D3B]";
        metaEl.textContent = item.grind + " • " + formatRupiah(product.price) + " / pack";

        info.appendChild(nameEl);
        info.appendChild(metaEl);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "min-h-[32px] min-w-[32px] rounded-lg text-xs font-bold text-[#D87355] hover:bg-[#D87355]/10";
        removeBtn.setAttribute("aria-label", "Hapus " + product.name);
        removeBtn.textContent = "Hapus";
        removeBtn.addEventListener("click", () => removeCartItem(index));

        top.appendChild(info);
        top.appendChild(removeBtn);
        row.appendChild(top);

        const bottom = document.createElement("div");
        bottom.className = "mt-3 flex items-center justify-between";

        const qtyControls = document.createElement("div");
        qtyControls.className = "inline-flex items-center gap-2";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5C6B4B]/30 bg-[#F6F1E9] text-sm font-bold";
        minusBtn.textContent = "-";
        minusBtn.addEventListener("click", () => updateQty(index, -1));

        const qtySpan = document.createElement("span");
        qtySpan.className = "min-w-[24px] text-center text-sm font-bold";
        qtySpan.textContent = String(item.qty);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5C6B4B]/30 bg-[#F6F1E9] text-sm font-bold";
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => updateQty(index, 1));

        qtyControls.appendChild(minusBtn);
        qtyControls.appendChild(qtySpan);
        qtyControls.appendChild(plusBtn);

        const subEl = document.createElement("span");
        subEl.className = "text-sm font-bold text-[#262A1E]";
        subEl.textContent = formatRupiah(subtotal);

        bottom.appendChild(qtyControls);
        bottom.appendChild(subEl);
        row.appendChild(bottom);

        els.cartItemsContainer.appendChild(row);
      });
    }

    els.cartBadge.textContent = String(totalQty);
    els.cartTotalText.textContent = formatRupiah(totalPrice);
  }

  function openCart() {
    els.cartDrawerBackdrop.classList.remove("hidden");
    els.cartDrawer.classList.remove("translate-x-full");
  }

  function closeCart() {
    els.cartDrawer.classList.add("translate-x-full");
    els.cartDrawerBackdrop.classList.add("hidden");
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();

    if (state.cart.length === 0) {
      showToast("Tambahkan minimal satu produk sebelum checkout.");
      return;
    }

    const name = sanitizeText(els.customerName.value, 80);
    const address = sanitizeText(els.customerAddress.value, 160);

    if (name.length < 2) {
      showToast("Mohon isi nama penerima terlebih dahulu.");
      els.customerName.focus();
      return;
    }

    if (address.length < 5) {
      showToast("Mohon isi alamat atau catatan pengiriman.");
      els.customerAddress.focus();
      return;
    }

    const lines = [
      "Halo Kopi Nusantara Roastery, saya ingin memesan:",
      "Nama: " + name,
      "Alamat/Catatan: " + address,
      "",
      "Rincian Pesanan:"
    ];

    let total = 0;
    state.cart.forEach((item, idx) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      if (!product) return;
      const subtotal = product.price * item.qty;
      total += subtotal;
      lines.push(
        (idx + 1) + ". " + product.name + " (" + item.grind + ") x" + item.qty + " = " + formatRupiah(subtotal)
      );
    });

    lines.push("", "Total Estimasi: " + formatRupiah(total));

    const waUrl = "https://wa.me/" + ROASTERY_WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
    const popup = window.open(waUrl, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = waUrl;
    }
    showToast("Mengarahkan ke WhatsApp untuk konfirmasi pesanan...");
  }

  function bindEvents() {
    els.categoryButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-category") || "Semua";
        state.category = selected;
        els.categoryButtons.forEach((b) => b.classList.toggle("active", b === btn));
        renderCatalog();
      });
    });

    els.roastFilter.addEventListener("change", (e) => {
      state.roast = e.target.value || "Semua";
      renderCatalog();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.search = sanitizeText(e.target.value, 80);
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.category = "Semua";
      state.roast = "Semua";
      state.search = "";
      els.searchInput.value = "";
      els.roastFilter.value = "Semua";
      els.categoryButtons.forEach((b, i) => b.classList.toggle("active", i === 0));
      renderCatalog();
    });

    els.cartToggleBtn.addEventListener("click", openCart);
    els.closeCartBtn.addEventListener("click", closeCart);
    els.cartDrawerBackdrop.addEventListener("click", closeCart);
    els.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    els.menuToggleBtn.addEventListener("click", () => {
      const isExpanded = els.menuToggleBtn.getAttribute("aria-expanded") === "true";
      els.menuToggleBtn.setAttribute("aria-expanded", String(!isExpanded));
      els.mobileMenu.classList.toggle("hidden", isExpanded);
    });

    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        els.menuToggleBtn.setAttribute("aria-expanded", "false");
        els.mobileMenu.classList.add("hidden");
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCart();
      }
    });
  }

  function init() {
    if (els.yearSpan) {
      els.yearSpan.textContent = String(new Date().getFullYear());
    }
    state.cart = loadCart();
    bindEvents();
    renderCatalog();
    renderCart();
  }

  init();
})();
