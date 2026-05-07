// 需要添加动画的类名列表
const animationClassNames = [
  'to-top',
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
    threshold: 0.4, // 40% 可见触发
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
      threshold: 0.3
    });

    this.observer.observe(this);
  }

  playVideo() {
    if (this.video.paused) {
      this.video.play().catch(() => { });
    }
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



class leakScroll extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    if (!isMobile) {
      this.init();
    }
  }
  init() {
    this.md2inner = document.querySelector('.blast__no-leak-wrapper');
    this.md1 = document.querySelector('.blast__no-leak-item1');
    this.md2 = document.querySelector('.blast__no-leak-item2');
    this.md3 = document.querySelector('.blast__no-leak-item3');
    const t1 = gsap.timeline({
      scrollTrigger: {
        trigger: this.md2inner,
        start: "top top",
        end: "+=200%",
        scrub: 0.8,
        onUpdate: (self) => {
          if (self.progress >= 0.9) {
            this.md2inner.classList.add("anim-complete");
          } else {
            this.md2inner.classList.remove("anim-complete");
          }
        }
      }
    });
    t1.fromTo(this.md1,
      { xPercent: 0, clipPath: "inset(0% 0% 0% 0%)" },
      { xPercent: -52, clipPath: "inset(0% 0% 0% 0%)", ease: "power3.out" }, "<"
    );
    t1.fromTo(this.md2,
      { xPercent: 100 },
      { xPercent: -100, ease: "power3.out" }, "<"
    );

    t1.fromTo(this.md3,
      { xPercent: 200 },
      { xPercent: 0, ease: "power3.out" },
      "<"
    );
    this.addHoverEvents();



  }


  addHoverEvents() {
    const items = [
      { el: this.md1, value: "1" },
      { el: this.md2, value: "2" },
      { el: this.md3, value: "3" }
    ];

    items.forEach(item => {
      item.el.addEventListener("mouseenter", () => {
        if (this.md2inner.classList.contains("anim-complete")) {
          this.md2inner.setAttribute("data-item", item.value);
        }
      });
    });
  }



}
window.customElements.define('leak-scroll', leakScroll);


class featureProduct extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.init();
  }
  init() {
    this.trg = this.querySelector('.blast__feature-wrapper');
    this.cnt1Tle1 = this.querySelector('.blast__feature-content .blast__feature-tle');
    this.cnt1Tle2 = this.querySelector('.blast__feature-content .blast__feature-tle1');
    this.img1 = this.querySelector('.blast__feature-image1');
    this.txt1 = this.querySelector('.blast__feature-img-txt');
    this.img2 = this.querySelector('.blast__feature-img-box');
    this.note = this.querySelector('.blast__feature-note');
    this.svg1 = this.querySelector('.blast__feature-svg');

    this.img3 = this.querySelector('.blast__feature-img-txt-container');
    this.pdBox = this.querySelector('.blast__feature-img-pts');
    this.pd1 = this.querySelector('.blast__feature-img-pts .blast__feature-img2 img');
    this.pd2 = this.querySelector('.blast__feature-img-pts .blast__feature-img3 img');
    this.svg2 = this.querySelector('.blast__feature-svg-grid .blast__feature-svg-img02');
    this.svgGrid = this.querySelector('.blast__feature-svg-grid');
    this.cntEnd = this.querySelector('.blast__feature-box1');
    this.t1 = gsap.timeline({
      scrollTrigger: {
        trigger: this.trg,
        start: "top top",
        end: "+=740%",
        scrub: 1
      }
    });
    this.t1.fromTo(this.cnt1Tle1,
      { yPercent: 0, opacity: 1 },
      { yPercent: -100, opacity: 0, ease: "power3.out" }
    );

    this.t1.fromTo(this.cnt1Tle2,
      { yPercent: 20, opacity: 0 },
      { yPercent: 0, opacity: 1, ease: "power3.out" }
    );

    this.t1.fromTo(this.img1,
      { opacity: 1 },
      { opacity: 0, ease: "power3.out" }
    );
    this.t1.from(this.txt1.querySelectorAll("picture"), {
      yPercent: isMobile ? 310 : 200,
      ease: "power3.out",
      duration: 1.2,
      stagger: 0.25
    }, "<");

    this.t1.fromTo(this.img2,
      { opacity: 0 },
      { opacity: 1, ease: "power3.out" }, "<"
    );

    this.t1.fromTo(this.note,
      { opacity: 0 },
      { opacity: 1, ease: "power3.out" }, "<"
    );


    this.t1.to(this.txt1.querySelectorAll("picture"), {
      yPercent: isMobile ? -340 : -180,
      ease: "power3.out",
      duration: 1.2,
      stagger: 0.25
    });

    //   this.t1.to(this.cnt1Tle1,
    //   { yPercent: -100, opacity:0,ease: "power3.out" },"<"
    // );
    this.t1.to(this.cnt1Tle2,
      { yPercent: -100, opacity: 0, ease: "power3.out" }, "<"
    );
    this.t1.to(this.note,
      { yPercent: -100, opacity: 0, ease: "power3.out" }, "<"
    );

    this.t1.fromTo(this.svg1,
      { xPercent: 110 },
      { xPercent: 0, duration: 1, ease: "power3.out" }, "<+=0.97"
    );
    this.t1.to(this.pdBox,
      { rotation: 21, scale: 1.3, ease: "power3.out" }, "<"
    );
    // this.t1.to(this.cnt1Tle2,
    //   {yPercent: -100,opacity:0,ease: "power3.out"},"<"
    // );
    this.t1.to(this.pd1,
      { xPercent: -2, yPercent: -7, ease: "power3.out" }, "<"
    );
    this.t1.to(this.pd2,
      { xPercent: -2, yPercent: 21, ease: "power3.out" }, "<"
    );
    this.t1.to(this.pdBox,
      { xPercent: isMobile ? -80 : -65, ease: "power3.out" }, "<+=0.7"
    );

    this.t1.to(this.svg1,
      { xPercent: isMobile ? -30 : -60, ease: "power3.out" }, "<"
    );
    this.t1.fromTo(this.svg2,
      { clipPath: "inset(0% 0% 0% 100%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 2, ease: "power3.out" }, "<"
    );

    this.t1.to(this.svgGrid,
      { scale: 22, transformOrigin: "100% 50%", xPercent: 100, transformBox: "fillBox", ease: "power3.out" }, "<+=0.5"
    );
    this.t1.fromTo(this.cntEnd,
      { scale: 0, ease: "power3.out" },
      {
        scale: 1, ease: "power3.out",
        onComplete: () => {
          const video = this.querySelector(".blast__feature-box1-content video");
          if (video) video.play();
        }
      }, "<+=0.05"
    );
  }

}
window.customElements.define('feature-product', featureProduct);





class featureVideo extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    window.addEventListener('load', () => this.init());
  }
  init() {
    function setVH() {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    }
    setVH();
    window.addEventListener('resize', setVH);
    this.trg = this.querySelector('.blast__video-feature-section');
    this.md1 = this.querySelector('.blast__video-feature-item2');
    this.md2Video = this.querySelector('.blast__video-feature-item2 .blast__video-features');
    this.cnt2 = this.querySelector('.video-feature-container2');
    this.cnt3 = this.querySelector('.content-text-1');
    this.cnt4 = this.querySelector('.content-text-2');
    this.cnt5 = this.querySelector('.content-text-3');
    this.svg1 = this.querySelector('.content-text-svg1')
    this.svg2 = this.querySelector('.content-text-svg2');
    this.prepareLine = this.querySelector('.content-text-svg1 .prepare');
    this.prepareLine1 = this.querySelector('.content-text-svg2 .prepare');
    this.prepareCircle = this.querySelector('.content-text-svg1 .svg__circle');
    this.prepareCircle1 = this.querySelector('.content-text-svg2 .svg__circle');
    this.item21 = this.querySelector('.blast__video-feature-item21');
    this.vtPic = this.querySelector('.vfe-item3-pic2');
    this.line0Box = this.querySelector('.content-text-wrapper0');
    this.line1Box = this.querySelector('.content-text-wrapper1');

    this.targetLine0 = this.line0Box.querySelector('.content-text-line');
    this.targetLine1 = this.line1Box.querySelector('.content-text-line');

    this.videoFeWr = this.querySelector(".blast__video-feature-wrapper");


    if (this.md2Video) {
      this.md2Video.muted = true;
      this.md2Video.playsInline = true;
      this.md2Video.preload = "auto";

      this.md2Video.play().then(() => {
        this.md2Video.pause();
      });
    }

    const endValue = isMobile ? "+=100%" : "+=100%";
    const t0 = gsap.timeline({
      scrollTrigger: {
        trigger: this.trg,
        start: "top top",
        end: endValue,
        scrub: 1
      }
    });
    t0.to({}, { duration: 2 });
    t0.fromTo(this.md1,
      { yPercent: 100 },
      { yPercent: 0, duration: 3, ease: "power3.out" }
    );
    t0.to(
      this.querySelector('.blast__video-feature-content'),
      { backgroundColor: "#000", ease: "power1.out" }, "<"
    );

    t0.to(
      this.querySelector('.video-feature-container'),
      { opacity: 0.2, ease: "power1.out" }, "<"
    );

    const t1 = gsap.timeline({
      scrollTrigger: {
        trigger: '.blast__video-feature-item2',
        start: "top top",
        end: "+=500%",
        scrub: 1,
        onUpdate: (self) => {
          this.updateY1(self.progress);
          if (this.md2Video && this.md2Video.duration) {
            const progress = self.progress;
            // this.md2Video.currentTime = progress * this.md2Video.duration;
            if (self.progress >= 0 && self.progress <= 0.94) {
              this.md2Video.currentTime = Math.max(0.01, self.progress * this.md2Video.duration);
            }
            const toggleClassByRange = (el, min, max = 1) => {
              if (!el) return;
              el.classList.remove("active", "leave");
              if (progress >= min && progress < max) {
                el.classList.add("active");
              } else {
                el.classList.add("leave");
              }
            };
            if (isMobile) {
              toggleClassByRange(this.svg1, 0.65, 0.74);
              toggleClassByRange(this.svg2, 0.75);
              toggleClassByRange(this.line0Box, 0.65, 0.74);
              toggleClassByRange(this.line1Box, 0.75);
            } else {
              toggleClassByRange(this.svg1, 0.65, 0.75);
              toggleClassByRange(this.svg2, 0.76);
              toggleClassByRange(this.line0Box, 0.65, 0.75);
              toggleClassByRange(this.line1Box, 0.76);
            }
          }
        }
      }
    });
    t1.to(this.cnt2,
      { yPercent: isMobile ? -200 : -120, ease: "power3.out" }, "<+=0.5"
    );
    t1.fromTo(this.cnt3,
      { yPercent: isMobile ? 880 : 760 },
      {
        yPercent: 0,
        ease: "power3.out",
        onUpdate: function () {
          const p = this.progress(); // 0~1
          let opacity = 0;
          if (p >= 0 && p <= 0.8) {
            const localP = (p - 0) / 0.4;
            opacity = localP < 0.8 ? localP * 2 : (1 - localP) * 2;
          }
          gsap.set(this.targets(), { opacity });
        }
      },
      "<+=0.3"
    );

    //   t1.fromTo( this.cnt4,
    //   { yPercent: 0 },
    //   { yPercent: isMobile? -200 :-200, ease: "power3.out" },"<+=0.09"
    // );

    t1.fromTo(this.cnt4,
      { y: "0%" },
      { y: isMobile ? "-200%" : "-200%", ease: "power3.out" }, "<+=0.5"
    );

    const t2 = gsap.timeline({
      scrollTrigger: {
        trigger: '.blast__video-feature-item1',
        start: "top+=620%",
        end: "+=80%",
        scrub: 1
      }
    });

    if (isMobile) {
      t2.to(this.item21,
        { clipPath: "inset(0% 0% 100% 0%)", ease: "power3.out" }, ">"
      );
    } else {
      t2.fromTo(
        this.item21,
        { clipPath: "circle(100% at 50% 50%)" },
        {
          clipPath: "circle(5% at 50% 46%)",
          duration: 0.8,
          ease: "power3.out"
        },
        ">"
      );
      t2.fromTo(
        this.item21,
        { opacity: 1 },
        {
          opacity: 0,

          ease: "power3.out",
          duration: 0.2
        }
      )
    }
    t2.to(
      this.vtPic,
      { opacity: 1 }, "<+=0.4"
    );
  }


  updateY1(progress = 0) {
    if (!this.prepareLine || !this.line0Box) return;

    if (!this.targetLine0) return;
    const scrollTop = window.scrollY;
    const line0Top = this.targetLine0.getBoundingClientRect().top + scrollTop;
    const line1Top = this.targetLine1.getBoundingClientRect().top + scrollTop;

    const containerTop = this.videoFeWr.getBoundingClientRect().top + scrollTop;

    const y = line0Top - containerTop;
    const y1 = line1Top - containerTop;
    this.prepareLine.setAttribute('y1', y);
    this.prepareLine1.setAttribute('y1', y1);

    if (!this.viewportHeight) {
      this.viewportHeight = window.innerHeight;
    }
    const viewportHeight = this.viewportHeight;


    const y2Min = isMobile ? viewportHeight * 0.74 : viewportHeight * 0.9;
    const y2Max = isMobile ? viewportHeight * 0.70 : viewportHeight * 0.5;

    const y21Min = isMobile ? viewportHeight * 0.70 : viewportHeight * 0.6;
    const y21Max = isMobile ? viewportHeight * 0.68 : viewportHeight * 0.54;

    const y2 = gsap.utils.interpolate(y2Min, y2Max, progress);
    const y21 = gsap.utils.interpolate(y21Min, y21Max, progress);

    this.prepareLine.setAttribute('y2', y2);
    this.prepareLine1.setAttribute('y2', y21);
    this.prepareCircle.setAttribute('cy', y2);
    this.prepareCircle1.setAttribute('cy', y21);

  }

}
window.customElements.define('feature-video', featureVideo);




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
    this.lists.forEach((list) => {
      list.style.display = 'none'
    })
    this.lists[i].style.display = 'flex'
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

    // ✅ 支持禁用（mobile/desktop）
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

    mm.add("(min-width: 769px)", () => {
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
    mm.add("(max-width: 768px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.corTrigger,
          start: 'top 10%',
          toggleActions: 'play none none reverse',
        }
      });

      const itemsPerRow = 2; // 每行4个
      const itemWidth = 130;  // 单个元素宽度
      const gap = 20;        // 元素间距

      tl.to(this.corItems, {
        x: (index) => {
          const rowIndex = index % itemsPerRow;
          const rowWidth = itemsPerRow * itemWidth + (itemsPerRow - 1) * gap;
          const offsetX = (rowWidth - itemWidth) / 2; // 让整行居中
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










