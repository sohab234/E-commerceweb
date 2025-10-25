// Constants
const API_URL = 'https://fakestoreapi.com/products';
let products = [];
let filteredProducts = [];
let ITEMS_PER_PAGE = 12;
let currentPage = 1;
const PAGE_SIZES = [12, 24, 48];
const MAX_VISIBLE_PAGES = 5;
let selectedCategory = 'all';

// DOM Elements
const productsListElement = document.getElementById('productsList');
const loadingSpinner = document.getElementById('loadingSpinner');
const cartCount = document.getElementById('cartCount');

// Fetch products from API
// Handle changing items per page
function changePageSize(newSize) {
    ITEMS_PER_PAGE = parseInt(newSize);
    currentPage = 1; // Reset to first page
    window.scrollTo({ top: 0, behavior: 'smooth' });
    displayProducts();
}

// Change page function
function changePage(newPage) {
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        displayProducts();
    }
}

async function fetchProducts() {
    try {
        const response = await fetch(API_URL);
        products = await response.json();
        filteredProducts = [...products];
        currentPage = 1; // Reset to first page
        
        displayProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
        productsListElement.innerHTML = '<div class="col-12 text-center">Error loading products. Please try again later.</div>';
    } finally {
        loadingSpinner.style.display = 'none';
    }
}

// Display pagination controls
function displayPagination() {
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length);
    
    let paginationHtml = `
        <div class="pagination-container">
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                <div class="pagination-info">
                    Showing ${startItem}-${endItem} of ${filteredProducts.length} products
                </div>
                <div class="d-flex align-items-center">
                    <label class="me-2 text-muted">Items per page:</label>
                    <select class="page-size-select" onchange="changePageSize(this.value)">
                        ${PAGE_SIZES.map(size => `
                            <option value="${size}" ${ITEMS_PER_PAGE === size ? 'selected' : ''}>
                                ${size}
                            </option>
                        `).join('')}
                    </select>
                </div>
            </div>
            
            <nav aria-label="Product pagination" class="d-flex justify-content-center">
                <ul class="pagination">
                    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                        <button class="page-link" onclick="changePage(1)" ${currentPage === 1 ? 'disabled' : ''}>
                            <span aria-hidden="true">&laquo;</span>
                        </button>
                    </li>
                    <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                        <button class="page-link" onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
                            Previous
                        </button>
                    </li>`;

    // Calculate visible page range
    let startPage = Math.max(1, currentPage - Math.floor(MAX_VISIBLE_PAGES / 2));
    let endPage = Math.min(totalPages, startPage + MAX_VISIBLE_PAGES - 1);
    
    // Adjust start if we're near the end
    startPage = Math.max(1, Math.min(startPage, totalPages - MAX_VISIBLE_PAGES + 1));

    // First page and ellipsis
    if (startPage > 1) {
        paginationHtml += `
            <li class="page-item">
                <button class="page-link" onclick="changePage(1)">1</button>
            </li>`;
        if (startPage > 2) {
            paginationHtml += `
                <li class="page-item disabled">
                    <span class="page-link">...</span>
                </li>`;
        }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
        paginationHtml += `
            <li class="page-item ${currentPage === i ? 'active' : ''}">
                <button class="page-link" onclick="changePage(${i})">${i}</button>
            </li>`;
    }

    // Last page and ellipsis
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHtml += `
                <li class="page-item disabled">
                    <span class="page-link">...</span>
                </li>`;
        }
        paginationHtml += `
            <li class="page-item">
                <button class="page-link" onclick="changePage(${totalPages})">${totalPages}</button>
            </li>`;
    }

    paginationHtml += `
                    <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                        <button class="page-link" onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
                            Next
                        </button>
                    </li>
                    <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                        <button class="page-link" onclick="changePage(${totalPages})" ${currentPage === totalPages ? 'disabled' : ''}>
                            <span aria-hidden="true">&raquo;</span>
                        </button>
                    </li>
                </ul>
            </nav>
        </div>`;
    
    return paginationHtml;
}

// Display products with pagination
function displayProducts() {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    productsListElement.innerHTML = `
        <div class="row">
            ${paginatedProducts.map(product => `
                <div class="col-md-4 mb-4">
                    <div class="card product-card">
                        <img src="${product.image}" class="card-img-top product-image p-3" alt="${product.title}">
                        <div class="card-body">
                            <h5 class="card-title">${product.title}</h5>
                            <p class="card-text price-display">$${product.price.toFixed(2)}</p>
                            <div class="d-flex justify-content-between gap-2">
                                <button class="btn btn-primary flex-grow-1 d-flex align-items-center justify-content-center gap-2" 
                                    onclick="addToCart(${product.id})">
                                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                                        <path d="M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1zm3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4h-3.5z"/>
                                    </svg>
                                    Add to Cart
                                </button>
                                <button class="btn btn-outline-primary" onclick="showProductDetails(${product.id})">
                                    Details
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
        ${displayPagination()}
    `;
}

// Show product details
function showProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modalBody = document.getElementById('productModalBody');
    modalBody.innerHTML = `
        <div class="text-center mb-3">
            <img src="${product.image}" alt="${product.title}" style="max-height: 200px;">
        </div>
        <h5>${product.title}</h5>
        <p class="price-display">$${product.price.toFixed(2)}</p>
        <p class="text-muted">Category: ${product.category}</p>
        <p>${product.description}</p>
        <button class="btn btn-primary w-100" onclick="addToCart(${product.id}); bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();">
            Add to Cart
        </button>
    `;

    const productModal = new bootstrap.Modal(document.getElementById('productModal'));
    productModal.show();
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Initialize
fetchProducts();
updateCartCount();