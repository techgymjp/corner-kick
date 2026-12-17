'use strict';
// 表示言語(15 言語)。文言は lang/<言語>.js に分けて書く(この前に読み込む)
// 選ぶ順: URL の ?lang= → タイトル画面で選んだ言語(保存) → 端末の言語 → 英語
window.I18N = (() => {
  const dict = window.I18N_DICT || {};
  // [言語コード, 言語名(その言語での書き方), html の lang]
  const LANGS = [
    ['ja', '日本語', 'ja'],
    ['en', 'English', 'en'],
    ['es', 'Español', 'es-419'],
    ['pt', 'Português (Brasil)', 'pt-BR'],
    ['de', 'Deutsch', 'de'],
    ['fr', 'Français', 'fr'],
    ['it', 'Italiano', 'it'],
    ['ko', '한국어', 'ko'],
    ['zh-TW', '繁體中文', 'zh-TW'],
    ['id', 'Bahasa Indonesia', 'id'],
    ['ru', 'Русский', 'ru'],
    ['vi', 'Tiếng Việt', 'vi'],
    ['tr', 'Türkçe', 'tr'],
    ['th', 'ไทย', 'th'],
    ['ar', 'العربية', 'ar'],
  ].filter(([code]) => dict[code]);
  const RTL = ['ar'];

  // 'pt-BR' / 'zh-Hant-TW' / 'in' などを、このゲームの言語コードにそろえる
  function normalize(tag) {
    if (!tag) return null;
    const s = String(tag).trim().replace('_', '-').toLowerCase();
    if (s.startsWith('zh')) return 'zh-TW'; // 中国語は繁体字だけ
    if (s === 'in' || s.startsWith('in-')) return 'id'; // 古い Android のインドネシア語
    const base = s.split('-')[0];
    return dict[base] ? base : null;
  }

  const STORE_KEY = 'cornerkick.lang';
  let saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* 保存不可 */ }
  let fromUrl = null;
  try { fromUrl = normalize(new URLSearchParams(location.search).get('lang')); } catch (e) { /* URL なし */ }
  const device = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]).map(normalize).find(Boolean);
  let lang = fromUrl || (dict[saved] ? saved : null) || device || 'en';
  const listeners = [];

  // t('hud.play', { n: 3, t: 10 }) → 'Corner 3 / 10'。訳がないキーは英語 → 日本語で出す
  function t(key, vars) {
    let s = dict[lang][key];
    if (s === undefined) s = dict.en[key];
    if (s === undefined) s = dict.ja[key];
    if (s === undefined) return key;
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)) : s;
  }

  // data-i18n(文字)/ data-i18n-href(リンク先)の付いた要素を書き換える。アラビア語は右から左
  function apply() {
    const html = document.documentElement;
    html.lang = (LANGS.find(([c]) => c === lang) || [])[2] || lang;
    html.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    document.title = t('doc.title');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-href]').forEach((el) => { el.href = t(el.dataset.i18nHref); });
    const pick = document.getElementById('langPick');
    if (pick) pick.value = lang;
  }

  function setLang(l) {
    if (!dict[l] || l === lang) return;
    lang = l;
    try { localStorage.setItem(STORE_KEY, l); } catch (e) { /* 保存不可 */ }
    apply();
    listeners.forEach((f) => f(l));
  }

  return {
    t, apply, setLang,
    langs: LANGS.map(([code, name]) => [code, name]),
    get lang() { return lang; },
    get rtl() { return RTL.includes(lang); },
    onChange(f) { listeners.push(f); },
  };
})();
