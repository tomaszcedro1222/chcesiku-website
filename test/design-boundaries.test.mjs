import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {designVersion} from '../scripts/landing-layout.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('public redesign cannot load into account, invitation or email confirmation views', () => {
  for (const file of ['konto/index.html', 'polecenie/index.html', 'konto/potwierdzenie/index.html']) {
    const html = read(file);
    const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(match => match[0]);
    assert.equal(styles.length, 1, file);
    assert.match(styles[0], /href="\/konto\/account\.css\?/);
    assert.doesNotMatch(html, /\/site\.css|\/website\.js|\/analytics\.js|\/hero-questions\.mjs|\/mascot\.js/);
    assert.match(html, /type="module" src="\/konto\/account\.mjs"/);
    assert.match(html, /id="auth-form"/);
    assert.match(html, /id="download-app"/);
  }
});

test('both public landing languages retain reachable how-to anchors, account links and store destinations', () => {
  for (const [file, anchor, download] of [
    ['index.html', 'jak-dziala', '/pobierz/'],
    ['en/index.html', 'how-it-works', '/en/download/'],
  ]) {
    const html = read(file);
    assert.ok(html.includes(`id="${anchor}"`), file);
    assert.ok(html.includes(`#${anchor}"`), file);
    assert.ok(html.includes(`href="${download}"`), file);
    assert.ok(html.includes('href="/konto/"'), file);
    assert.ok(html.includes(`/site.css?v=${designVersion}`), file);
    const badges = [...html.matchAll(/<a class="store-badge" href="([^"]+)"/g)].map(m => m[1]);
    assert.equal(badges.length, 4, file);
    for (const href of badges) {
      const url = new URL(href.replaceAll('&amp;', '&'));
      assert.equal(url.protocol, 'https:');
      if (url.hostname === 'apps.apple.com') assert.match(url.pathname, /id6797092985$/);
      else {
        assert.equal(url.hostname, 'play.google.com');
        assert.equal(url.searchParams.get('id'), 'pl.chcesiku.chcesiku');
      }
    }
  }
});

test('public navigation keeps desktop and native mobile destinations, with one script and skip link', () => {
  for (const [file, help, guide] of [
    ['index.html', '/support.html', '/poradnik/'],
    ['privacy.html', '/support.html', '/poradnik/'],
    ['en/index.html', '/en/support/', '/en/guides/'],
  ]) {
    const html = read(file);
    assert.equal([...html.matchAll(/class="skip-link"/g)].length, 1, file);
    assert.equal([...html.matchAll(/src="\/navigation\.js\?/g)].length, 1, file);
    const mobile = html.match(/<details class="mobile-nav">([\s\S]*?)<\/details>/)?.[1];
    assert.ok(mobile, file);
    for (const href of [help, guide, '/konto/']) assert.ok(mobile.includes(`href="${href}"`), file);
    assert.match(mobile, /<summary>Menu /, file);
    assert.match(mobile, /class="language-switch"/, file);
  }
});

test('home decorations are plain questions without fixed slogans, bubbles or a pause button', () => {
  for (const file of ['index.html', 'en/index.html']) {
    const html = read(file);
    assert.doesNotMatch(html, /brand-tag|question-toggle|Na co dzień i na wyjazd|Mniej szukania to mniej stresu|Everyday outings\. New adventures|Less searching means less stress/);
    assert.match(html, /class="hero-white-space" aria-hidden="true"/);
    assert.match(html, /class="hero-mobile-white" aria-hidden="true"/);
    assert.match(html, /class="hero-questions" aria-hidden="true"/);
  }
});
