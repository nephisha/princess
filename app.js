// Kids Dress Collection Data
const products = [
    {
        id: 1,
        name: "Princess Aurora Sparkle Dress",
        price: 89.99,
        image: "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=500&h=500&fit=crop",
        description: "✨ A magical pink dress with golden sparkles that makes every little girl feel like a real princess! Perfect for parties and special occasions.",
        category: "Princess Dresses",
        rating: 5.0,
        reviews: 156,
        inStock: true,
        featured: true,
        ageRange: "3-8 years",
        colors: ["Pink", "Purple", "Blue"],
        emoji: "👑"
    },
    {
        id: 2,
        name: "Unicorn Dreams Rainbow Dress",
        price: 79.99,
        image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&h=500&fit=crop",
        description: "🦄 A magical rainbow dress with unicorn embroidery that brings fairy tales to life! Soft, comfortable, and absolutely enchanting.",
        category: "Fantasy Dresses",
        rating: 4.9,
        reviews: 203,
        inStock: true,
        featured: true,
        ageRange: "2-7 years",
        colors: ["Rainbow", "White", "Lavender"],
        emoji: "🦄"
    },
    {
        id: 3,
        name: "Butterfly Garden Party Dress",
        price: 69.99,
        image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=500&h=500&fit=crop",
        description: "🦋 A beautiful floral dress with butterfly details perfect for garden parties and spring celebrations. Light, airy, and absolutely adorable!",
        category: "Party Dresses",
        rating: 4.8,
        reviews: 124,
        inStock: true,
        featured: true,
        ageRange: "4-10 years",
        colors: ["Floral Pink", "Sky Blue", "Mint Green"],
        emoji: "🦋"
    },
    {
        id: 4,
        name: "Mermaid Tail Shimmer Dress",
        price: 94.99,
        image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=500&h=500&fit=crop",
        description: "🧜‍♀️ Dive into underwater adventures with this shimmering mermaid-inspired dress! Features sequins that catch the light beautifully.",
        category: "Fantasy Dresses",
        rating: 4.7,
        reviews: 89,
        inStock: true,
        ageRange: "3-9 years",
        colors: ["Aqua Blue", "Sea Green", "Pearl White"],
        emoji: "🧜‍♀️"
    },
    {
        id: 5,
        name: "Fairy Tale Ball Gown",
        price: 119.99,
        image: "https://images.unsplash.com/photo-1566479179817-c0ae8e4b4b3d?w=500&h=500&fit=crop",
        description: "✨ The ultimate princess ball gown with layers of tulle and sparkling details. Perfect for the most special occasions and photo shoots!",
        category: "Princess Dresses",
        rating: 5.0,
        reviews: 67,
        inStock: true,
        featured: true,
        ageRange: "4-12 years",
        colors: ["Royal Blue", "Rose Gold", "Champagne"],
        emoji: "👸"
    },
    {
        id: 6,
        name: "Sunflower Summer Dress",
        price: 54.99,
        image: "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=500&h=500&fit=crop",
        description: "🌻 A cheerful sunflower print dress perfect for summer adventures! Comfortable cotton blend that's perfect for everyday wear.",
        category: "Casual Dresses",
        rating: 4.6,
        reviews: 178,
        inStock: true,
        featured: true,
        ageRange: "2-8 years",
        colors: ["Sunflower Yellow", "Daisy White", "Garden Green"],
        emoji: "🌻"
    }
];

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM elements
const productGrid = document.getElementById('productGrid');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const closeCartBtn = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const emptyCart = document.getElementById('emptyCart');
const cartFooter = document.getElementById('cartFooter');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutForm = document.getElementById('checkoutForm');
const cancelCheckout = document.getElementById('cancelCheckout');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    updateCartUI();
    
    // Event listeners
    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);
    checkoutBtn.addEventListener('click', openCheckoutModal);
    cancelCheckout.addEventListener('click', closeCheckoutModal);
    checkoutForm.addEventListener('submit', processOrder);
    
    // New UX improvements
    document.getElementById('searchBtn').addEventListener('click', toggleSearch);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('sizeGuideBtn').addEventListener('click', openSizeGuide);
    document.getElementById('closeSizeGuide').addEventListener('click', closeSizeGuide);
    document.getElementById('mobileMenuBtn').addEventListener('click', toggleMobileMenu);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => filterProducts(e.target.dataset.filter));
    });
    
    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Render products
function renderProducts() {
    const featuredProducts = products.filter(product => product.featured);
    
    productGrid.innerHTML = featuredProducts.map(product => `
        <div class="group bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg border-3 border-princess-pink/20 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:border-princess-pink/40">
            <!-- Product Image -->
            <div class="relative aspect-square overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110">
                
                <!-- Wishlist Button -->
                <button class="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors transform hover:scale-110 border-2 border-princess-pink/30">
                    <span class="text-lg">💖</span>
                </button>

                <!-- Featured Badge -->
                ${product.featured ? `<div class="absolute top-3 left-3 bg-gradient-to-r from-princess-pink to-fairy-purple text-white px-3 py-2 rounded-full text-sm font-playful font-bold flex items-center space-x-1">
                    <span>✨</span>
                    <span>Featured</span>
                    <span>✨</span>
                </div>` : ''}

                <!-- Age Range Badge -->
                <div class="absolute bottom-3 left-3 bg-sunshine-yellow text-fairy-purple px-3 py-1 rounded-full text-xs font-playful font-bold">
                    👶 ${product.ageRange}
                </div>
            </div>

            <!-- Product Info -->
            <div class="p-6 space-y-4">
                <div>
                    <div class="flex items-center space-x-2 mb-2">
                        <span class="text-2xl">${product.emoji}</span>
                        <h3 class="font-playful font-bold text-fairy-purple text-lg line-clamp-2 group-hover:text-princess-pink transition-colors">
                            ${product.name}
                        </h3>
                    </div>
                    <p class="text-sm text-fairy-purple font-cute font-medium">${product.category}</p>
                </div>

                <!-- Description -->
                <p class="text-sm text-fairy-purple font-cute line-clamp-2">${product.description}</p>

                <!-- Rating -->
                <div class="flex items-center space-x-2">
                    <div class="flex items-center space-x-1">
                        ${renderStars(product.rating)}
                    </div>
                    <span class="text-sm text-fairy-purple font-cute font-medium">
                        ${product.rating} ⭐ (${product.reviews} happy parents!)
                    </span>
                </div>

                <!-- Colors -->
                <div class="flex items-center space-x-2">
                    <span class="text-sm font-playful font-medium text-fairy-purple">Colors:</span>
                    <div class="flex space-x-1">
                        ${product.colors.slice(0, 3).map(color => `
                            <div class="w-4 h-4 rounded-full border-2 border-white shadow-sm" style="background: ${getColorCode(color)}" title="${color}"></div>
                        `).join('')}
                    </div>
                </div>

                <!-- Price -->
                <div class="flex items-center justify-between">
                    <span class="text-2xl font-playful font-bold text-princess-pink">
                        $${product.price}
                    </span>
                    <span class="text-xs text-fairy-purple font-cute">Free shipping! 🚚</span>
                </div>

                <!-- Add to Cart Button -->
                <button onclick="addToCart(${product.id})" class="w-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2">
                    <span class="text-xl">🛍️</span>
                    <span>Add to Magic Cart</span>
                    <span class="text-xl">✨</span>
                </button>
            </div>
        </div>
    `).join('');
}

// Render stars
function renderStars(rating) {
    return Array.from({ length: 5 }, (_, i) => {
        const filled = i < Math.floor(rating);
        return `<svg class="h-4 w-4 ${filled ? 'text-yellow-400 fill-current' : 'text-gray-300'}" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>`;
    }).join('');
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    
    // Show feedback
    const button = event.target.closest('button');
    const originalHTML = button.innerHTML;
    button.innerHTML = `
        <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>Adding...</span>
    `;
    button.disabled = true;
    
    setTimeout(() => {
        button.innerHTML = `
            <svg class="h-4 w-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <span>Added!</span>
        `;
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
        }, 1000);
    }, 500);
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

// Update quantity
function updateQuantity(productId, quantity) {
    if (quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = quantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
    }
}

// Update cart UI
function updateCartUI() {
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (totalItems > 0) {
        cartCount.classList.remove('hidden');
    } else {
        cartCount.classList.add('hidden');
    }
    
    // Update cart total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
    
    // Update cart items
    if (cart.length === 0) {
        emptyCart.classList.remove('hidden');
        cartFooter.classList.add('hidden');
        cartItems.innerHTML = `
            <div class="text-center py-12">
                <svg class="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z"></path>
                </svg>
                <p class="text-gray-500 mb-4">Your cart is empty</p>
                <button onclick="toggleCart()" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Continue Shopping
                </button>
            </div>
        `;
    } else {
        emptyCart.classList.add('hidden');
        cartFooter.classList.remove('hidden');
        cartItems.innerHTML = cart.map(item => `
            <div class="flex items-center space-x-4 py-4 border-b-2 border-princess-pink/10 last:border-b-0 bg-white/50 rounded-xl mb-3 p-3">
                <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-xl border-2 border-princess-pink/20">
                <div class="flex-1">
                    <div class="flex items-center space-x-2">
                        <span class="text-lg">${item.emoji}</span>
                        <h4 class="font-playful font-bold text-fairy-purple">${item.name}</h4>
                    </div>
                    <p class="text-sm text-princess-pink font-cute font-medium">$${item.price} each</p>
                    <p class="text-xs text-fairy-purple font-cute">${item.ageRange}</p>
                    <div class="flex items-center space-x-3 mt-2">
                        <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})" class="w-8 h-8 rounded-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white flex items-center justify-center hover:shadow-lg transform hover:scale-110 transition-all">
                            <span class="text-sm font-bold">−</span>
                        </button>
                        <span class="w-8 text-center font-playful font-bold text-fairy-purple">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})" class="w-8 h-8 rounded-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white flex items-center justify-center hover:shadow-lg transform hover:scale-110 transition-all">
                            <span class="text-sm font-bold">+</span>
                        </button>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-fairy-purple hover:text-princess-pink p-2 transform hover:scale-110 transition-all">
                    <span class="text-xl">🗑️</span>
                </button>
            </div>
        `).join('');
    }
}

// Toggle cart sidebar
function toggleCart() {
    const isOpen = !cartSidebar.classList.contains('translate-x-full');
    
    if (isOpen) {
        cartSidebar.classList.add('translate-x-full');
        cartOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    } else {
        cartSidebar.classList.remove('translate-x-full');
        cartOverlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

// Get color code for display
function getColorCode(colorName) {
    const colorMap = {
        'Pink': '#ff6b9d',
        'Purple': '#c44569',
        'Blue': '#4834d4',
        'Rainbow': 'linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1)',
        'White': '#ffffff',
        'Lavender': '#dda0dd',
        'Floral Pink': '#ffb8b8',
        'Sky Blue': '#74b9ff',
        'Mint Green': '#48dbfb',
        'Aqua Blue': '#00cec9',
        'Sea Green': '#00b894',
        'Pearl White': '#f8f9fa',
        'Royal Blue': '#0984e3',
        'Rose Gold': '#fd79a8',
        'Champagne': '#fdcb6e',
        'Sunflower Yellow': '#feca57',
        'Daisy White': '#ffffff',
        'Garden Green': '#00b894'
    };
    return colorMap[colorName] || '#ff6b9d';
}

// Open checkout modal
function openCheckoutModal() {
    if (cart.length === 0) {
        alert('🛒 Your magic cart is empty! Add some beautiful dresses first! ✨');
        return;
    }
    
    updateOrderSummary();
    checkoutModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

// Close checkout modal
function closeCheckoutModal() {
    checkoutModal.classList.add('hidden');
    document.body.style.overflow = '';
}

// Update order summary in checkout modal
function updateOrderSummary() {
    const orderSummary = document.getElementById('orderSummary');
    const modalTotal = document.getElementById('modalTotal');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    modalTotal.textContent = `$${total.toFixed(2)}`;
    
    orderSummary.innerHTML = cart.map(item => `
        <div class="flex justify-between items-center">
            <span>${item.name} x${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
}

// Process order
function processOrder(e) {
    e.preventDefault();
    
    const formData = new FormData(checkoutForm);
    const customerName = document.getElementById('customerName').value;
    const customerEmail = document.getElementById('customerEmail').value;
    const customerAddress = document.getElementById('customerAddress').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    if (!customerName || !customerEmail || !customerAddress || !paymentMethod) {
        alert('🌟 Please fill in all the magical details! ✨');
        return;
    }
    
    // Simulate order processing
    const orderNumber = Math.random().toString(36).substr(2, 9).toUpperCase();
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Show success message
    alert(`🎉 Hooray! Your magical order has been placed! 🎉

Order Number: ${orderNumber}
Princess Name: ${customerName}
Total: $${total.toFixed(2)}

Your beautiful dresses will arrive in 3-5 magical days! 
We'll send updates to ${customerEmail}

Thank you for choosing Little Princess Boutique! ✨👑`);
    
    // Clear cart and close modal
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    closeCheckoutModal();
    toggleCart();
    
    // Reset form
    checkoutForm.reset();
}

// Checkout functionality (legacy)
function checkout() {
    openCheckoutModal();
}
/
/ UX Enhancement Functions

// Toggle search dropdown
function toggleSearch() {
    const dropdown = document.getElementById('searchDropdown');
    const isVisible = !dropdown.classList.contains('invisible');
    
    if (isVisible) {
        dropdown.classList.add('opacity-0', 'invisible');
    } else {
        dropdown.classList.remove('opacity-0', 'invisible');
        document.getElementById('searchInput').focus();
    }
}

// Handle search functionality
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const resultsContainer = document.getElementById('searchResults');
    
    if (query.length < 2) {
        resultsContainer.innerHTML = '';
        return;
    }
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
    
    resultsContainer.innerHTML = filteredProducts.slice(0, 5).map(product => `
        <div class="flex items-center space-x-3 p-2 hover:bg-princess-pink/10 rounded-lg cursor-pointer transition-colors" onclick="scrollToProduct(${product.id})">
            <img src="${product.image}" alt="${product.name}" class="w-10 h-10 object-cover rounded-lg">
            <div class="flex-1 text-left">
                <p class="font-cute font-medium text-fairy-purple text-sm">${product.name}</p>
                <p class="font-cute text-xs text-princess-pink">$${product.price}</p>
            </div>
        </div>
    `).join('') || '<p class="text-fairy-purple font-cute text-center py-4">No dresses found 😢</p>';
}

// Scroll to product
function scrollToProduct(productId) {
    document.getElementById('searchDropdown').classList.add('opacity-0', 'invisible');
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').innerHTML = '';
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

// Filter products
function filterProducts(category) {
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active', 'bg-gradient-to-r', 'from-princess-pink', 'to-fairy-purple', 'text-white');
        btn.classList.add('bg-white/80', 'text-fairy-purple');
    });
    
    const activeBtn = document.querySelector(`[data-filter="${category}"]`);
    activeBtn.classList.add('active', 'bg-gradient-to-r', 'from-princess-pink', 'to-fairy-purple', 'text-white');
    activeBtn.classList.remove('bg-white/80', 'text-fairy-purple');
    
    // Filter and render products
    const filteredProducts = category === 'all' ? products : products.filter(p => p.category === category);
    renderFilteredProducts(filteredProducts);
}

// Render filtered products
function renderFilteredProducts(productsToRender) {
    productGrid.innerHTML = productsToRender.map(product => `
        <div class="group bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg border-3 border-princess-pink/20 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:border-princess-pink/40">
            <!-- Product Image -->
            <div class="relative aspect-square overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
                <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110">
                
                <!-- Wishlist Button -->
                <button class="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors transform hover:scale-110 border-2 border-princess-pink/30">
                    <span class="text-lg">💖</span>
                </button>

                <!-- Featured Badge -->
                ${product.featured ? `<div class="absolute top-3 left-3 bg-gradient-to-r from-princess-pink to-fairy-purple text-white px-3 py-2 rounded-full text-sm font-playful font-bold flex items-center space-x-1">
                    <span>✨</span>
                    <span>Featured</span>
                    <span>✨</span>
                </div>` : ''}

                <!-- Age Range Badge -->
                <div class="absolute bottom-3 left-3 bg-sunshine-yellow text-fairy-purple px-3 py-1 rounded-full text-xs font-playful font-bold">
                    👶 ${product.ageRange}
                </div>

                <!-- Quick View Button -->
                <button onclick="quickView(${product.id})" class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-fairy-purple px-3 py-1 rounded-full text-xs font-playful font-bold hover:bg-princess-pink hover:text-white transition-all">
                    👀 Quick View
                </button>
            </div>

            <!-- Product Info -->
            <div class="p-6 space-y-4">
                <div>
                    <div class="flex items-center space-x-2 mb-2">
                        <span class="text-2xl">${product.emoji}</span>
                        <h3 class="font-playful font-bold text-fairy-purple text-lg line-clamp-2 group-hover:text-princess-pink transition-colors">
                            ${product.name}
                        </h3>
                    </div>
                    <p class="text-sm text-fairy-purple font-cute font-medium">${product.category}</p>
                </div>

                <!-- Description -->
                <p class="text-sm text-fairy-purple font-cute line-clamp-2">${product.description}</p>

                <!-- Rating -->
                <div class="flex items-center space-x-2">
                    <div class="flex items-center space-x-1">
                        ${renderStars(product.rating)}
                    </div>
                    <span class="text-sm text-fairy-purple font-cute font-medium">
                        ${product.rating} ⭐ (${product.reviews} happy parents!)
                    </span>
                </div>

                <!-- Colors -->
                <div class="flex items-center space-x-2">
                    <span class="text-sm font-playful font-medium text-fairy-purple">Colors:</span>
                    <div class="flex space-x-1">
                        ${product.colors.slice(0, 3).map(color => `
                            <div class="w-4 h-4 rounded-full border-2 border-white shadow-sm" style="background: ${getColorCode(color)}" title="${color}"></div>
                        `).join('')}
                    </div>
                </div>

                <!-- Price -->
                <div class="flex items-center justify-between">
                    <span class="text-2xl font-playful font-bold text-princess-pink">
                        $${product.price}
                    </span>
                    <span class="text-xs text-fairy-purple font-cute">Free shipping! 🚚</span>
                </div>

                <!-- Add to Cart Button -->
                <button onclick="addToCart(${product.id})" class="w-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2">
                    <span class="text-xl">🛍️</span>
                    <span>Add to Magic Cart</span>
                    <span class="text-xl">✨</span>
                </button>
            </div>
        </div>
    `).join('');
}

// Open size guide
function openSizeGuide() {
    document.getElementById('sizeGuideModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

// Close size guide
function closeSizeGuide() {
    document.getElementById('sizeGuideModal').classList.add('hidden');
    document.body.style.overflow = '';
}

// Toggle mobile menu
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    const isVisible = !menu.classList.contains('invisible');
    
    if (isVisible) {
        menu.classList.add('opacity-0', 'invisible');
    } else {
        menu.classList.remove('opacity-0', 'invisible');
    }
}

// Quick view functionality
function quickView(productId) {
    const product = products.find(p => p.id === productId);
    alert(`👗 ${product.name}\n\n${product.description}\n\nPrice: $${product.price}\nAge Range: ${product.ageRange}\nColors: ${product.colors.join(', ')}\n\n✨ Click "Add to Magic Cart" to purchase!`);
}

// Enhanced add to cart with better UX feedback
const originalAddToCart = addToCart;
addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    
    // Show loading state
    const button = event.target.closest('button');
    const originalHTML = button.innerHTML;
    button.innerHTML = `
        <div class="flex items-center justify-center space-x-2">
            <div class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Adding Magic...</span>
        </div>
    `;
    button.disabled = true;
    
    setTimeout(() => {
        originalAddToCart(productId);
        
        // Success feedback
        button.innerHTML = `
            <div class="flex items-center justify-center space-x-2">
                <span class="text-xl">✅</span>
                <span>Added to Cart!</span>
                <span class="text-xl">✨</span>
            </div>
        `;
        
        // Show toast notification
        showToast(`${product.emoji} ${product.name} added to your magic cart!`, 'success');
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
        }, 1500);
    }, 800);
}

// Toast notification system
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed top-24 right-4 z-50 bg-gradient-to-r ${
        type === 'success' ? 'from-mint-green to-sky-blue' : 'from-princess-pink to-fairy-purple'
    } text-white px-6 py-4 rounded-full font-playful font-bold shadow-xl transform translate-x-full transition-transform duration-300`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.remove('translate-x-full');
    }, 100);
    
    setTimeout(() => {
        toast.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}