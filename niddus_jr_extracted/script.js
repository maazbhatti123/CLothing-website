var STOREFRONT_CONFIG = {
  apiBase: "https://us-central1-nidu-s-junior.cloudfunctions.net",
  catalogEndpoint: "/ecommerceCatalog",
  reviewsEndpoint: "/storeReviews",
  orderEndpoint: "/createEcommerceOrder",
  storeName: "Nidus Junior",
  sourceUrl: "https://nidu-s-junior.web.app",
  whatsappNumber: "923008405081",
  shippingFee: 250,
  freeDeliveryThreshold: 3000
};

var FALLBACK_CATALOG = { boys: [], girls: [] };

var runtimeCatalog = { boys: FALLBACK_CATALOG.boys.slice(), girls: FALLBACK_CATALOG.girls.slice() };
var runtimeCatalogReady = false;
var catalogFetchStarted = false;
var catalogProductMap = {};
var activeCatalogItems = [];
var storefrontFirestoreCatalogPromise = null;
var storefrontFirestoreSdkPromise = null;

function getStorefrontFirestoreSdk() {
  if (storefrontFirestoreSdkPromise) return storefrontFirestoreSdkPromise;
  var firebaseConfig = { apiKey: "AIzaSyBLpcwzqpMurq4y1xMvKoLiG_mDSDJLVzY", authDomain: "nidu-s-junior.firebaseapp.com", projectId: "nidu-s-junior", appId: "1:186709770660:web:be9403549cae4dd5ec8131" };
  storefrontFirestoreSdkPromise = Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
  ]).then(function (modules) {
    var firebaseApp = modules[0]; var firestore = modules[1];
    var app = firebaseApp.initializeApp(firebaseConfig, "nidus-junior-storefront");
    return { firestore: firestore, database: firestore.getFirestore(app) };
  }).then(function (snapshot) {
    return snapshot;
  });
  return storefrontFirestoreSdkPromise;
}

function fetchStorefrontFirestoreCatalog() {
  if (storefrontFirestoreCatalogPromise) return storefrontFirestoreCatalogPromise;
  storefrontFirestoreCatalogPromise = getStorefrontFirestoreSdk().then(function (sdk) {
    return sdk.firestore.getDocs(sdk.firestore.query(sdk.firestore.collection(sdk.database, "products"), sdk.firestore.where("showOnStore", "==", true)));
  }).then(function (snapshot) { return snapshot.docs.map(function (doc) { return Object.assign({ id: doc.id }, doc.data()); }); });
  return storefrontFirestoreCatalogPromise;
}

/* The supplied Nidus Junior artwork is deliberately used as the visible brand logo.
   The compact N icon is only used where browsers require a square tab icon. */
function applyNidusJuniorBrandIdentity() {
  document.querySelectorAll(".logo").forEach(function (item) {
    item.innerHTML = '<img class="brand-logo" src="assets/nidus-junior-dark-header.png" alt="Nidus Junior">';
  });
  document.querySelectorAll(".foot-logo").forEach(function (item) {
    item.textContent = "Nidus Junior";
  });
  var favicon = document.querySelector('link[rel="icon"]') || document.createElement("link");
  favicon.rel = "icon";
  favicon.type = "image/svg+xml";
  favicon.href = "assets/nidus-favicon.svg";
  if (!favicon.parentNode) document.head.appendChild(favicon);
}

document.addEventListener("DOMContentLoaded", function () {
  applyStoreInformation();
  applyUniversalFooter();
  applyNidusJuniorBrandIdentity();
  initSideDrawer();
  initProductSearch();
  initHomeSections();
  initCatalogPage();
  initProductPage();
  initCart();
  initContactForm();
  initCheckoutPage();
  initNewsletterForm();
});

function applyUniversalFooter() {
  document.querySelectorAll("footer.site:not(.homepage-footer)").forEach(function (footer) {
    footer.classList.add("universal-footer");
    footer.innerHTML =
      '<div class="wrap">' +
        '<p class="foot-logo">Nidu\'s Junior</p>' +
        '<div class="footer-contact-lines">' +
          '<p>J2 Khalid Plaza, Kareem Block, Allama Iqbal Town, Lahore</p>' +
          '<a href="mailto:nidusjunior7@gmail.com">nidusjunior7@gmail.com</a>' +
          '<a href="https://wa.me/923008405081">+92 300 8405081 · WhatsApp</a>' +
          '<p>Mon–Sat: 1pm–9pm · Sun: 3pm–9pm</p>' +
          '<p>Delivery across Pakistan · Rs. 250 · Free above Rs. 3,000</p>' +
        '</div>' +
        '<div class="foot-bottom"><span>© 2026 NIDUS JUNIOR · ALL RIGHTS RESERVED</span></div>' +
      '</div>';
  });
}

function applyStoreInformation() {
  document.querySelectorAll(".logo").forEach(function (item) { item.innerHTML = '<img class="brand-logo" src="assets/nidus-junior-logo.png" alt="Nidu’s Junior">'; });
  var favicon = document.querySelector('link[rel="icon"]') || document.createElement("link");
  favicon.rel = "icon";
  favicon.href = "assets/nidus-junior-logo.png";
  if (!favicon.parentNode) document.head.appendChild(favicon);
  document.querySelectorAll(".foot-logo").forEach(function (item) { item.textContent = "Nidu's Junior"; });
  document.querySelectorAll(".foot-grid p").forEach(function (item) {
    var text = item.textContent;
    if (text.indexOf("A kids-only clothing shop") === 0) item.textContent = "Kids clothing for boys and girls, newborn to 12 years.";
    if (text.indexOf("Kareem Market") >= 0) item.textContent = "J2 Khalid Plaza, Kareem Block, Allama Iqbal Town, Lahore";
    if (text.indexOf("Mon") === 0) item.textContent = "Mon–Sat: 1pm–9pm · Sun: 3pm–9pm";
    if (text.indexOf("WhatsApp:") === 0) item.textContent = "WhatsApp: +92 300 8405081";
  });
  document.querySelectorAll(".map-line").forEach(function (item) {
    var label = item.querySelector(".k"); var value = item.querySelectorAll("span")[1];
    if (!label || !value) return;
    if (label.textContent === "ADDRESS") value.textContent = "J2 Khalid Plaza, Kareem Block, Allama Iqbal Town, Lahore";
    if (label.textContent === "HOURS") value.textContent = "Mon–Sat: 1pm–9pm · Sun: 3pm–9pm";
    if (label.textContent === "WHATSAPP") value.textContent = "+92 300 8405081";
  });
  document.querySelectorAll(".info-item").forEach(function (item) {
    var title = item.querySelector("h5"); var text = item.querySelector("p"); if (!title || !text) return;
    if (title.textContent.indexOf("exchange") >= 0) { title.textContent = "7-day returns & exchange"; text.textContent = "Available within 7 days for genuine product issues."; }
    if (title.textContent.indexOf("Lahore delivery") >= 0) { title.textContent = "Pakistan-wide delivery"; text.textContent = "Delivery across Pakistan for Rs. 250."; }
  });
}

function initProductSearch() {
  var triggers = document.querySelectorAll("[data-search-trigger]");
  if (!triggers.length) return;
  ensureSearchModal();
  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      document.getElementById("searchModal").classList.add("open");
      document.body.classList.add("modal-open");
      document.getElementById("productSearchInput").focus();
    });
  });
}

function ensureSearchModal() {
  if (document.getElementById("searchModal")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="search-modal" id="searchModal"><div class="search-backdrop" data-search-close></div><section class="search-panel" role="dialog" aria-modal="true" aria-label="Search products"><button class="search-close" type="button" data-search-close aria-label="Close search">&times;</button><label class="search-label" for="productSearchInput">Find clothing</label><input id="productSearchInput" type="search" placeholder="Try jacket, frock, kurta or jeans" autocomplete="off"><div id="searchResults" class="search-results"><p>Type to search boys and girls collections.</p></div></section></div>`);
  document.querySelectorAll("[data-search-close]").forEach(function (button) { button.addEventListener("click", closeProductSearch); });
  document.getElementById("productSearchInput").addEventListener("input", function (event) { renderSearchResults(event.target.value); });
}

function closeProductSearch() {
  var modal = document.getElementById("searchModal");
  if (!modal) return;
  modal.classList.remove("open");
  document.body.classList.remove("modal-open");
}

function renderSearchResults(term) {
  var resultBox = document.getElementById("searchResults");
  var query = String(term || "").trim().toLowerCase();
  if (!query) { resultBox.innerHTML = "<p>Type to search boys and girls collections.</p>"; return; }
  fetchRemoteCatalog().then(function (catalog) {
    var items = catalog.boys.concat(catalog.girls).filter(function (item) {
      return [item.name, item.type, item.ageGroup, item.gender, item.colors].join(" ").toLowerCase().indexOf(query) !== -1;
    }).slice(0, 8);
    if (!items.length) { resultBox.innerHTML = "<p>No products found. Try another clothing type or size.</p>"; return; }
    resultBox.innerHTML = items.map(function (item) {
      var page = item.gender === "girls" ? "girls.html" : "boys.html";
      return '<a class="search-result" href="' + page + '#type=' + encodeURIComponent(item.type) + '"><span>' + item.name + '<small>' + item.gender + ' · ' + item.type + ' · ' + item.ageGroup + '</small></span><b>Rs. ' + item.price.toLocaleString() + '</b></a>';
    }).join("");
  });
}

function initNewsletterForm() {
  var form = document.getElementById("newsletterForm");
  if (!form) return;
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var phone = document.getElementById("newsletterPhone").value.trim();
    var message = document.getElementById("newsletterMessage");
    if (phone.length < 10) { message.textContent = "Please enter a valid WhatsApp number."; return; }
    localStorage.setItem("nidus_newsletter_phone", phone);
    message.textContent = "You are on the new-stock list — welcome!";
    form.reset();
  });
}

/* ---------------- Config & API ---------------- */

function getConfig() {
  var override = localStorage.getItem("nidus_api_base");
  if (override) {
    return Object.assign({}, STOREFRONT_CONFIG, { apiBase: override.replace(/\/+$/, "") });
  }
  return STOREFRONT_CONFIG;
}

function buildApiUrl(pathname) {
  var config = getConfig();
  return config.apiBase.replace(/\/+$/, "") + pathname;
}

function fetchRemoteCatalog() {
  if (catalogFetchStarted) return Promise.resolve(runtimeCatalog);
  catalogFetchStarted = true;

  // The storefront must remain usable when Firestore is slow, offline, or
  // temporarily blocked. A small timeout lets the built-in catalogue render
  // instead of leaving product and collection pages on a loading message.
  var catalogTimeout = new Promise(function (_, reject) {
    window.setTimeout(function () {
      reject(new Error("Store catalogue request timed out"));
    }, 4500);
  });

  return Promise.race([fetchStorefrontFirestoreCatalog(), catalogTimeout])
    .then(function (products) {
      var normalized = products.map(normalizeRemoteProduct).filter(Boolean);
      var byGender = splitCatalogByGender(normalized);
      if (byGender.boys.length > 0 || byGender.girls.length > 0) {
        runtimeCatalog = byGender;
        runtimeCatalogReady = true;
      }
      return runtimeCatalog;
    })
    .catch(function (error) {
      console.warn("Using fallback catalog because Firestore catalog failed:", error);
      runtimeCatalogReady = false;
      return runtimeCatalog;
    });
}

function normalizeRemoteProduct(product, index) {
  if (!product) return null;
  var sellingPrice = Number(product.sellingPrice ?? product.price ?? 0);
  if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) return null;

  var name = String(product.name || product.productName || "Product").trim();
  var category = String(product.category || "").trim();
  var lowerName = name.toLowerCase();
  var lowerCategory = category.toLowerCase();
  var gender = inferGender(product, lowerName, lowerCategory);
  var type = inferType(product, category, lowerName);
  var collection = inferCollection(product, lowerName);
  var quantity = Number(product.quantity ?? 0);
  var inStock = quantity > 0;
  var bestSelling = Boolean(product.bestSelling || product.isBestSelling || Number(product.salesCount || 0) > 20);
  var sizes = normalizeSizes(product.sizes || product.availableSizes || product.size || "");

  return {
    id: String(product.id || product.productId || product.productDocId || ("remote-" + index)),
    docId: String(product.id || product.productDocId || ""),
    productId: String(product.productId || product.id || ""),
    sku: String(product.sku || ""),
    gender: gender,
    name: name,
    ageGroup: inferAgeGroup(product, lowerName, lowerCategory),
    type: type,
    price: sellingPrice,
    oldPrice: Number(product.oldPrice ?? product.originalPrice ?? 0) || null,
    rating: Number(product.rating || 4),
    reviews: Number(product.reviewsCount || product.reviews || 10),
    media: String(product.imageUrl || product.photoUrl || product.image || inferMediaByGender(gender)),
    images: Array.isArray(product.images) ? product.images.filter(Boolean) : [],
    collection: collection,
    bestSelling: bestSelling,
    inStock: inStock,
    quantity: quantity,
    sizes: sizes,
    fabric: String(product.fabric || "Premium blended fabric"),
    colors: String(product.colours || product.colors || "Multiple options"),
    fit: String(product.fit || "Regular fit"),
    careInstructions: String(product.careInstructions || ""),
    stockBySize: product.stockBySize && typeof product.stockBySize === "object" ? product.stockBySize : {},
    description: String(product.description || "")
  };
}

function splitCatalogByGender(items) {
  var boys = [];
  var girls = [];

  items.forEach(function (item) {
    if (item.gender === "girls") girls.push(item);
    else if (item.gender === "boys") boys.push(item);
  });

  if (boys.length === 0) boys = FALLBACK_CATALOG.boys.slice();
  if (girls.length === 0) girls = FALLBACK_CATALOG.girls.slice();

  return { boys: boys, girls: girls };
}

function inferGender(product, lowerName, lowerCategory) {
  var explicitGender = String(product.gender || product.targetGender || "").toLowerCase();
  if (explicitGender.indexOf("girl") >= 0 || explicitGender === "female") return "girls";
  if (explicitGender.indexOf("boy") >= 0 || explicitGender === "male") return "boys";

  if (lowerCategory.indexOf("girls") >= 0 || lowerCategory.indexOf("girl") >= 0 || lowerName.indexOf("girl") >= 0) return "girls";
  if (lowerCategory.indexOf("boys") >= 0 || lowerCategory.indexOf("boy") >= 0 || lowerName.indexOf("boy") >= 0) return "boys";

  if (lowerName.indexOf("frock") >= 0 || lowerName.indexOf("dress") >= 0 || lowerName.indexOf("lehnga") >= 0) return "girls";
  return "boys";
}

function inferAgeGroup(product, lowerName, lowerCategory) {
  var explicit = String(product.ageGroup || product.age || product.ageRange || "").trim();
  if (explicit) return explicit;

  if (lowerName.indexOf("newborn") >= 0 || lowerCategory.indexOf("newborn") >= 0) return "0-2Y";
  if (lowerName.indexOf("toddler") >= 0 || lowerCategory.indexOf("toddler") >= 0) return "0-2Y";
  if (lowerName.indexOf("junior") >= 0) return "7-10Y";

  return "3-10Y";
}

function inferType(product, category, lowerName) {
  if (category) return category;
  if (lowerName.indexOf("jacket") >= 0) return "Jackets";
  if (lowerName.indexOf("kurta") >= 0) return "Eastern Wear";
  if (lowerName.indexOf("frock") >= 0) return "Frocks";
  if (lowerName.indexOf("dress") >= 0) return "Dresses";
  if (lowerName.indexOf("shirt") >= 0 || lowerName.indexOf("tee") >= 0) return "Shirts";
  if (lowerName.indexOf("sweater") >= 0 || lowerName.indexOf("cardigan") >= 0) return "Winter Wear";
  if (lowerName.indexOf("jean") >= 0) return "Jeans";
  return "Casual Wear";
}

function inferCollection(product, lowerName) {
  var explicit = String(product.collection || "").toLowerCase();
  if (explicit === "new" || explicit === "sale" || explicit === "regular") return explicit;
  if (Number(product.oldPrice || product.originalPrice || 0) > Number(product.sellingPrice || product.price || 0)) return "sale";
  if (lowerName.indexOf("new") >= 0) return "new";
  return "regular";
}

function inferMediaByGender(gender) {
  return gender === "girls" ? "var(--girls)" : "var(--boys)";
}

function normalizeSizes(value) {
  if (Array.isArray(value)) {
    var list = value.map(function (item) { return String(item).trim(); }).filter(Boolean);
    if (list.length > 0) return list;
  }
  var asText = String(value || "").trim();
  if (!asText) return ["2Y", "4Y", "6Y", "8Y"];
  return asText.split(",").map(function (item) { return item.trim(); }).filter(Boolean);
}

/* ---------------- UI: Side Drawer ---------------- */

function initSideDrawer() {
  var toggle = document.getElementById("menuToggle");
  if (!toggle) return;
  injectSideDrawerMarkup();
  toggle.addEventListener("click", openSideDrawer);
}

function injectSideDrawerMarkup() {
  if (document.getElementById("sideDrawer")) return;

  var markup =
    '<div class="drawer-overlay" id="drawerOverlay"></div>' +
    '<aside class="side-drawer" id="sideDrawer" aria-hidden="true">' +
      '<div class="drawer-head">' +
        "<h3>Browse Collections</h3>" +
        '<button class="drawer-close" id="drawerClose" aria-label="Close menu">✕</button>' +
      "</div>" +
      '<nav class="drawer-nav">' +
        '<a href="index.html">Home</a>' +
        '<a href="boys.html">Boys Collection</a>' +
        '<a href="girls.html">Girls Collection</a>' +
        '<a href="new-arrivals.html">New Arrivals</a>' +
        '<a href="sale.html">Sale</a>' +
        '<a href="contact.html">Visit and Contact</a>' +
      "</nav>" +
    "</aside>";

  document.body.insertAdjacentHTML("beforeend", markup);

  document.getElementById("drawerOverlay").addEventListener("click", closeSideDrawer);
  document.getElementById("drawerClose").addEventListener("click", closeSideDrawer);

  document.querySelectorAll(".drawer-nav a").forEach(function (link) {
    link.addEventListener("click", closeSideDrawer);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeSideDrawer();
      closeProductDetail();
      closeProductSearch();
    }
  });
}

function openSideDrawer() {
  var drawer = document.getElementById("sideDrawer");
  var overlay = document.getElementById("drawerOverlay");
  if (!drawer || !overlay) return;
  drawer.classList.add("open");
  overlay.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
}

function closeSideDrawer() {
  var drawer = document.getElementById("sideDrawer");
  var overlay = document.getElementById("drawerOverlay");
  if (!drawer || !overlay) return;
  drawer.classList.remove("open");
  overlay.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
}

/* ---------------- UI: Home Sections ---------------- */

function initHomeSections() {
  if (!document.querySelector(".split-hero")) return;

  fetchRemoteCatalog().then(function (catalog) {
    var allProducts = catalog.boys.concat(catalog.girls);
    var newItems = allProducts.filter(function (item) { return item.collection === "new"; }).slice(0, 4);
    var saleItems = allProducts.filter(function (item) { return item.collection === "sale"; }).slice(0, 4);

    renderHomeGrid(document.querySelector("#new .prod-grid"), newItems, "New arrivals will appear here as soon as the shop adds them.");
    renderHomeGrid(document.querySelector("#sale .prod-grid"), saleItems, "Sale items will appear here when the shop marks products as On sale.");
  });
}

function renderHomeGrid(grid, items, emptyMessage) {
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = '<div class="catalog-empty">' + (emptyMessage || "Products will appear here soon.") + "</div>";
    return;
  }
  var html = items.map(function (item) {
    var flag = item.collection === "sale" ? '<span class="flag sale">SALE</span>' : '<span class="flag new">NEW</span>';
    var oldPrice = item.oldPrice ? '<span class="price-was">' + item.oldPrice.toLocaleString() + "</span>" : "";
    var page = item.gender === "girls" ? "girls.html" : "boys.html";
    var addDisabled = item.inStock ? "" : "disabled";
    var addLabel = item.inStock ? "Add to Cart" : "Unavailable";
    return (
      '<div class="prod-card">' +
        '<div class="prod-media" style="' + productMediaStyle(item.media) + ' color:#fff;">' + flag + "</div>" +
        '<div class="prod-info">' +
          '<p class="cat">' + item.gender.toUpperCase() + " · " + item.type + "</p>" +
          "<h4>" + item.name + "</h4>" +
          '<div class="price-row"><span class="price-now">Rs. ' + item.price.toLocaleString() + "</span>" + oldPrice + "</div>" +
          '<div class="rating">' + toStars(item.rating) + " (" + item.reviews + ")</div>" +
          '<div class="card-actions">' +
            '<a class="view-detail-btn" href="' + page + "#type=" + encodeURIComponent(item.type) + '">View in Collection</a>' +
            '<button type="button" class="add-cart-btn" data-add-id="' + item.id + '" data-add-doc-id="' + item.docId + '" data-add-product-id="' + item.productId + '" data-add-sku="' + (item.sku || "") + '" data-add-media="' + item.media + '" data-add-name="' + item.name + '" data-add-price="' + item.price + '" ' + addDisabled + '><span class="cart-ico">🛒</span><span class="cart-btn-label">' + addLabel + "</span></button>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  });

  grid.innerHTML = html.join("");
  bindAddToCartButtons(document);
}

function sanitizeDisplayName(name) {
  return String(name || "").split(" ").slice(0, 2).join("<br/>");
}

function productMediaStyle(media) {
  var value = String(media || "var(--cream)").replace(/["<>]/g, "");
  if (/^(https?:\/\/|assets\/|\.\/assets\/|\/)/i.test(value)) {
    return "background-image:linear-gradient(rgba(25,35,40,.12), rgba(25,35,40,.28)),url('" + value.replace(/'/g, "%27") + "');background-size:cover;background-position:center;";
  }
  return "background:" + value + ";";
}

/* ---------------- UI: Catalog Pages ---------------- */

function initCatalogPage() {
  var pageName = document.body.getAttribute("data-catalog-page");
  if (!pageName || (!runtimeCatalog[pageName] && pageName !== "sale" && pageName !== "new")) return;

  fetchRemoteCatalog().then(function (catalog) {
    activeCatalogItems = (pageName === "sale" || pageName === "new") ? catalog.boys.concat(catalog.girls).filter(function (item) { return item.collection === pageName; }) : catalog[pageName].slice();
    catalogProductMap = {};
    activeCatalogItems.forEach(function (product) {
      catalogProductMap[product.id] = product;
    });

    setupCatalogFilters(activeCatalogItems);
  });
}

function setupCatalogFilters(items) {
  var ageFilters = document.getElementById("ageFilters");
  var typeFilters = document.getElementById("typeFilters");
  var sizeFilter = document.getElementById("sizeFilter");
  var priceFilter = document.getElementById("priceFilter");
  var collectionFilter = document.getElementById("collectionFilter");
  var availabilityFilter = document.getElementById("availabilityFilter");
  var sortFilter = document.getElementById("sortFilter");
  var catalogGrid = document.getElementById("catalogGrid");

  if (!ageFilters || !typeFilters || !sizeFilter || !priceFilter || !collectionFilter || !availabilityFilter || !sortFilter || !catalogGrid) {
    return;
  }

  var state = {
    age: "all",
    type: "all",
    size: "all",
    price: "all",
    collection: (document.body.getAttribute("data-catalog-page") === "sale" || document.body.getAttribute("data-catalog-page") === "new") ? document.body.getAttribute("data-catalog-page") : "all",
    availability: "all",
    sort: "newest"
  };

  // Fixed age bands let parents choose a useful age (for example 3-4 years),
  // even when products are stored with a wider range such as "3-10Y".
  var ages = getAvailableAgeBands(items);
  var types = uniqueByKey(items, "type");

  readHashFilter(state, types, ages);

  renderFilterChips(ageFilters, "Age", ages, state.age, function (value) {
    state.age = value;
    applyCatalogFilters(state);
  });

  renderFilterChips(typeFilters, "Type", types, state.type, function (value) {
    state.type = value;
    applyCatalogFilters(state);
  });

  uniqueSizes(items).forEach(function (size) {
    var option = document.createElement("option");
    option.value = size;
    option.textContent = size;
    sizeFilter.appendChild(option);
  });
  sizeFilter.value = state.size;
  sizeFilter.addEventListener("change", function () {
    state.size = sizeFilter.value;
    applyCatalogFilters(state);
  });

  priceFilter.addEventListener("change", function () {
    state.price = priceFilter.value;
    applyCatalogFilters(state);
  });

  collectionFilter.addEventListener("change", function () {
    state.collection = collectionFilter.value;
    applyCatalogFilters(state);
  });

  availabilityFilter.addEventListener("change", function () {
    state.availability = availabilityFilter.value;
    applyCatalogFilters(state);
  });

  sortFilter.addEventListener("change", function () {
    state.sort = sortFilter.value;
    applyCatalogFilters(state);
  });

  applyCatalogFilters(state);
}

function readHashFilter(state, typeOptions, ageOptions) {
  var hash = (window.location.hash || "").replace(/^#/, "");
  if (!hash) return;
  var params = new URLSearchParams(hash);
  var targetType = params.get("type");
  var targetAge = params.get("age");
  var targetSize = params.get("size");
  if (targetType && typeOptions.indexOf(targetType) !== -1) state.type = targetType;
  if (targetAge && ageOptions.indexOf(targetAge) !== -1) state.age = targetAge;
  if (targetSize) state.size = targetSize;
}

function getAvailableAgeBands(items) {
  var bands = ["0-2", "3-4", "5-6", "7-8", "9-10", "11-12", "13-14"];
  return bands.filter(function (band) {
    return items.some(function (item) { return ageBandMatches(item.ageGroup, band); });
  });

  collectionFilter.value = state.collection;
}

function ageBandMatches(productRange, selectedBand) {
  if (!selectedBand || selectedBand === "all") return true;
  var values = String(productRange || "").match(/\d+/g) || [];
  var selected = String(selectedBand).match(/\d+/g) || [];
  if (values.length === 0 || selected.length === 0) return false;
  var min = Number(values[0]);
  var max = Number(values.length > 1 ? values[1] : values[0]);
  var selectedMin = Number(selected[0]);
  var selectedMax = Number(selected.length > 1 ? selected[1] : selected[0]);
  return min <= selectedMax && max >= selectedMin;
}

function uniqueSizes(items) {
  var seen = {};
  items.forEach(function (item) {
    (item.sizes || []).forEach(function (size) { seen[String(size)] = true; });
  });
  return Object.keys(seen).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
}

function uniqueByKey(items, key) {
  var seen = {};
  var output = [];
  items.forEach(function (item) {
    var value = item[key];
    if (!value) return;
    if (!seen[value]) {
      seen[value] = true;
      output.push(value);
    }
  });
  return output;
}

function renderFilterChips(container, label, options, activeValue, onChange) {
  container.innerHTML = "";

  var groupLabel = document.createElement("p");
  groupLabel.className = "chip-label";
  groupLabel.textContent = label;
  container.appendChild(groupLabel);

  container.appendChild(createFilterChip("All", "all", activeValue === "all", onChange));

  options.forEach(function (option) {
    container.appendChild(createFilterChip(option, option, activeValue === option, onChange));
  });
}

function createFilterChip(text, value, active, onChange) {
  var button = document.createElement("button");
  button.type = "button";
  button.className = "filter-chip" + (active ? " active" : "");
  button.textContent = text;
  button.addEventListener("click", function () {
    button.parentElement.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.classList.remove("active");
    });
    button.classList.add("active");
    onChange(value);
  });
  return button;
}

function applyCatalogFilters(state) {
  var filtered = activeCatalogItems.filter(function (item) {
    if (!ageBandMatches(item.ageGroup, state.age)) return false;
    if (state.type !== "all" && item.type !== state.type) return false;
    if (state.size !== "all" && (item.sizes || []).indexOf(state.size) === -1) return false;
    if (state.collection !== "all") {
      if (state.collection === "bestseller" && !item.bestSelling) return false;
      if (state.collection !== "bestseller" && item.collection !== state.collection) return false;
    }
    if (state.availability === "in-stock" && !item.inStock) return false;
    if (state.price !== "all") {
      var parts = state.price.split("-");
      var min = Number(parts[0]);
      var max = Number(parts[1]);
      if (item.price < min || item.price > max) return false;
    }
    return true;
  });

  filtered.sort(function (a, b) {
    if (state.sort === "price-low") return a.price - b.price;
    if (state.sort === "price-high") return b.price - a.price;
    if (state.sort === "best-selling") return Number(b.bestSelling) - Number(a.bestSelling) || b.reviews - a.reviews;
    if (state.sort === "top-rated") return b.rating - a.rating || b.reviews - a.reviews;
    return Number(b.collection === "new") - Number(a.collection === "new");
  });

  renderCatalogProducts(filtered);
  var countElement = document.getElementById("catalogCount");
  if (countElement) countElement.textContent = filtered.length + " products found";
}

function renderCatalogProducts(items) {
  var grid = document.getElementById("catalogGrid");
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = '<div class="catalog-empty">No products match this filter. Try changing age, type, or availability.</div>';
    return;
  }

  var cards = items.map(function (item) {
    var flag = "";
    if (item.collection === "new") flag = '<span class="flag new">NEW</span>';
    if (item.collection === "sale") flag = '<span class="flag sale">SALE</span>';
    var oldPrice = item.oldPrice ? '<span class="price-was">' + item.oldPrice.toLocaleString() + "</span>" : "";
    var stockTag = item.inStock ? '<span class="stock-tag in-stock">In Stock</span>' : '<span class="stock-tag out-stock">Out of Stock</span>';
    var addDisabled = item.inStock ? "" : "disabled";
    var addLabel = item.inStock ? "Add to Cart" : "Unavailable";

    return (
      '<div class="prod-card">' +
        '<div class="prod-media" style="' + productMediaStyle(item.media) + ' color:#fff;">' + flag + "</div>" +
        '<div class="prod-info">' +
          '<p class="cat">' + item.type + "</p>" +
          "<h4>" + item.name + "</h4>" +
          '<div class="price-row"><span class="price-now">Rs. ' + item.price.toLocaleString() + "</span>" + oldPrice + "</div>" +
          '<div class="rating">' + toStars(item.rating) + " (" + item.reviews + ")</div>" +
          stockTag +
          '<div class="card-actions">' +
            '<a class="view-detail-btn" href="product.html?id=' + encodeURIComponent(item.id) + '">View Details</a>' +
            '<button type="button" class="add-cart-btn" data-add-id="' + item.id + '" data-add-doc-id="' + item.docId + '" data-add-product-id="' + item.productId + '" data-add-sku="' + (item.sku || "") + '" data-add-media="' + item.media + '" data-add-name="' + item.name + '" data-add-price="' + item.price + '" ' + addDisabled + '><span class="cart-ico">🛒</span><span class="cart-btn-label">' + addLabel + "</span></button>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  });

  grid.innerHTML = cards.join("");
  bindDynamicCatalogButtons();
}

function toStars(rating) {
  var stars = "";
  for (var i = 1; i <= 5; i += 1) stars += i <= rating ? "★" : "☆";
  return stars;
}

function bindDynamicCatalogButtons() {
  document.querySelectorAll(".view-detail-btn").forEach(function (button) {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", function () {
      var product = catalogProductMap[button.getAttribute("data-product-id")];
      if (!product) return;
      openProductDetail(product);
    });
  });
  bindAddToCartButtons(document);
}

/* ---------------- UI: Product Detail ---------------- */

function openProductDetail(product) {
  ensureProductDetailModal();

  document.getElementById("detailTitle").textContent = product.name;
  document.getElementById("detailMeta").textContent = product.type + " · " + product.ageGroup;
  document.getElementById("detailPrice").textContent = "Rs. " + product.price.toLocaleString();
  document.getElementById("detailSizes").innerHTML = product.sizes.map(function (size) {
    return '<span class="size-pill">' + size + "</span>";
  }).join("");
  document.getElementById("detailSpecs").innerHTML =
    "<li><b>Fabric:</b> " + product.fabric + "</li>" +
    "<li><b>Colors:</b> " + product.colors + "</li>" +
    "<li><b>Fit:</b> " + product.fit + "</li>" +
    "<li><b>Stock:</b> " + (product.inStock ? "Available" : "Out of stock") + "</li>";

  document.getElementById("detailModal").classList.add("open");
  document.body.classList.add("modal-open");
}

function closeProductDetail() {
  var modal = document.getElementById("detailModal");
  if (!modal) return;
  modal.classList.remove("open");
  document.body.classList.remove("modal-open");
}

function ensureProductDetailModal() {
  if (document.getElementById("detailModal")) return;
  var markup =
    '<div class="detail-modal" id="detailModal">' +
      '<div class="detail-backdrop" id="detailBackdrop"></div>' +
      '<div class="detail-panel">' +
        '<button class="detail-close" id="detailClose" aria-label="Close details">✕</button>' +
        '<h3 id="detailTitle"></h3>' +
        '<p id="detailMeta" class="detail-meta"></p>' +
        '<p id="detailPrice" class="detail-price"></p>' +
        '<p class="detail-label">Available sizes</p>' +
        '<div id="detailSizes" class="detail-sizes"></div>' +
        '<p class="detail-label">Product details</p>' +
        '<ul id="detailSpecs" class="detail-specs"></ul>' +
      "</div>" +
    "</div>";
  document.body.insertAdjacentHTML("beforeend", markup);
  document.getElementById("detailClose").addEventListener("click", closeProductDetail);
  document.getElementById("detailBackdrop").addEventListener("click", closeProductDetail);
}

function initProductPage() {
  var container = document.getElementById("productPage");
  if (!container) return;
  var productId = new URLSearchParams(window.location.search).get("id");
  fetchRemoteCatalog().then(function (catalog) {
    var product = catalog.boys.concat(catalog.girls).find(function (item) { return item.id === productId || item.productId === productId; });
    if (!product) { container.innerHTML = '<div class="catalog-empty">This product could not be found. <a href="index.html">Return to the shop</a>.</div>'; return; }
    renderProductPage(container, product);
  });
}

function renderProductPage(container, product) {
  var image = /^https?:\/\//i.test(String(product.media || "")) ? '<img class="product-hero-image" id="productMainImage" src="' + product.media + '" alt="' + product.name + '">' : '<div class="product-hero-placeholder" style="' + productMediaStyle(product.media) + '">' + sanitizeDisplayName(product.name) + '</div>';
  var galleryImages = [product.media].concat(product.images || []).filter(function (value, index, list) { return /^https?:\/\//i.test(String(value || "")) && list.indexOf(value) === index; });
  var gallery = galleryImages.length > 1 ? '<div class="product-gallery" aria-label="Product photos">' + galleryImages.map(function (url, index) { return '<button type="button" class="product-thumbnail' + (index === 0 ? ' active' : '') + '" data-image-url="' + url + '" aria-label="View product photo ' + (index + 1) + '"><img src="' + url + '" alt="' + product.name + ' product photo ' + (index + 1) + '"></button>'; }).join("") + '</div>' : "";
  var sizes = (product.sizes || []).map(function (size, index) { return '<button type="button" class="size-choice' + (index === 0 ? ' active' : '') + '" data-size="' + size + '">' + size + '</button>'; }).join("");
  container.innerHTML = '<p class="breadcrumb"><a href="index.html">Home</a> / <a href="' + (product.gender === "girls" ? "girls.html" : "boys.html") + '">' + product.gender + '</a> / ' + product.name + '</p><div class="product-layout"><div>' + image + gallery + '</div><div class="product-info-page"><p class="cat">' + product.ageGroup + ' · ' + product.type + '</p><h1>' + product.name + '</h1><div class="rating">' + toStars(product.rating) + ' (' + product.reviews + ' reviews)</div><p class="product-page-price">Rs. ' + product.price.toLocaleString() + '</p><p>' + (product.description || 'A comfortable kids clothing piece, selected for everyday wear and easy movement.') + '</p><div class="product-size-row"><b>Select child\'s size</b><a href="policies.html#size-guide">Size guide</a></div><div class="size-choices">' + sizes + '</div><p class="fit-note">Age range: ' + product.ageGroup + ' · ' + product.fit + '</p><button class="add-cart-btn product-add-btn" type="button" ' + (product.inStock ? '' : 'disabled') + '> ' + (product.inStock ? 'Add to Cart' : 'Out of stock') + '</button><div class="product-facts"><p><b>Fabric:</b> ' + product.fabric + '</p><p><b>Colours:</b> ' + product.colors + '</p>' + (product.careInstructions ? '<p><b>Care:</b> ' + product.careInstructions + '</p>' : '') + '<p><b>Exchange:</b> 7-day size exchange available.</p></div></div></div><section class="review-section"><h2>Customer reviews</h2><div id="approvedReviews">Loading reviews…</div><form id="reviewForm" class="review-form"><h3>Leave a review</h3><input id="reviewName" required maxlength="80" placeholder="Your name"><select id="reviewRating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><textarea id="reviewComment" required minlength="5" maxlength="600" placeholder="Tell other parents about fit, fabric or quality"></textarea><button type="submit">Submit for approval</button><p id="reviewStatus"></p></form></section>';
  var selectedSize = (product.sizes || [])[0] || "";
  var mainImage = container.querySelector("#productMainImage");
  container.querySelectorAll(".product-thumbnail").forEach(function (thumbnail) {
    thumbnail.addEventListener("click", function () {
      if (!mainImage) return;
      mainImage.src = thumbnail.getAttribute("data-image-url");
      container.querySelectorAll(".product-thumbnail").forEach(function (item) { item.classList.remove("active"); });
      thumbnail.classList.add("active");
    });
  });
  container.querySelectorAll(".size-choice").forEach(function (button) { button.addEventListener("click", function () { container.querySelectorAll(".size-choice").forEach(function (item) { item.classList.remove("active"); }); button.classList.add("active"); selectedSize = button.getAttribute("data-size"); }); });
  var addButton = container.querySelector(".product-add-btn");
  if (addButton && product.inStock) addButton.addEventListener("click", function () { addToCart({ id: product.id + "--" + selectedSize, docId: product.docId, productId: product.productId, name: product.name + " · " + selectedSize, price: product.price, media: product.media }); });
  loadReviews(product); bindReviewForm(product);
}

function loadReviews(product) { var box = document.getElementById("approvedReviews"); getStorefrontFirestoreSdk().then(function (sdk) { return sdk.firestore.getDocs(sdk.firestore.query(sdk.firestore.collection(sdk.database, "productReviews"), sdk.firestore.where("status", "==", "approved"))); }).then(function (snapshot) { var reviews = snapshot.docs.map(function (doc) { return doc.data(); }).filter(function (review) { return review.productId === product.id || review.productId === product.productId; }); box.innerHTML = reviews.length ? reviews.map(function (review) { return '<article class="customer-review"><b>' + review.customerName + '</b> · ' + toStars(review.rating) + '<p>' + review.comment + '</p></article>'; }).join("") : '<p>No approved reviews yet. Be the first to share feedback.</p>'; }).catch(function () { box.innerHTML = '<p>Reviews are temporarily unavailable. Please try again later.</p>'; }); }
function bindReviewForm(product) { var form = document.getElementById("reviewForm"); form.addEventListener("submit", function (event) { event.preventDefault(); var status = document.getElementById("reviewStatus"); var customerName = document.getElementById("reviewName").value.trim(); var comment = document.getElementById("reviewComment").value.trim(); status.textContent = "Submitting your review…"; getStorefrontFirestoreSdk().then(function (sdk) { return sdk.firestore.addDoc(sdk.firestore.collection(sdk.database, "productReviews"), { productId: product.id, productName: product.name, customerName: customerName, rating: Number(document.getElementById("reviewRating").value), comment: comment, status: "pending", createdAt: sdk.firestore.serverTimestamp() }); }).then(function () { form.reset(); status.textContent = "Thank you — your review was sent for approval."; }).catch(function () { status.textContent = "Could not send your review. Please try again."; }); }); }

/* ---------------- Cart logic ---------------- */

function getCart() {
  try {
    var raw = localStorage.getItem("nidus_cart");
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Unable to read cart from localStorage:", error);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem("nidus_cart", JSON.stringify(cart));
  } catch (error) {
    console.warn("Unable to save cart to localStorage:", error);
  }
}

function addToCartFromButton(button) {
  addToCart({
    id: button.getAttribute("data-add-id"),
    docId: button.getAttribute("data-add-doc-id") || "",
    productId: button.getAttribute("data-add-product-id") || "",
    sku: button.getAttribute("data-add-sku") || "",
    name: button.getAttribute("data-add-name"),
    price: Number(button.getAttribute("data-add-price")),
    media: button.getAttribute("data-add-media") || ""
  });
}

function addToCart(itemPayload) {
  if (!itemPayload || !itemPayload.id) return;
  var cart = getCart();
  var existing = cart.find(function (item) { return item.id === itemPayload.id; });

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: itemPayload.id,
      docId: itemPayload.docId || "",
      productId: itemPayload.productId || itemPayload.id,
      sku: itemPayload.sku || "",
      name: itemPayload.name,
      price: Number(itemPayload.price || 0),
      media: itemPayload.media || "",
      qty: 1
    });
  }

  saveCart(cart);
  updateCartBadge();
  flashAdded(itemPayload.id);
}

function removeFromCart(id) {
  var cart = getCart().filter(function (item) { return item.id !== id; });
  saveCart(cart);
  updateCartBadge();
  renderCartPage();
}

function changeQty(id, delta) {
  var cart = getCart();
  var item = cart.find(function (entry) { return entry.id === id; });
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(function (entry) { return entry.id !== id; });
  }
  saveCart(cart);
  updateCartBadge();
  renderCartPage();
}

function cartCount(cart) {
  return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
}

function cartTotal(cart) {
  return cart.reduce(function (sum, item) { return sum + item.qty * item.price; }, 0);
}

function calculateShipping(subtotal) {
  return subtotal > getConfig().freeDeliveryThreshold ? 0 : getConfig().shippingFee;
}

function updateCartBadge() {
  var badge = document.getElementById("cartBadge");
  if (!badge) return;
  var count = cartCount(getCart());
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";
}

function flashAdded(id) {
  var btn = document.querySelector('[data-add-id="' + id + '"]');
  if (!btn) return;
  var label = btn.querySelector(".cart-btn-label");
  var target = label || btn;
  var original = target.textContent;
  target.textContent = "Added";
  btn.classList.add("added");
  setTimeout(function () {
    target.textContent = original;
    btn.classList.remove("added");
  }, 900);
}

function bindAddToCartButtons(scope) {
  scope.querySelectorAll(".add-cart-btn").forEach(function (btn) {
    if (btn.dataset.bound === "1" || btn.hasAttribute("disabled")) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      addToCartFromButton(btn);
    });
  });
}

function initCart() {
  updateCartBadge();
  bindAddToCartButtons(document);
  if (document.getElementById("cartPage")) renderCartPage();
}

function renderCartPage() {
  var container = document.getElementById("cartItems");
  var emptyMsg = document.getElementById("cartEmpty");
  var summary = document.getElementById("cartSummary");
  if (!container) return;

  var cart = getCart();
  container.innerHTML = "";

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.style.display = "block";
    if (summary) summary.style.display = "none";
    return;
  }

  if (emptyMsg) emptyMsg.style.display = "none";
  if (summary) summary.style.display = "block";

  cart.forEach(function (item) {
    var row = document.createElement("div");
    row.className = "cart-row";
    var cartImage = /^https?:\/\//i.test(String(item.media || "")) ? '<img src="' + item.media + '" alt="' + item.name + '">' : '<span>' + item.name.split(" ").slice(0, 2).join("<br>") + "</span>";
    row.innerHTML =
      '<div class="cart-row-media">' + cartImage + "</div>" +
      '<div class="cart-row-info">' +
        "<h4>" + item.name + "</h4>" +
        '<p class="cart-row-price">Rs. ' + item.price.toLocaleString() + " each</p>" +
        '<div class="qty-control">' +
          '<button class="qty-btn" data-action="dec">−</button>' +
          '<span class="qty-num">' + item.qty + "</span>" +
          '<button class="qty-btn" data-action="inc">+</button>' +
        "</div>" +
      "</div>" +
      '<div class="cart-row-total">Rs. ' + (item.qty * item.price).toLocaleString() + "</div>" +
      '<button class="cart-remove" title="Remove">✕</button>';

    row.querySelector('[data-action="inc"]').addEventListener("click", function () { changeQty(item.id, 1); });
    row.querySelector('[data-action="dec"]').addEventListener("click", function () { changeQty(item.id, -1); });
    row.querySelector(".cart-remove").addEventListener("click", function () { removeFromCart(item.id); });
    container.appendChild(row);
  });

  var total = cartTotal(cart);
  var totalEl = document.getElementById("cartTotal");
  if (totalEl) totalEl.textContent = "Rs. " + total.toLocaleString();

  var waBtn = document.getElementById("waCheckout");
  if (waBtn) {
    var lines = cart.map(function (entry) {
      return "- " + entry.name + " x" + entry.qty + " (Rs. " + (entry.qty * entry.price).toLocaleString() + ")";
    });
    var deliveryFee = calculateShipping(total);
    var grandTotal = total + deliveryFee;
    var deliveryText = deliveryFee === 0 ? "Free" : "Rs. " + deliveryFee.toLocaleString();
    var message = "Hi Nidus Junior, I would like to order:%0A" + lines.join("%0A") + "%0A%0ASubtotal: Rs. " + total.toLocaleString() + "%0ADelivery: " + deliveryText + "%0ATotal: Rs. " + grandTotal.toLocaleString();
    waBtn.setAttribute("href", "https://wa.me/" + getConfig().whatsappNumber + "?text=" + message);
  }
}

/* ---------------- Contact page ---------------- */

function initContactForm() {
  var form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", function () {
    var name = document.getElementById("contactName").value.trim();
    var phone = document.getElementById("contactPhone").value.trim();
    var ageSize = document.getElementById("contactAgeSize").value.trim();
    var message = document.getElementById("contactMessage").value.trim();
    var status = document.getElementById("contactStatus");

    if (!name || !phone || !message) {
      status.textContent = "Please fill name, phone and message.";
      status.className = "form-note error";
      return;
    }

    var fullText =
      "Hi Nidus Junior, I would like to inquire about kids clothing.%0A" +
      "Name: " + encodeURIComponent(name) + "%0A" +
      "Phone: " + encodeURIComponent(phone) + "%0A" +
      "Age/Size: " + encodeURIComponent(ageSize || "-") + "%0A" +
      "Message: " + encodeURIComponent(message);

    status.textContent = "Opening WhatsApp with your message...";
    status.className = "form-note success";
    window.open("https://wa.me/" + getConfig().whatsappNumber + "?text=" + fullText, "_blank");
  });
}

/* ---------------- Checkout ---------------- */

function initCheckoutPage() {
  var page = document.getElementById("checkoutPage");
  if (!page) return;

  renderCheckoutSummary();

  var form = document.getElementById("checkoutForm");
  form.addEventListener("submit", submitCheckoutOrderDirect);
}

function renderCheckoutSummary() {
  var list = document.getElementById("checkoutItems");
  if (!list) return;

  var cart = getCart();
  var subtotal = cartTotal(cart);
  var shipping = calculateShipping(subtotal);

  if (cart.length === 0) {
    list.innerHTML = '<p class="checkout-empty">Your cart is empty. Add products before checkout.</p>';
    return;
  }

  list.innerHTML = cart.map(function (item) {
    return '<div class="checkout-item"><span>' + item.name + " x" + item.qty + '</span><span>Rs. ' + (item.qty * item.price).toLocaleString() + "</span></div>";
  }).join("");

  document.getElementById("checkoutSubtotal").textContent = "Rs. " + subtotal.toLocaleString();
  document.getElementById("checkoutShipping").textContent = shipping === 0 ? "Free" : "Rs. " + shipping.toLocaleString();
  document.getElementById("checkoutGrandTotal").textContent = "Rs. " + (subtotal + shipping).toLocaleString();
}

function submitCheckoutOrder() {
  var status = document.getElementById("checkoutStatus");
  var cart = getCart();
  if (cart.length === 0) {
    status.textContent = "Your cart is empty.";
    status.className = "form-note error";
    return;
  }

  var customer = {
    name: document.getElementById("checkoutName").value.trim(),
    phone: document.getElementById("checkoutPhone").value.trim(),
    email: document.getElementById("checkoutEmail").value.trim()
  };
  var shippingAddress = {
    line1: document.getElementById("checkoutAddress1").value.trim(),
    line2: document.getElementById("checkoutAddress2").value.trim(),
    city: document.getElementById("checkoutCity").value.trim(),
    postalCode: document.getElementById("checkoutPostalCode").value.trim(),
    country: "Pakistan"
  };
  var notes = document.getElementById("checkoutNotes").value.trim();
  var paymentMethod = document.getElementById("checkoutPaymentMethod").value;
  var paymentStatus = document.getElementById("checkoutPaymentStatus").value;

  if (!customer.name || !customer.phone || !shippingAddress.line1 || !shippingAddress.city) {
    status.textContent = "Please fill all required delivery fields.";
    status.className = "form-note error";
    return;
  }

  var shippingFee = calculateShipping(cartTotal(cart));
  var payload = {
    items: cart.map(function (item) {
      return {
        productDocId: item.docId || "",
        productId: item.productId || item.id,
        sku: item.sku || "",
        quantity: item.qty
      };
    }),
    customer: customer,
    shippingAddress: shippingAddress,
    notes: notes,
    paymentMethod: paymentMethod,
    paymentStatus: paymentStatus,
    shippingFee: shippingFee,
    discountTotal: 0,
    sourceUrl: getConfig().sourceUrl,
    source: getConfig().sourceUrl,
    storeName: getConfig().storeName,
    idempotencyKey: "nidus-" + Date.now()
  };

  status.textContent = "Placing order...";
  status.className = "form-note";

  fetch(buildApiUrl(getConfig().orderEndpoint), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
    .then(function (response) { return response.json().then(function (data) { return { ok: response.ok, data: data }; }); })
    .then(function (result) {
      if (!result.ok || !result.data || result.data.error) {
        throw new Error(result.data && result.data.error ? result.data.error : "Order request failed");
      }

      var orderId = result.data.orderId || result.data.orderRef || "Order created";
      rememberOrder(result.data);
      saveCart([]);
      updateCartBadge();
      renderCheckoutSummary();

      status.textContent = "Order placed successfully. Your order ID: " + orderId;
      status.className = "form-note success";
    })
    .catch(function (error) {
      status.textContent = "Checkout failed: " + error.message + ". Please verify product stock or try again.";
      status.className = "form-note error";
      console.error("Checkout error:", error);
    });
}

function submitCheckoutOrderDirect() {
  var status = document.getElementById("checkoutStatus");
  var cart = getCart();
  if (!cart.length) { status.textContent = "Your cart is empty."; status.className = "form-note error"; return; }
  var customer = { name: document.getElementById("checkoutName").value.trim(), phone: document.getElementById("checkoutPhone").value.trim(), email: document.getElementById("checkoutEmail").value.trim() };
  var shippingAddress = { line1: document.getElementById("checkoutAddress1").value.trim(), line2: document.getElementById("checkoutAddress2").value.trim(), city: document.getElementById("checkoutCity").value.trim(), postalCode: document.getElementById("checkoutPostalCode").value.trim(), country: "Pakistan" };
  if (!customer.name || !/^03\d{9}$/.test(customer.phone.replace(/[\s-]/g, "")) || !shippingAddress.line1 || !shippingAddress.city) { status.textContent = "Please enter your name, a valid Pakistani mobile number, address and city."; status.className = "form-note error"; return; }
  var subtotal = cartTotal(cart), shippingFee = calculateShipping(subtotal), grandTotal = subtotal + shippingFee, orderId = "NJ-" + Date.now();
  var order = { orderId: orderId, orderNumber: orderId, source: getConfig().sourceUrl, storeName: getConfig().storeName, status: "pending", orderStatus: "pending", paymentMethod: "cod", paymentStatus: "unpaid", customer: customer, shippingAddress: shippingAddress, notes: document.getElementById("checkoutNotes").value.trim(), items: cart.map(function (item) { return { productDocId: item.docId || "", productId: item.productId || item.id, productName: item.name, quantity: item.qty, unitPrice: item.price, salePrice: item.price * item.qty }; }), totalItems: cart.length, totalQuantity: cart.reduce(function (sum, item) { return sum + item.qty; }, 0), subtotal: subtotal, shippingFee: shippingFee, grandTotal: grandTotal, totalAmount: grandTotal, createdAt: null };
  status.textContent = "Placing your order…"; status.className = "form-note";
  getStorefrontFirestoreSdk().then(function (sdk) { order.createdAt = sdk.firestore.serverTimestamp(); return sdk.firestore.addDoc(sdk.firestore.collection(sdk.database, "ecommerceOrders"), order); }).then(function () { rememberOrder({ orderId: orderId, grandTotal: grandTotal }); saveCart([]); updateCartBadge(); renderCheckoutSummary(); status.innerHTML = "Order <strong>" + orderId + "</strong> received. We will confirm it on WhatsApp before dispatch."; status.className = "form-note success"; }).catch(function (error) { console.error("Checkout error:", error); status.textContent = "Could not place your order. Please try again or order on WhatsApp."; status.className = "form-note error"; });
}

function rememberOrder(orderData) {
  try {
    var existing = JSON.parse(localStorage.getItem("nidus_orders") || "[]");
    existing.unshift({
      orderId: orderData.orderId || "",
      orderRef: orderData.orderRef || "",
      grandTotal: Number(orderData.grandTotal || 0),
      createdAt: new Date().toISOString()
    });
    localStorage.setItem("nidus_orders", JSON.stringify(existing.slice(0, 20)));
  } catch (error) {
    console.warn("Failed to store order reference locally:", error);
  }
}
