
(function ($) {
	var util = {
		isPc: $(window).width() >= 1024,
		url: 'https://brand.vaporesso.com/Home/',
		isArray: function (obj) {
			return Object.prototype.toString.call(obj) === '[object Array]';
		},
		loader: function (imgList, callback, timeout) {
			timeout = timeout || 5000;
			imgList = this.isArray(imgList) && imgList || [];
			callback = typeof (callback) === 'function' && callback;

			var total = imgList.length,
				loaded = 0,
				imgages = [],
				_on = function () {
					loaded < total && (++loaded, callback && callback(loaded / total));
				};

			if (!total) {
				return callback && callback(1);
			}

			for (var i = 0; i < total; i++) {
				imgages[i] = new Image();
				imgages[i].onload = imgages[i].onerror = _on;
				imgages[i].src = imgList[i];
			}

			/**
			 * 如果timeout * total时间范围内，仍有图片未加载出来（判断条件是loaded < total），通知外部环境所有图片均已加载
			 * 目的是避免用户等待时间过长
			 */
			setTimeout(function () {
				loaded < total && (loaded = total, callback && callback(loaded / total));
			}, timeout * total);
		},
		//获取网页顶部警告语+header的高度
		getTopHeight: function () {
			return $('#warning').height() + $('.header-acc').height();
		},
		getHeaderHeight: function () {
			return $('.header-1').height();
		},
		innerHeight: function () {
			if ('innerHeight' in window) {
				return window.innerHeight;
			} else {
				return document.documentElement.clientHeight;
			}
		},
		offsetTop: function (element) {
			var top;
			while (element.offsetTop === void 0) {
				element = element.parentNode;
			}
			top = element.offsetTop;
			while (element = element.offsetParent) {
				top += element.offsetTop;
			}
			return top;
		},
		domHeight: function (id) {
			return document.getElementById(id).offsetHeight;
		},
		setCookie: function (name, value, days) {
			var Days = days || 1;
			var exp = new Date();
			exp.setTime(exp.getTime() + Days * 24 * 60 * 60 * 1000);
			//document.cookie = name + "="+ escape (value) + ";expires=" + exp.toGMTString()+";SameSite=Lax";
			document.cookie = name + "=" + escape(value) + ";expires=" + exp.toGMTString() + ';path=/';
		},
		getCookie: function (name) {
			var arr, reg = new RegExp("(^| )" + name + "=([^;]*)(;|$)");
			if (arr = document.cookie.match(reg)) return unescape(arr[2]);
			else return null;
		},
		delCookie: function (name) {
			var exp = new Date();
			exp.setTime(exp.getTime() - 2000);
			var cval = util.getCookie(name);
			if (cval != null) {
				document.cookie = name + "=" + cval + ";expires=" + exp.toGMTString() + ';path=/;';
			}
		},
		subscription: function () {
			$('.subscription').fadeIn();
		},
		successMsg: function (opt) {
			var msg = {
				init: function () {
					this.render();
					this.event();
				},
				render: function () {
					var img = opt.type == 'error' ? 'error.png' : 'success.png';
					var _html = '<div class="success-mask">'
						+ '     <div class="success-box ' + (opt.type == 'error' ? 'error-box' : '') + '">'
						+ '         <img src="https://www.vaporesso.com/hubfs/imgs/powershop/pc/' + img + '" />'
						+ '         <h2>' + opt.title + '</h2>'
						+ '         <p>' + (opt.info || '') + ' <span class="email-color">' + (opt.other || '') + '</span></p>'
						+ '         <a class="btns success-btn">' + (opt.btnInfo || 'ok') + '</a>'
						+ '         <a class="success-close"></a>'
						+ '     </div>'
						+ ' </div>';
					$('body').append(_html);
					$('.success-mask').fadeIn();
				},
				event: function () {
					var $body = $('body');
					$body.on('click', '.success-close,.success-btn', function () {
						$('.success-mask').fadeOut();
						if (opt && opt.cb) { opt.cb() };
						$('.success-mask').remove();
					});
				}
			}
			msg.init();
		},
		codeBox: function (opt) {
			var msg = {
				init: function () {
					this.render();
					this.event();
				},
				render: function () {
					var img = opt.type == 1 ? 'authentic.png' : 'fake.png';
					var _html = '<div class="code-mask hide">'
						+ '     <div class="code-box">'
						+ '         <a class="code-close"></a>'
						+ '         <img src="https://www.vaporesso.com/hubfs/imgs/authentic/new/' + img + '">'
						+ '         <p>' + opt.text + '</p>'
						+ '     </div>'
						+ '</div>';
					$('body').append(_html);
					$('.code-mask').fadeIn();
				},
				event: function () {
					var $body = $('body');
					$body.on('click', '.code-close', function () {
						$('.code-mask').fadeOut();
						if (opt && opt.cb) { opt.cb() };
						$('.code-mask').remove();
					});
				}
			}
			msg.init();
		},
		checkCode: function (code, source) {
			if (code.length > 0) {
				if (code.length == 14) {
					util.ajaxCodeNew(code, source);
					return false;
				}
				if (code.length == 12) {
					util.ajaxCode(code, source);
					return false;
				}

				util.codeBox({
					type: 0,
					text: 'Please enter the right code.'
				});
			}
		},
		//旧版防伪码验证
		ajaxCode: function (code, source) {
			$('body').loading({ transparent: true });
			$.ajax({
				headers: {
					Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
				},
				url: "https://query.t-secu.net/frontPages/jsp/customers/vaporesso.jsp",
				crossDomain: true,
				type: "POST",
				contentType: "application/x-www-form-urlencoded; charset=UTF-8",
				data: {
					code: code
				},
				error: function () {
					$('body').loading({ type: false });
					alert('Error');
				},
				success: function (msg) {
					$('body').loading({ type: false });
					var append = "<html><body><div>" + msg + "</div></body></html>";
					var myJSON = $(append).find("#decryString").text();
					var data = $.parseJSON(myJSON);

					util.codeCount({
						type: 0,
						code: code,
						result: data.respMsg,
						source: source
					});
					alert(data.respMsg);
				}
			});
		},
		//新版防伪码验证
		ajaxCodeNew: function (code, source) {
			$('body').loading({ transparent: true });
			$.ajax({
				url: 'https://fw.qs-315.com/fwqueryjson.asp',
				jsonp: "callback",
				dataType: "jsonp",
				scriptCharset: 'gbk',
				data: {
					FwCode: code
				},
				success: function (rs) {
					$('body').loading({ type: false });
					var _html = '';
					switch (rs.CodeState) {
						case '1':
							util.codeBox({
								type: 1,
								text: 'Approved Authentication. <br/>Thank you for choosing Vaporesso!'
							});
							break;
						case '3':
							util.codeBox({
								type: 1,
								text: 'Approved Authentication. This is the ' + rs.cxcs + ' time verification. (first verification time: ' + new Date(rs.date).Format('dd/MM/yyyy, hh:mm:ss') + ') Thank you for choosing Vaporesso!'
							});
							break;
						case '6':
							util.codeBox({
								type: 0,
								text: 'The code has already been verified more than 5 times, beware of imitation!'
							});
							break;
						default:
							util.codeBox({
								type: 0,
								text: 'Please enter the right code.'
							});
					}
					util.codeCount({
						type: 1,
						code: code,
						result: rs.CodeState,
						source: source
					});
				},
				error: function (rs) {
					$('body').loading({ type: false });
					alert(rs.responseText);
				}
			});
		},
		codeCount: function (data) {
			util.ajax({
				url: 'Vp/Index/AddCheckInfo',
				data: {
					type: data.type, // 1: 新防伪码，0:旧二维码
					code: data.code,
					result: data.result,// 1 正确; 2 过期 ; 3 重复 ; 4 作废; 5 错误 ;6 冻结
					source: data.source // 1: 输入方式 网页，2: Footer输入，3: 扫码
				},
				success: function (rs) {

				}
			});
		},
		showMsg: function (info) {
			$('.warn-box').remove();
			var _html = `<div class="warn-mask">
							<div class="warn-box">
								<img src="https://www.vaporesso.com/hubfs/imgs/powershop/mob/erro.png"/>
								<p>${info}</p>
							</div>
						</div>`;
			$('body').append(_html);
			$('.warn-mask').fadeIn();
			setTimeout(function () {
				$('.warn-mask').remove();
			}, 2000);

			$('body').on('click', '.warn-mask', function () {
				$(this).remove();
			});
		},
		ajax: function (opt) {
			if (!opt.data) {
				opt.data = {};
			}
			var userinfo = sessionStorage.getItem('userInfo') || this.getCookie('userInfo');
			if ((!opt.data.token) && userinfo) {
				opt.data.token = this.parse(userinfo).token;
			}

			$.ajax({
				type: opt.type || 'post',
				url: this.url + opt.url,
				data: opt.data,
				success: function (rs) {
					if (rs.code == 0) {
						opt.success(rs.data);
					} else {
						if (rs.code == 4 && !opt.isLogin) {
							location.href = web.urls.login;
						} else {
							if (opt.error) {
								opt.error(rs.data, rs.code);
							} else {
								util.successMsg({
									type: 'error',
									title: 'Error',
									info: rs.data.error
								});
							}
						}
						$('body').loading({ type: false });
					}
				},
				error: function (e) {
					$('body').loading({ type: false });
				}
			});
		},
		parse: function (str) {
			return JSON.parse(str || '{}');
		},
		stringify: function (obj) {
			return JSON.stringify(obj || {});
		},
		getQueryString: function (name) {
			var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
			var r = window.location.search.substr(1).match(reg);
			if (r != null) return unescape(r[2]); return '';
		},
		toDateString: function (time) {
			var date = new Date(time * 1000).toDateString();
			//var globalDate = date.toUTCString();
			var arr = date.split(' ');
			return arr[1] + ' ' + arr[2] + ',' + arr[3];
		},
		dateDiffDay: function (times1, times2) {
			var timesDiff = Math.abs(times1 - times2);
			return Math.ceil(timesDiff / (1000 * 60 * 60 * 24));//向上取整
		},
		shareFacebook: function (url) {
			window.open('http://www.facebook.com/share.php?u=' + encodeURIComponent(url), 'facebook share', 'toolbar=0,status=0,width=626,height=436');
			return false;
		},
		shareTwitter: function (url) {
			return window.open('http://twitter.com/share?url=' + encodeURIComponent(url) + '&text=', '', 'left=0,top=0,width=550,height=450,personalbar=0,toolbar=0,scrollbars=0,resizable=0');
		},
		shareLinkedin: function (url) {
			window.open('https://www.linkedin.com/cws/share?url=' + encodeURIComponent(url) + '&token=&isFramed=false&lang=en_US', 'Linkedin share', 'toolbar=0,status=0,width=626,height=436');
			return false;
		},
		//check age
		checkAge: function () {
			var ageVerified = this.getCookie('ageVerified');
			if (ageVerified == 'true') {
				return false;
			}

			// 直接创建并显示弹窗，不使用 setTimeout
			var _html = '<div class="age-check">' +
				'<div class="age-check-cnt">' +
				'<h3 class="f-d-bold">AGE VERIFICATION</h3>' +
				'<p>To use the VAPORESSO website you must be aged 21 years or over. Please verify your age before entering the site. ' +
				'We use cookies to improve our website and your experience browsing it. By continuing to browse our website you accept our <a href="/privacy-policy">Cookie Policy</a>.</p>' +
				'<a class="age-check-btn age-check-under f-d-bold">under 21</a>' +
				'<a class="age-check-btn age-check-over f-d-bold">21+</a>' +
				'<span class="age-check-warning">WARNING:<br> This product contains nicotine. Nicotine is an addictive chemical.</span>' +
				'</div>' +
				'</div>';

			$('body').append(_html);
			// 强制重排，确保弹窗立即显示
			$('.age-check')[0].offsetHeight;

			// 绑定事件，使用事件委托减少事件绑定次数
			$('body').on('click', '.age-check-under', function () {
				$('.age-check-cnt').html('<p>Sorry, but you have not <br/> reached the legal age of vaping.</p>');
				setTimeout(function () {
					location.href = 'https://www.google.com/';
				}, 3000);
			});

			$('body').on('click', '.age-check-over', function () {
				util.setCookie('ageVerified', 'true');
				$('.age-check').remove(); // 直接移除，不使用 fadeOut
			});
		}
	}
	if (!util.isPc) {
		setTimeout(function () {
			$('body').on('focus', 'input,textarea', function () {
				var $this = this;
				setTimeout(function () {
					$this.scrollIntoViewIfNeeded();
				}, 200);
			});
		}, 10);
	}
	//格式化日期
	Date.prototype.Format = function (fmt) {
		var o = {
			"M+": this.getMonth() + 1, //月份 
			"d+": this.getDate(), //日 
			"h+": this.getHours(), //小时 
			"m+": this.getMinutes(), //分 
			"s+": this.getSeconds(), //秒 
			"q+": Math.floor((this.getMonth() + 3) / 3), //季度 
			"S": this.getMilliseconds() //毫秒 
		};
		if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
		for (var k in o)
			if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
		return fmt;
	}
	window.util = util;
})(jQuery);
(function ($) {
	$.fn.loading = function (options) {
		var settings = $.extend({
			text: 'loading...',
			type: true,
			fixed: true,
			append: true,
			transparent: false
		}, options);
		var $this = $(this);
		$this.find('.powershop-loading').remove();
		$('body').removeClass('overflow');
		if (settings.type) {
			var fixed = '';
			if (settings.fixed) {
				fixed = 'fixed';
				$('body').addClass('overflow');
			}
			var _html = '<div class="powershop-loading ' + fixed + ' ' + (settings.transparent ? 'transparent' : '') + '"><div class="loading-main"><img src="https://www.vaporesso.com/hubfs/imgs/2022/com/loading.gif"/><span>' + settings.text + '</span></div></div>';
			if (settings.append) {
				$this.append(_html);
			} else {
				$this.html(_html);
			}

		}

	}
})(jQuery);