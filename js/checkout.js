// DOM Elements
const checkoutItemsElement = document.getElementById('checkoutItems');
const checkoutTotalElement = document.getElementById('checkoutTotal');
const checkoutForm = document.getElementById('checkoutForm');
const cartCount = document.getElementById('cartCount');

// Display checkout items
function displayCheckoutItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    checkoutItemsElement.innerHTML = cart.map(item => `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
                <h6 class="mb-0">${item.title}</h6>
                <small class="text-muted">Quantity: ${item.quantity}</small>
            </div>
            <div class="text-end">
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        </div>
    `).join('');

    updateCheckoutTotal();
}

// Update checkout total
function updateCheckoutTotal() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    checkoutTotalElement.textContent = total.toFixed(2);
}

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Handle form submission
checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Here you would typically send the order data to a server
    // For this demo, we'll just show the success message and clear the cart
    
    localStorage.removeItem('cart');
    const successModal = new bootstrap.Modal(document.getElementById('successModal'));
    successModal.show();
    
    // The modal has a button that redirects to index.html
    updateCartCount();
});

// Initialize
displayCheckoutItems();
updateCartCount();