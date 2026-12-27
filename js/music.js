(function () {
  'use strict';

  // Verified Sweater Weather IDs: Topic official audio, then Lyrics fallbacks
  const YT_IDS = ['Ao81ziiXHhs', 'tu8B4jxLrAY', '08WiUcJmnZc'];
  const SPOTIFY_TRACK_ID = '2QjOHCTQ1GlpsGbjrXyCbM';
  const BASE_VOLUME = 48;
  const DUCK_VOLUME = 16;

  function initMusic() {
    const widget = document.getElementById('music-widget');
    const statusEl = document.getElementById('music-status');
    const spotifyBtn = document.getElementById('spotify-toggle-btn');
    const spotifyDrawer = document.getElementById('spotify-drawer');
    const ytHost = document.getElementById('yt-player-host');

    if (!widget || !statusEl) return;

    const isFile = window.location.protocol === 'file:';
    let ytIndex = 0;
    let ytPlayer = null;
    let ytReady = false;
    let ytLoaded = false;
    let isPlaying = false;
    let spotifyActive = false;
    let duckTimer = null;

    function setUI(playing, text) {
      isPlaying = playing;
      widget.classList.toggle('is-playing', playing);
      if (text) {
        statusEl.textContent = text;
      } else {
        statusEl.textContent = playing
          ? 'The Neighbourhood • En loop'
          : 'The Neighbourhood • Tocá para sonido';
      }
    }

    function openSpotify(open, msg) {
      if (!spotifyDrawer || !spotifyBtn) return;
      spotifyDrawer.hidden = !open;
      spotifyBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        const iframe = spotifyDrawer.querySelector('iframe');
        if (iframe && !iframe.src) {
          iframe.src = `https://open.spotify.com/embed/track/${SPOTIFY_TRACK_ID}?utm_source=generator&theme=0`;
        }
        if (msg) setUI(false, msg);
      }
    }

    function tryNextYouTubeId() {
      if (ytIndex < YT_IDS.length - 1 && ytPlayer && typeof ytPlayer.loadVideoById === 'function') {
        ytIndex += 1;
        try {
          ytPlayer.loadVideoById({ videoId: YT_IDS[ytIndex], startSeconds: 0 });
          ytPlayer.unMute();
          ytPlayer.setVolume(BASE_VOLUME);
          ytPlayer.playVideo();
          return;
        } catch (_) {}
      }
      // Do NOT auto-open #spotify-drawer over mobile buttons; just prompt cleanly on the pill
      spotifyActive = true;
      setUI(false, 'Tocá el ícono verde (Spotify)');
    }

    function ensurePlay() {
      if (isFile || spotifyActive || !ytPlayer || !ytReady) return;
      try {
        ytPlayer.unMute();
        if (!duckTimer) ytPlayer.setVolume(BASE_VOLUME);
        ytPlayer.playVideo();
      } catch (_) {}
    }

    function onGesture() {
      if (isPlaying || spotifyActive) return;
      ensurePlay();
    }

    function loadYT() {
      if (ytLoaded || isFile || !ytHost) return;
      ytLoaded = true;

      window.onYouTubeIframeAPIReady = function () {
        if (!window.YT || !window.YT.Player) return;
        const vid = YT_IDS[ytIndex];
        try {
          ytPlayer = new window.YT.Player('yt-player-host', {
            height: '1',
            width: '1',
            videoId: vid,
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              loop: 1,
              playlist: vid,
              playsinline: 1,
              modestbranding: 1,
              origin: window.location.origin
            },
            events: {
              onReady: (e) => {
                ytReady = true;
                try {
                  e.target.unMute();
                  e.target.setVolume(BASE_VOLUME);
                  e.target.playVideo();
                } catch (_) {}
              },
              onStateChange: (e) => {
                if (!window.YT || !window.YT.PlayerState) return;
                if (e.data === window.YT.PlayerState.PLAYING) {
                  setUI(true, 'The Neighbourhood • En loop');
                } else if (e.data === window.YT.PlayerState.ENDED) {
                  try {
                    e.target.seekTo(0);
                    e.target.unMute();
                    e.target.playVideo();
                  } catch (_) {}
                } else if (e.data === window.YT.PlayerState.PAUSED) {
                  if (!document.hidden && !spotifyActive) {
                    setTimeout(ensurePlay, 250);
                  }
                }
              },
              onError: () => {
                tryNextYouTubeId();
              }
            }
          });
        } catch (_) {
          spotifyActive = true;
          setUI(false, 'Tocá el ícono verde (Spotify)');
        }
      };

      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => {
        spotifyActive = true;
        setUI(false, 'Tocá el ícono verde (Spotify)');
      };
      document.head.appendChild(s);
    }

    if (isFile) {
      spotifyActive = true;
      setUI(false, 'Tocá el ícono verde para Spotify');
    } else {
      loadYT();
      ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((ev) => {
        document.addEventListener(ev, onGesture, { passive: true });
      });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !spotifyActive) ensurePlay();
      });
    }

    if (spotifyBtn && spotifyDrawer) {
      spotifyBtn.addEventListener('click', () => {
        const willOpen = spotifyDrawer.hidden;
        if (willOpen) {
          spotifyActive = true;
          if (ytPlayer && ytReady && typeof ytPlayer.pauseVideo === 'function') {
            try { ytPlayer.pauseVideo(); } catch (_) {}
          }
          openSpotify(true, 'Tocá play en Spotify');
        } else {
          spotifyActive = false;
          openSpotify(false);
          if (!isFile) ensurePlay();
        }
      });
    }

    window.BGMusic = {
      ensurePlay,
      duck(ms) {
        if (!ytPlayer || !ytReady || spotifyActive) return;
        try {
          ytPlayer.setVolume(DUCK_VOLUME);
        } catch (_) {}
        if (duckTimer) clearTimeout(duckTimer);
        duckTimer = setTimeout(() => {
          duckTimer = null;
          if (ytPlayer && ytReady && !spotifyActive) {
            try { ytPlayer.setVolume(BASE_VOLUME); } catch (_) {}
          }
        }, ms || 3600);
      }
    };
  }

  document.addEventListener('DOMContentLoaded', initMusic);
})();
