/** Shared public landing layouts. Account and referral pages are independent. */
export const designVersion = '20261208-diagonal-questions';
export const designUpdated = '2026-12-08';

const copy = {
  pl: {
    eyebrow: 'Mała aplikacja. Duża ulga.',
    headline: 'Ruszaj w miasto.<br>WC jest blisko.',
    lead: 'Znajdź najbliższą toaletę, która pasuje do Twoich potrzeb. Wybierz miejsce i daj się poprowadzić.',
    note: 'Bezpłatnie na iPhone’a i Androida.<br>Szukanie bez zakładania konta.',
    tagTop: 'Na co dzień i na wyjazd.', tagBottom: 'Mniej szukania to mniej stresu.',
    pauseQuestions: 'Wstrzymaj pytania',
    ribbon: ['W Twojej okolicy', 'Na całym świecie', 'Z nawigacją w aplikacji'],
    howId: 'jak-dziala', howKicker: 'Bez zbędnych kroków', howTitle: 'Po prostu wyjdź z domu.',
    howLead: 'Czytelna lista, przydatne filtry i kierunek dojścia. Zostaw sobie więcej czasu na to, po co wychodzisz.',
    steps: [
      ['Toalety najbliżej Ciebie', 'Otwórz aplikację i udostępnij lokalizację.'],
      ['Wybierz to, czego potrzebujesz', 'Ustaw filtry. Sprawdź odległość, godziny i opinie.'],
      ['Daj się poprowadzić', 'Naciśnij „Prowadź”. Nawigacja działa w aplikacji.'],
      ['Zostaw ocenę po wizycie', 'Po zalogowaniu oceń toaletę i pomóż kolejnej osobie.'],
    ],
    howUrl: '/poradnik/jak-korzystac-z-chce-siku/', howLink: 'Jak działa aplikacja',
    filtersTitle: 'Twoje potrzeby.<br>Twoje filtry.',
    filters: ['Bezpłatna', 'Mycie rąk', 'Przewijak', 'Dla osób z niepełnosprawnościami', 'Parking', 'Prysznic'],
    guidesKicker: 'Poradnik Chcę Siku!', guidesTitle: 'Dobry plan na wyjście.',
    guidesLead: 'Praktyczne wskazówki na rodzinny spacer, podróż i codzienne wyjścia.',
    guidesUrl: '/poradnik/', guidesLink: 'Zobacz wszystkie poradniki',
    downloadEyebrow: 'Chcę Siku! w Twoim telefonie',
    downloadTitle: 'Mniej szukania.<br>Więcej swobody.',
    downloadLead: 'Najbliższa toaleta, potrzebne udogodnienia i wbudowana nawigacja. Na spacerze, w podróży i na drugim końcu świata.',
    downloadNote: 'Pobierz bezpłatnie na iPhone’a lub Androida.<br>Przeglądanie bez konta. Dodawanie i ocenianie po zalogowaniu.',
    downloadSteps: [
      ['Znajdź w pobliżu', 'Zobacz najbliższe miejsca. Porównaj odległość i dostępne informacje.'],
      ['Dopasuj do siebie', 'Wybierz potrzebne udogodnienia, od przewijaka po parking.'],
      ['Dotrzyj i pomóż innym', 'Skorzystaj z nawigacji. Po wizycie zostaw ocenę i aktualne informacje.'],
    ],
    app: 'Chcę Siku!', downloadLink: 'Zobacz, jak korzystać z aplikacji',
  },
  en: {
    eyebrow: 'Small app. Big relief.',
    headline: 'Go explore.<br>Know where to go.',
    lead: 'Find public toilets and restrooms near you. Check the facilities, choose a place and let the app guide you there.',
    note: 'Free on iPhone and Android.<br>Search without creating an account.',
    tagTop: 'Everyday outings. New adventures.', tagBottom: 'Less searching means less stress.',
    pauseQuestions: 'Pause questions',
    ribbon: ['Near you', 'Around the world', 'Directions in the app'],
    howId: 'how-it-works', howKicker: 'A few simple steps', howTitle: 'Head out with confidence.',
    howLead: 'A clear list, useful filters and directions. Spend more time doing what you went out for.',
    steps: [
      ['Find toilets nearby', 'Open the app and allow access to your location.'],
      ['Choose what works for you', 'Set your filters. Check distance, opening hours and reviews.'],
      ['Find your way there', 'Tap Navigate for directions right in the app.'],
      ['Help the next person', 'After your visit, sign in and leave a review.'],
    ],
    howUrl: '/en/guides/how-to-use-chce-siku/', howLink: 'How the app works',
    filtersTitle: 'Your needs.<br>Your filters.',
    filters: ['Free access', 'Handwashing', 'Baby changing', 'Accessibility', 'Parking', 'Shower'],
    guidesKicker: 'Gotta Pee! guides', guidesTitle: 'A little planning. A better day out.',
    guidesLead: 'Practical advice for family outings, travel and everyday life.',
    guidesUrl: '/en/guides/', guidesLink: 'Explore all guides',
    downloadEyebrow: 'Gotta Pee! in your pocket',
    downloadTitle: 'Less searching.<br>More freedom.',
    downloadLead: 'Nearby toilets, useful facilities and directions in the app. On your daily walk or your next trip abroad.',
    downloadNote: 'Free on iPhone and Android. Browse without an account.<br>Sign in to add places and reviews.',
    downloadSteps: [
      ['Find nearby toilets', 'Compare distance and place details before choosing where to go.'],
      ['Choose your facilities', 'Find what you need, from baby-changing tables to parking.'],
      ['Go, then share an update', 'Use directions, then leave a review after your visit to help others.'],
    ],
    app: 'Gotta Pee!', downloadLink: 'Read the English user guide',
  },
};

function brandVisual(c) {
  return `<div class="brand-visual" data-question-scene>
    <div class="hero-questions" aria-hidden="true"></div>
    <div class="mascot-face" data-mascot aria-hidden="true">
      <img src="/assets/chce-siku-brand-560.webp" alt="" width="560" height="560" fetchpriority="high">
      <span class="mascot-eye mascot-eye-left"><span class="mascot-pupil"></span></span>
      <span class="mascot-eye mascot-eye-right"><span class="mascot-pupil"></span></span>
    </div>
    <span class="brand-tag brand-tag-top" aria-hidden="true">${c.tagTop}</span>
    <span class="brand-tag brand-tag-bottom" aria-hidden="true">${c.tagBottom}</span>
    <button class="question-toggle" type="button" aria-pressed="false" hidden>${c.pauseQuestions}</button>
  </div>`;
}

function filters(c) {
  return `<section class="wrap filter-panel" aria-labelledby="facilities-title">
    <h2 id="facilities-title">${c.filtersTitle}</h2>
    <ul class="facility-list">${c.filters.map(label => `<li>${label}</li>`).join('')}</ul>
  </section>`;
}

export function homeLayout({lang, badges, cards, faq, cta}) {
  const c = copy[lang];
  return `<section class="hero hero-city"><div class="hero-grid wrap">
    <div class="hero-copy"><span class="eyebrow">${c.eyebrow}</span><h1>${c.headline}</h1>
      <p class="lead">${c.lead}</p>${badges()}<p class="fine-print">${c.note}</p>
    </div>${brandVisual(c)}</div></section>
  <div class="benefit-ribbon"><ul class="wrap">${c.ribbon.map(label => `<li>${label}</li>`).join('')}</ul></div>
  <section class="section how-section" id="${c.howId}"><div class="wrap how-balanced">
    <div class="how-heading"><h2>${c.howTitle}</h2><a class="text-link" href="${c.howUrl}">${c.howLink} <span aria-hidden="true">↗</span></a></div>
    <ol class="steps-balanced">${c.steps.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>
  </div></section>
  ${filters(c)}
  <section class="section"><div class="wrap"><div class="section-heading"><div><span class="section-kicker">${c.guidesKicker}</span><h2>${c.guidesTitle}</h2></div><p>${c.guidesLead}</p></div>
    <div class="article-grid">${cards}</div><p class="section-link"><a class="text-link" href="${c.guidesUrl}">${c.guidesLink} <span aria-hidden="true">↗</span></a></p>
  </div></section>
  <section class="section section-quiet"><div class="wrap">${faq()}</div></section>
  <section class="wrap closing-section">${cta()}</section>
  <script src="/mascot.js?v=${designVersion}" defer></script>
  <script type="module" src="/hero-questions.mjs?v=${designVersion}"></script>`;
}

export function downloadLayout({lang, badges, faq}) {
  const c = copy[lang];
  return `<section class="download-hero"><div class="wrap download-panel">
    <img class="download-icon" src="/assets/chce-siku-app-icon.png" alt="${c.app}" width="180" height="180">
    <span class="eyebrow">${c.downloadEyebrow}</span><h1>${c.downloadTitle}</h1>
    <p class="lead">${c.downloadLead}</p>${badges()}<p class="fine-print">${c.downloadNote}</p>
  </div></section>
  <section class="wrap download-explainer">${c.downloadSteps.map(([title,text],i) => `<div><span class="step-label" aria-hidden="true">0${i+1}</span><h2>${title}</h2><p>${text}</p></div>`).join('')}</section>
  <div class="download-extra wrap"><a class="text-link" href="${c.howUrl}">${c.downloadLink} <span aria-hidden="true">↗</span></a></div>
  ${filters(c)}
  <section class="section"><div class="wrap">${faq()}</div></section>`;
}
