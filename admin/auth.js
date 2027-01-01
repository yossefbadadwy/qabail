(function () {
  function getToken() {
    try {
      return sessionStorage.getItem("sbToken") || "";
    } catch (e) {
      return "";
    }
  }

  function setToken(token) {
    try {
      if (token) sessionStorage.setItem("sbToken", token);
      else sessionStorage.removeItem("sbToken");
    } catch (e) {}
  }

  function authHeaders(extra = {}) {
    return {
      apikey: SB_KEY,
      Authorization: "Bearer " + getToken(),
      "Content-Type": "application/json",
      ...extra
    };
  }

  function requireLogin() {
    if (!getToken()) {
      window.location.replace("login.html");
      return false;
    }
    return true;
  }

  function logout() {
    setToken("");
    window.location.replace("login.html");
  }

  window.QabailAuth = { getToken, setToken, authHeaders, requireLogin, logout };
})();
(function () {
  function initAdminDrawer() {
    const burger = document.getElementById('adminBurgerBtn');
    const closeBtn = document.getElementById('adminDrawerClose');
    const drawer = document.getElementById('adminDrawer');
    const backdrop = document.getElementById('adminDrawerBackdrop');
    const mobileLogout = document.getElementById('adminMobileLogoutBtn');
    const mainLogout = document.getElementById('logout-btn');

    if (!burger || !drawer || !backdrop) return;

    function toggleMenu(open) {
      drawer.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    burger.addEventListener('click', () => toggleMenu(true));
    closeBtn?.addEventListener('click', () => toggleMenu(false));
    backdrop.addEventListener('click', () => toggleMenu(false));
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => toggleMenu(false));
    });

    if (mobileLogout && mainLogout) {
      mobileLogout.addEventListener('click', () => mainLogout.click());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdminDrawer);
  } else {
    initAdminDrawer();
  }
})();