(function () {
  'use strict';

  const ITEMS = [
    { id: 'corazon',  icon: '❤️', name: 'El corazón de Gero',  price: 'USD $5.000',  desc: 'Edición única · 1 disponible' },
    { id: 'atencion', icon: '✨', name: 'La atención de Gero', price: 'USD $2.500',  desc: 'Full time · 24/7 sin pausa' },
    { id: 'todo',     icon: '♾️', name: 'Todo lo que es Gero', price: 'USD $10.000', desc: 'Pack completo sin letra chica' }
  ];

  function createShopScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const ERROR_TEXT =
      cfg.SHOP_ERROR_TEXT ||
      'Error: esta compra no puede ser procesada. Razon: Ya sos dueña de eso.';

    el.innerHTML = `
      <div class="shop-shell">
        <div class="shop-head">
          <span class="eyebrow">Tienda exclusiva</span>
          <h2 class="shop-title">¿Qué te comprás hoy?</h2>
        </div>

        <!-- Luxury Virtual Wallet Card -->
        <div class="shop-wallet" aria-label="Billetera de Nahi">
          <div class="shop-wallet-top">
            <div class="shop-wallet-user">
              <img class="shop-wallet-avatar" src="images/05-hermosa.jpg" alt="Nahi" />
              <div>
                <div class="shop-wallet-label">Saldo disponible</div>
                <div class="shop-wallet-owner">Nahi • VIP</div>
              </div>
            </div>
            <div class="shop-chip" aria-hidden="true"></div>
          </div>
          <div class="shop-balance">USD $10.000</div>
          <div class="shop-wallet-num" aria-hidden="true">•••• •••• •••• 2027</div>
        </div>

        <!-- 3 Purchasable Items -->
        <div class="shop-list" id="shop-list">
          ${ITEMS.map((item) => `
            <article class="shop-item" data-item="${item.id}">
              <div class="shop-item-ico" aria-hidden="true">${item.icon}</div>
              <div class="shop-item-info">
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-desc">${item.desc}</div>
                <div class="shop-item-price-row">
                  <span class="shop-item-price">${item.price}</span>
                  <span class="shop-owned-pill" hidden>✓ Ya es tuyo</span>
                </div>
              </div>
              <button type="button" class="shop-buy-btn" data-buy="${item.id}">Comprar</button>
            </article>
          `).join('')}
        </div>

        <!-- Inline Next button appears after trying at least one purchase -->
        <div class="shop-footer" id="shop-footer" hidden>
          <button type="button" class="primary-btn" id="shop-inline-next">Seguir →</button>
        </div>
      </div>
    `;

    // Big Error Modal mounted on document.body (avoids .scene transform clipping)
    const overlayEl = document.createElement('div');
    overlayEl.id = 'shop-error-overlay';
    overlayEl.className = 'shop-error-overlay';
    overlayEl.hidden = true;
    overlayEl.innerHTML = `
      <div class="shop-error-card" role="alertdialog" aria-modal="true" aria-labelledby="shop-error-text">
        <div class="shop-error-icon" aria-hidden="true">⚠️</div>
        <div class="shop-error-kicker">Pago rechazado</div>
        <p class="shop-error-text" id="shop-error-text"></p>
        <div class="shop-error-sub">Tu saldo sigue siendo <strong>USD $10.000</strong> 💖</div>
        <div class="shop-error-actions">
          <button type="button" class="primary-btn" id="shop-modal-next">Seguir →</button>
          <button type="button" class="ghost-btn shop-try-btn" id="shop-modal-close">Probar otro</button>
        </div>
      </div>
    `;
    overlayEl.querySelector('#shop-error-text').textContent = ERROR_TEXT;

    const footerEl = el.querySelector('#shop-footer');
    const inlineNextBtn = el.querySelector('#shop-inline-next');
    const modalNextBtn = overlayEl.querySelector('#shop-modal-next');
    const modalCloseBtn = overlayEl.querySelector('#shop-modal-close');

    let mounted = false;
    let timers = [];
    let isBusy = false;
    let triedAny = false;

    function after(ms, fn) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (mounted) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function handleBuy(itemId, btn) {
      if (isBusy) return;
      if (window.SFX) window.SFX.playTap();
      isBusy = true;
      btn.disabled = true;
      btn.textContent = 'Procesando…';
      btn.classList.add('is-loading');

      after(620, () => {
        btn.disabled = false;
        btn.textContent = 'Comprar';
        btn.classList.remove('is-loading');

        const card = el.querySelector(`.shop-item[data-item="${itemId}"]`);
        if (card) {
          card.classList.add('is-owned');
          const pill = card.querySelector('.shop-owned-pill');
          if (pill) pill.hidden = false;
        }

        triedAny = true;
        footerEl.hidden = false;
        if (window.SFX) window.SFX.playShopDecline();
        overlayEl.hidden = false;
        isBusy = false;
      });
    }

    el.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleBuy(btn.getAttribute('data-buy'), btn);
      });
    });

    inlineNextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(12);
    });

    modalNextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      overlayEl.hidden = true;
      ctx.unlockAndGo(12);
    });

    modalCloseBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      overlayEl.hidden = true;
    });

    function resetShop() {
      clearTimers();
      isBusy = false;
      triedAny = false;
      overlayEl.hidden = true;
      footerEl.hidden = true;
      el.querySelectorAll('.shop-item').forEach((card) => {
        card.classList.remove('is-owned');
        const pill = card.querySelector('.shop-owned-pill');
        if (pill) pill.hidden = true;
      });
      el.querySelectorAll('[data-buy]').forEach((btn) => {
        btn.disabled = false;
        btn.textContent = 'Comprar';
        btn.classList.remove('is-loading');
      });
    }

    return {
      mount() {
        mounted = true;
        if (!overlayEl.parentNode) {
          document.body.appendChild(overlayEl);
        }
        resetShop();
      },
      unmount() {
        mounted = false;
        clearTimers();
        overlayEl.hidden = true;
        if (overlayEl.parentNode) {
          overlayEl.parentNode.removeChild(overlayEl);
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[11] = createShopScene;
})();
