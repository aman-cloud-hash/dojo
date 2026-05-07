window.lazySizesConfig = {
  // 视频进入视口前多少像素开始加载
  loadMode: 1,
  // 阈值：0.1表示10%进入视口即加载
  threshold: 0.1,
  // 回调函数
  onload: function (element) {
    if (element.tagName === 'VIDEO') {
    }
  },
}
function init() {
  const seriesList = [
    {
      series: 'sphere',
      frameCount: 26,
      frameStart: 0,
      frameEnd: 25,
      domId: 1,
      href: 'sphere-s',
      frameSrc: 'assets/img/series/sphere-s/SPHERE-S-',
      srcType: 'webp',
    },
    {
      series: 'opal',
      frameCount: 25,
      frameStart: 0,
      frameEnd: 24,
      domId: 2,
      href: 'opal-20000',
      frameSrc: 'assets/img/series/opal-20000/opal_20000_',
      srcType: 'webp',
    },
    {
      series: 'blast',
      frameCount: 18,
      frameStart: 1,
      frameEnd: 18,
      domId: 3,
      href: 'blast10k',
      frameSrc: 'assets/img/series/blast/blast10k/013_Main_0',
      srcType: 'webp',
    },
    {
      series: 'twist',
      frameCount: 20,
      frameStart: 1,
      frameEnd: 20,
      domId: 4,
      href: 'twist-4-in-1',
      frameSrc: 'assets/img/series/twist-1/frames/001_Main_0',
      srcType: 'webp',
    },
    {
      series: 'imate',
      frameCount: 10,
      frameStart: 1,
      frameEnd: 10,
      domId: 5,
      href: 'imate',
      frameSrc: 'assets/img/series/imate/imate_DeMain_0',
      srcType: 'webp',
    },
    // {
    //   series: 'opal',
    //   frameCount: 12,
    //   frameStart: 1,
    //   frameEnd: 12,
    //   domId: 4,
    //   href: 'opal',
    //   frameSrc: 'assets/img/series/opal/frames/o',
    //   srcType: 'webp',
    // },
  ]
  var Index = function () {
    if (!util.isPc) {
      $('#vSphere').empty()
    }

    this.init()

    new WOW({
      offset: 100,
    }).init()

    this.event()
  }
  var self = (Index.prototype = {
    init: function () {
      $('.dot li').click(function (e) {
        e.stopPropagation()
        $(this).addClass('active').siblings().removeClass('active')
        let _top = $(this).data('pc')

        if (!util.isPc) {
          _top = $(this).data('mb')
        }

        $('html,body').animate({ scrollTop: _top }, 300)
      })

      self.preloadAllSeriesFrames()
      self.bannerVideo('.main-section')
      self.rotate()
    },
    initBanner: function () {
      var $dateShow = $('#dataShow')
      let _flag = false
      // 倒计时
      $.leftTime($dateShow.data('date'), function (d) {
        _flag = d.status
      })
      if (_flag) {
        $('#vSphere').remove()
        self.bannerVideo('.main-section')
      } else {
        self.bannerVideo('.main-section')
      }
    },
    event: function () {
      $(window).scroll(function () {
        var scrollTop = $(this).scrollTop()
        self.bannerFolder('.content-section.folder', scrollTop)
        if (util.isPc) {
          self.bannerUser('.content-section.user', scrollTop)
        }
      })
      $(window).scroll()
    },
    bannerVideo: function (element, minus) {
      const _mainBanner = new Swiper('#banner', {
        lazy: true,
        pagination: {
          el: '#bannerPage',
          clickable: true,
        },
        navigation: {
          nextEl: '.banner .swiper-button-next',
          prevEl: '.banner .swiper-button-prev',
        },
        loop: true,
        autoplay: {
          delay: 6000,
          disableOnInteraction: false,
        },
        on: {
          slideChange: function () {
            for (let i = 1; i < 10; i++) {
              const videoItem = document.getElementById(
                `banner_video_${util.isPc ? 'pc' : 'mob'}_${i}`,
              )
              if (videoItem) {
                if (i === this.activeIndex) {
                  videoItem.load()
                  let isSafari = /^((?!chrome|android).)*safari/i.test(
                    navigator.userAgent,
                  )
                  if (isSafari) {
                    // videoItem.attr('autoplay', true)
                  }
                  videoItem.play()
                } else {
                  videoItem.pause()
                }
              }
            }
          },
        },
      })
    },
    preloadAllSeriesFrames: function () {
      self.seriesCachedFrames = []
      seriesList.forEach((seriesData, index) => {
        const cacheList = []
        self.seriesCachedFrames[index] = cacheList
        const { frameSrc, srcType, frameStart, frameEnd } = seriesData
        const limit = frameEnd

        for (let i = frameStart; i <= limit; i++) {
          const img = new Image()
          img.src = `${frameSrc}${i}.${srcType}?v=1.0`
          cacheList.push(img)
        }
      })
    },
    rotate: function () {
      // 获取用于旋转的DOM元素和所有的canvas元素
      const seriesPro = document.querySelector('.series-pro')
      const canvases = [
        document.getElementById('series-1'),
        document.getElementById('series-2'),
        document.getElementById('series-3'),
        document.getElementById('series-4'),
        document.getElementById('series-5'),
      ]

      // 为所有canvas添加平滑过渡效果，并设置初始透明度
      canvases.forEach((canvas, index) => {
        if (canvas) {
          canvas.style.transition = 'opacity 0.5s ease'
          // 默认只有第一个canvas可见
          canvas.style.opacity = index === 0 ? 1 : 0
        }
      })

      // 初始化时，给所有canvas填充一个透明背景
      canvases.forEach((canvas) => {
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      })

      // 添加滚动事件监听器
      window.addEventListener('scroll', () => {
        const scrollY = window.scrollY
        const innerHeight = window.innerHeight
        const innerWidth = window.innerWidth

        // 判断滚动位置是否在系列动画的有效区域内
        // 增加滚动范围以容纳第五个canvas的动画
        if (scrollY < 2000 || scrollY > 2000 + 16.8 * innerHeight) return
        console.log(scrollY);
        // 根据滚动距离计算旋转角度
        const rotation = -(((scrollY - 2000) / (innerHeight * 3.6)) * 100)
        if (rotation < -450) {
          return
        }

        // 应用旋转变换
        seriesPro.style.transform = `translate(-50%, 0) rotate(${rotation}deg)`

        // 遍历所有canvas，根据旋转角度更新画面
        canvases.forEach((canvas, index) => {
          if (!canvas) return
          // 从预加载的缓存中获取当前系列的数据和图片帧
          const { frameCount, domId } = seriesList[index]
          const cacheList = self.seriesCachedFrames[index]
          if (!cacheList) {
            return
          }

          // 计算当前canvas动画的起始、中间和结束角度
          const startAngle = index * 90
          const middleAngle = startAngle + 45
          const endAngle = startAngle + 180

          // 如果当前旋转角度在canvas的动画区间内，则显示并绘制对应的帧
          // 对于series-5（index=4），特殊处理显示条件
          // 对于series-1（index=0），当series-5显示时需要隐藏
          const shouldShow = index === 4
            ? (rotation <= -360) // series-5在-360度后开始显示
            : index === 0
              ? (rotation <= -startAngle && rotation > -endAngle && rotation > -360) // series-1在series-5显示时隐藏
              : (rotation <= -startAngle && rotation > -endAngle)

          if (shouldShow) {
            canvas.style.opacity = 1

            let currentFrame

            // 针对series-5（index=4）的特殊处理：在series-4完成后在series-1位置播放
            if (index === 4) {
              // series-5在series-4完成180度旋转后开始播放，即从-360度开始
              const series5StartAngle = -360 // series-4完成后开始
              const animationDurationAngle = 90 // 动画在90度内完成
              const series5EndAngle = series5StartAngle - animationDurationAngle // -360 - 90 = -450

              if (rotation <= series5StartAngle && rotation > series5EndAngle) {
                // 在-360到-450度之间，正常播放动画
                currentFrame = Math.floor(
                  (series5StartAngle - rotation) /
                  (animationDurationAngle / frameCount),
                )
              } else if (rotation <= series5EndAngle) {
                // 旋转超过-450度，定格在最后一帧
                currentFrame = frameCount - 1
              } else {
                // 还未到播放时间，显示第一帧
                currentFrame = 0
              }
            } else {
              // 其他canvas保持原有180度的动画逻辑
              currentFrame = Math.floor(
                (-rotation - startAngle) / (180 / frameCount),
              )
            }

            // 确保帧数不越界
            currentFrame = Math.min(Math.max(currentFrame, 0), frameCount - 1)

            const imageToDraw = cacheList[currentFrame]
            // 确保图片已经加载完成再绘制
            if (imageToDraw && imageToDraw.complete) {
              self.drawFrame(canvas, imageToDraw)
            }
          } else {
            // 不在播放区间内，则隐藏canvas
            canvas.style.opacity = 0
          }

          // 当旋转超过中间角度时，更新左侧系列菜单的激活状态
          if (rotation < -middleAngle && rotation < -middleAngle - 10) {
            $(`#left_series_${domId}`)
              .addClass('active')
              .siblings()
              .removeClass('active')
            // 同时更新系列名称和描述的滚动位置
            $('.names-wrap').css(
              'transform',
              `translateY(-${index * innerHeight}px)`,
            )
            $('.desc-wrap').css(
              'transform',
              `translateY(-${index * (util.isPc ? 230 : 170)}px)`,
            )
          }

          // 处理背景切换的动画效果 (第一个背景除外)
          if (index > 0) {
            const maxEdge = Math.min(innerHeight, innerWidth)
            const bgDom = document.getElementById(`bg${domId}`)
            if (!bgDom) return

            // 根据旋转角度，控制背景从一个点放大并充满屏幕
            if (rotation > -startAngle) {
              bgDom.style.width = 0 + 'px'
              bgDom.style.height = 0 + 'px'
            } else if (
              rotation <= -startAngle &&
              rotation > -middleAngle + 5
            ) {
              const currentEdge =
                ((-startAngle - rotation) / 40) * maxEdge
              bgDom.style.width = currentEdge + 'px'
              bgDom.style.height = currentEdge + 'px'
              bgDom.style.borderRadius = '50%'
            } else if (
              rotation <= -middleAngle + 5 &&
              rotation > -middleAngle
            ) {
              const currentPercent = (-middleAngle + 5 - rotation) / 5
              bgDom.style.width = `${maxEdge + (innerWidth - maxEdge) * currentPercent
                }px`
              bgDom.style.height = `${maxEdge + (innerHeight - maxEdge) * currentPercent
                }px`
              bgDom.style.borderRadius = 0
            } else {
              bgDom.style.width = `${innerWidth}px`
              bgDom.style.height = `${innerHeight}px`
              bgDom.style.borderRadius = 0
            }
          }
        })
      })
    },

    drawFrame: function (canvas, frame) {
      const ctx = canvas.getContext('2d')
      canvas.width = frame.width
      canvas.height = frame.height
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(frame, 0, 0, canvas.width, canvas.height)
    },
    bannerFolder: function (element, scrollTop) {
      var $this = $(element),
        _h = $this.height(),
        _screenH = util.innerHeight() - util.getHeaderHeight(),
        _top = $this.position().top, // 当前page距离顶部的距离
        _per = (scrollTop - _top) / (_h - _screenH), // 到达高度时，每一滚动的比例0-1
        _card = _per * 700,
        _info = $this.find('.info'),
        _folders = $this.find('.folders'),
        _z9 = $this.find('.z9'),
        _z8 = $this.find('.z8'),
        _z7 = $this.find('.z7'),
        _z6 = $this.find('.z6'),
        _z5 = $this.find('.z5'),
        _z4 = $this.find('.z4'),
        _z3 = $this.find('.z3'),
        _z2 = $this.find('.z2'),
        _z1 = $this.find('.z1'),
        _z0 = $this.find('.z0')

      let _r = 68
      let _start = _card > _r
      if (_per > 0) {
        _info.css('transform', 'translateY(-' + (_card + 50) + '%)')
        _z0.css('transform', 'translateY(-' + _card + '%)')
        _card > _r
          ? _z1.css(
            'transform',
            'translateY(-' + (_card - 1.2 * _r) + '%)',
          )
          : _z1.css('transform', 'translateY(0)')
        _card > 2 * _r
          ? _z2.css('transform', 'translateY(-' + (_card - 2 * _r) + '%)')
          : _z2.css('transform', 'translateY(0)')
        _card > 3 * _r
          ? _z3.css('transform', 'translateY(-' + (_card - 3 * _r) + '%)')
          : _z3.css('transform', 'translateY(0)')
        _card > 4 * _r
          ? _z4.css('transform', 'translateY(-' + (_card - 4 * _r) + '%)')
          : _z4.css('transform', 'translateY(0)')
        _card > 5 * _r
          ? _z5.css('transform', 'translateY(-' + (_card - 6 * _r) + '%)')
          : _z5.css('transform', 'translateY(0)')
        _card > 6 * _r
          ? _z6.css('transform', 'translateY(-' + (_card - 7 * _r) + '%)')
          : _z6.css('transform', 'translateY(0)')
        _card > 7 * _r
          ? _z7.css('transform', 'translateY(-' + (_card - 8 * _r) + '%)')
          : _z7.css('transform', 'translateY(0)')
        _card > 8 * _r
          ? _z8.css('transform', 'translateY(-' + (_card - 9 * _r) + '%)')
          : _z8.css('transform', 'translateY(0)')
        _card > 9 * _r
          ? _z9.css(
            'transform',
            'translateY(-' + (_card - 10.5 * _r) + '%)',
          )
          : _z9.css('transform', 'translateY(0)')
      } else {
        _info.css('transform', 'translateY(0)')
        _folders.css('transform', 'translateY(0)')
      }
    },
    bannerUser: function (element, scrollTop) {
      var $this = $(element),
        _h = $this.height(),
        _screenH = util.innerHeight() - util.getHeaderHeight(),
        _top = $this.position().top,
        _per = (scrollTop - _top) / (_h - _screenH),
        _step1 = _per * 100,
        _step2 = _per * 150,
        _step3 = _per * 200,
        _c1 = $this.find('.client-logo.c1'),
        _c2 = $this.find('.client-logo.c2'),
        _c3 = $this.find('.client-logo.c3')

      if (_per > 0 && _per < 1.5) {
        _c1.css('transform', 'translateY(-' + _step1 + '%)')
        _c2.css('transform', 'translateY(-' + _step2 + '%)')
        _c3.css('transform', 'translateY(-' + _step3 + '%)')
      }
    },
  })
  new Index()
}
init()
