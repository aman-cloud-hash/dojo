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




class ScrollBattery extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    if (!isMobile) {
      window.addEventListener('load', () => this.init());
    }
  }

  init() {
    const hero = this.querySelector(".opal__battery-stick");
    const img = this.querySelector(".battery-scale-img");
    const title = this.querySelector(".battery__content-wrapper");
    const highlight = this.querySelector(".opal__battery-light");
    const batterysvg = this.querySelector(".battery-tle svg");
    const tl = gsap.timeline({
      scrollTrigger: {
        ease: "none",
        trigger: hero,
        start: "top top",
        end: "+=90%",
        scrub: true,
        invalidateOnRefresh: true
      }
    });
    tl.to(img, {
      yPercent: 14,
      scale: 0.55,
      duration: 1
    });

    tl.to(title, {
      y: 0,
      opacity: 1,
      duration: 1,
    });

    tl.set(highlight, { opacity: 1 });
    tl.call(() => {
      highlight.classList.add('marquee');
    });
    tl.add(() => {
      batterysvg.classList.add("active");
    });
    // ScrollTrigger.refresh();
  }
}

window.customElements.define("scroll-battery", ScrollBattery);




class FlavorCarousel extends HTMLElement {
  constructor() {
    super();
    this.swiper = null;
    this.language = '';
    this.categories = [
      { label: 'all', labelRu: 'Все', key: 'all' },
      { label: 'featured', labelRu: 'Избранные', key: 'featured' },
      { label: 'berries', labelRu: 'Ягоды', key: 'berries' },
      { label: 'melons', labelRu: 'Дыни', key: 'melons' },
      { label: 'citrus', labelRu: 'Цитрус', key: 'citrus' },
      { label: 'mint', labelRu: 'Мята', key: 'mint' }
    ];
    this.tastes = [
      { label: 'Sweetness', labelRu: 'Сладость', key: 'Sweetness' },
      { label: 'Coolness', labelRu: 'Холодок', key: 'Coolness' },
      { label: 'Sourness', labelRu: 'Кислинка', key: 'Sourness' }
    ];
    this.flavorData = [
      {
        name: "Bergamot Lemon Mint",
        nameRu: "Бергамот Лимон Мята",
        categories: ["featured", "citrus", "mint"],
        stars: [2, 4, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_1_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-1-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_1.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-1.webp"
      },
      {
        name: "Melon Sour  Mango",
        nameRu: "Дыня Кислое Манго",
        categories: ["featured", "melons"],
        stars: [3, 3, 4],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_2_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-2-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_2.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-2.webp"
      },
      {
        name: "Pine Mint",
        nameRu: "Хвоя Мята",
        categories: ["featured", "mint"],
        stars: [2, 4, 2],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_3_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-3-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_3.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-3.webp"
      },
      {
        name: "Plum Sprite",
        nameRu: "Сливовый Спрайт",
        categories: ["featured", "berries"],
        stars: [2, 3, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_4_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-4-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_4.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-4.webp"
      },
      {
        name: "Blackcurrant Cola",
        nameRu: "Черная Смородина Кола",
        categories: ["berries"],
        stars: [3, 3, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_5_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-5-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_5.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-5.webp"
      },
      {
        name: "Sour Watermelon Peach",
        nameRu: "Кислый Арбуз c Персиком",
        categories: ["melons"],
        stars: [3, 3, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_6_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-6-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_6.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-6.webp"
      },
      {
        name: "Pineapple Sour Orange",
        nameRu: "Ананас Кислый Апельсин",
        categories: ["citrus"],
        stars: [2, 3, 4],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_7_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-7-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_7.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-7.webp"
      },
      {
        name: "Citrus Lime",
        nameRu: "Апельсин Лайм",
        categories: ["citrus"],
        stars: [2, 2, 4],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_8_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-8-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_8.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-8.webp"
      },
      {
        name: "Sour Apple",
        nameRu: "Кислое Яблоко",
        categories: ["melons"],
        stars: [2, 2, 4],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_9_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-9-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_9.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-9.webp"
      },
      {
        name: "Juicy Peach",
        nameRu: "Сочный Персик",
        categories: ["melons"],
        stars: [3, 2, 1],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_10_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-10-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_10.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-10.webp"
      },
      {
        name: "BLUEBERRY RASPBERRY",
        nameRu: "Черника Малина",
        categories: ["berries"],
        stars: [2, 3, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_11_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-11-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_11.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-11.webp"
      },
      {
        name: "Cherry Lemon",
        nameRu: "Вишня Лимон",
        categories: ["berries", "citrus"],
        stars: [3, 3, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_12_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-12-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_12.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-12.webp"
      },
      {
        name: "Grape Cranberry",
        nameRu: "Виноград Клюква",
        categories: ["berries", "melons"],
        stars: [3, 3, 3],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_13_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-13-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_13.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-13.webp"
      },
      {
        name: "Strawberry  Banana",
        nameRu: "Клубника Банан",
        categories: ["berries"],
        stars: [3, 3, 2],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_14_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-14-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_14.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-14.webp"
      },
      {
        name: "Mixed Plums",
        nameRu: "Микс Слив",
        categories: ["melons"],
        stars: [3, 2, 2],
        imgTopMobile: "/assets/img/product/opal-20000/mobile_9_15_1.webp",
        imgTopDesktop: "/assets/img/product/opal-20000/9-15-1.webp",
        imgBottomMobile: "/assets/img/product/opal-20000/mobile_9_15.webp",
        imgBottomDesktop: "/assets/img/product/opal-20000/9-15.webp"
      },
    ];
  }

  connectedCallback() {
    this.language = this.getAttribute('language') || '';
    this.innerHTML = `

       <div class="flavor-tabs-scroll">
        <div class="flavor-tabs">
        <div class="flavor-tab-indicator"></div>
          ${this.categories
        .map(
          (c, i) =>
            `<button class="flavor-tab tab ${i === 0 ? "active" : ""}" data-category="${c.key}">${c[`label${this.language}`] || c.label}</button>`
        )
        .join("")}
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
    this.renderFlavorSlides(this.flavorData);
    this.bindTabs();
    requestAnimationFrame(() => {
      const defaultTab = this.querySelector('.flavor-tab.active');
      if (defaultTab) this.moveIndicatorTo(defaultTab);
    });
  }

  initSwiper() {
    this.swiper = new Swiper(this.querySelector(".opal__flavor-inner"), {
      slidesPerView: 1,
      spaceBetween: 10,
      pagination: false,
      breakpoints: {
        992: {
          spaceBetween: 0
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

    for (let i = 0; i < items.length; i += 4) {
      const group = items.slice(i, i + 4);

      const slide = document.createElement("div");
      slide.className = "swiper-slide";

      slide.innerHTML = group.map(item => {
        const isFeatured = item.categories.includes("featured");

        return `
        <div class="opal__flavor-slide">
          <div class="opal__flavor-inner">
            ${isFeatured ? `
              <img src="/assets/img/product/opal-20000/featured.webp" alt="" class="flavor__img-tag">
            ` : ''}

            <div class="flavor__content-inner">
              <div class="opal__flavor-top-inner">
                <picture class="opal__flavor__image-wrapper">
                  <source media="(max-width: 1023px)" srcset="${item.imgTopMobile}">
                  <source media="(min-width: 1024px)" srcset="${item.imgTopDesktop}">
                  <img src="${item.imgTopDesktop}">
                </picture>

                <div class="opal__flavor-top">
                  <div class="flavor__top-txt">${this.tastes[0][`label${this.language}`] || this.tastes[0].label}</div>
                  <img src="/assets/img/product/opal-20000/star${item.stars[0]}.svg" class="flavor-star flavor-star${item.stars[0]}">
                  <div class="flavor__top-txt">${this.tastes[1][`label${this.language}`] || this.tastes[1].label}</div>
                  <img src="/assets/img/product/opal-20000/star${item.stars[1]}.svg" class="flavor-star flavor-star${item.stars[1]}">
                  <div class="flavor__top-txt">${this.tastes[2][`label${this.language}`] || this.tastes[2].label}</div>
                  <img src="/assets/img/product/opal-20000/star${item.stars[2]}.svg" class="flavor-star flavor-star${item.stars[2]}">
                </div>
              </div>

              <div class="opal__flavor-bottom">
                <picture class="flavor__img-bottom">
                  <source media="(max-width: 1023px)" srcset="${item.imgBottomMobile}">
                  <source media="(min-width: 1024px)" srcset="${item.imgBottomDesktop}">
                  <img src="${item.imgBottomDesktop}">
                </picture>
                <div class="flavor__txt-bottom">${item[`name${this.language}`] || item.name}</div>
              </div>
            </div>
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
    const scrollContainer = this.querySelector(".flavor-tabs-scroll");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        this.querySelector(".tab.active")?.classList.remove("active");
        tab.classList.add("active");

        this.moveIndicatorTo(tab);
        const cat = tab.dataset.category;
        const filtered =
          cat === "all"
            ? this.flavorData
            : this.flavorData.filter(item => item.categories.includes(cat));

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
    const tasteContent = this.querySelector(".rivh__taste-content");
    const tasteImagePic = this.querySelector(".rivh__taste-image-pic");
    const tasteContentWrapper = this.querySelector(".rivh__taste-content-wrapper");
    const tasteTable = this.querySelector(".rivh__taste-table-pc");
    const tasteTle = this.querySelector(".rivh__taste-tle");
    const drawInner = this.querySelector(".rich__draw-inner");
    const drawContentTop = this.querySelector(".rich__draw-content-top");
    const drawVideo = this.querySelector(".rich__draw-video-wrapper");
    const drawsvg = this.querySelector(".rivh__mobile-visbile.rich__draw-tle-svg");
    const drawTxt = this.querySelector(".rich__draw-content-txt");
    const triggerEl = this.querySelector(".rich__taste-stick-box");

    // 初始状态
    gsap.set(tasteContent, {
      xPercent: 100,
      y: 0
    });

    gsap.set(drawContentTop, {
      xPercent: 100,
      yPercent: 100,
      rotation: 45
    });

    gsap.set(drawInner, {
      yPercent: 100
    });

    window.addEventListener('load', () => {
      gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: "top top",
          end: "+=180%",
          scrub: true,
          invalidateOnRefresh: true
        }
      })
        .to(tasteContent, {
          xPercent: 0,
          ease: "none",
          duration: 1,
        }, 0)
        .to(tasteImagePic, {
          clipPath: "inset(0% 0% 0% 50%)",
          xPercent: -50,
          ease: "none",
          duration: 1,
        }, 0)
        .add(() => {
          tasteTable?.classList.add("active");
        })
        .add(() => {
          tasteTle?.classList.add("active");
        })
        .to({}, { duration: 0.8 })
        .to(tasteImagePic, {
          xPercent: -100,
          yPercent: -100,
          rotation: -45,
          ease: "none",
          duration: 1,
        })
        .to(tasteContentWrapper, {
          xPercent: 100,
          yPercent: -100,
          rotation: 45,
          ease: "none",
          duration: 1,
        }, "<")
        .to(drawInner, {
          yPercent: 0,
          ease: "none",
          duration: 1,
        }, ">-99%")
        .to(drawContentTop, {
          xPercent: 0,
          yPercent: 0,
          rotation: 0,
          ease: "none",
          duration: 1,
        }, "<")
        .add(() => {
          drawsvg?.classList.add("active");
        })
        .to(drawVideo, {
          opacity: 1,
          ease: "none",
          duration: 1,
        })
        .add(() => {
          if (drawVideo && drawVideo.paused) {
            drawVideo.play();
          }
        })
        .to(drawTxt, {
          opacity: 1,
          ease: "none",
          duration: 1,
        }, "<");
    });
  }
}

window.customElements.define("taste-scroll-anim", TasteScrollAnim);


class AtmosphereScrollAnimation extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.init();
  }
  init() {
    const triggerEl = this.querySelector('.opal__light-atmosphere-stick-box');
    const videoWrapper = this.querySelector('.atmosphere__video');
    const canvasEl = this.querySelector('.atmosphere__video canvas');
    const tagEl = this.querySelectorAll('.atmosphere__content-tag');
    const wrapperEl = this.querySelector('.opal__light-atmosphere-wrapper');
    const titles = gsap.utils.toArray(this.querySelectorAll('.atmosphere__content-tle:not(.outline)'));

    const frameCount = 50;
    const images = [];
    // 判断是否为移动端
    const isMobile = window.matchMedia("(max-width: 992px)").matches;
    // 动态设置帧图路径前缀
    const imagePrefix = isMobile
      ? "/assets/img/product/opal-20000/mobile_opal20000_light"
      : "/assets/img/product/opal-20000/opal20000_light";
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.src = `${imagePrefix}${i}.webp`; // 帧图路径
      images.push(img);
    }

    function renderFrame(index) {
      const ctx = canvasEl.getContext('2d');
      const img = images[index];

      if (img && img.complete) {
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

        const ratio = window.devicePixelRatio || 1;
        const canvasWidth = canvasEl.width / ratio;
        const canvasHeight = canvasEl.height / ratio;

        const imgWidth = img.width;
        const imgHeight = img.height;

        const canvasRatio = canvasWidth / canvasHeight;
        const imageRatio = imgWidth / imgHeight;

        let drawWidth, drawHeight, offsetX, offsetY;

        if (isMobile) {
          // 移动端：完整显示 contain（按比例缩放并居中，不裁切）
          if (imageRatio > canvasRatio) {
            drawWidth = canvasWidth;
            drawHeight = canvasWidth / imageRatio;
            offsetX = 0;
            offsetY = (canvasHeight - drawHeight) / 2;
          } else {
            drawHeight = canvasHeight;
            drawWidth = canvasHeight * imageRatio;
            offsetX = (canvasWidth - drawWidth) / 2;
            offsetY = 0;
          }
        } else {
          // 桌面端：cover 模式（会裁切）保持当前
          if (imageRatio > canvasRatio) {
            drawHeight = canvasHeight;
            drawWidth = imgWidth * (canvasHeight / imgHeight);
            offsetX = (canvasWidth - drawWidth) / 2;
            offsetY = 0;
          } else {
            drawWidth = canvasWidth;
            drawHeight = imgHeight * (canvasWidth / imgWidth);
            offsetX = 0;
            offsetY = (canvasHeight - drawHeight) / 2;
          }
        }

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      }
    }
    function resizeCanvasForHD(canvas) {
      const ratio = window.devicePixelRatio || 1;
      const screenWidth = Math.min(window.innerWidth, 1920);
      const screenHeight = document.documentElement.clientHeight;

      canvas.style.width = `${screenWidth}px`;
      canvas.style.height = `${screenHeight}px`;

      canvas.width = screenWidth * ratio;
      canvas.height = screenHeight * ratio;

      const ctx = canvas.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(ratio, ratio);
    }
    // 初始设置
    gsap.set(videoWrapper, {
      yPercent: 100,
      x: 0
    });

    gsap.set(tagEl, {
      scale: 0
    });
    window.addEventListener('load', () => {
      resizeCanvasForHD(canvasEl);

      if (images[0].complete) {
        renderFrame(0);
      } else {
        images[0].onload = () => renderFrame(0);
      }
      const t9 = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: "top top",
          end: "+=200%",
          scrub: true,
          invalidateOnRefresh: true
        }
      });

      // 每一层 clipPath reveal
      titles.forEach((el, i) => {
        t9.to(el, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "none"
        }, i * 0.2);
      });

      // 标签缩放显示
      t9.set(tagEl, {
        scale: 1,
        duration: 1
      });

      // 内容位移动画
      t9.to(wrapperEl, {
        yPercent: isMobile ? -43 : -30,
        duration: 1,
        ease: "none"
      });

      // canvas 划入
      t9.to(videoWrapper, {
        yPercent: isMobile ? 0 : 22,
        duration: 1,
        ease: "none"
      }, "<");
      // ✅ 4. 滚动控制帧播放
      let frameObj = { frame: 0 };
      t9.to(frameObj, {
        frame: frameCount - 1,
        duration: 1.5,
        ease: "none",
        onUpdate: () => {
          renderFrame(Math.floor(frameObj.frame));
        }
      });

      t9.to(videoWrapper, {
        yPercent: isMobile ? 0 : 0,
        duration: 1,
        ease: "none"
      });

    })
  }
}

window.customElements.define('atmosphere-scroll-animation', AtmosphereScrollAnimation);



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




