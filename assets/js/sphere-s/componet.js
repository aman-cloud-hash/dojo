// 需要添加动画的类名列表
const animationClassNames = [
  'to-top'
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


class SpheresStyle extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.triangles = this.querySelectorAll('.triangle');
     this.wrappers = this.querySelector('.spheres__style-wrapper');
     this.flowers = this.querySelector('.spheres__style-flowers');
     this.sticks = this.querySelector('.spheres__style-stick');
     this.video1 = this.querySelector('.spheres__style-video .spheres__style-video-wrapper');
      this.flowerContent = this.querySelector('.flower-content');
     this.stops =  this.querySelectorAll('#stop1, #stop2, #stop3');
     this.clipPath = this.querySelector('#clipPath');
      this.video2 =  this.querySelector('.spheres__sellpoint-inner1 video');
      this.video3 = this.querySelector('.spheres__sellpoint-inner2 video');
      this.sellpoint1 = this.querySelector('.spheres__sellpoint-wrapper1');
      this.sellpoint2 = this.querySelector('.spheres__sellpoint-wrapper2');
      this.sellpoint3 = this.querySelector('.spheres__sellpoint-wrapper3');
      this.sellpoint4 = this.querySelector('.spheres__sellpoint-wrapper4');
      this.videos =  this.querySelector('.spheres__style-videos');
    this.initAnimations();
  }

  initAnimations() {
     const t1 = gsap.timeline({
      scrollTrigger: {
        trigger: this.wrappers,
        start: "top top",
        end: isMobile? "+=40%" : "+=70%",  
        scrub: 0
      }
    });

    t1.from(this.triangles, {
      opacity: 0,
      scale: 0,
      duration: 0.1,
      stagger: {
        from: "random",
        amount: 0.6 
      },
      ease: "power2.inOut"
    });

t1.to(this.flowers, {
  opacity: 1, 
 duration: 0.1
}, ">"); 

  const t2 = gsap.timeline({
      scrollTrigger: {
      trigger: this.sticks,
      start: isMobile ? "top+=50%" : "top+=80%",
      end: "+=100%",
      scrub: true
      }
    });
    t2.fromTo(this.flowerContent,
      {opacity:0 },
      { opacity:1,ease: "power3.out" },
    );
if(!isMobile){
// 阶段 1
t2.to([this.stops[0], this.stops[1], this.stops[2]], {
  duration: 1,
  ease: "power1.inOut",
  stopColor: (i) => {
    if (i === 0) return '#FEA41C'; // 红 -> 黄
    if (i === 1) return '#FFFFFF'; // 黄 -> 白
    if (i === 2) return '#FEA41C'; // 白 -> 黄
  }
}, ">");

// 阶段 2
t2.to([this.stops[0], this.stops[1], this.stops[2]], {
  duration: 1,
  ease: "power1.inOut",
  stopColor: (i) => {
    if (i === 0) return '#D72519'; // 黄 -> 红
    if (i === 1) return '#FEA41C'; // 白 -> 黄
    if (i === 2) return '#FFFFFF'; // 黄 -> 白
  }
}, ">");

}

        // this.video1.pause(); 
        const t8 = gsap.timeline({
            paused: true
        });

    t8.fromTo(this.clipPath,
      { scale: 0},
      {   scale: isMobile? 3.5 : 2.8, transformOrigin: "50% 50%", duration: 1, ease: "power2.inOut"}
    );

        ScrollTrigger.create({
       trigger: this.sticks,
       start: isMobile ? "top+=75%": "top+=200%",
       end: "+=100%",
            scrub: 1,
            animation: t8,
            onEnter: () => {
                this.video1.play().catch(() => { });
              },
              onEnterBack: () => {
                this.video1.play().catch(() => { });
              },
              onLeave: () => {
                // this.video1.pause();
                // this.video1.currentTime = 0;
              },
              onLeaveBack: () => {
                // this.video1.pause();
                // this.video1.currentTime = 0;
              }
        });

        //  this.video2.pause();
          const t3 = gsap.timeline({
      scrollTrigger: {
       trigger: this.sticks,
       start: isMobile ? "top+=160%": "top+=320%",
       end: "+=100%",
      scrub: 1,
      onEnter: () => {
        this.video2.play().catch(() => { });
      },
      onEnterBack: () => {
        this.video2.play().catch(() => { });
      },
      onLeave: () => {
        // this.video2.pause();
        // this.video2.currentTime = 0;
      },
      onLeaveBack: () => {
        // this.video2.pause();
        // this.video2.currentTime = 0;
      }
      }

    });

    t3.fromTo(
 this.sellpoint1,
  {  y:"100%", clipPath: "polygon(0% 90%, 100% 0%, 100% 100%, 0% 100%)" },
  { 
     y:"0%",
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    duration: 1,
    ease: "power2.inOut"
  }
);

    t3.fromTo(
   this.videos,
  {   scale: 1,filter: "blur(0px)" },
  { 
    duration: 1,
    ease: "power2.inOut",
    keyframes: [
      { scale: 1, filter: "blur(0px)", duration: 0.5 },
      { scale: 1.07, filter: "blur(10px)", duration: 0.5 }
    ]
  },"<"
);

    // this.video3.pause();
    const t4 = gsap.timeline({
      scrollTrigger: {
       trigger: this.sticks,
       start: isMobile ? "top+=260%" : "top+=460%",
       end: "+=100%",
      scrub: 1,
      onEnter: () => {
        this.video3.play().catch(() => { });
      },
      onEnterBack: () => {
        this.video3.play().catch(() => { });
      },
      onLeave: () => {
        // this.video3.pause();
        // this.video3.currentTime = 0;
      },
      onLeaveBack: () => {
        // this.video3.pause();
        // this.video3.currentTime = 0;
      }
      }
    });

    t4.fromTo(
  this.sellpoint2,
  {  y:"100%", clipPath: "polygon(0% 0%, 100% 90%, 100% 100%, 0% 100%)" },
  { 
     y:"0%",
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    duration: 1,
    ease: "power2.inOut"
  }
);

    t4.fromTo(
  ".spheres__sellpoint-wrapper1",
  {   scale: 1,filter: "blur(0px)" },
  { 
    duration: 1,
    ease: "power2.inOut",
        keyframes: [
      { scale: 1, filter: "blur(0px)", duration: 0.5 },
      { scale: 1.07, filter: "blur(10px)", duration: 0.5 }
    ]
  },"<"
);


    const t5 = gsap.timeline({
      scrollTrigger: {
       trigger: this.sticks,
       start: isMobile ? "top+=360%" : "top+=600%",
       end: "+=100%",
      scrub: true,
    onLeave: () => {
          this.sellpoint3.classList.add("active");
        },
        onEnterBack: () => {
           this.sellpoint3.classList.remove("active");
        }
      }
    });

    t5.fromTo(
  this.sellpoint3,
  {  y:"100%", clipPath: "polygon(0% 90%, 100% 0%, 100% 100%, 0% 100%)" },
  { 
     y:"0%",
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    duration: 1,
    ease: "power2.inOut"
  }
);

    t5.fromTo(
  this.sellpoint2,
  {   scale: 1,filter: "blur(0px)" },
  { 
    duration: 1,
    ease: "power2.inOut",
        keyframes: [
      { scale: 1, filter: "blur(0px)", duration: 0.5 },
      { scale: 1.07, filter: "blur(10px)", duration: 0.5 }
    ]
  },"<"
);

    const t6 = gsap.timeline({
      scrollTrigger: {
       trigger: this.sticks,
       start: isMobile ? "top+=470%" : "top+=770%",
       end: "+=100%",
      scrub: true
      }
    });

    t6.fromTo(
  this.sellpoint4,
  {  y:"100%", clipPath: "polygon(0% 0%, 100% 90%, 100% 100%, 0% 100%)" },
  { 
     y:"0%",
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    duration: 1,
    ease: "power2.inOut"
  }
);

    t6.fromTo(
 this.sellpoint3,
  {   scale: 1,filter: "blur(0px)" },
  { 
    duration: 1,
    ease: "power2.inOut",
        keyframes: [
      { scale: 1, filter: "blur(0px)", duration: 0.5 },
      { scale: 1.07, filter: "blur(10px)", duration: 0.5 }
    ]
  },"<"
);
  }
}

window.customElements.define("spheres-style", SpheresStyle);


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
    const enableOn = this.getAttribute('enable-on') || 'all';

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

    const slidesPerView   = getAttr('slides-per-view', 1, parseFloat);
    const spaceBetween    = getAttr('space-between', 10, parseFloat);
    const loop            = getAttr('loop', true, (v) => v !== 'false');
    const centeredSlides  = getAttr('centered-slides', false, (v) => v === 'true');
    const slidesPerGroup  = getAttr('slides-per-group', 1, parseInt);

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



