(function () {
    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    ready(function () {
        var toggle = document.querySelector('.mobile-toggle');
        var panel = document.querySelector('.mobile-panel');
        if (toggle && panel) {
            toggle.addEventListener('click', function () {
                var opened = panel.classList.toggle('open');
                toggle.setAttribute('aria-expanded', opened ? 'true' : 'false');
            });
        }

        document.querySelectorAll('.site-search-form').forEach(function (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var input = form.querySelector('input[name="q"]');
                var query = input ? input.value.trim() : '';
                var url = './search.html';
                if (query) {
                    url += '?q=' + encodeURIComponent(query);
                }
                window.location.href = url;
            });
        });

        var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
        if (slides.length) {
            var index = 0;
            var timer = null;
            var setSlide = function (next) {
                index = (next + slides.length) % slides.length;
                slides.forEach(function (slide, i) {
                    slide.classList.toggle('active', i === index);
                });
                dots.forEach(function (dot, i) {
                    dot.classList.toggle('active', i === index);
                });
            };
            var restart = function () {
                if (timer) {
                    clearInterval(timer);
                }
                timer = setInterval(function () {
                    setSlide(index + 1);
                }, 5000);
            };
            var prev = document.querySelector('.hero-prev');
            var next = document.querySelector('.hero-next');
            if (prev) {
                prev.addEventListener('click', function () {
                    setSlide(index - 1);
                    restart();
                });
            }
            if (next) {
                next.addEventListener('click', function () {
                    setSlide(index + 1);
                    restart();
                });
            }
            dots.forEach(function (dot) {
                dot.addEventListener('click', function () {
                    setSlide(Number(dot.getAttribute('data-hero-dot') || 0));
                    restart();
                });
            });
            restart();
        }

        var results = document.getElementById('search-results');
        if (results && window.SEARCH_MOVIES) {
            var params = new URLSearchParams(window.location.search);
            var query = (params.get('q') || '').trim();
            var input = document.getElementById('search-page-input');
            var heading = document.getElementById('search-heading');
            if (input) {
                input.value = query;
            }
            var keyword = query.toLowerCase();
            var movies = window.SEARCH_MOVIES;
            var filtered = keyword ? movies.filter(function (movie) {
                return [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags, movie.oneLine].join(' ').toLowerCase().indexOf(keyword) !== -1;
            }) : movies.slice(0, 60);
            if (heading) {
                heading.textContent = query ? '搜索结果：' + query : '精选内容';
            }
            if (!filtered.length) {
                results.innerHTML = '<div class="empty-state"><h2>未找到相关内容</h2><p>可以尝试更换片名、年份、地区或类型关键词。</p></div>';
                return;
            }
            results.innerHTML = filtered.slice(0, 240).map(function (movie) {
                return '<a class="movie-card" href="./' + movie.file + '">' +
                    '<div class="card-cover"><img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '"><div class="card-hover"><span>播放</span></div></div>' +
                    '<div class="card-body"><h3>' + escapeHtml(movie.title) + '</h3><p class="movie-meta">' + escapeHtml(movie.region + ' · ' + movie.year + ' · ' + movie.type) + '</p><p class="line-clamp-2">' + escapeHtml(movie.oneLine) + '</p></div>' +
                    '</a>';
            }).join('');
        }
    });

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>"']/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[char];
        });
    }
})();
