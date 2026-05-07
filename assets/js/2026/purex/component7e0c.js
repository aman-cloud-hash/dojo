

gsap.registerPlugin(ScrollTrigger);

// 确保页面所有资源（特别是图片/字体）加载完成后重新计算 ScrollTrigger
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
});

// 监听 DOM 尺寸变化（特别是懒加载图片加载后撑开页面高度时），重新计算 ScrollTrigger 位置
let refreshTimeout;
const resizeObserver = new ResizeObserver(() => {
  clearTimeout(refreshTimeout);
  refreshTimeout = setTimeout(() => {
    ScrollTrigger.refresh();
  }, 200);
});
resizeObserver.observe(document.body);

const lenis = new Lenis(); // 移除 autoRaf: true，避免与 gsap.ticker 冲突导致动画抖动
// 同步 ScrollTrigger 更新
lenis.on('scroll', ScrollTrigger.update);
// 使用 GSAP ticker 更新 Lenis 
gsap.ticker.add((time) => {
  lenis.raf(time * 1000); // 将时间转换为毫秒
});
// 禁用 GSAP 延迟平滑
gsap.ticker.lagSmoothing(0);
const isMobile = window.innerWidth < 1024;
const isMiddle = window.innerWidth >= 1024 && window.innerWidth <= 1440;

class VideoAnimate extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;

    const $videoContainer = this.querySelector('.top_video');
    if (!$videoContainer) return;

    const mm = gsap.matchMedia();

    // PC 端 (>= 1024px)
    mm.add("(min-width: 1024px)", () => {
      gsap.fromTo($videoContainer,
        { top: 110 },
        {
          top: 60,
          ease: "none",
          scrollTrigger: {
            start: 0,
            end: 50,
            scrub: true,
          }
        },
      );

      gsap.fromTo($videoContainer,
        { opacity: 1 },
        {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            start: 50,
            end: 800,
            scrub: true,
          }
        },
      );
    });

    // 移动端 (< 1024px)
    mm.add("(max-width: 1023px)", () => {
      gsap.fromTo($videoContainer,
        { top: 140 },
        {
          top: 60,
          ease: "none",
          scrollTrigger: {
            start: 0,
            end: 50,
            scrub: true
          }
        }
      );
      gsap.fromTo($videoContainer,
        { opacity: 1 },
        {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            start: 50,
            end: 800,
            scrub: true,
          }
        },
      );
    });
  }
}
window.customElements.define('video-animate', VideoAnimate);

class JuicedBoxAnimate extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.init();
  }

  init() {
    const $ = (s) => this.querySelector(s);
    const section = $('.juiced_box');
    const juicedContent = $('.juiced_content');
    const imageBox = $('.juiced_img_box');
    const image = $('.juiced_img');
    const pureContent = $('.pure_content');
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: isMobile ? '+=600' : (isMiddle ? '+=800' : '+=1000'),
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        // pinSpacing: true,
      }
    });
    tl.to(juicedContent, {
      opacity: 0,
      duration: 1,
      ease: 'power1.inOut'
    });
    tl.to(image, {
      opacity: 0,
      duration: 1,
      ease: 'power1.inOut'
    }, 0);
    tl.to(imageBox, {
      y: isMobile ? -340 : (isMiddle ? -191 : -239),
      duration: 1,
      ease: 'power1.inOut'
    }, 0);
    tl.to(pureContent, {
      opacity: 1,
      y: isMiddle ? 20 : -100,
      duration: 1,
      ease: 'power1.inOut'
    }, 0);
  }
}
window.customElements.define('juiced-box-animate', JuicedBoxAnimate);

class LeakBoxAnimate extends HTMLElement {
  connectedCallback() {
    if (this.initialized || isMobile) return;
    this.initialized = true;
    const $ = (s) => this.querySelector(s);
    const $section = $('.leak_box');
    const $leakSideRight = $('.leak_side_right');
    const $leakSideLeft = $('.leak_side_left');
    if (!$section || !$leakSideRight || !$leakSideLeft) return;

    gsap.set($leakSideRight, { opacity: 0, marginRight: -200 });
    gsap.set($leakSideLeft, { opacity: 0, marginLeft: -200 });

    let isLocked = false;
    const preventScroll = (e) => {
      if (isLocked) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };
    const preventScrollKeys = (e) => {
      const keys = ['ArrowUp', 'ArrowDown', 'Space', 'PageUp', 'PageDown', 'Home', 'End'];
      if (isLocked && keys.includes(e.code)) {
        e.preventDefault();
        return false;
      }
    };

    const lockScroll = () => {
      isLocked = true;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.addEventListener('touchmove', preventScroll, { passive: false });
      document.addEventListener('wheel', preventScroll, { passive: false });
      document.addEventListener('keydown', preventScrollKeys, { passive: false });
    };

    const unlockScroll = () => {
      isLocked = false;
      document.body.style.paddingRight = '';
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('wheel', preventScroll);
      document.removeEventListener('keydown', preventScrollKeys);
    };

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        unlockScroll();
      }
    });

    tl.to($leakSideRight, { opacity: 0.7, marginRight: 0, duration: 0.8, ease: 'power2.out' }, 0);
    tl.to($leakSideLeft, { opacity: 0.7, marginLeft: 0, duration: 0.8, ease: 'power2.out' }, 0);
    tl.to($leakSideRight, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 1);
    tl.to($leakSideLeft, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 1);

    ScrollTrigger.create({
      trigger: $section,
      start: 'top top',
      onEnter: (self) => {
        if (ScrollTrigger.isRefreshing) {
          tl.progress(1);
          self.kill();
          return;
        }
        const offset = $section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: offset });

        lockScroll();
        tl.play();
        self.kill();
      }
    });
  }
}
window.customElements.define('leak-box-animate', LeakBoxAnimate);

class CardsBoxAnimate extends HTMLElement {
  connectedCallback() {
    if (this.initialized || isMobile) return;
    this.initialized = true;
    const section = this.querySelector('.cards_box');
    const cards = Array.from(this.querySelectorAll('.cards_item'));
    if (!section || cards.length === 0) return;

    cards.forEach((card, i) => {
      card.style.transform = 'none';
      gsap.set(card, {
        xPercent: -50,
        yPercent: -50,
        x: 0,
        y: i === 0 ? 0 : 200,
        scale: i === 0 ? 1 : 1.1,
        opacity: i === 0 ? 1 : 0
      });
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: `+=${cards.length * 800}`,
        scrub: true,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1
      }
    });

    cards.forEach((card, i) => {
      if (i === 0) return;

      const prevCard = cards[i - 1];

      tl.to(prevCard, {
        scale: 0.9,
        duration: 1,
        ease: 'power1.inOut'
      }, (i - 1) * 1);

      tl.to(card, {
        opacity: 1,
        duration: 0.1,
        ease: 'none'
      }, (i - 1) * 1);

      tl.to(card, {
        y: 0,
        scale: 1,
        duration: 1,
        ease: 'power1.inOut'
      }, (i - 1) * 1);
    });
  }
}
window.customElements.define('cards-box-animate', CardsBoxAnimate);

class CustomSwiper extends HTMLElement {
  constructor() {
    super();
    this.swiper = null;
  }

  connectedCallback() {
    this.initSwiper();
  }

  disconnectedCallback() {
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

    const disableOn = this.getAttribute('disable-on');
    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    if ((disableOn === 'mobile' && isMobile) || (disableOn === 'desktop' && !isMobile)) {
      console.log(`[CustomSwiper] Disabled on ${disableOn}`);
      return;
    }


    const getAttr = (name, fallback, parser = (v) => v) => {
      const val = this.getAttribute(name);
      return val !== null ? parser(val) : fallback;
    };

    const rawSpv = this.getAttribute('slides-per-view');
    const slidesPerView = rawSpv === 'auto' ? 'auto' : getAttr('slides-per-view', 1, parseFloat);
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
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      ...(grid ? { grid } : {}),
      ...(navigationEnabled ? { navigation: { prevEl: prevButton, nextEl: nextButton } } : {}),
      ...(paginationEnabled ? { pagination: { el: this.querySelector('.swiper-pagination'), clickable: true } } : {}),
    };

    this.swiper = new Swiper(swiperContainer, config);
  }
}
window.customElements.define('custom-swiper', CustomSwiper);