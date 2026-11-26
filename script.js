
// 1. Product Data
const products = [
    { id: 1, name: "Wireless Headphones", price: 1299, category: "Electronics", image: "🎧" },
    { id: 2, name: "Smart Watch", price: 1999, category: "Electronics", image: "⌚" },
    { id: 3, name: "Running Shoes", price: 1499, category: "Fashion", image: "👟" },
    { id: 4, name: "Backpack", price: 899, category: "Fashion", image: "🎒" },
    { id: 5, name: "Coffee Mug", price: 299, category: "Home", image: "☕" },
    { id: 6, name: "Desk Lamp", price: 699, category: "Home", image: "💡" },
    { id: 7, name: "Sunglasses", price: 499, category: "Fashion", image: "🕶️" },
    { id: 8, name: "Bluetooth Speaker", price: 1099, category: "Electronics", image: "🔊" }
];

// 2. Load Cart from Local Storage
let cart = {};

try {
    const savedCart = JSON.parse(localStorage.getItem("shopEaseCart") || "{}");

    if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) {
        cart = savedCart;
    }
} catch (error) {
    cart = {};
}

// 3. Format Price
function formatPrice(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// 4. Display Products Dynamically
function displayProducts() {
    const productList = document.getElementById("product-list");

    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.image}</div>
            <h3>${product.name}</h3>
            <p class="category">${product.category}</p>
            <p class="price">${formatPrice(product.price)}</p>
            <button class="add-btn" onclick="addToCart(${product.id})">
                Add to Cart +
            </button>
        </div>
    `).join("");
}

// 5. Add Product to Cart
function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();
}

// 6. Change Quantity
function changeQuantity(id, amount) {
    if (!cart[id]) return;

    cart[id] += amount;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// 7. Remove Product
function removeItem(id) {
    delete cart[id];

    saveCart();
}

// 8. Save Cart
function saveCart() {
    localStorage.setItem("shopEaseCart", JSON.stringify(cart));

    displayCart();
}

// 9. Calculate Cart Totals
function calculateTotals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(item => item.id === Number(id));

        if (!product || !Number.isInteger(cart[id]) || cart[id] <= 0) {
            return sum;
        }

        return sum + product.price * cart[id];

    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal: subtotal,
        delivery: delivery,
        total: subtotal + delivery
    };
}

// 10. Display Cart
function displayCart() {
    const cartItems = document.getElementById("cart-items");

    let itemCount = 0;

    const validIds = Object.keys(cart).filter(id => {
        const product = products.find(item => item.id === Number(id));

        return product && Number.isInteger(cart[id]) && cart[id] > 0;
    });

    cart = Object.fromEntries(
        validIds.map(id => [id, cart[id]])
    );

    if (validIds.length === 0) {
        cartItems.innerHTML = `
            <p style="text-align:center; padding:25px;">
                Your cart is empty! Add some products.
            </p>
        `;
    } else {
        cartItems.innerHTML = validIds.map(id => {
            const product = products.find(item => item.id === Number(id));
            const quantity = cart[id];

            itemCount += quantity;

            return `
                <div class="cart-row">
                    <div>
                        <h3>${product.image} ${product.name}</h3>
                        <p>${formatPrice(product.price)}</p>
                    </div>

                    <div class="quantity">
                        <button onclick="changeQuantity(${product.id}, -1)">−</button>
                        <span>${quantity}</span>
                        <button onclick="changeQuantity(${product.id}, 1)">+</button>
                    </div>

                    <strong>${formatPrice(product.price * quantity)}</strong>

                    <button class="remove-btn"
                        onclick="removeItem(${product.id})">
                        Remove
                    </button>
                </div>
            `;
        }).join("");
    }

    const totals = calculateTotals();

    document.getElementById("cart-count").textContent = itemCount;
    document.getElementById("subtotal").textContent = formatPrice(totals.subtotal);
    document.getElementById("delivery").textContent = formatPrice(totals.delivery);
    document.getElementById("total").textContent = formatPrice(totals.total);

    document.getElementById("checkout-btn").disabled = itemCount === 0;

    localStorage.setItem("shopEaseCart", JSON.stringify(cart));
}

// 11. Open Checkout Modal
function openCheckout() {
    const totals = calculateTotals();

    if (totals.subtotal === 0) {
        alert("Your cart is empty!");
        return;
    }

    const orderDetails = document.getElementById("order-details");

    orderDetails.innerHTML = Object.keys(cart).map(id => {
        const product = products.find(item => item.id === Number(id));

        return `
            <div class="order-row">
                <span>${product.name} × ${cart[id]}</span>
                <strong>${formatPrice(product.price * cart[id])}</strong>
            </div>
        `;
    }).join("");

    orderDetails.innerHTML += `
        <div class="order-row">
            <span>Delivery Fee</span>
            <strong>${formatPrice(totals.delivery)}</strong>
        </div>
    `;

    document.getElementById("final-total").textContent =
        formatPrice(totals.total);

    document.getElementById("checkout-modal").style.display = "flex";
}

// 12. Close Checkout Modal
function closeCheckout() {
    document.getElementById("checkout-modal").style.display = "none";
}

// 13. Confirm Demo Order
function confirmOrder() {
    alert("Your demo order has been placed successfully! Thank you for shopping with ShopEase.");

    cart = {};

    saveCart();

    closeCheckout();
}

// 14. Close Modal by Clicking Outside
document.getElementById("checkout-modal").addEventListener("click", function(event) {
    if (event.target === this) {
        closeCheckout();
    }
});

// 15. Initial Display
displayProducts();
displayCart();
