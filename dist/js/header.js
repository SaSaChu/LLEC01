
document.addEventListener('DOMContentLoaded', () => {

  const headerTarget = document.querySelector('[data-header]');

  if (!headerTarget) {
    initMobileMenu();
    initLoginModal();
    initHeaderCategory();
    initMobileSearch();
    return;
  }

  const headerType = headerTarget.dataset.header;

  const headerFiles = {
    main: 'header-main.html',
    sub: 'header-sub.html'
  };

  const headerFile = headerFiles[headerType];

  if (!headerFile) {
    console.error(`不存在的 Header 類型：${headerType}`);
    return;
  }


  // =====================================================
  // Load Header
  // =====================================================

  fetch(headerFile)
    .then(response => {

      if (!response.ok) {
        throw new Error(
          `Header 載入失敗：${response.status}`
        );
      }

      return response.text();

    })
    .then(html => {

      headerTarget.innerHTML = html;

      initMobileMenu();
      initLoginModal();
      initHeaderCategory();
      initMobileSearch();

    })
    .catch(error => {

      console.error(error);

    });


});


// =========================================================
// Mobile Menu
// =========================================================

function initMobileMenu() {

  const menu = document.querySelector('.js-mobile-menu');
  const overlay = document.querySelector('.js-mobile-menu-overlay');

  const openButtons = document.querySelectorAll(
    '.js-mobile-menu-open'
  );

  const closeButton = document.querySelector(
    '.js-mobile-menu-close'
  );


  if (!menu || !overlay) {
    return;
  }


  // Open
  function openMenu() {

    menu.classList.add('is-open');
    overlay.classList.add('is-open');

    document.body.classList.add('mobile-menu-open');

  }


  // Close
  function closeMenu() {

    menu.classList.remove('is-open');
    overlay.classList.remove('is-open');

    document.body.classList.remove('mobile-menu-open');

  }


  openButtons.forEach(button => {

    button.addEventListener('click', event => {

      // 桌機 icon 不開 Drawer
      if (
        !window.matchMedia('(max-width: 767.98px)').matches
      ) {
        return;
      }

      event.preventDefault();

      openMenu();

    });

  });


  if (closeButton) {

    closeButton.addEventListener(
      'click',
      closeMenu
    );

  }


  overlay.addEventListener(
    'click',
    closeMenu
  );


  // ESC 關閉
  document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {
      closeMenu();
    }

  });


  // 如果手機打開 menu 後把瀏覽器拉回桌機，
  // 自動清除狀態
  window.addEventListener('resize', () => {

    if (
      window.matchMedia('(min-width: 768px)').matches
    ) {
      closeMenu();
    }

  });

}



// =========================================================
// Header Category Dropdown
// =========================================================

function initHeaderCategory() {
  const toggle = document.querySelector('.js-header-category-toggle');
  const menu = document.querySelector('.js-header-category-menu');

  if (!toggle || !menu || toggle.dataset.categoryReady === 'true') {
    return;
  }

  toggle.dataset.categoryReady = 'true';

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
  }

  toggle.addEventListener('click', event => {
    event.stopPropagation();
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('is-open', !isOpen);
  });

  menu.addEventListener('click', event => {
    event.stopPropagation();
  });

  document.addEventListener('click', closeMenu);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });
}

// =========================================================
// Login Modal
// =========================================================
function initLoginModal() {
  const modal = document.querySelector('.js-login-modal');
  const openButtons = document.querySelectorAll('.js-login-open');

  if (!modal || !openButtons.length || modal.dataset.initialized === 'true') {
    return;
  }

  modal.dataset.initialized = 'true';
  const closeButtons = modal.querySelectorAll('.js-login-close');

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('login-modal-open');
    const firstInput = modal.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('login-modal-open');
  }

  openButtons.forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      openModal();
    });
  });

  closeButtons.forEach(button => {
    button.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

function initMobileSearch() {
  const toggle = document.querySelector('.site-header__icon-btn--search');
  const panel = document.querySelector('.site-header__search');
  if (!toggle || !panel) return;

  const input = panel.querySelector('input');
  const mobile = window.matchMedia('(max-width: 767.98px)');
  const dialog = document.createElement('dialog');
  dialog.id = 'header-search';
  dialog.className = 'site-header__search-dialog';
  dialog.setAttribute('aria-labelledby', 'header-search-title');
  dialog.innerHTML = `
    <div class="site-header__search-heading">
      <strong id="header-search-title">搜尋商品</strong>
      <button type="button" aria-label="關閉搜尋">×</button>
    </div>`;
  panel.after(dialog);
  input.setAttribute('aria-label', '搜尋商品關鍵字');
  toggle.setAttribute('aria-controls', dialog.id);
  toggle.setAttribute('aria-haspopup', 'dialog');
  toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', () => {
    if (!mobile.matches || dialog.open) return;
    dialog.append(panel);
    dialog.showModal();
    input.focus();
    toggle.setAttribute('aria-expanded', 'true');
  });

  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    dialog.before(panel);
    toggle.setAttribute('aria-expanded', 'false');
    if (mobile.matches) toggle.focus();
  });
  mobile.addEventListener('change', () => dialog.close());
}
