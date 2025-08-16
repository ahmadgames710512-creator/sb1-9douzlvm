// Car Devil Eyes Theme - Global JavaScript

class DevilEyesTheme {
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
      this.initCartFunctionality();
      this.initGallerySwitch();
      this.initFloatingElements();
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
          const headerHeight = document.querySelector('.devil-header')?.offsetHeight || 0;
          const targetPosition = target.offsetTop - headerHeight - 20;
          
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
      '.specs-card, .step-item, .review-card, .stats-card, .feature-highlight'
    );
    
    animateElements.forEach(el => {
      el.classList.add('animate-ready');
      observer.observe(el);
    });
  }

  // Cart Functionality
  initCartFunctionality() {
    // Update cart count on page load
    this.updateCartCount();
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      const countElements = document.querySelectorAll('.cart-count');
      
      countElements.forEach(element => {
        element.textContent = cart.item_count;
        element.style.display = cart.item_count > 0 ? 'flex' : 'none';
      });
    } catch (error) {
      console.error('Failed to update cart count:', error);
    }
  }

  // Gallery Image Switching
  initGallerySwitch() {
    const galleryThumbs = document.querySelectorAll('.gallery-thumb');
    const mainImage = document.querySelector('.product-image');
    
    galleryThumbs.forEach(thumb => {
      thumb.addEventListener('click', function() {
        if (mainImage) {
          mainImage.src = this.src.replace('150x150', '800x600');
          
          // Update active state
          galleryThumbs.forEach(t => t.classList.remove('active'));
          this.classList.add('active');
        }
      });
    });
  }

  // Floating Elements Animation
  initFloatingElements() {
    const particles = document.querySelectorAll('.particle');
    const glowEffects = document.querySelectorAll('.glow-effect');
    
    // Add random delays to particles
    particles.forEach((particle, index) => {
      particle.style.animationDelay = `${index * 0.5}s`;
    });
    
    // Add random delays to glow effects
    glowEffects.forEach((glow, index) => {
      glow.style.animationDelay = `${index * 1}s`;
    });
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
    
    // Optimize animations
    this.optimizeAnimations();
  }

  preloadCriticalResources() {
    // Preload hero image
    const heroImage = document.querySelector('.product-image');
    if (heroImage && heroImage.src) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = heroImage.src;
      document.head.appendChild(link);
    }
  }

  optimizeAnimations() {
    // Pause animations when not visible
    const animatedElements = document.querySelectorAll('[class*="animation"]');
    
    const animationObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
        } else {
          entry.target.style.animationPlayState = 'paused';
        }
      });
    });

    animatedElements.forEach(el => {
      animationObserver.observe(el);
    });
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
    const mobileMenu = document.querySelector('.mobile-menu.active');
    if (mobileMenu) {
      const toggle = document.querySelector('.mobile-menu-toggle');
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
    const header = document.querySelector('.devil-header');
    if (header) {
      if (window.scrollY > 100) {
        header.style.background = 'rgba(0, 0, 0, 0.98)';
        header.style.boxShadow = '0 4px 20px rgba(255, 0, 0, 0.3)';
      } else {
        header.style.background = 'rgba(0, 0, 0, 0.95)';
        header.style.boxShadow = 'none';
      }
    }

    // Parallax effect for floating elements
    const particles = document.querySelectorAll('.particle');
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;

    particles.forEach((particle, index) => {
      const speed = (index + 1) * 0.1;
      particle.style.transform = `translateY(${rate * speed}px)`;
    });
  }

  // Show notification
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `devil-notification devil-notification--${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
      position: 'fixed',
      top: '2rem',
      right: '2rem',
      padding: '1.5rem 2rem',
      borderRadius: '8px',
      color: 'white',
      fontWeight: '600',
      zIndex: '9999',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease',
      background: type === 'success' ? '#00FF00' : 
                 type === 'error' ? '#FF0000' : 
                 type === 'warning' ? '#FFA500' :
                 '#FF0000',
      boxShadow: '0 0 20px rgba(255, 0, 0, 0.5)'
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

  // Utility functions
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
  window.devilEyesTheme = new DevilEyesTheme();
});

// Global functions for theme sections
window.addToCart = function() {
  if (window.devilEyesTheme) {
    window.devilEyesTheme.showNotification('تم إضافة المنتج إلى السلة!', 'success');
  }
};

window.scrollToProduct = function() {
  const productSection = document.getElementById('product');
  if (productSection) {
    productSection.scrollIntoView({
      behavior: 'smooth'
    });
  }
};

// Export for use in other scripts
window.DevilEyesTheme = DevilEyesTheme;