// Professional Theme Global JavaScript

class ProfessionalTheme {
  constructor() {
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.initializeComponents();
    this.setupAccessibility();
  }

  setupEventListeners() {
    document.addEventListener('DOMContentLoaded', () => {
      this.initMobileMenu();
      this.initSmoothScrolling();
      this.initAnimationObserver();
      this.initProductVariants();
      this.initCartFunctionality();
      this.initSearchFunctionality();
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
    this.initPerformanceOptimizations();
  }

  setupAccessibility() {
    this.setupKeyboardNavigation();
    this.setupFocusManagement();
    this.setupSkipLinks();
  }

  // Mobile Menu Functionality
  initMobileMenu() {
    const mobileToggle = document.querySelector('.header__mobile-toggle');
    const mobileMenu = document.querySelector('.header__mobile-menu');
    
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

  // Animation Observer
  initAnimationObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    // Observe elements that should animate in
    const animateElements = document.querySelectorAll(
      '.product-card, .hero-banner__text, .section-header'
    );
    
    animateElements.forEach(el => {
      el.classList.add('animate-ready');
      observer.observe(el);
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
        this.updateUrl(selectedVariant);
      }
    }
  }

  updatePrice(variant) {
    const priceElement = document.querySelector('.price--current');
    const comparePriceElement = document.querySelector('.price--compare');
    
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
    const btnText = addToCartBtn?.querySelector('span');
    
    if (addToCartBtn && btnText) {
      if (variant.available) {
        addToCartBtn.disabled = false;
        btnText.textContent = window.variantStrings?.addToCart || 'Add to Cart';
      } else {
        addToCartBtn.disabled = true;
        btnText.textContent = window.variantStrings?.soldOut || 'Sold Out';
      }
    }
  }

  updateUrl(variant) {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('variant', variant.id);
    window.history.replaceState(null, null, currentUrl.toString());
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
    const buttonText = addButton?.querySelector('span');
    const spinner = addButton?.querySelector('.loading-overlay__spinner');
    
    if (!addButton) return;
    
    // Show loading state
    addButton.disabled = true;
    if (buttonText) buttonText.style.display = 'none';
    if (spinner) spinner.classList.remove('hidden');
    
    try {
      const response = await fetch(window.routes?.cart_add_url || '/cart/add', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (response.ok) {
        this.updateCartCount();
        this.showCartNotification('Product added to cart!', 'success');
      } else {
        throw new Error(result.message || 'Failed to add to cart');
      }
    } catch (error) {
      this.showCartNotification(error.message, 'error');
    } finally {
      // Reset button state
      addButton.disabled = false;
      if (buttonText) buttonText.style.display = '';
      if (spinner) spinner.classList.add('hidden');
    }
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      const countElements = document.querySelectorAll('.cart-count-bubble');
      
      countElements.forEach(element => {
        const countSpan = element.querySelector('span[aria-hidden="true"]');
        if (countSpan) {
          countSpan.textContent = cart.item_count;
        }
        element.classList.toggle('hidden', cart.item_count === 0);
      });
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
      top: '2rem',
      right: '2rem',
      padding: '1.5rem 2rem',
      borderRadius: 'var(--border-radius-lg)',
      color: 'white',
      fontWeight: '600',
      zIndex: '9999',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease',
      background: type === 'success' ? 'var(--color-success)' : 
                 type === 'error' ? 'var(--color-error)' : 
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
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }

  // Search Functionality
  initSearchFunctionality() {
    const searchToggle = document.querySelector('.header__search-toggle');
    const searchInput = document.querySelector('.search-input');
    
    if (searchToggle) {
      searchToggle.addEventListener('click', () => {
        this.toggleSearch();
      });
    }
  }

  toggleSearch() {
    // Implement search toggle functionality
    console.log('Search toggle clicked');
  }

  // Lazy Loading
  initLazyLoading() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.classList.remove('lazy');
              imageObserver.unobserve(img);
            }
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  }

  // Performance Optimizations
  initPerformanceOptimizations() {
    // Preload critical resources
    this.preloadCriticalResources();
    
    // Optimize third-party scripts
    this.optimizeThirdPartyScripts();
  }

  preloadCriticalResources() {
    // Preload hero image
    const heroImage = document.querySelector('.hero-banner__image');
    if (heroImage && heroImage.src) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = heroImage.src;
      document.head.appendChild(link);
    }
  }

  optimizeThirdPartyScripts() {
    // Delay non-critical third-party scripts
    window.addEventListener('load', () => {
      setTimeout(() => {
        this.loadDeferredScripts();
      }, 1000);
    });
  }

  loadDeferredScripts() {
    // Implementation for loading deferred scripts
    console.log('Loading deferred scripts...');
  }

  // Keyboard Navigation
  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      // Handle escape key for modals/menus
      if (e.key === 'Escape') {
        this.handleEscapeKey();
      }
      
      // Handle tab navigation
      if (e.key === 'Tab') {
        this.handleTabNavigation(e);
      }
    });
  }

  handleEscapeKey() {
    // Close any open modals, menus, etc.
    const mobileMenu = document.querySelector('.header__mobile-menu.active');
    if (mobileMenu) {
      const toggle = document.querySelector('.header__mobile-toggle');
      this.closeMobileMenu(mobileMenu, toggle);
    }
  }

  handleTabNavigation(e) {
    // Add visible focus indicators
    document.body.classList.add('keyboard-navigation');
  }

  // Focus Management
  setupFocusManagement() {
    // Remove keyboard navigation class on mouse use
    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });

    // Trap focus in modals
    this.setupFocusTrap();
  }

  setupFocusTrap() {
    // Implementation for focus trapping in modals
  }

  // Skip Links
  setupSkipLinks() {
    const skipLinks = document.querySelectorAll('.skip-to-content-link');
    
    skipLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.focus();
          target.scrollIntoView();
        }
      });
    });
  }

  // Handle window resize
  handleResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 990) {
      const mobileMenu = document.querySelector('.header__mobile-menu.active');
      if (mobileMenu) {
        const toggle = document.querySelector('.header__mobile-toggle');
        this.closeMobileMenu(mobileMenu, toggle);
      }
    }
  }

  // Handle scroll events
  handleScroll() {
    const header = document.querySelector('.header');
    if (header) {
      if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
        header.style.boxShadow = 'var(--shadow-md)';
      } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.boxShadow = 'none';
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
document.addEventListener('DOMContentLoaded', () => {
  new ProfessionalTheme();
});

// Export for use in other scripts
window.ProfessionalTheme = ProfessionalTheme;

// Global cart update function
window.updateCartCount = function() {
  if (window.themeInstance) {
    window.themeInstance.updateCartCount();
  }
};