const products = [
  { id: 1, name: "Americano", category: "Coffee", price: 3.50, emoji: "☕", image: "https://images.unsplash.com/photo-1497636577773-f1231844b336?auto=format&fit=crop&w=600&q=85" },
  { id: 2, name: "Cappuccino", category: "Coffee", price: 4.75, emoji: "☕", image: "https://images.unsplash.com/photo-1572449043416-55f4685c9bb7?auto=format&fit=crop&w=600&q=85" },
  { id: 3, name: "Latte", category: "Coffee", price: 5.25, emoji: "☕", image: "https://images.unsplash.com/photo-1561043433-aaf687c4cf04?auto=format&fit=crop&w=600&q=85" },
  { id: 4, name: "Espresso", category: "Coffee", price: 3.00, emoji: "☕", image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=85" },
  { id: 5, name: "Green Tea", category: "Tea", price: 3.75, emoji: "🍵", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=85" },
  { id: 6, name: "Chai Latte", category: "Tea", price: 5.00, emoji: "🍵", image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=85" },
  { id: 7, name: "Croissant", category: "Pastry", price: 4.25, emoji: "🥐", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=85" },
  { id: 8, name: "Blueberry Muffin", category: "Pastry", price: 4.50, emoji: "🧁", image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=600&q=85" },
  { id: 9, name: "Turkey Sandwich", category: "Sandwich", price: 8.95, emoji: "🥪", image: "https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=600&q=85" },
  { id: 10, name: "Chicken Panini", category: "Sandwich", price: 9.75, emoji: "🥪", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=85" },
  { id: 11, name: "Iced Matcha", category: "Cold Drinks", price: 6.25, emoji: "🧋", image: "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?auto=format&fit=crop&w=600&q=85" },
  { id: 12, name: "Orange Juice", category: "Cold Drinks", price: 4.25, emoji: "🍊", image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=600&q=85" }
];

let cart = [];
let activeCategory = "All";

const productGrid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");
const searchInput = document.getElementById("productSearch");

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(product => {
    const categoryMatch = activeCategory === "All" || product.category === activeCategory;
    const searchMatch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  });

  productGrid.innerHTML = filtered.map(product => `
    <button class="product-card" data-id="${product.id}" aria-label="Add ${product.name}">
      <div class="product-image">
        <img src="${product.image}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">
        <div class="fallback" style="display:none">${product.emoji}</div>
      </div>
      <div class="product-info">
        <strong>${product.name}</strong>
        <span>${money(product.price)}</span>
      </div>
    </button>
  `).join("");
}

function renderCart() {
  if (!cart.length) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <div>
          <svg viewBox="0 0 24 24"><path d="M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L21 7H6M9 20h.01M18 20h.01"/></svg>
        </div>
        <p>No items in this order</p>
      </div>`;
  } else {
    cartItems.innerHTML = cart.map(item => {
      const product = products.find(p => p.id === item.id);
      return `
        <div class="cart-line">
          <div class="cart-thumb">
            ${product.image ? `<img src="${product.image}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span style="display:none">${product.emoji}</span>` : `<span>${product.emoji}</span>`}
          </div>
          <div class="cart-line-name">
            <strong>${product.name}</strong>
            <small>${money(product.price)}</small>
          </div>
          <div class="qty-control">
            <button data-action="decrease" data-id="${product.id}" aria-label="Decrease ${product.name}">−</button>
            <span>${item.quantity}</span>
            <button data-action="increase" data-id="${product.id}" aria-label="Increase ${product.name}">+</button>
          </div>
        </div>`;
    }).join("");
  }

  const subtotal = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
  const tax = subtotal * 0.0825;
  const total = subtotal + tax;

  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("tax").textContent = money(tax);
  document.getElementById("total").textContent = money(total);
  document.getElementById("chargeAmount").textContent = money(total);
  document.getElementById("checkoutButton").disabled = cart.length === 0;
  document.getElementById("modalTotal").textContent = money(total);
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  renderCart();
  showToast(`${products.find(p => p.id === id).name} added`);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1400);
}

productGrid.addEventListener("click", event => {
  const card = event.target.closest(".product-card");
  if (card) addToCart(Number(card.dataset.id));
});

document.getElementById("categoryTabs").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  document.querySelectorAll("#categoryTabs button").forEach(tab => tab.classList.remove("active"));
  button.classList.add("active");
  activeCategory = button.dataset.category;
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = cart.find(line => line.id === id);
  if (!item) return;
  if (button.dataset.action === "increase") item.quantity += 1;
  if (button.dataset.action === "decrease") item.quantity -= 1;
  if (item.quantity <= 0) cart = cart.filter(line => line.id !== id);
  renderCart();
});

document.getElementById("clearCart").addEventListener("click", () => {
  if (!cart.length) return;
  cart = [];
  renderCart();
  showToast("Order cleared");
});

const modal = document.getElementById("paymentModal");
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) return;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
});
document.getElementById("modalClose").addEventListener("click", () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
});
modal.addEventListener("click", event => {
  if (event.target === modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
});
document.querySelectorAll(".payment-options button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".payment-options button").forEach(option => option.classList.remove("selected"));
    button.classList.add("selected");
  });
});
document.getElementById("payButton").addEventListener("click", () => {
  modal.classList.remove("open");
  cart = [];
  renderCart();
  showToast("Payment complete");
});

document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
});

renderProducts();
renderCart();
