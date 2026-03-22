// Core shared functions and data for all pages
const products = [
  { id: 1, name: "Laptop Pro 15", price: 1200, category: "Electronics", description: "High performance work laptop", image: "images/laptop.jpg" },
  { id: 2, name: "Smartphone X", price: 850, category: "Electronics", description: "Sleek phone with great camera", image: "images/smartphone.jpg" },
  { id: 3, name: "Running Shoes", price: 90, category: "Fashion", description: "Comfortable sports shoes", image: "images/running shoes.jpg" },
  { id: 4, name: "Denim Jacket", price: 70, category: "Fashion", description: "Stylish urban jacket", image: "images/denim jacket.jpg" },
  { id: 5, name: "Business Book", price: 30, category: "Books", description: "Guide to modern management", image: "images/business book.jpg" },
  { id: 6, name: "Novel Collection", price: 45, category: "Books", description: "Classic and contemporary stories", image: "images/novel collection.jpg" }
];

const STORAGE_KEY = "araqas_store_cart";

function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Error parsing cart from localStorage", error);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Error saving cart to localStorage", error);
  }
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countEl = document.getElementById("cart-count");
  if (countEl) countEl.textContent = count;
}

function addToCart(id) {
  try {
    const cart = getCart();
    const product = products.find(p => p.id === id);
    if (!product) throw new Error("Product not found");

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    }

    saveCart(cart);
    updateCartCount();
    alert(`${product.name} added to cart`);
  } catch (error) {
    console.error("Add to cart failed", error);
    alert("Unable to add product to cart. Please try again.");
  }
}

function renderProducts(filterText = "", category = "All") {
  const container = document.getElementById("product-list");
  if (!container) return;

  container.innerHTML = "";

  let filtered = products;
  if (filterText.trim()) {
    const query = filterText.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(query));
  }
  if (category !== "All") {
    filtered = filtered.filter(p => p.category === category);
  }

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No products match your search/filter.";
    container.appendChild(empty);
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.className = "product-image";
    card.appendChild(img);

    const title = document.createElement("h3");
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.textContent = product.description;

    const price = document.createElement("p");
    price.textContent = `UGX ${product.price.toFixed(2)}`;

    const categoryTag = document.createElement("p");
    categoryTag.textContent = `Category: ${product.category}`;

    const button = document.createElement("button");
    button.textContent = "Add to Cart";
    button.addEventListener("click", () => addToCart(product.id));

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(price);
    card.appendChild(categoryTag);
    card.appendChild(button);

    container.appendChild(card);
  });
}

function setupHomePage() {
  updateCartCount();

  const searchInput = document.getElementById("search-input");
  const categoryFilter = document.getElementById("category-filter");

  if (categoryFilter) {
    const categories = ["All", ...new Set(products.map(p => p.category))];
    categories.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  }

  const filter = () => {
    const text = searchInput ? searchInput.value : "";
    const category = categoryFilter ? categoryFilter.value : "All";
    renderProducts(text, category);
  };

  if (searchInput) searchInput.addEventListener("input", filter);
  if (categoryFilter) categoryFilter.addEventListener("change", filter);

  renderProducts();
}

function renderCartPage() {
  const cartItemsContainer = document.getElementById("cart-items");
  const cartSummary = document.getElementById("cart-summary");
  if (!cartItemsContainer || !cartSummary) return;

  const cart = getCart();
  cartItemsContainer.innerHTML = "";

  if (!cart.length) {
    const empty = document.createElement("p");
    empty.textContent = "Your cart is empty.";
    cartItemsContainer.appendChild(empty);
    cartSummary.innerHTML = "";
    return;
  }

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("h3");
    name.textContent = item.name;
    const unit = document.createElement("p");
    unit.textContent = `Unit price: UGX ${item.price.toFixed(2)}`;
    const subtotal = document.createElement("p");
    subtotal.id = `subtotal-${item.id}`;
    subtotal.textContent = `Subtotal: UGX ${(item.price * item.quantity).toFixed(2)}`;

    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";

    const minus = document.createElement("button");
    minus.textContent = "-";
    minus.addEventListener("click", () => adjustQuantity(item.id, -1));

    const qtyText = document.createElement("span");
    qtyText.textContent = item.quantity;
    qtyText.id = `qty-${item.id}`;

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.addEventListener("click", () => adjustQuantity(item.id, 1));

    quantityControl.appendChild(minus);
    quantityControl.appendChild(qtyText);
    quantityControl.appendChild(plus);

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeCartItem(item.id));

    details.appendChild(name);
    details.appendChild(unit);
    details.appendChild(subtotal);
    details.appendChild(quantityControl);
    details.appendChild(removeBtn);

    row.appendChild(details);
    cartItemsContainer.appendChild(row);
  });

  function getTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  cartSummary.innerHTML = `
    <h2>Cart Summary</h2>
    <p>Total items: ${cart.reduce((sum,item)=>sum+item.quantity,0)}</p>
    <p>Total cost: UGX ${getTotal().toFixed(2)}</p>
    <a class="cart-counter" href="checkout.html">Proceed to Checkout</a>
  `;

  function adjustQuantity(id, delta) {
    try {
      const cart = getCart();
      const item = cart.find(i => i.id === id);
      if (!item) throw new Error("Cart item not found");

      item.quantity += delta;
      if (item.quantity < 1) item.quantity = 1;

      saveCart(cart);
      updateCartCount();
      renderCartPage();
    } catch (error) {
      console.error(error);
      alert("Could not update quantity. Please try again.");
    }
  }

  function removeCartItem(id) {
    try {
      let cart = getCart();
      cart = cart.filter(i => i.id !== id);
      saveCart(cart);
      updateCartCount();
      renderCartPage();
    } catch (error) {
      console.error(error);
      alert("Could not remove item from cart.");
    }
  }
}

function setupCheckoutPage() {
  updateCartCount();

  const cartSummary = document.getElementById("checkout-cart-summary");
  const messageEl = document.getElementById("checkout-message");
  const form = document.getElementById("checkout-form");

  const cart = getCart();
  if (cartSummary) {
    if (!cart.length) {
      cartSummary.innerHTML = "<p>Your cart is empty. Add items before checkout.</p>";
    } else {
      const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
      cartSummary.innerHTML = `
        <h2>Order Preview</h2>
        <p>Items: ${cart.reduce((sum,i)=>sum+i.quantity,0)}</p>
        <p>Total: UGX ${total.toFixed(2)}</p>
      `;
    }
  }

  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    try {
      if (cart.length === 0) throw new Error("Cart is empty");

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const address = document.getElementById("address").value.trim();

      if (!name || !email || !phone || !address) {
        throw new Error("All fields are required");
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) throw new Error("Invalid email format");

      const phonePattern = /^[0-9]{7,15}$/;
      if (!phonePattern.test(phone)) throw new Error("Invalid phone number");

      localStorage.removeItem(STORAGE_KEY);
      updateCartCount();

      if (messageEl) {
        messageEl.style.color = "green";
        messageEl.textContent = "Order placed successfully! Thank you for your purchase.";
      }
      if (cartSummary) cartSummary.innerHTML = "";

      form.reset();
    } catch (error) {
      console.error("Checkout error", error);
      if (messageEl) {
        messageEl.style.color = "red";
        messageEl.textContent = error.message || "Could not complete checkout";
      }
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith("index.html") || path.endsWith("/") || path.endsWith("home")) {
    setupHomePage();
  } else if (path.endsWith("cart.html")) {
    renderCartPage();
  } else if (path.endsWith("checkout.html")) {
    setupCheckoutPage();
  } else {
    setupHomePage();
  }
});
