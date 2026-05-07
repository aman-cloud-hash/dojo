// 需要添加动画的类名列表
const animationClassNames = [
  'to-top',
  "mobile-to-top",
  "mobile-opacity"
];

// 将类名转换为选择器
const classSelector = animationClassNames.map(cls => `.${cls}`).join(',');
const animateElements = document.querySelectorAll(classSelector);

if (animateElements.length > 0) {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px 50px 0px',
    threshold: 0.2
  };

  // IntersectionObserver 回调
  const handleIntersect = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (el.classList.contains('shake-once')) {
          const intervalId = setInterval(() => {
            el.classList.remove('appear');
            void el.offsetWidth; 
            el.classList.add('appear');
          }, 3000);
          el.__shakeInterval = intervalId;
        } else {
          requestAnimationFrame(() => {
            el.classList.add('appear');
          });
        }

        observer.unobserve(el);
      }
    });
  };

  const observer = new IntersectionObserver(handleIntersect, observerOptions);

  const observeInBatches = (elements, batchSize = 20) => {
    let index = 0;

    const observeNextBatch = () => {
      const batch = Array.from(elements).slice(index, index + batchSize);
      batch.forEach(el => observer.observe(el));
      index += batchSize;

      if (index < elements.length) {
        (window.requestIdleCallback || ((cb) => setTimeout(cb, 150)))(observeNextBatch);
      }
    };

    observeNextBatch();
  };

  observeInBatches(animateElements)
}


gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);

function update(time) {
  lenis.raf(time * 1000);
}

gsap.ticker.add(update);
gsap.ticker.lagSmoothing(0);

const isMobile = window.innerWidth < 992;

class KvBanner extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.init();
  }

  init() {
    const section = this.querySelector('.kv-section');
    const image = section.querySelector('.kv-image');
    const textWrapper = section.querySelector('.kv__text-wrapper');
    const textlogo = section.querySelectorAll('.kv-logo');

    gsap.set(image, {
      clipPath: 'inset(0 0 0 100%)'
    });

    gsap.set(textWrapper, {
      clipPath: 'inset(100% 0 0 0)'
    });
    gsap.set(textlogo, {
      clipPath: 'inset(100% 0 0 0)'
    });

    gsap.timeline()
      .to(image, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1,
        ease: "power2.out"
      })
      .to(textWrapper, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.3,
        ease: "power2.out"
      })
      .to(textlogo, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.3,
        ease: "power2.out"
      }, "<")
  }
}

window.customElements.define('kv-banner', KvBanner);

class ProductShowcase extends HTMLElement {
  constructor() {
    super();
    this.mm = null; 
  }

  connectedCallback() {

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      this.initAnimations();
    } else {
      console.error("GSAP or ScrollTrigger is not loaded.");
    }
  }

  disconnectedCallback() {
    if (this.mm) {
      this.mm.revert();
    }
  }

  initAnimations() {
    const productItems = this.querySelectorAll('.product-showcase-item');
    const rootElement = document.documentElement;

    const updateThemeColor = (item) => {
      gsap.to(rootElement, {
        "--_theme---main-bg": item.getAttribute('data-main-bg'),
        "--_theme---sub-bg": item.getAttribute('data-sub-bg'),
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto"
      });
    }

    this.mm = gsap.matchMedia();

 
    this.mm.add({
      isDesktop: "(min-width: 769px)",
      isMobile: "(max-width: 768px)"
    }, (context) => {
      let { isDesktop, isMobile } = context.conditions;

      if (isDesktop) {
        const wrapper = this.querySelector('.product-showcase');
        const allTexts = this.querySelectorAll('.product-showcase__content');

        // 1. 统一钉住所有文字
        if (wrapper) {
            allTexts.forEach((textEl) => {
            ScrollTrigger.create({
                trigger: wrapper,
                start: "top top",
                end: "bottom bottom",
                pin: textEl,
                pinSpacing: false
            });
            });
        }

        const allFlavoursContainers = this.querySelectorAll('.product-flavours');

      }

      // 2. 颜色渐变和文字 active 切换逻辑
      productItems.forEach((item, index) => {
        const textEl = item.querySelector('.product-showcase__content');
        if (!textEl) return;

        ScrollTrigger.create({
          trigger: item,
          start: isDesktop ? "top 50%" : "top 60%",
          end: isDesktop ? "bottom 50%" : "bottom 60%",
          onEnter: () => {
            updateThemeColor(item);
            textEl.classList.add('active');
          },
          onEnterBack: () => {
            updateThemeColor(item);
            textEl.classList.add('active');
          },
          onLeave: () => {
            textEl.classList.remove('active');
          },
          onLeaveBack: () => {
            textEl.classList.remove('active');
          }
        });
      });

      // 3. 第三个元素的背景处理
      const thirdItem = productItems[2]; 
      const secondItem = productItems[1];
      if (thirdItem && secondItem) {
        const secondImage = secondItem.querySelector('img');
        ScrollTrigger.create({
          trigger: thirdItem,
          start: "top top", 
          onEnter: () => {
            gsap.to(thirdItem, {
              background: "transparent",
              duration: 0,
              overwrite: "auto"
            });
            if (secondImage) {
              gsap.to(secondImage, {
                opacity: 0,
                duration: 0.3,
                ease: "power1.inOut",
                overwrite: "auto"
              });
            }
          },
          onLeaveBack: () => {
            gsap.to(thirdItem, {
              background: "linear-gradient(180deg,  #ABFF9C,  #FAFFB9)",
              duration: 0,
              overwrite: "auto"
            });
            if (secondImage) {
              gsap.to(secondImage, {
                opacity: 1,
                duration: 0.3, 
                ease: "power1.inOut",
                overwrite: "auto"
              });
            }
          }
        });

        if (secondImage) {
          gsap.to(secondImage, {
            opacity: isDesktop ? 1 : 1,
            ease: "none",
            scrollTrigger: {
              trigger: thirdItem,
              start: "top bottom",
              end: isDesktop ? "top top" : "top top",
              scrub: true,
              overwrite: "auto"
            }
          });
        }


      }

      // 4. Logo 视差滚动处理
      const firstSection = productItems[0];
      if (firstSection) {
        const logo1 = firstSection.querySelector('.showcase-pic-logo1');
        const logo2 = firstSection.querySelector('.showcase-pic-logo2');

        if (logo1 && logo2) {
          gsap.to(logo1, {
            y: isMobile ? "-0.5rem" : -55, 
            ease: "none", 
            scrollTrigger: {
              trigger: firstSection,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true
            }
          });

          gsap.to(logo2, {
            y: isMobile ? "-1.8rem" : "-100%", 
            ease: "none",
            scrollTrigger: {
              trigger: firstSection,
              start: "top center",
              end: "bottom bottom",
              scrub: 1, 
              invalidateOnRefresh: true
            }
          });
        }
      }

      // 5. Flavour Item 错落视差处理
      const Section2 = productItems[2];
      if (Section2) {
        if (!isMobile) {
          const desktopColumns = [
              { selector: '.product-flavour-item:nth-child(-n+6)', y: "-=79" },
              { selector: '.product-flavour-item:nth-child(n+7):nth-child(-n+14)', y: "-=330" },
              { selector: '.product-flavour-item:nth-child(n+15)', y: "-=228" }
          ];
          desktopColumns.forEach(config => {
            const targetItems = Section2.querySelectorAll(config.selector);
            if (targetItems.length > 0) {
              gsap.to(targetItems, {
                y: config.y,
                ease: "none",
                scrollTrigger: {
                  trigger: Section2,
                  start: "top bottom",
                  end: "bottom bottom",
                  scrub: 1,
                  invalidateOnRefresh: true
                }
              });
            }
          });
        }

        if (isMobile) {
          // === 移动端：2 列错落视差 (2n+1, 2n+2) ===
          const mobileColumns = [
            { selector: '.product-flavour-item:nth-child(2n+1)', y: "-=2.5rem" },
            { selector: '.product-flavour-item:nth-child(2n+2)', y: "-=5rem" } 
          ];

          mobileColumns.forEach(config => {
            const targetItems = Section2.querySelectorAll(config.selector);
            if (targetItems.length > 0) {
              gsap.to(targetItems, {
                y: config.y,
                ease: "none",
                scrollTrigger: {
                  trigger: Section2,
                  start: "top bottom",
                  end: "bottom bottom",
                  scrub: 1,
                  invalidateOnRefresh: true
                }
              });
            }
          });
        }
      }

    });
  }
}

window.customElements.define('product-showcase-wrapper', ProductShowcase);


class ImageScaleAnimation extends HTMLElement {
  constructor() {
    super();
    this.mm = null;
  }

  connectedCallback() {
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      this.initAnimation();
    } else {
      console.error("GSAP or ScrollTrigger is not loaded.");
    }
  }

  disconnectedCallback() {
    if (this.mm) {
      this.mm.revert();
    }
  }

  initAnimation() {
    const triggerSection = this.querySelector('.liq-scall-img') || this;
    const targetImage = this.querySelector('.image-content-pic');

    if (!targetImage) {
      return;
    }

    this.mm = gsap.matchMedia();

    //  PC 端
    this.mm.add("(min-width: 769px)", () => {
      
      // 1. 设定初始状态
      gsap.set(targetImage, {
        height: () => window.innerHeight * 0.68,
        width: () => window.innerHeight * 0.68 * (359 / 202),
        overflow: "hidden"
      });

      // 2. 创建滚动触发的时间轴
      const scaleTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: triggerSection,
          start: "top top",
          toggleActions: "play none none reverse",
          invalidateOnRefresh: true 
        }
      });

      // 3. 将图片放大到撑满屏幕
      scaleTimeline.to(targetImage, {
        width: () => window.innerWidth,
        height: () => window.innerHeight,
        duration: 1,
        ease: "power2.out"
      });

    });
  }
}

window.customElements.define('image-scale-animation', ImageScaleAnimation);