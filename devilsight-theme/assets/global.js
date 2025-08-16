// DevilSight LED Theme - Global JavaScript

class DevilSightTheme {
  constructor() {
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.initializeComponents();
  }

  setupEventListeners() {
    document.addEventListener('DOMContentLoaded', () => {
      this.initMobileMenu();
      this.initSmoothScrolling();
      this.initProductVariants();
      this.initCartFunctionality();
    });

    // Handle viewport changes
    window.addEventListener('resize', this.debounce(() => {
      this.handleResize();
    }, 250));

    // Handle scroll events
    window.addEventListener('scroll', this.throttle(() => {
      this.handleScroll();
    }, 16));
  }

  initializeComponents() {
    this.initLazyLoading();
  }

  // Mobile Menu Functionality
  initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    
    if (mobileToggle && mobileMenu) {
      mobileToggle.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleMobileMenu(mobileMenu, mobileToggle);
      });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!mobileToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
          this.closeMobileMenu(mobileMenu, mobileToggle);
        }
      });

      // Close menu on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeMobileMenu(mobileMenu, mobileToggle);
        }
      });
    }
  }

  toggleMobileMenu(menu, toggle) {
    const isOpen = menu.classList.contains('active');
    
    if (isOpen) {
      this.closeMobileMenu(menu, toggle);
    } else {
      this.openMobileMenu(menu, toggle);
    }
  }

  openMobileMenu(menu, toggle) {
    menu.classList.add('active');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  closeMobileMenu(menu, toggle) {
    menu.classList.remove('active');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // Smooth Scrolling
  initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        
        if (href === '#') {
          e.preventDefault();
          return;
        }

        const target = document.querySelector(href);
        
        if (target) {
          e.preventDefault();
          const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
          const targetPosition = target.offsetTop - headerHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // Product Variants
  initProductVariants() {
    const variantSelectors = document.querySelectorAll('.product-form select');
    const productForm = document.querySelector('.product-form');
    
    if (variantSelectors.length && productForm) {
      variantSelectors.forEach(selector => {
        selector.addEventListener('change', () => {
          this.updateProductVariant();
        });
      });
    }
  }

  updateProductVariant() {
    const form = document.querySelector('.product-form');
    if (!form) return;

    const selectedOptions = Array.from(form.querySelectorAll('select')).map(select => select.value);
    const productJson = document.getElementById('ProductJSON-' + form.dataset.productId);
    
    if (productJson) {
      const variants = JSON.parse(productJson.textContent);
      const selectedVariant = variants.find(variant => {
        return variant.options.every((option, index) => option === selectedOptions[index]);
      });

      if (selectedVariant) {
        this.updatePrice(selectedVariant);
        this.updateAvailability(selectedVariant);
      }
    }
  }

  updatePrice(variant) {
    const priceElement = document.querySelector('.price');
    const comparePriceElement = document.querySelector('.compare-price');
    
    if (priceElement) {
      priceElement.textContent = this.formatMoney(variant.price);
    }
    
    if (comparePriceElement && variant.compare_at_price > variant.price) {
      comparePriceElement.textContent = this.formatMoney(variant.compare_at_price);
      comparePriceElement.style.display = 'inline';
    } else if (comparePriceElement) {
      comparePriceElement.style.display = 'none';
    }
  }

  updateAvailability(variant) {
    const addToCartBtn = document.querySelector('.product-form__cart-submit');
    const btnText = addToCartBtn.querySelector('span');
    
    if (variant.available) {
      addToCartBtn.disabled = false;
      btnText.textContent = window.variantStrings.addToCart || 'Add to Cart';
    } else {
      addToCartBtn.disabled = true;
      btnText.textContent = window.variantStrings.soldOut || 'Sold Out';
    }
  }

  // Cart Functionality
  initCartFunctionality() {
    const cartForms = document.querySelectorAll('.product-form');
    
    cartForms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.addToCart(form);
      });
    });

    // Update cart count on page load
    this.updateCartCount();
  }

  async addToCart(form) {
    const formData = new FormData(form);
    const addButton = form.querySelector('.product-form__cart-submit');
    const buttonText = addButton.querySelector('span');
    
    // Show loading state
    addButton.disabled = true;
    const originalText = buttonText.textContent;
    buttonText.textContent = 'Adding...';
    
    try {
      const response = await fetch(window.routes.cart_add_url, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (response.ok) {
        this.updateCartCount();
        this.showCartNotification('Product added to cart!', 'success');
        buttonText.textContent = 'Added!';
        setTimeout(() => {
          buttonText.textContent = originalText;
          addButton.disabled = false;
        }, 2000);
      } else {
        throw new Error(result.message || 'Failed to add to cart');
      }
    } catch (error) {
      this.showCartNotification(error.message, 'error');
      buttonText.textContent = originalText;
      addButton.disabled = false;
    }
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      const countElement = document.querySelector('.cart-count');
      
      if (countElement) {
        countElement.textContent = cart.item_count;
        countElement.style.display = cart.item_count > 0 ? 'flex' : 'none';
      }
    } catch (error) {
      console.error('Failed to update cart count:', error);
    }
  }

  showCartNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `cart-notification cart-notification--${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
      position: 'fixed',
      top: '100px',
      right: '20px',
      padding: '16px 24px',
      borderRadius: '8px',
      color: 'white',
      fontWeight: '500',
      zIndex: '9999',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease',
      background: type === 'success' ? '#00D982' : 
                 type === 'error' ? '#FF4757' : 
                 'var(--color-primary)'
    });
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  }

  // Lazy Loading
  initLazyLoading() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.classList.remove('lazy');
            imageObserver.unobserve(img);
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  }

  // Handle window resize
  handleResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 768) {
      const mobileMenu = document.querySelector('.mobile-menu.active');
      if (mobileMenu) {
        const toggle = document.querySelector('.mobile-menu-toggle');
        this.closeMobileMenu(mobileMenu, toggle);
      }
    }
  }

  // Handle scroll events
  handleScroll() {
    const header = document.querySelector('.header');
    if (header) {
      if (window.scrollY > 100) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
  }

  // Utility functions
  formatMoney(cents) {
    const dollars = cents / 100;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(dollars);
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// Initialize theme
new DevilSightTheme();

// Export for use in other scripts
window.DevilSightTheme = DevilSightTheme;