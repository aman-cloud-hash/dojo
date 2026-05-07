// 需要添加动画的类名列表
const animationClassNames = [
  'to-top',
  'cmbty-animate',
  'scall-img',
  'small-scroll-img',
  'shake-once',
  'draw-line',
  "mobile-to-top"
];

// 将类名转换为选择器
const classSelector = animationClassNames.map(cls => `.${cls}`).join(',');
const animateElements = document.querySelectorAll(classSelector);

if (animateElements.length > 0) {
  // IntersectionObserver 配置
  const observerOptions = {
    root: null, // 视口
    rootMargin: '0px 0px 50px 0px', // 底部提前 50px
    threshold: 0.3 // 30% 可见触发
  };

  // IntersectionObserver 回调
  const handleIntersect = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        // 判断是否是 shake-once 类型
        if (el.classList.contains('shake-once')) {
          // 每3秒触发一次动画
          const intervalId = setInterval(() => {
            el.classList.remove('appear');
            void el.offsetWidth; // 强制 reflow，使动画可以重新触发
            el.classList.add('appear');
          }, 3000);
          // 为了避免内存泄露，将定时器挂在元素上
          el.__shakeInterval = intervalId;
        } else {
          // 普通动画只触发一次
          requestAnimationFrame(() => {
            el.classList.add('appear');
          });
        }

        observer.unobserve(el); // 停止观察
      }
    });
  };

  const observer = new IntersectionObserver(handleIntersect, observerOptions);

  // 分批观察函数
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

  // 初始化
  observeInBatches(animateElements)
}

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();
// 同步 ScrollTrigger 更新
lenis.on('scroll', ScrollTrigger.update);
// 使用 GSAP ticker 更新 Lenis 
gsap.ticker.add((time) => {
  lenis.raf(time * 1000); // 将时间转换为毫秒
});
// 禁用 GSAP 延迟平滑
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


class LazyVideo extends HTMLElement {
  constructor() {
    super();
    this.observer = null;
  }

  connectedCallback() {
    this.video = this.querySelector('video');
    if (!this.video) return;

    this.video.preload = 'none';
    this.video.controls = this.hasAttribute('controls');

    // 根据屏幕宽度判断是否启用
    const enableOn = this.getAttribute('enable-on') || 'all'; // all / mobile / pc

    if (
      enableOn === 'all' ||
      (enableOn === 'mobile' && this.isMobileWidth()) ||
      (enableOn === 'pc' && !this.isMobileWidth())
    ) {
      this.initObserver();
    }
  }

  isMobileWidth() {
    return window.innerWidth <= 992;
  }

  initObserver() {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.playVideo();
        }
      });
    }, {
      threshold: 0.1
    });

    this.observer.observe(this);
  }

  playVideo() {
    // if (this.video.paused) {

    this.video.play().catch(() => { });
    // }
  }

  pauseVideo() {
    if (!this.video.paused) {
      this.video.pause();
    }
  }

  disconnectedCallback() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

window.customElements.define('lazy-video', LazyVideo);




class LazyVideo1 extends HTMLElement {
  constructor() {
    super();
    this.observer = null;
    this.video = null;
    this.currentMode = null; // 'mobile' 或 'pc'
    this.resizeHandler = null;
  }

  connectedCallback() {
    this.video = this.querySelector('video');
    if (!this.video) return;

    // 设置基本属性
    this.video.preload = 'none';
    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    this.video.controls = this.hasAttribute('controls');

    // 初始设置视频源
    this.updateVideoSrc();

    // 判断是否启用
    const enableOn = this.getAttribute('enable-on') || 'all';
    if (
      enableOn === 'all' ||
      (enableOn === 'mobile' && this.isMobileWidth()) ||
      (enableOn === 'pc' && !this.isMobileWidth())
    ) {
      this.initObserver();
    }

    // 监听窗口尺寸变化
    this.resizeHandler = () => this.updateVideoSrc();
    window.addEventListener('resize', this.resizeHandler);
  }

  isMobileWidth() {
    return window.innerWidth <= 992;
  }

  updateVideoSrc() {
    const isMobile = this.isMobileWidth();
    const mode = isMobile ? 'mobile' : 'pc';
    if (this.currentMode === mode) return;

    this.currentMode = mode;
    const mobileSrc = this.video.dataset.srcMobile;
    const pcSrc = this.video.dataset.srcPc;
    const newSrc = isMobile ? mobileSrc : pcSrc;

    if (this.video.src !== newSrc) {
      this.video.src = newSrc;
      // 重新加载并尝试播放
      this.video.load();
      this.playVideo();
    }
  }

  initObserver() {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.playVideo();
          } else {
            this.pauseVideo();
          }
        });
      },
      { threshold: 0.3 }
    );

    this.observer.observe(this);
  }

  playVideo() {
    this.video.play().catch(() => { });
  }

  pauseVideo() {
    if (!this.video.paused) {
      this.video.pause();
    }
  }

  disconnectedCallback() {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }
}

window.customElements.define('lazy-video1', LazyVideo1);




class useSwitch extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.init();

    requestAnimationFrame(() => {
      const defaultTab = this.querySelector('.hs-tab.active');
      if (defaultTab) this.moveIndicatorTo(defaultTab);
    });
  }
  init() {
    this.tabIndicator = this.querySelector('.hs-tab-indicator');
    this.hsTabs = this.querySelector('.hs-tabs');
    this.tabs = this.querySelectorAll(".tab");
    this.lists = this.querySelectorAll(".hs__item-list");
    this.videoWrapper = this.querySelector(".hs__item-video-wrapper");
    this.videoEl = this.videoWrapper?.querySelector("video");

    // 保存两个视频源（直接从 <source> 标签中提取）
    if (this.videoEl) {
      const sources = this.videoEl.querySelectorAll("source");
      this.pcVideoSrc = [...sources].find(s => s.media.includes("min-width"))?.src || "";
      this.mobVideoSrc = [...sources].find(s => s.media.includes("max-width"))?.src || "";
    }

    this.tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        this.querySelector(".tab.active")?.classList.remove("active");
        tab.classList.add("active");
        this.moveIndicatorTo(tab);
        this.switchItem(i)
      })
    })


  }
  moveIndicatorTo(tabEl) {
    const tabRect = tabEl.getBoundingClientRect();
    const containerRect = this.hsTabs.getBoundingClientRect();
    const left = tabRect.left - containerRect.left + this.hsTabs.scrollLeft;
    const width = tabRect.width;

    this.tabIndicator.style.transform = `translateX(${left}px)`;
    this.tabIndicator.style.width = `${width}px`;
  }
  switchItem(i) {
    this.lists.forEach(list => list.style.display = 'none');
    this.lists[i].style.display = 'flex';

    if (!this.videoEl) return;

    if (this.lists[i].classList.contains("hs__item-video-wrapper")) {
      // 判断设备
      const isMobile = window.matchMedia("(max-width: 991px)").matches;
      const newSrc = isMobile ? this.mobVideoSrc : this.pcVideoSrc;

      // 如果当前视频不是对应分辨率的资源，则更新
      if (this.videoEl.src !== newSrc) {
        this.videoEl.src = newSrc;
        this.videoEl.load();
      }

      this.videoEl.currentTime = 0;
      this.videoEl.play().catch(() => { });
    } else {
      this.videoEl.pause();
      this.videoEl.currentTime = 0;
    }
  }
}

window.customElements.define("use-switch", useSwitch);





class CustomSwiper extends HTMLElement {
  constructor() {
    super();
    this.swiper = null;
  }

  connectedCallback() {
    this.initSwiper();
  }

  disconnectedCallback() {
    // 在元素被移除时销毁 Swiper
    if (this.swiper) {
      this.swiper.destroy(true, true);
      this.swiper = null;
    }
  }

  initSwiper() {
    const swiperContainer = this.querySelector('.swiper, .swiper-container');
    if (!swiperContainer) {
      console.error('[CustomSwiper] Swiper container not found');
      return;
    }

    // 支持禁用（mobile/desktop）
    const disableOn = this.getAttribute('disable-on'); // 'mobile' 或 'desktop'
    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    if ((disableOn === 'mobile' && isMobile) || (disableOn === 'desktop' && !isMobile)) {
      console.log(`[CustomSwiper] Disabled on ${disableOn}`);
      return;
    }


    const getAttr = (name, fallback, parser = (v) => v) => {
      const val = this.getAttribute(name);
      return val !== null ? parser(val) : fallback;
    };

    const slidesPerView = getAttr('slides-per-view', 1, parseFloat);
    const spaceBetween = getAttr('space-between', 10, parseFloat);
    const loop = getAttr('loop', true, (v) => v !== 'false');
    const centeredSlides = getAttr('centered-slides', false, (v) => v === 'true');
    const slidesPerGroup = getAttr('slides-per-group', 1, parseInt);

    let grid = undefined;
    try {
      grid = JSON.parse(this.getAttribute('grid') || 'null');
    } catch {
      grid = undefined;
    }


    let breakpoints = {};
    try {
      breakpoints = JSON.parse(this.getAttribute('breakpoints') || '{}');
    } catch (error) {
      console.error('[CustomSwiper] Invalid breakpoints JSON');
    }


    const paginationEnabled = this.hasAttribute('pagination');
    const navigationEnabled = this.hasAttribute('navigation');
    const prevButton = navigationEnabled ? this.querySelector('.swiper-prev') : null;
    const nextButton = navigationEnabled ? this.querySelector('.swiper-next') : null;

    const config = {
      slidesPerView,
      spaceBetween,
      loop,
      centeredSlides,
      slidesPerGroup,
      breakpoints,
      ...(grid ? { grid } : {}),
      ...(navigationEnabled ? { navigation: { prevEl: prevButton, nextEl: nextButton } } : {}),
      ...(paginationEnabled ? { pagination: { el: this.querySelector('.swiper-pagination'), clickable: true } } : {}),
    };

    this.swiper = new Swiper(swiperContainer, config);
  }
}

window.customElements.define('custom-swiper', CustomSwiper);



class ProductStack extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.corTrigger = this.closest('.available_color') || this;
    this.corItems = this.querySelectorAll('.available_color-item');
    this.corTexts = this.querySelectorAll('.available_color-name');

    if (!this.corItems.length) return;

    // 初始化
    this.corItems.forEach((item, index) => {
      gsap.set(item, { x: 0, zIndex: 5 - index });
      gsap.set(this.corTexts[index], { opacity: 0, y: 5 });
    });

    // matchMedia 响应式
    const mm = gsap.matchMedia();

    mm.add("(min-width: 992px)", () => {
      // --- 桌面端 ---
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.corTrigger,
          start: 'top 20%',
          end: 'bottom top',
          toggleActions: 'play none none reverse',
        }
      });

      tl.to(this.corItems, {
        x: (index) => (index - (this.corItems.length - 1) / 2) * 206,
        duration: 1,
        ease: 'power2.out',
        stagger: 0
      }).to(this.corTexts, {
        y: 0,
        opacity: 1,
        duration: 0.2,
        ease: 'power2.out'
      });
    });
    mm.add("(max-width: 991px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.corTrigger,
          start: 'top 10%',
          toggleActions: 'play none none reverse',
        }
      });

      const itemsPerRow = 3; // 每行3个
      const itemWidth = 96;  // 单个元素宽度
      const gap = 24;        // 元素间距
      const totalItems = this.corItems.length;

      tl.to(this.corItems, {
        x: (index) => {
          const rowIndex = index % itemsPerRow;
          const row = Math.floor(index / itemsPerRow);
          const remaining = totalItems - row * itemsPerRow;
          const isLastRow = remaining < itemsPerRow && index >= totalItems - remaining;

          const currentRowCount = isLastRow ? remaining : itemsPerRow;
          const rowWidth = currentRowCount * itemWidth + (currentRowCount - 1) * gap;
          const offsetX = (rowWidth - itemWidth) / 2; // 居中该行

          return rowIndex * (itemWidth + gap) - offsetX;
        },
        y: (index) => Math.floor(index / itemsPerRow) * (itemWidth + 250),
        duration: 0.8,
        ease: 'power2.out',
        stagger: 0
      }).to(this.corTexts, {
        y: 0,
        opacity: 1,
        duration: 0.2,
        ease: 'power2.out'
      });
    });


  }
}

window.customElements.define('c-product-stack', ProductStack);







class TasteScrollAnim extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    if (!isMobile) {
      this.init();
    }
  }

  init() {
    const triggerEl = this.querySelector(".dual_mesh-stick-box");
    const tasteContent = this.querySelector(".dual_mesh-content");
    const tasteImagePic = this.querySelector(".dual_mesh-video");
    const numNodes = this.querySelectorAll('.num-rt-tle');
    // 初始状态
    gsap.set(tasteContent, {
      xPercent: 100,
      y: 0
    });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: triggerEl,
        start: "top top",
        end: "+=100%",
        scrub: true,
        invalidateOnRefresh: true
      }
    });
    tl.to(tasteContent, {
      xPercent: 0,
      ease: "none",
      duration: 1,
    }, 0)
      .to(tasteImagePic, {
        clipPath: "inset(0% 0% 0% 0%)",
        xPercent: -50,
        ease: "none",
        duration: 1,
      }, 0)
      .add(() => {
        numNodes.forEach(numNode => {
          const targetNumber = parseInt(numNode.dataset.target) || 100;
          const obj = { value: 0 };
          gsap.to(obj, {
            value: targetNumber,
            duration: 1.5,
            ease: "none",
            onUpdate: () => {
              numNode.textContent = Math.floor(obj.value);
            }
          });
        });
      });

  }
}

window.customElements.define("taste-scroll-anim", TasteScrollAnim);


class FlavorCarousel extends HTMLElement {
  constructor() {
    super();
    this.swiper = null;
    this.categories = [
      { label: 'Pods(28 FLavours)', key: 'all' },
      { label: '10 Single-Flavour Pack', key: 'single' },
      { label: '5 Dual-Flavour Pack', key: 'dual' }
    ];
    this.flavorData = [
      {
        name: "Blueberry Sour Raspberry",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-1-1.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-1.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour1.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour1.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull1.webp"
      },
      {
        name: "Juicy Peach",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour2.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour2.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull2.webp"
      },
      {
        name: "STRAW-RASPBERRY CHERRY ICE",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour3.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour3.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull3.webp"
      },
      {
        name: "Cool Menthol",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-4.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-4.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour4.webp?v=0.1",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour4.webp?v=0.1",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull4.webp"
      },
      {
        name: "STRAWBERRY ICE",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour5.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour5.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull5.webp"
      },
      {
        name: "Pink LEMONade",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour6.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour6.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull6.webp"
      },
      {
        name: "Lemon LIme",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-3.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-3.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour7.webp?v=0.1",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour7.webp?v=0.1",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull7.webp"
      },
      {
        name: "Black Grape",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-1-1.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-1.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour8.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour8.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull8.webp"
      },
      {
        name: "Watermelon Ice",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour9.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour9.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull9.webp"
      },
      {
        name: "Classic Tobacco",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-1-1.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-1.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour10.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour10.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull10.webp"
      },
      {
        name: "Sour Berry",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour11.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour11.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull11.webp"
      },
      {
        name: "Blueberry",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-4.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-4.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour12.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour12.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull12.webp"
      },
      {
        name: "Kiwi Passion Fruit Guava",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-3.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-3.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour13.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour13.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull13.webp"
      },
      {
        name: "Fizzy Cherry",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour14.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour14.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull14.webp"
      },
      {
        name: "Pineapple Ice",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour15.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour15.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull15.webp"
      },
      {
        name: "Banana Ice",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour16.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour16.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull16.webp"
      },
      {
        name: "Sour Peach Gummy",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour17.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour17.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull17.webp"
      },
      {
        name: "Lemon Sherbet",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour18.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour18.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull18.webp"
      },
      {
        name: "Double Apple",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour19.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour19.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull19.webp"
      },
      {
        name: "Blue Razz Lemonade",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-4.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-4.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour20.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour20.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull20.webp"
      },
      {
        name: "Ten Tangerines",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour21.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour21.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull21.webp"
      },
      {
        name: "Lychee Ice",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour22.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour22.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull22.webp"
      },
      {
        name: "Lime Pomegranate",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-3.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-3.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour23.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour23.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull23.webp"
      },
      {
        name: "Pineapple Peach MangO",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour24.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour24.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull24.webp"
      },
      {
        name: "Triple MangO",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour25.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour25.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull25.webp"
      },
      {
        name: "Pomelo Soda",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour26.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour26.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull26.webp"
      },

      {
        name: "HUBA",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour27.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour27.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull27.webp?v=0.1"
      },
      {
        name: "I Bru",
        categories: ["all"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour28.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour28.webp",
        imgFlavourFull: "./assets/img/product/blast-30k/flavourfull28.webp?v=0.1"
      },


      {
        name: "Blueberry Sour Raspberry",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-1-1.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-1.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour1.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour1.webp"
      },

      {
        name: "Cool Menthol",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-4.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-4.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour4.webp?v=0.1",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour4.webp?v=0.1"
      },
      {
        name: "STRAWBERRY ICE",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour5.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour5.webp"
      },
      {
        name: "Pink LEMONade",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour6.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour6.webp"
      },
      {
        name: "Lemon LIme",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-3.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-3.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour7.webp?v=0.1",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour7.webp?v=0.1"
      },

      {
        name: "Watermelon Ice",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour9.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour9.webp",
      },

      {
        name: "Blueberry",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-4.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-4.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour12.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour12.webp",
      },

      {
        name: "Fizzy Cherry",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour14.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour14.webp"
      },
      {
        name: "Pineapple Ice",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour15.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour15.webp"
      },

      {
        name: "Blue Razz Lemonade",
        categories: ['single'],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-4.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-4.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour20.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour20.webp"
      },



      {
        name: "Strawberry edition",
        cateName1: "STRAWBERRY ICE",
        cateName2: "STRAW-RASPBERRY CHERRY ICE",
        categories: ["dual"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour-double1.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour-double1.webp"
      },
      {
        name: "Pineapple edition",
        cateName1: "Pineapple Ice",
        cateName2: "PINEAPPLE PEACH MANGO",
        categories: ["dual"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-5.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-5.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour-double2.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour-double2.webp"
      },
      {
        name: "Cheery edition",
        cateName1: "Fizzy Cherry",
        cateName2: "STRAW-RASPBERRY CHERRY ICE",
        categories: ["dual"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-2.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-2.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour-double3.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour-double3.webp"
      },
      {
        name: "Blueberry edition",
        cateName1: "Blueberry Sour Raspberry",
        cateName2: "Blueberry",
        categories: ["dual"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-1-1.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-1.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour-double4.webp",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour-double4.webp"
      },
      {
        name: "Lemon edition",
        cateName1: "Lemon LIme",
        cateName2: "Lemon Sherbet",
        categories: ["dual"],
        imgTopMobile: "./assets/img/product/blast-30k/Mob-13-3.webp",
        imgTopDesktop: "./assets/img/product/blast-30k/13-3.webp",
        imgBottomMobile: "./assets/img/product/blast-30k/flavour-double5.webp?v=0.1",
        imgBottomDesktop: "./assets/img/product/blast-30k/flavour-double5.webp?v=0.1"
      }


    ];
  }

  connectedCallback() {
    this.innerHTML = `
        <div class="flavor-tabs-scroll-box">
       <div class="flavor-tabs-scroll">
        <div class="flavor-tabs">
        <div class="flavor-tab-indicator"></div>
          ${this.categories
        .map(
          (c, i) =>
            `<button class="flavor-tab tab ${i === 0 ? "active" : ""}" data-category="${c.key}">${c.label}</button>`
        )
        .join("")}
        </div>
      </div>
       </div>

      <div class="swiper-container opal__flavor-inner">
        <div class="opal__flavor-container swiper-wrapper" id="flavor-swiper-wrapper"></div>
        <div class="flavor-button-inner">
          <div class="flavor-button-svg flavor-button-prev">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="18" transform="matrix(-1 0 0 1 36 0)" fill="black"></circle>
            <path d="M14.3753 18.6615C14.0106 18.2959 14.0103 17.7036 14.3743 17.3375L14.3739 17.3371L21.1998 10.5C21.9308 11.2322 21.9308 12.4194 21.1998 13.1517L16.3594 18L21.1998 22.8483C21.9308 23.5806 21.9308 24.7678 21.1998 25.5L14.3739 18.6629L14.3753 18.6615Z" fill="white"></path>
          </svg>
        </div>
        <div class="flavor-button-svg flavor-button-next">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="18" fill="black"></circle>
            <path d="M21.6247 18.6615C21.9894 18.2959 21.9897 17.7036 21.6257 17.3375L21.6261 17.3371L14.8002 10.5C14.0692 11.2322 14.0692 12.4194 14.8002 13.1517L19.6406 18L14.8002 22.8483C14.0692 23.5806 14.0692 24.7678 14.8002 25.5L21.6261 18.6629L21.6247 18.6615Z" fill="white"></path>
          </svg>
          </div>
        </div>
       
      </div>
    `;
    this.initSwiper();
    this.flavorData1 = this.flavorData.filter(item => item.categories.includes('all'));
    this.renderFlavorSlides(this.flavorData1);
    this.bindTabs();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        // const defaultTab = this.querySelector('.flavor-tab.active');
        // if (defaultTab) this.moveIndicatorTo(defaultTab);
        document.fonts.ready.then(() => {
          const defaultTab = this.querySelector('.flavor-tab.active');
          if (defaultTab) this.moveIndicatorTo(defaultTab);
        });
      });
    });

  }

  initSwiper() {
    this.swiper = new Swiper(this.querySelector(".opal__flavor-inner"), {
      slidesPerView: 1,
      spaceBetween: 20,
      pagination: false,
      grid: {
        rows: 1
      },
      breakpoints: {
        0: {
          slidesPerView: 2,
          spaceBetween: 7,
          grid: {
            rows: 2,
            fill: "row",

          },
        },
        992: {
          slidesPerView: 5,
          slidesPerGroup: 5,
          spaceBetween: 20,
          grid: {
            rows: 1,
          },
        },
      },
      navigation: {
        nextEl: this.querySelector(".flavor-button-next"),
        prevEl: this.querySelector(".flavor-button-prev"),
      },
    });
  }

  renderFlavorSlides(items) {
    const wrapper = this.querySelector("#flavor-swiper-wrapper");
    wrapper.innerHTML = "";

    for (let i = 0; i < items.length; i += 1) {
      const group = items.slice(i, i + 1);

      const slide = document.createElement("div");
      slide.className = "swiper-slide";

      slide.innerHTML = group.map(item => {
        const isFeatured = item.categories.includes("dual");
        const isFeaturedAll = item.categories.includes("all");

        return `
        <div class="opal__flavor-slide">
          <div class="opal__flavor-inner">
           

            <div class="flavor__content-inner">
             
             ${isFeaturedAll ?
            `<picture class="flavor__img-bottom"> <source media="(max-width: 1023px)" srcset="${item.imgFlavourFull}"> <source media="(min-width: 1024px)" srcset="${item.imgFlavourFull}"> <img src="${item.imgFlavourFull}"> </picture>` :
            `<picture class="opal__flavor__image-wrapper">
                  <source media="(max-width: 1023px)" srcset="${item.imgTopMobile}">
                  <source media="(min-width: 1024px)" srcset="${item.imgTopDesktop}">
                  <img src="${item.imgTopDesktop}">
                </picture>
                 <picture class="flavor__img-bottom">
                  <source media="(max-width: 1023px)" srcset="${item.imgBottomMobile}">
                  <source media="(min-width: 1024px)" srcset="${item.imgBottomDesktop}">
                  <img src="${item.imgBottomDesktop}">
                </picture>
                 ${isFeatured ? `
               <div class="flavor_bottom-cnt">
               <div class="flavor_bottom-txt">${item.cateName1}</div>
               <div class="flavor_bottom-txt">${item.cateName2}</div>
               </div>
            ` : ''}`
          }
              </div>
              <div class="flavor__txt-bottom">${item.name}</div>


          </div>
        </div>
      `;
      }).join("");

      wrapper.appendChild(slide);
    }

    this.swiper.update();
    this.swiper.slideTo(0);
  }
  moveIndicatorTo(tabEl) {
    const indicator = this.querySelector('.flavor-tab-indicator');
    const container = this.querySelector('.flavor-tabs');

    const tabRect = tabEl.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const left = tabRect.left - containerRect.left + container.scrollLeft;
    const width = tabRect.width;

    indicator.style.transform = `translateX(${left}px)`;
    indicator.style.width = `${width}px`;
  }


  bindTabs() {
    const tabs = this.querySelectorAll(".tab");
    const scrollContainer = this.querySelector(".flavor-tabs-scroll-box");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        this.querySelector(".tab.active")?.classList.remove("active");
        tab.classList.add("active");

        this.moveIndicatorTo(tab);
        const cat = tab.dataset.category;
        // const filtered =
        //   cat === "all"
        //     ? this.flavorData
        //     : this.flavorData.filter(item => item.categories.includes(cat));
        const filtered = this.flavorData.filter(item => item.categories.includes(cat));

        this.renderFlavorSlides(filtered);

        if (window.innerWidth <= 992) {
          const container = scrollContainer;
          const containerWidth = container.offsetWidth;
          const scrollLeft = container.scrollLeft;
          const maxScroll = container.scrollWidth - containerWidth;

          const tabLeft = tab.offsetLeft;
          const tabWidth = tab.offsetWidth;
          const tabRight = tabLeft + tabWidth;

          let targetScroll = tabLeft + tabWidth / 2 - containerWidth / 2;

          // 如果点击的是第一个 tab，靠左贴边
          if (tabLeft < containerWidth / 2) {
            targetScroll = 0;
          }

          // 如果点击的是最后一个 tab，靠右贴边
          if (tabRight > container.scrollWidth - containerWidth / 2) {
            targetScroll = maxScroll;
          }

          // 限制在合法范围内
          targetScroll = Math.max(0, Math.min(targetScroll, maxScroll));

          if (Math.abs(targetScroll - scrollLeft) > 5) {
            container.scrollTo({ left: targetScroll, behavior: "smooth" });
          }

        }

      });
    });
  }
}

window.customElements.define("flavor-carousel", FlavorCarousel);



class NumCounter extends HTMLElement {
  constructor() {
    super();
    this.observer = null;
    this.numEl = null;
    this.targetValue = 0;
    this.hasAnimated = false;
  }

  connectedCallback() {
    this.numEl = this.querySelector('.num-rt-tle');
    if (!this.numEl) return;

    this.targetValue = parseInt(this.numEl.dataset.target, 10) || 0;

    if (!isMobile) return;


    // 仅大于992时执行滚动动画
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.hasAnimated) {
          this.hasAnimated = true;
          this.animateNumber();
          this.observer.disconnect();
        }
      });
    }, { threshold: 0.5 });

    this.observer.observe(this.numEl);
  }

  animateNumber() {
    const duration = 1200; // 动画时长
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const current = Math.floor(progress * this.targetValue);
      this.numEl.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        this.numEl.textContent = this.targetValue;
      }
    };

    requestAnimationFrame(step);
  }

  disconnectedCallback() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

window.customElements.define('num-counter', NumCounter);



class ImageScrollAnim extends HTMLElement {
  constructor() {
    super();
    this.slideGs = gsap.matchMedia();
  }

  connectedCallback() {
    this.initAnimations();
  }

  disconnectedCallback() {
    // 清理 ScrollTrigger 实例和 matchMedia
    this.slideGs.revert();
  }

  initAnimations() {
    this.slideGs.add("(min-width: 992px)", () => {
      const slides = this.querySelectorAll('.graphics_img-box-pin');

      slides.forEach((slide, index) => {
        if (index < slides.length - 1) {
          const content = slide.querySelector('.graphics_img-box');
          if (!content) return;

          // 第一段动画：旋转、缩放、倾斜
          gsap.to(content, {
            rotationZ: (Math.random() - 0.5) * 10,
            scale: 0.7,
            rotationX: 40,
            ease: 'power1.in',
            scrollTrigger: {
              trigger: slide,
              start: 'top 0%',
              end: '+=' + window.innerHeight,
              scrub: true,
            },
          });

          // 第二段动画：淡出
          gsap.to(content, {
            autoAlpha: 0,
            ease: 'power1.in',
            scrollTrigger: {
              trigger: content,
              start: 'top -80%',
              end: '+=' + 0.2 * window.innerHeight,
              scrub: true,
            },
          });
        }
      });
    });
  }
}

window.customElements.define('image-scroll-anim', ImageScrollAnim);



class MoreSmokeSection extends HTMLElement {
  constructor() {
    super();
    this.svg = null;
    this.text = null;
    this.isMobile = window.innerWidth < 992;
    this.handleResize = this.updateSvgAndFont.bind(this);
  }

  connectedCallback() {
    this.initElements();
    this.initScrollAnimations();
    this.updateSvgAndFont();
    this.addEventListeners();
  }

  disconnectedCallback() {
    // 移除事件监听与动画
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    ScrollTrigger.getAll().forEach(st => st.kill());
  }

  initElements() {
    this.svg = this.querySelector('.more_smoke-svg');
    this.text = this.svg?.querySelector('.more_smoke-svg-txt');
  }

  initScrollAnimations() {
    // === 图片上升 ===
    const t8 = gsap.timeline({
      scrollTrigger: {
        trigger: this.querySelector('.more_smoke-stick'),
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: 1,
      },
    });

    t8.from(this.querySelector('.more_smoke-pic'), {
      y: '-100%',
      ease: 'none',
    });

    // === 内容上移 ===
    const t9 = gsap.timeline({
      scrollTrigger: {
        trigger: this.querySelector('.more_smoke-stick'),
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    t9.to(this.querySelector('.more_smoke-cnt-box'), {
      y: '-100%',
      ease: 'none',
    });
  }

  getAddressBarHeight() {
    const viewportHeight = window.visualViewport
      ? window.visualViewport.height
      : window.innerHeight;
    const totalScreenHeight = window.screen.height;
    const diff = totalScreenHeight - viewportHeight;
    return diff > 0 ? diff : 0;
  }

  updateSvgAndFont() {
    if (!this.svg || !this.text) return;

    const height = window.visualViewport
      ? window.visualViewport.height
      : window.innerHeight;
    const width = window.innerWidth;

    // === 基准参数 ===
    const baseWidth = 1920;
    const baseFontSize = 361.832;
    const baseLetterSpacing = -6;

    // 按比例缩放
    const scale = width / baseWidth;
    const newFontSize = baseFontSize * scale;
    const newLetterSpacing = baseLetterSpacing * scale;

    if (!this.isMobile) {
      this.text.style.fontSize = `${newFontSize}px`;
      this.text.style.letterSpacing = `${newLetterSpacing}px`;
    }
  }

  addEventListeners() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
  }
}

window.customElements.define('more-smoke-section', MoreSmokeSection);



class SmokePodSection extends HTMLElement {
  constructor() {
    super();
    this.smpdGs = gsap.matchMedia();
  }

  connectedCallback() {
    this.initAnimations();
  }

  disconnectedCallback() {
    this.smpdGs.revert();
    ScrollTrigger.getAll().forEach(st => st.kill());
  }

  initAnimations() {
    this.smpdGs.add("(min-width: 992px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.querySelector(".smoke_pod-stick"),
          start: "top top",
          end: "+=100%",
          scrub: 1,
        },
      });

      tl.fromTo(
        this.querySelector(".smoke_pod-pic"),
        {
          xPercent: -31,
          yPercent: -50,
          top: "50%",
          left: "0%",
          rotate: 7.218,
          scale: 1,
          borderWidth: 15,
          transformOrigin: "center center",
          // height: "70%",
          height: "40vw"
        },
        {
          scale: 1,
          rotate: 0,
          xPercent: 0,
          yPercent: -50,
          left: "0%",
          borderWidth: 0,
          ease: "power2.out",
          height: "100%",
          width: "100%",
        }
      );
    });
    this.smpdGs.add("(max-width: 991px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.querySelector(".smoke_pod-stick"),
          start: "top top",
          end: "+=100%",
          scrub: 1,
        },
      });
      tl.fromTo(
        this.querySelector(".smoke_pod-frame"),
        {
          left: "-76%",
          top: "43%",
          width: "12rem",
          height: "7rem",
          borderWidth: 6,
          rotate: 7.218,
        },
        {
          left: "0",
          top: "0",
          width: "100%",
          height: "calc(100vh - 60px)",
          borderWidth: 0,
          rotate: 0,
          ease: "power2.out",
        }
      );

      tl.fromTo(
        this.querySelector(".smoke_pod-pic img"),
        {
          width: "81%",
          y: "17%",
          rotate: 7.218,
        },
        {
          width: "100%",
          rotate: 0,
          y: "0%",
          ease: "power2.out",
        },
        "<"
      );
    });

    ScrollTrigger.create({
      trigger: this.querySelector(".smoke_pod-stick"),
      start: "120% top",
      onEnter: () => {
        gsap.to(this.querySelector(".smoke_pod-cnt-box"), {
          opacity: 0,
          duration: 0.6,
          ease: "power1.out",
        });
      },
      onLeaveBack: () => {
        gsap.to(this.querySelector(".smoke_pod-cnt-box"), {
          opacity: 1,
          duration: 0.6,
          ease: "power1.out",
        });
      },
    });

    ScrollTrigger.create({
      trigger: this.querySelector(".smoke_pod-stick"),
      start: "130% top",
      onEnter: () => {
        gsap.to(this.querySelector(".smoke_pod-md2"), {
          opacity: 1,
          duration: 0.8,
          ease: "power1.out",
        });
        const video = this.querySelector(".smoke_pod-video");
        if (video) video.play();
      },
      onLeaveBack: () => {
        gsap.to(this.querySelector(".smoke_pod-md2"), {
          opacity: 0,
          duration: 0.8,
          ease: "power1.out",
        });
        const video = this.querySelector(".smoke_pod-video");
        if (video) video.pause();
      },
    });
  }
}

window.customElements.define("smoke-pod-section", SmokePodSection);









