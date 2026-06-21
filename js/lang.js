// ============================================
// 中英文切换 — 通用脚本（三页共用）
// 用法：给需要翻译的元素加 data-zh="中文" data-en="English"
// 输入类占位符用 data-zh-placeholder / data-en-placeholder
// ============================================

(() => {
  const STORAGE_KEY = 'site-lang';

  function getSavedLang() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) { /* localStorage 不可用时静默忽略 */ }
  }

  function applyLang(lang) {
    const attr = lang === 'en' ? 'data-en' : 'data-zh';
    const placeholderAttr = lang === 'en' ? 'data-en-placeholder' : 'data-zh-placeholder';

    document.querySelectorAll('[data-zh]').forEach(el => {
      const text = el.getAttribute(attr);
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll('[data-zh-placeholder]').forEach(el => {
      const text = el.getAttribute(placeholderAttr);
      if (text !== null) el.setAttribute('placeholder', text);
    });

    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';

    // 更新切换按钮自身状态
    document.querySelectorAll('.lang-toggle').forEach(btn => {
      btn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
      const zhSpan = btn.querySelector('.lang-zh');
      const enSpan = btn.querySelector('.lang-en');
      if (zhSpan && enSpan) {
        zhSpan.classList.toggle('lang-active', lang !== 'en');
        enSpan.classList.toggle('lang-active', lang === 'en');
      }
    });

    saveLang(lang);
  }

  function currentLang() {
    return getSavedLang() === 'en' ? 'en' : 'zh';
  }

  function initLangToggle() {
    const initial = currentLang();
    applyLang(initial);

    document.querySelectorAll('.lang-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = currentLang() === 'en' ? 'zh' : 'en';
        applyLang(next);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangToggle);
  } else {
    initLangToggle();
  }
})();
