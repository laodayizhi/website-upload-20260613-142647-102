(function () {
    function ready(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
        } else {
            callback();
        }
    }

    function initMenu() {
        var toggle = document.querySelector('[data-menu-toggle]');
        var nav = document.querySelector('[data-mobile-nav]');
        if (!toggle || !nav) {
            return;
        }
        toggle.addEventListener('click', function () {
            nav.classList.toggle('is-open');
            toggle.textContent = nav.classList.contains('is-open') ? '×' : '☰';
        });
    }

    function initHero() {
        var hero = document.querySelector('[data-hero]');
        if (!hero) {
            return;
        }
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
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === index);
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
    }

    function normalize(value) {
        return String(value || '').trim().toLowerCase();
    }

    function initFilters() {
        var panels = Array.prototype.slice.call(document.querySelectorAll('[data-filter-panel]'));
        panels.forEach(function (panel) {
            var input = panel.querySelector('[data-card-filter]');
            var type = panel.querySelector('[data-type-filter]');
            var year = panel.querySelector('[data-year-filter]');
            var list = document.querySelector('[data-filter-list]');
            if (!list) {
                return;
            }
            var cards = Array.prototype.slice.call(list.querySelectorAll('.filterable-card'));

            function apply() {
                var query = normalize(input ? input.value : '');
                var typeValue = normalize(type ? type.value : '');
                var yearValue = normalize(year ? year.value : '');
                cards.forEach(function (card) {
                    var haystack = normalize([
                        card.getAttribute('data-title'),
                        card.getAttribute('data-region'),
                        card.getAttribute('data-type'),
                        card.getAttribute('data-year'),
                        card.getAttribute('data-genre'),
                        card.getAttribute('data-tags')
                    ].join(' '));
                    var cardType = normalize(card.getAttribute('data-type'));
                    var cardYear = normalize(card.getAttribute('data-year'));
                    var matchesQuery = !query || haystack.indexOf(query) !== -1;
                    var matchesType = !typeValue || cardType.indexOf(typeValue) !== -1;
                    var matchesYear = !yearValue || cardYear === yearValue;
                    card.classList.toggle('is-hidden-by-filter', !(matchesQuery && matchesType && matchesYear));
                });
            }

            [input, type, year].forEach(function (control) {
                if (control) {
                    control.addEventListener('input', apply);
                    control.addEventListener('change', apply);
                }
            });
            apply();
        });
    }

    function initSearchPage() {
        var results = document.querySelector('[data-search-results]');
        var title = document.querySelector('[data-search-title]');
        var subtitle = document.querySelector('[data-search-subtitle]');
        var input = document.querySelector('[data-search-input]');
        if (!results || !window.SEARCH_MOVIES) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q') || '';
        if (input) {
            input.value = query;
        }
        var normalizedQuery = normalize(query);
        var data = window.SEARCH_MOVIES;
        var matched = normalizedQuery ? data.filter(function (movie) {
            return normalize([
                movie.title,
                movie.region,
                movie.type,
                movie.year,
                movie.genre,
                movie.tags,
                movie.oneLine
            ].join(' ')).indexOf(normalizedQuery) !== -1;
        }) : data.slice(0, 36);
        matched = matched.slice(0, 120);
        if (title) {
            title.textContent = normalizedQuery ? '搜索结果' : '热门内容';
        }
        if (subtitle) {
            subtitle.textContent = normalizedQuery ? '为你匹配到相关观看入口。' : '可通过搜索框查找更多片库内容。';
        }
        results.innerHTML = matched.map(function (movie) {
            return [
                '<article class="movie-card compact-card">',
                '    <a href="' + movie.url + '" class="movie-poster">',
                '        <img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
                '        <span class="poster-gradient"></span>',
                '        <span class="play-circle">▶</span>',
                '    </a>',
                '    <div class="movie-card-body">',
                '        <h3><a href="' + movie.url + '">' + escapeHtml(movie.title) + '</a></h3>',
                '        <p class="movie-meta">' + escapeHtml(movie.region) + ' · ' + escapeHtml(movie.year) + ' · ' + escapeHtml(movie.type) + '</p>',
                '        <p class="movie-desc">' + escapeHtml(movie.oneLine) + '</p>',
                '        <div class="tag-row"><span>' + escapeHtml(movie.category) + '</span></div>',
                '    </div>',
                '</article>'
            ].join('\n');
        }).join('\n');
    }

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>"']/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            }[char];
        });
    }

    function initPlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));
        players.forEach(function (player) {
            var video = player.querySelector('[data-video]');
            var overlay = player.querySelector('[data-player-overlay]');
            var button = player.querySelector('[data-play-button]');
            if (!video) {
                return;
            }
            var source = video.getAttribute('data-src');
            var hls = null;
            var initialized = false;

            function initializeSource() {
                if (initialized || !source) {
                    return;
                }
                initialized = true;
                if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true
                    });
                    hls.loadSource(source);
                    hls.attachMedia(video);
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = source;
                } else {
                    video.src = source;
                }
                video.controls = true;
            }

            function play() {
                initializeSource();
                var promise = video.play();
                if (promise && typeof promise.then === 'function') {
                    promise.then(function () {
                        if (overlay) {
                            overlay.classList.add('is-hidden');
                        }
                    }).catch(function () {
                        video.controls = true;
                    });
                } else if (overlay) {
                    overlay.classList.add('is-hidden');
                }
            }

            if (button) {
                button.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    play();
                });
            }
            if (overlay) {
                overlay.addEventListener('click', play);
            }
            video.addEventListener('play', function () {
                if (overlay) {
                    overlay.classList.add('is-hidden');
                }
            });
            video.addEventListener('pause', function () {
                if (overlay && video.currentTime === 0) {
                    overlay.classList.remove('is-hidden');
                }
            });
            window.addEventListener('beforeunload', function () {
                if (hls && typeof hls.destroy === 'function') {
                    hls.destroy();
                }
            });
        });
    }

    ready(function () {
        initMenu();
        initHero();
        initFilters();
        initSearchPage();
        initPlayers();
    });
}());
