/** Shared marketing navigation. Account and referral views keep their own shell. */
export function publicHeader({lang, path, languageLink = ''}) {
  const en = lang === 'en';
  const home = en ? '/en/' : '/';
  const download = en ? '/en/download/' : '/pobierz/';
  const guides = en ? '/en/guides/' : '/poradnik/';
  const help = en ? '/en/support/' : '/support.html';
  const current = url => path === url || (url === guides && path.startsWith(guides)) ? ' aria-current="page"' : '';
  const links = `<a class="how-nav" href="${home}#${en ? 'how-it-works' : 'jak-dziala'}">${en ? 'How it works' : 'Jak działa'}</a><a href="${guides}"${current(guides)}>${en ? 'Guides' : 'Poradnik'}</a><a class="optional-nav" href="${help}"${current(help)}>${en ? 'Help' : 'Pomoc'}</a><a class="sign-in" href="/konto/"${en ? ' lang="pl"' : ''}>${en ? 'Sign in' : 'Zaloguj się'}</a>${languageLink}<a class="nav-important" href="${download}"${current(download)}>${en ? 'Download' : 'Pobierz'} <span aria-hidden="true">↗</span></a>`;
  return `<a class="skip-link" href="#main">${en ? 'Skip to content' : 'Przejdź do treści'}</a><header class="site-header"><nav class="nav wrap" aria-label="${en ? 'Main navigation' : 'Główna nawigacja'}"><a class="brand" href="${home}"><img src="/assets/chce-siku-app-icon.png" alt="" width="43" height="43"><span>${en ? 'Gotta Pee!' : 'Chcę Siku!'}</span></a><div class="nav-links">${links}</div><details class="mobile-nav"><summary>Menu <span aria-hidden="true">+</span></summary><div class="mobile-nav-links">${links}</div></details></nav><script src="/navigation.js?v=20261208-balanced" defer></script></header>`;
}
