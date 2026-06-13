(function () {
    var menuButton = document.querySelector('[data-menu-button]');
    var mobilePanel = document.querySelector('[data-mobile-panel]');

    if (menuButton && mobilePanel) {
        menuButton.addEventListener('click', function () {
            mobilePanel.classList.toggle('open');
        });
    }

    document.querySelectorAll('[data-hero]').forEach(function (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            if (!slides.length) {
                return;
            }
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
                start();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
                start();
            });
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-hero-dot')) || 0);
                start();
            });
        });

        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', start);
        show(0);
        start();
    });

    document.querySelectorAll('[data-filter-form]').forEach(function (form) {
        var input = form.querySelector('[data-filter-input]');
        var scope = document.querySelector('[data-filter-scope]');
        var cards = scope ? Array.prototype.slice.call(scope.querySelectorAll('[data-card]')) : [];

        function applyFilter(value) {
            var query = String(value || '').trim().toLowerCase();
            cards.forEach(function (card) {
                var haystack = String(card.getAttribute('data-search') || '').toLowerCase();
                card.classList.toggle('is-hidden', query && haystack.indexOf(query) === -1);
            });
        }

        if (!input) {
            return;
        }

        var params = new URLSearchParams(window.location.search);
        var q = params.get('q');
        if (q) {
            input.value = q;
            applyFilter(q);
        }

        input.addEventListener('input', function () {
            applyFilter(input.value);
        });

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            applyFilter(input.value);
        });

        form.addEventListener('reset', function () {
            window.setTimeout(function () {
                applyFilter('');
            }, 0);
        });
    });

    document.querySelectorAll('.movie-player').forEach(function (player) {
        var video = player.querySelector('.video-element');
        var button = player.querySelector('.play-button');
        var status = player.querySelector('.player-status');
        var stream = player.getAttribute('data-stream');
        var hlsInstance = null;
        var ready = false;

        function setStatus(text) {
            if (status) {
                status.textContent = text || '';
            }
        }

        function load() {
            if (ready || !video || !stream) {
                return Promise.resolve();
            }
            ready = true;
            setStatus('加载中...');

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = stream;
                return new Promise(function (resolve) {
                    video.addEventListener('loadedmetadata', function () {
                        setStatus('');
                        resolve();
                    }, { once: true });
                });
            }

            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
                hlsInstance.loadSource(stream);
                hlsInstance.attachMedia(video);
                hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
                    setStatus('');
                });
                hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
                    if (data && data.fatal) {
                        setStatus('播放加载失败，请稍后重试');
                    }
                });
                return Promise.resolve();
            }

            setStatus('浏览器暂不支持播放');
            return Promise.resolve();
        }

        function togglePlay() {
            load().then(function () {
                if (!video || video.error) {
                    return;
                }
                if (video.paused) {
                    var result = video.play();
                    if (result && typeof result.catch === 'function') {
                        result.catch(function () {
                            setStatus('点击播放按钮开始观看');
                        });
                    }
                } else {
                    video.pause();
                }
            });
        }

        if (button) {
            button.addEventListener('click', togglePlay);
        }

        if (video) {
            video.controls = true;
            video.addEventListener('click', function () {
                if (video.paused) {
                    togglePlay();
                }
            });
            video.addEventListener('play', function () {
                player.classList.add('is-playing');
                setStatus('');
            });
            video.addEventListener('pause', function () {
                player.classList.remove('is-playing');
            });
        }

        window.addEventListener('beforeunload', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    });
}());
