(function () {
  'use strict';

  function createRankingScene(el, ctx) {
    let order = window.APP_CONFIG.PHOTOS.slice();
    const totalPhotos = order.length;

    el.innerHTML =
      '<div class="rank-stage">' +
      '  <div class="rank-header">' +
      `    <span class="eyebrow">♥ Tu Top ${totalPhotos} ♥</span>` +
      '    <h2 class="scene-heading">Ordená nuestras fotos</h2>' +
      `    <p class="scene-sub">Arrastrá desde las barritas (≡) con el dedo para armar tu ranking del 1 al ${totalPhotos}</p>` +
      '  </div>' +
      `  <ul id="rank-list" class="rank-list" aria-label="Lista de fotos ordenable del 1 al ${totalPhotos}"></ul>` +
      '  <div class="rank-footer">' +
      `    <button id="rank-confirm" class="primary-btn" type="button">♥ Confirmar mi Top ${totalPhotos} ♥</button>` +
      '  </div>' +
      '</div>' +
      '<div id="rank-spotlight" class="rank-spotlight" hidden>' +
      '  <div class="spotlight-card">' +
      '    <span class="spotlight-crown" aria-hidden="true">👑</span>' +
      '    <span class="eyebrow">Tu número 1</span>' +
      '    <div class="spotlight-photo-wrap">' +
      '      <img id="spotlight-img" src="" alt="" />' +
      '    </div>' +
      '    <h3 id="spotlight-title" class="spotlight-title"></h3>' +
      '    <div class="spotlight-actions">' +
      '      <button id="rank-edit" class="ghost-btn" type="button">Cambiar orden</button>' +
      '      <button id="rank-next" class="primary-btn" type="button">Seguir →</button>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div id="rank-preview" class="rank-preview" hidden>' +
      '  <div class="preview-backdrop"></div>' +
      '  <div class="preview-card">' +
      '    <button id="preview-close" class="preview-close" type="button" aria-label="Cerrar foto">✕</button>' +
      '    <img id="preview-img" src="" alt="" />' +
      '    <p id="preview-title" class="preview-title"></p>' +
      '  </div>' +
      '</div>';

    const listEl = el.querySelector('#rank-list');
    const confirmBtn = el.querySelector('#rank-confirm');
    const spotlightEl = el.querySelector('#rank-spotlight');
    const spotlightImg = spotlightEl.querySelector('#spotlight-img');
    const spotlightTitle = spotlightEl.querySelector('#spotlight-title');
    const editBtn = spotlightEl.querySelector('#rank-edit');
    const nextBtn = spotlightEl.querySelector('#rank-next');

    const previewEl = el.querySelector('#rank-preview');
    const previewBackdrop = previewEl.querySelector('.preview-backdrop');
    const previewClose = previewEl.querySelector('#preview-close');
    const previewImg = previewEl.querySelector('#preview-img');
    const previewTitle = previewEl.querySelector('#preview-title');

    // Move fixed modals to document.body so parent .scene transform doesn't clip them
    document.body.appendChild(spotlightEl);
    document.body.appendChild(previewEl);

    function getTierMeta(rank) {
      if (rank === 1) return { cls: 'tier-1', badge: '#1 👑' };
      if (rank <= 3) return { cls: 'tier-top', badge: `#${rank}` };
      if (rank <= 6) return { cls: 'tier-mid', badge: `#${rank}` };
      return { cls: 'tier-base', badge: `#${rank}` };
    }

    function openPreview(photo) {
      previewImg.src = photo.img;
      previewImg.alt = photo.title;
      previewImg.style.objectPosition = photo.pos || 'center center';
      previewTitle.textContent = photo.title;
      previewEl.hidden = false;
    }

    function closePreview() {
      previewEl.hidden = true;
    }

    previewClose.addEventListener('click', closePreview);
    previewBackdrop.addEventListener('click', closePreview);

    function syncOrderFromDOM() {
      const ids = Array.from(listEl.children).map((li) => li.dataset.id);
      const map = new Map(order.map((p) => [p.id, p]));
      order = ids.map((id) => map.get(id)).filter(Boolean);
      updateBadges();
    }

    function updateBadges() {
      Array.from(listEl.children).forEach((li, idx) => {
        const rank = idx + 1;
        const meta = getTierMeta(rank);
        li.className = 'rank-item ' + meta.cls + (li.classList.contains('is-dragging') ? ' is-dragging' : '');
        const badge = li.querySelector('.rank-badge');
        if (badge) badge.textContent = meta.badge;
        li.setAttribute('aria-label', `Puesto ${rank}: ${li.dataset.title}`);
      });
    }

    // Finger-friendly Pointer Events drag reordering
    let dragItem = null;
    let ghostEl = null;
    let grabOffsetY = 0;
    let activePointerId = null;
    let autoScrollRaf = null;
    let lastClientY = 0;

    function stopAutoScroll() {
      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
    }

    function autoScrollLoop() {
      if (!dragItem) {
        autoScrollRaf = null;
        return;
      }
      const rect = el.getBoundingClientRect();
      const zone = 68;
      if (lastClientY < rect.top + zone) {
        el.scrollTop -= 8;
        reorderAtY(lastClientY);
      } else if (lastClientY > rect.bottom - zone) {
        el.scrollTop += 8;
        reorderAtY(lastClientY);
      }
      autoScrollRaf = requestAnimationFrame(autoScrollLoop);
    }

    function reorderAtY(clientY) {
      if (!dragItem) return;
      const items = Array.from(listEl.children).filter((li) => li !== dragItem);
      let insertBeforeEl = null;
      for (let i = 0; i < items.length; i++) {
        const r = items[i].getBoundingClientRect();
        if (clientY < r.top + r.height / 2) {
          insertBeforeEl = items[i];
          break;
        }
      }
      if (insertBeforeEl) {
        if (dragItem.nextSibling !== insertBeforeEl) {
          listEl.insertBefore(dragItem, insertBeforeEl);
          updateBadges();
        }
      } else if (listEl.lastChild !== dragItem) {
        listEl.appendChild(dragItem);
        updateBadges();
      }
    }

    function endDrag() {
      if (!dragItem) return;
      stopAutoScroll();
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
      dragItem.classList.remove('is-dragging');
      dragItem = null;
      activePointerId = null;
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerUp);
      if (window.SFX) window.SFX.playDragDrop();
      syncOrderFromDOM();
    }

    function onPointerMove(e) {
      if (!dragItem || e.pointerId !== activePointerId) return;
      e.preventDefault();
      lastClientY = e.clientY;
      if (ghostEl) {
        ghostEl.style.top = (e.clientY - grabOffsetY) + 'px';
      }
      reorderAtY(e.clientY);
    }

    function onPointerUp(e) {
      if (e.pointerId !== activePointerId) return;
      endDrag();
    }

    function startDrag(li, e) {
      if (dragItem) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      if (window.SFX) window.SFX.playDragPick();

      dragItem = li;
      activePointerId = e.pointerId;
      lastClientY = e.clientY;

      const rect = li.getBoundingClientRect();
      grabOffsetY = e.clientY - rect.top;

      ghostEl = li.cloneNode(true);
      ghostEl.classList.add('rank-ghost');
      ghostEl.style.width = rect.width + 'px';
      ghostEl.style.left = rect.left + 'px';
      ghostEl.style.top = rect.top + 'px';
      document.body.appendChild(ghostEl);

      li.classList.add('is-dragging');

      document.addEventListener('pointermove', onPointerMove, { passive: false });
      document.addEventListener('pointerup', onPointerUp);
      document.addEventListener('pointercancel', onPointerUp);

      if (!autoScrollRaf) {
        autoScrollRaf = requestAnimationFrame(autoScrollLoop);
      }
    }

    function renderList() {
      listEl.innerHTML = '';
      order.forEach((photo, idx) => {
        const meta = getTierMeta(idx + 1);
        const li = document.createElement('li');
        li.className = 'rank-item ' + meta.cls;
        li.dataset.id = photo.id;
        li.dataset.title = photo.title;

        const badge = document.createElement('span');
        badge.className = 'rank-badge';
        badge.textContent = meta.badge;

        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'rank-thumb-btn';
        thumbBtn.setAttribute('aria-label', `Ver foto: ${photo.title}`);
        const img = document.createElement('img');
        img.src = photo.img;
        img.alt = photo.title;
        img.style.objectPosition = photo.pos || 'center center';
        img.draggable = false;
        thumbBtn.appendChild(img);
        thumbBtn.addEventListener('click', () => openPreview(photo));

        const info = document.createElement('div');
        info.className = 'rank-info';
        const title = document.createElement('span');
        title.className = 'rank-title';
        title.textContent = photo.title;
        const hint = document.createElement('span');
        hint.className = 'rank-mini-hint';
        hint.textContent = 'Tocá la foto para ampliar';
        info.appendChild(title);
        info.appendChild(hint);

        const handle = document.createElement('button');
        handle.type = 'button';
        handle.className = 'rank-handle';
        handle.setAttribute('aria-label', `Mover ${photo.title}`);
        handle.innerHTML = '<span></span><span></span><span></span>';
        handle.addEventListener('pointerdown', (e) => startDrag(li, e));

        li.appendChild(badge);
        const washi = document.createElement('span');
        washi.className = 'rank-washi';
        washi.setAttribute('aria-hidden', 'true');
        li.appendChild(washi);
        li.appendChild(thumbBtn);
        li.appendChild(info);
        li.appendChild(handle);
        listEl.appendChild(li);
      });
    }

    confirmBtn.addEventListener('click', () => {
      syncOrderFromDOM();
      const fav = order[0];
      if (!fav) return;
      ctx.setRankingResult(fav);
      spotlightImg.src = fav.img;
      spotlightImg.alt = fav.title;
      spotlightImg.style.objectPosition = fav.pos || 'center center';
      spotlightTitle.textContent = fav.title;
      spotlightEl.hidden = false;
      if (window.SFX) window.SFX.playUnlockChime();
      ctx.flashUnlock();
    });

    editBtn.addEventListener('click', () => {
      spotlightEl.hidden = true;
    });

    nextBtn.addEventListener('click', () => {
      spotlightEl.hidden = true;
      ctx.unlockAndGo(6);
    });

    renderList();

    return {
      mount() {
        spotlightEl.hidden = true;
        previewEl.hidden = true;
      },
      unmount() {
        endDrag();
        closePreview();
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[5] = createRankingScene;
})();
