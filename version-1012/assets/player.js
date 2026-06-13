(function () {
    window.initMoviePlayer = function (url) {
        var video = document.getElementById('movie-player');
        var button = document.getElementById('player-start');
        if (!video || !button || !url) {
            return;
        }
        var loaded = false;
        var hls = null;

        function attach() {
            if (loaded) {
                return Promise.resolve();
            }
            loaded = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = url;
                return Promise.resolve();
            }
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(url);
                hls.attachMedia(video);
                return Promise.resolve();
            }
            video.src = url;
            return Promise.resolve();
        }

        function play() {
            attach().then(function () {
                button.classList.add('is-hidden');
                var attempt = video.play();
                if (attempt && typeof attempt.catch === 'function') {
                    attempt.catch(function () {
                        button.classList.remove('is-hidden');
                    });
                }
            });
        }

        button.addEventListener('click', play);
        video.addEventListener('click', function () {
            if (video.paused) {
                play();
            }
        });
        video.addEventListener('play', function () {
            button.classList.add('is-hidden');
        });
        video.addEventListener('pause', function () {
            if (!video.ended) {
                button.classList.remove('is-hidden');
            }
        });
        window.addEventListener('pagehide', function () {
            if (hls) {
                hls.destroy();
                hls = null;
            }
        });
    };
})();
