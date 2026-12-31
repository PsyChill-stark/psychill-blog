/**
 * scripts/build-seo.mjs
 * Sinh các trang HTML tĩnh chuẩn SEO cho toàn bộ bài viết & thẻ nhân vật
 * của blog PsyChill, đồng thời tạo sitemap.xml và robots.txt.
 *
 * Chạy bằng Node.js thuần (không cần thư viện ngoài):
 *   node scripts/build-seo.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT_DIR, 'psychill-blog');
const DATA_DIR = path.join(SITE_DIR, 'data');
const POSTS_OUT_DIR = path.join(SITE_DIR, 'bai-viet');
const CHARS_OUT_DIR = path.join(SITE_DIR, 'nhan-vat');

const SITE_DOMAIN = 'https://psychill-blog.chillcungtamlyhoc.workers.dev';
const DEFAULT_OG_IMAGE = `${SITE_DOMAIN}/assets/cover.png`;

const FAVICON_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%23F6F1E7'/%3E%3Cpath d='M13 18c4 0 5 3 5 9 0 9 6 14 14 14s14-5 14-14c0-6 1-9 5-9' fill='none' stroke='%23D96B27' stroke-width='5.5' stroke-linecap='round'/%3E%3Cpath d='M21 21h22c0 8-5 13-11 13s-11-5-11-13Z' fill='%23D96B27'/%3E%3Cline x1='32' y1='41' x2='32' y2='53' stroke='%23D96B27' stroke-width='5.5' stroke-linecap='round'/%3E%3Cline x1='22' y1='53' x2='42' y2='53' stroke='%23D96B27' stroke-width='5.5' stroke-linecap='round'/%3E%3Cline x1='32' y1='26' x2='42' y2='10' stroke='%23D96B27' stroke-width='3' stroke-linecap='round'/%3E%3Ccircle cx='39' cy='15' r='5.5' fill='%236D7B57'/%3E%3Ccircle cx='37.5' cy='13.5' r='1.4' fill='%23FDFBF7'/%3E%3C/svg%3E";

const AVATAR_STYLES = {
  'freud':      { bg: '#E7DAC6', ray: '#C9BFA9', coat: '#6E5038', shirt: '#F7F1E6', tie: '#3E2D20', hair: '#DCD6CE', hairType: 'side',    skin: '#F0C7A5', beard: 'fullWhite', glasses: 'round',  acc: 'pipe' },
  'jung':       { bg: '#E0E3D1', ray: '#BCC4A3', coat: '#73533B', shirt: '#F5EFE3', tie: '#46372C', hair: '#7D746B', hairType: 'baldTop', skin: '#EBC09D', beard: 'mustache',  glasses: 'round',  acc: 'book' },
  'watson':     { bg: '#D6DFE2', ray: '#AEC0C7', coat: '#F5F4F0', shirt: '#D7DCDF', tie: '#2F363B', hair: '#5A3F2B', hairType: 'neat',    skin: '#F2CCB0', beard: 'none',      glasses: 'none',   acc: 'pocket' },
  'beck':       { bg: '#F1DEC9', ray: '#DFBA96', coat: '#7A614A', shirt: '#FAF6EE', tie: '#6D3E24', hair: '#E5E2DC', hairType: 'full',    skin: '#F2C9A8', beard: 'none',      glasses: 'square', acc: 'bowtie' },
  'rogers':     { bg: '#EDE0CF', ray: '#D3BFA4', coat: '#9B6B3B', shirt: '#F6F0E4', tie: 'none',    hair: '#C9C4BC', hairType: 'bald',    skin: '#F1C5A2', beard: 'none',      glasses: 'rect',   acc: 'smile' },
  'frankl':     { bg: '#E1DDD5', ray: '#C2BBB0', coat: '#A89477', shirt: '#F4EFE5', tie: '#574636', hair: '#5C5650', hairType: 'wave',    skin: '#EBC2A1', beard: 'none',      glasses: 'square', acc: 'collar' },
  'erikson':    { bg: '#E3DCCE', ray: '#C7BAA2', coat: '#546148', shirt: '#E5DFD2', tie: 'none',    hair: '#DCD7CE', hairType: 'fluffy',  skin: '#F0C8A6', beard: 'none',      glasses: 'none',   acc: 'turtle' },
  'anna-freud': { bg: '#EBDBD1', ray: '#D2B5A5', coat: '#6D7B57', shirt: '#FBF5EC', tie: 'none',    hair: '#695C52', hairType: 'bob',     skin: '#F2CCB0', beard: 'none',      glasses: 'none',   acc: 'brooch' },
  'lacan':      { bg: '#D8D9DE', ray: '#B3B6C2', coat: '#2E313B', shirt: '#F5F2EB', tie: '#D96B27', hair: '#C7C5C0', hairType: 'sweep',   skin: '#EEC5A5', beard: 'none',      glasses: 'none',   acc: 'bowtie' },
  'perls':      { bg: '#E9DFCA', ray: '#CCB995', coat: '#8E5B3A', shirt: '#F5EEE0', tie: 'none',    hair: '#D6D0C6', hairType: 'wild',    skin: '#EABFA0', beard: 'fullGray',  glasses: 'round',  acc: 'smile' },
  'piaget':     { bg: '#DFDDD1', ray: '#BEB9A3', coat: '#5E5346', shirt: '#F5EFE3', tie: '#6D7B57', hair: '#E3DFD8', hairType: 'beret',   skin: '#F1C6A6', beard: 'none',      glasses: 'round',  acc: 'pipe' },
  'vygotsky':   { bg: '#DDE1E6', ray: '#B6C0CC', coat: '#49505C', shirt: '#EFEBE2', tie: '#5C4738', hair: '#4A3A2E', hairType: 'neat',    skin: '#EFC9AC', beard: 'none',      glasses: 'none',   acc: 'scarf' },
  'glasser':    { bg: '#E8E3D5', ray: '#CCC2A6', coat: '#4A5D4E', shirt: '#F8F4EC', tie: '#D96B27', hair: '#B8B2A8', hairType: 'side',    skin: '#EFC4A2', beard: 'none',      glasses: 'rect',   acc: 'smile' },
  'seligman':   { bg: '#F2E2CF', ray: '#DEC19E', coat: '#3E4B59', shirt: '#FAF6EE', tie: '#D96B27', hair: '#D2CCC4', hairType: 'short',   skin: '#F0C7A5', beard: 'fullGray',  glasses: 'none',   acc: 'smile' },
  'bowen':      { bg: '#E1DCD4', ray: '#C1B8AA', coat: '#5C4738', shirt: '#F6F1E7', tie: '#6D7B57', hair: '#6A625B', hairType: 'neat',    skin: '#EBC3A2', beard: 'none',      glasses: 'square', acc: 'nodes' }
};

function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncateText(str = '', maxLen = 160) {
  const clean = String(str).replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + '…';
}

function formatDate(iso) {
  if (!iso || !iso.includes('-')) return iso || '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function patchClass(patch = '') {
  if (patch.includes('1.1')) return 'patch-v11';
  if (patch.includes('1.2')) return 'patch-v12';
  return 'patch-starter';
}

function toSafeSlug(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveRelativeAsset(src = '') {
  if (!src) return '';
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src;
  if (src.startsWith('/')) return `..${src}`;
  if (src.startsWith('../')) return src;
  return `../${src}`;
}

function resolveAbsoluteAsset(src = '') {
  if (!src) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(src)) return src;
  const cleaned = src.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return `${SITE_DOMAIN}/${cleaned}`;
}

function createAvatarSVG(char) {
  if (char && char.avatar) {
    return `<img src="${escapeHTML(resolveRelativeAsset(char.avatar))}" alt="${escapeHTML(char.name || 'Avatar')}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:6px;">`;
  }
  const s = AVATAR_STYLES[char.id] || {
    bg: '#E8DFCF', ray: '#C9BFA9', coat: '#5C4738', shirt: '#FDFBF7',
    tie: '#D96B27', hair: '#4A3F35', hairType: 'neat', skin: '#EFC6A4',
    beard: 'none', glasses: 'round', acc: 'none'
  };

  let hairSVG = '';
  if (s.hairType === 'side' || s.hairType === 'neat' || s.hairType === 'short') {
    hairSVG = `<rect x="20" y="12" width="24" height="8" fill="${s.hair}"/><rect x="18" y="16" width="6" height="10" fill="${s.hair}"/><rect x="40" y="16" width="6" height="10" fill="${s.hair}"/>`;
  } else if (s.hairType === 'baldTop') {
    hairSVG = `<rect x="18" y="18" width="6" height="11" fill="${s.hair}"/><rect x="40" y="18" width="6" height="11" fill="${s.hair}"/><rect x="20" y="14" width="24" height="4" fill="${s.hair}" opacity="0.5"/>`;
  } else if (s.hairType === 'bald') {
    hairSVG = `<rect x="18" y="21" width="5" height="9" fill="${s.hair}"/><rect x="41" y="21" width="5" height="9" fill="${s.hair}"/>`;
  } else if (s.hairType === 'full' || s.hairType === 'fluffy' || s.hairType === 'wave') {
    hairSVG = `<rect x="18" y="10" width="28" height="10" fill="${s.hair}"/><rect x="16" y="14" width="6" height="13" fill="${s.hair}"/><rect x="42" y="14" width="6" height="13" fill="${s.hair}"/>`;
  } else if (s.hairType === 'bob') {
    hairSVG = `<rect x="18" y="11" width="28" height="9" fill="${s.hair}"/><rect x="15" y="16" width="7" height="22" fill="${s.hair}"/><rect x="42" y="16" width="7" height="22" fill="${s.hair}"/>`;
  } else if (s.hairType === 'sweep') {
    hairSVG = `<rect x="20" y="11" width="26" height="8" fill="${s.hair}"/><rect x="18" y="15" width="5" height="11" fill="${s.hair}"/><rect x="41" y="15" width="5" height="11" fill="${s.hair}"/>`;
  } else if (s.hairType === 'wild') {
    hairSVG = `<rect x="16" y="11" width="32" height="9" fill="${s.hair}"/><rect x="14" y="16" width="7" height="14" fill="${s.hair}"/><rect x="43" y="16" width="7" height="14" fill="${s.hair}"/>`;
  } else if (s.hairType === 'beret') {
    hairSVG = `<rect x="16" y="10" width="32" height="8" rx="3" fill="#3B3A36"/><rect x="28" y="6" width="4" height="4" fill="#3B3A36"/><rect x="18" y="18" width="5" height="10" fill="${s.hair}"/><rect x="41" y="18" width="5" height="10" fill="${s.hair}"/>`;
  }

  let beardSVG = '';
  if (s.beard === 'fullWhite') {
    beardSVG = `<rect x="21" y="33" width="22" height="9" fill="#EAE6DF"/><rect x="24" y="40" width="16" height="4" fill="#EAE6DF"/>`;
  } else if (s.beard === 'fullGray') {
    beardSVG = `<rect x="21" y="33" width="22" height="8" fill="#CBC5BB"/><rect x="24" y="39" width="16" height="4" fill="#CBC5BB"/>`;
  } else if (s.beard === 'mustache') {
    beardSVG = `<rect x="26" y="32" width="12" height="4" fill="#59473A"/>`;
  }

  let glassesSVG = '';
  if (s.glasses === 'round') {
    glassesSVG = `<rect x="22" y="24" width="8" height="7" rx="3" fill="none" stroke="#2B2623" stroke-width="2"/><rect x="34" y="24" width="8" height="7" rx="3" fill="none" stroke="#2B2623" stroke-width="2"/><line x1="30" y1="27" x2="34" y2="27" stroke="#2B2623" stroke-width="2"/>`;
  } else if (s.glasses === 'square' || s.glasses === 'rect') {
    glassesSVG = `<rect x="22" y="24" width="9" height="6" fill="none" stroke="#2B2623" stroke-width="2"/><rect x="33" y="24" width="9" height="6" fill="none" stroke="#2B2623" stroke-width="2"/><line x1="31" y1="27" x2="33" y2="27" stroke="#2B2623" stroke-width="2"/>`;
  }

  let accSVG = '';
  if (s.acc === 'pipe') {
    accSVG = `<line x1="38" y1="36" x2="49" y2="39" stroke="#5A3924" stroke-width="2.5"/><rect x="47" y="34" width="5" height="6" fill="#462B1A"/>`;
  } else if (s.acc === 'bowtie') {
    accSVG = `<polygon points="26,44 32,47 26,50" fill="${s.tie}"/><polygon points="38,44 32,47 38,50" fill="${s.tie}"/><rect x="30" y="45.5" width="4" height="3" fill="#252322"/>`;
  } else if (s.acc === 'book') {
    accSVG = `<rect x="41" y="44" width="12" height="14" fill="#6D4C35" stroke="#252322" stroke-width="1.5"/><rect x="43" y="46" width="8" height="10" fill="#F6F1E7"/>`;
  } else if (s.acc === 'brooch') {
    accSVG = `<circle cx="32" cy="46" r="3" fill="#D96B27" stroke="#FDFBF7" stroke-width="1"/>`;
  } else if (s.acc === 'scarf') {
    accSVG = `<rect x="22" y="42" width="20" height="5" fill="#D96B27"/><rect x="34" y="47" width="6" height="10" fill="#D96B27"/>`;
  } else if (s.acc === 'turtle') {
    accSVG = `<rect x="25" y="41" width="14" height="6" fill="${s.shirt}"/>`;
  } else if (s.acc === 'nodes') {
    accSVG = `<circle cx="10" cy="14" r="2.2" fill="#D96B27"/><circle cx="54" cy="14" r="2.2" fill="#6D7B57"/><line x1="12" y1="14" x2="20" y2="20" stroke="#5C4738" stroke-width="1" stroke-dasharray="2 2"/><line x1="52" y1="14" x2="44" y2="20" stroke="#5C4738" stroke-width="1" stroke-dasharray="2 2"/>`;
  }

  const mouthSVG = s.acc === 'smile'
    ? `<path d="M27 35 Q32 39 37 35" fill="none" stroke="#5C3B28" stroke-width="2" stroke-linecap="round"/>`
    : `<rect x="28" y="35" width="8" height="2" fill="#7A523B"/>`;

  const tieSVG = s.tie !== 'none' && s.acc !== 'bowtie'
    ? `<rect x="30" y="45" width="4" height="14" fill="${s.tie}"/>`
    : '';

  return `<svg viewBox="0 0 64 64" shape-rendering="geometricPrecision" aria-hidden="true">
    <rect width="64" height="64" fill="${s.bg}"/>
    <polygon points="32,32 0,0 18,0" fill="${s.ray}" opacity="0.45"/>
    <polygon points="32,32 46,0 64,0" fill="${s.ray}" opacity="0.45"/>
    <rect x="3" y="3" width="58" height="58" fill="none" stroke="${s.ray}" stroke-width="1.5"/>
    <rect x="13" y="43" width="38" height="21" rx="4" fill="${s.coat}"/>
    <polygon points="24,43 40,43 32,57" fill="${s.shirt}"/>
    ${tieSVG}
    <rect x="28" y="38" width="8" height="7" fill="${s.skin}"/>
    <rect x="18" y="25" width="4" height="7" fill="${s.skin}"/>
    <rect x="42" y="25" width="4" height="7" fill="${s.skin}"/>
    <rect x="21" y="16" width="22" height="24" rx="4" fill="${s.skin}"/>
    ${hairSVG}
    <rect x="25" y="26" width="3" height="3.5" fill="#252322"/>
    <rect x="36" y="26" width="3" height="3.5" fill="#252322"/>
    <rect x="31" y="29" width="2" height="3" fill="#C99978"/>
    ${beardSVG}
    ${s.beard === 'none' || s.beard === 'mustache' ? mouthSVG : ''}
    ${glassesSVG}
    ${accSVG}
  </svg>`;
}

function renderBrandLogoSVG() {
  return `<svg class="brand-logo" viewBox="0 0 64 64" width="42" height="42" role="img" aria-hidden="true">
    <path d="M11 19c4.5 0 6.5 3.2 6.5 9.5C17.5 38.5 23.8 44 32 44s14.5-5.5 14.5-15.5c0-6.3 2-9.5 6.5-9.5" fill="none" stroke="var(--accent)" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M21.5 23.5h21c0 7.5-4.7 12.2-10.5 12.2s-10.5-4.7-10.5-12.2Z" fill="var(--accent)"/>
    <line x1="32" y1="43.5" x2="32" y2="54.5" stroke="var(--accent)" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M20 55h24" stroke="var(--accent)" stroke-width="5.2" stroke-linecap="round"/>
    <line x1="32" y1="26" x2="42.5" y2="8.5" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="43.2" cy="7.5" r="2.1" fill="var(--accent)"/>
    <ellipse cx="38.2" cy="15.8" rx="6.2" ry="5.4" transform="rotate(-24 38.2 15.8)" fill="var(--olive)"/>
    <ellipse cx="36.4" cy="14.1" rx="1.7" ry="1.2" transform="rotate(-24 36.4 14.1)" fill="#FDFBF7"/>
  </svg>`;
}

function renderLayout({ title, description, url, ogType, ogImage, metaIssue, showProgress, cardClass = '', bodyHTML }) {
  const safeTitle = escapeHTML(title);
  const safeDesc = escapeHTML(truncateText(description, 160));
  const safeUrl = escapeHTML(url);
  const safeImage = escapeHTML(ogImage || DEFAULT_OG_IMAGE);

  return `<!DOCTYPE html>
<html lang="vi" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}">
  <link rel="canonical" href="${safeUrl}">

  <!-- Open Graph / SEO -->
  <meta property="og:locale" content="vi_VN">
  <meta property="og:site_name" content="PsyChill — Chill cùng tâm lý học">
  <meta property="og:type" content="${escapeHTML(ogType)}">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:url" content="${safeUrl}">
  <meta property="og:image" content="${safeImage}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${safeImage}">

  <!-- Google Fonts: Newsreader, Be Vietnam Pro, VT323 -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,700;0,6..72,800;1,6..72,500&family=VT323&display=swap" rel="stylesheet">

  <link rel="icon" type="image/svg+xml" href="${FAVICON_DATA_URI}">
  <script>
    (() => {
      try {
        const saved = localStorage.getItem('psychill_theme');
        if (saved === 'noir' || saved === 'light') {
          document.documentElement.setAttribute('data-theme', saved);
        }
      } catch {}
    })();
  </script>
  <link rel="stylesheet" href="../style.css">
  <style>
    .standalone-main {
      padding: 32px 0 56px;
      min-height: 70vh;
    }
    .standalone-back-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 20px;
    }
    .back-home-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      font-weight: 700;
      font-size: 0.9rem;
      background: var(--paper);
      border: 2px solid var(--border-strong);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow);
      transition: transform var(--transition), background-color var(--transition), color var(--transition);
    }
    .back-home-btn:hover {
      background: var(--accent);
      border-color: var(--accent);
      color: #FDFBF7;
      transform: translate(-1px, -1px);
    }
    .standalone-card {
      position: relative;
      width: min(860px, 100%);
      margin-inline: auto;
      background: var(--paper);
      border: 2.5px solid var(--border-strong);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
      padding: clamp(24px, 4vw, 44px);
    }
    .standalone-cover {
      margin: 18px 0 24px;
      border-radius: var(--radius-md);
      overflow: hidden;
      border: 2px solid var(--border-strong);
      background: var(--paper-alt);
    }
    .standalone-cover img {
      width: 100%;
      height: auto;
      display: block;
    }
    .standalone-gallery {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin: 22px 0;
    }
    .standalone-gallery img {
      width: 100%;
      border-radius: var(--radius-sm);
      border: 1.5px solid var(--border);
    }
    .standalone-article h1 {
      font-family: var(--font-display);
      font-size: clamp(1.75rem, 3.2vw, 2.5rem);
      line-height: 1.18;
      margin: 12px 0 10px;
    }
    .standalone-dossier-head h1 {
      font-family: var(--font-display);
      font-size: clamp(1.75rem, 3vw, 2.3rem);
      line-height: 1.15;
      margin: 4px 0 4px;
    }
    .standalone-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 14px 0 0;
    }
    .standalone-progress {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: transparent;
      z-index: 500;
      pointer-events: none;
    }
    .standalone-progress-bar {
      height: 100%;
      width: 0%;
      background: var(--accent);
      transition: width 0.08s linear;
    }
    .standalone-bottom-nav {
      width: min(860px, 100%);
      margin: 24px auto 0;
      display: flex;
      justify-content: flex-start;
    }
    ol.ref-list.ref-list-apa {
      margin: 0;
      padding-left: 1.8rem;
      display: block;
      list-style: decimal outside;
      font-size: 0.9rem;
      line-height: 1.65;
      color: var(--ink-muted);
    }
    ol.ref-list.ref-list-apa li {
      padding-left: 2em;
      text-indent: -2em;
      margin-bottom: 10px;
      overflow-wrap: anywhere;
    }
    ol.ref-list.ref-list-apa li:last-child {
      margin-bottom: 0;
    }
    .standalone-card.is-dossier {
      width: min(960px, 100%);
    }
    .standalone-back-row.is-dossier,
    .standalone-bottom-nav.is-dossier {
      width: min(960px, 100%);
      margin-inline: auto;
    }

    /* ---------- Character Profile: Quick Facts (Hồ sơ trích ngang) ---------- */
    .dossier-quick-facts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px 16px;
      margin: 16px 0 0;
      padding: 12px 16px;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
    }
    .quick-fact-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .quick-fact-label {
      font-family: var(--font-pixel);
      font-size: 0.92rem;
      letter-spacing: 0.06em;
      color: var(--olive);
      text-transform: uppercase;
    }
    .quick-fact-value {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--ink);
      line-height: 1.35;
    }

    /* ---------- Quick Jump TOC ---------- */
    .dossier-toc {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 18px 0 6px;
      padding: 10px 12px;
      background: var(--paper-alt);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
    }
    .dossier-toc-label {
      font-family: var(--font-pixel);
      font-size: 0.92rem;
      letter-spacing: 0.06em;
      color: var(--ink-muted);
      margin-right: 4px;
    }
    .dossier-toc-pill {
      display: inline-flex;
      align-items: center;
      padding: 4px 11px;
      font-size: 0.82rem;
      font-weight: 700;
      border-radius: 999px;
      background: var(--paper);
      border: 1.5px solid var(--border-strong);
      color: var(--ink);
      transition: background-color var(--transition), color var(--transition), border-color var(--transition), transform var(--transition);
    }
    .dossier-toc-pill:hover,
    .dossier-toc-pill:focus-visible {
      background: var(--accent);
      border-color: var(--accent);
      color: #FDFBF7;
      transform: translateY(-1px);
      outline: none;
    }

    .dossier-block[id] {
      scroll-margin-top: 88px;
    }

    /* ---------- Extra Quotes ---------- */
    .extra-quotes-list {
      list-style: none;
      margin: 14px 0 0;
      padding: 0;
      display: grid;
      gap: 8px;
    }
    .extra-quotes-list li {
      padding: 9px 14px;
      background: var(--bg);
      border-left: 3px solid var(--olive);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.95rem;
      color: var(--ink-muted);
    }

    /* ---------- Key Concepts (Keywords) ---------- */
    .concepts-list {
      display: flex;
      flex-wrap: wrap;
      gap: 9px;
    }
    .concept-chip {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 13px;
      border-radius: 999px;
      font-size: 0.88rem;
      font-weight: 700;
      background: var(--paper-alt);
      border: 1.5px solid var(--border-strong);
      color: var(--ink);
      cursor: pointer;
      transition: transform var(--transition), border-color var(--transition), background-color var(--transition), color var(--transition);
    }
    .concept-chip:hover,
    .concept-chip:focus-visible,
    .concept-chip.is-active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent-dark);
      transform: translateY(-1px);
      outline: none;
    }
    .concept-chip.is-link {
      background: var(--olive-soft);
      border-color: var(--olive);
      color: var(--ink);
    }
    .concept-chip.is-link:hover,
    .concept-chip.is-link:focus-visible {
      background: var(--olive);
      border-color: var(--olive);
      color: #FDFBF7;
    }
    .concept-arrow {
      font-size: 0.85em;
      opacity: 0.85;
    }
    .concept-tooltip-box {
      margin-top: 10px;
      padding: 11px 14px;
      background: var(--bg);
      border: 1.5px dashed var(--accent);
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
      color: var(--ink);
      line-height: 1.55;
    }
    .concept-tooltip-box strong {
      color: var(--accent-dark);
      margin-right: 6px;
    }

    /* ---------- Bio Sections ---------- */
    .bio-sections-grid {
      display: grid;
      gap: 14px;
    }
    .bio-section-card {
      padding: 14px 18px;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
    }
    .bio-section-card h4 {
      font-family: var(--font-display);
      font-size: 1.06rem;
      margin: 0 0 6px;
      color: var(--accent-dark);
    }
    .bio-section-card p {
      margin: 0;
      font-size: 0.94rem;
      line-height: 1.7;
      color: var(--ink);
      white-space: pre-line;
    }

    /* ---------- Vertical Timeline ---------- */
    .dossier-timeline {
      position: relative;
      list-style: none;
      margin: 8px 0 0;
      padding: 4px 0 4px 26px;
      display: grid;
      gap: 12px;
    }
    .dossier-timeline::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: var(--border-strong);
      opacity: 0.65;
    }
    .timeline-item {
      position: relative;
      display: grid;
      grid-template-columns: 78px 1fr;
      gap: 12px;
      align-items: start;
      padding: 10px 14px;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
    }
    .timeline-item::before {
      content: '';
      position: absolute;
      left: -24px;
      top: 16px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--accent);
      border: 2px solid var(--paper);
      box-shadow: 0 0 0 1.5px var(--border-strong);
    }
    .timeline-year {
      font-family: var(--font-pixel);
      font-size: 1.08rem;
      color: var(--accent);
      letter-spacing: 0.04em;
      line-height: 1.3;
    }
    .timeline-event {
      font-size: 0.92rem;
      line-height: 1.55;
      color: var(--ink);
    }

    /* ---------- Notable Works ---------- */
    .works-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
    }
    .work-card {
      padding: 14px 16px;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-top: 3px solid var(--accent);
      border-radius: var(--radius-sm);
    }
    .work-card-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 6px;
    }
    .work-card strong {
      font-family: var(--font-display);
      font-size: 1.02rem;
      color: var(--ink);
      line-height: 1.3;
    }
    .work-year {
      font-family: var(--font-pixel);
      font-size: 0.96rem;
      color: var(--olive);
      flex-shrink: 0;
    }
    .work-card p {
      margin: 0;
      font-size: 0.88rem;
      line-height: 1.55;
      color: var(--ink-muted);
    }

    /* ---------- Evidence Board (Bảng điều tra quan hệ) ---------- */
    .evidence-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 14px;
      margin: 0 0 12px;
      font-size: 0.82rem;
      color: var(--ink-muted);
    }
    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }
    .legend-pin {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      display: inline-block;
      border: 1.5px solid rgba(37, 35, 34, 0.45);
    }
    .pin-family { background: #C84B31; }
    .pin-mentor { background: #D49A2A; }
    .pin-ally   { background: #5B7B5C; }
    .pin-rival  { background: #5C4B6E; }

    .evidence-board {
      position: relative;
      padding: 28px 22px;
      border-radius: var(--radius-md);
      border: 10px solid #6E4A2E;
      box-shadow:
        inset 0 0 28px rgba(45, 28, 15, 0.28),
        0 6px 18px rgba(37, 35, 34, 0.22);
      background-color: #D2B48C;
      background-image:
        radial-gradient(rgba(92, 62, 34, 0.16) 1px, transparent 1px),
        radial-gradient(rgba(255, 248, 232, 0.22) 1px, transparent 1px);
      background-size: 18px 18px, 24px 24px;
      background-position: 0 0, 9px 11px;
      overflow: hidden;
    }
    [data-theme="noir"] .evidence-board {
      border-color: #3E2F26;
      box-shadow:
        inset 0 0 32px rgba(0, 0, 0, 0.52),
        0 8px 24px rgba(0, 0, 0, 0.48);
      background-color: #2B2725;
      background-image:
        radial-gradient(rgba(196, 169, 142, 0.12) 1px, transparent 1px),
        radial-gradient(rgba(0, 0, 0, 0.26) 1px, transparent 1px);
      background-size: 18px 18px, 24px 24px;
      background-position: 0 0, 9px 11px;
    }

    .evidence-strings {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    }
    .evidence-string-path {
      fill: none;
      stroke: #B8292F;
      stroke-width: 2.4;
      stroke-linecap: round;
      opacity: 0.88;
      filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.35));
    }
    [data-theme="noir"] .evidence-string-path {
      stroke: #E04B48;
      opacity: 0.92;
    }

    .evidence-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr minmax(175px, 210px) 1fr;
      gap: 18px 28px;
      align-items: center;
    }
    .evidence-col {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .evidence-center-wrap {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .evidence-center-card {
      position: relative;
      width: 100%;
      max-width: 210px;
      padding: 16px 12px 14px;
      text-align: center;
      background: #FCF7EC;
      color: #252322;
      border: 2px solid #5C4738;
      border-radius: 4px;
      box-shadow: 0 6px 14px rgba(37, 35, 34, 0.28);
    }
    [data-theme="noir"] .evidence-center-card {
      background: #EAE2D3;
      color: #1F1D1B;
      border-color: #C4A98E;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.55);
    }
    .evidence-center-avatar {
      width: 72px;
      height: 72px;
      margin: 4px auto 8px;
      padding: 3px;
      border: 1.5px solid #5C4738;
      border-radius: 4px;
      background: #EFE8D9;
    }
    .evidence-center-avatar svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .evidence-center-card strong {
      display: block;
      font-family: var(--font-display);
      font-size: 1.05rem;
      line-height: 1.2;
      color: #252322;
    }
    .evidence-center-sub {
      display: block;
      margin-top: 3px;
      font-family: var(--font-pixel);
      font-size: 0.88rem;
      color: #5C4738;
      letter-spacing: 0.04em;
    }

    .evidence-pin {
      position: absolute;
      top: -8px;
      left: 50%;
      transform: translateX(-50%);
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.55);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
      z-index: 3;
    }
    .evidence-pin.pin-center {
      background: #B8292F;
      width: 18px;
      height: 18px;
      top: -9px;
    }

    .evidence-note {
      position: relative;
      background: #FCF7EA;
      color: #252322;
      border: 1.5px solid rgba(92, 71, 56, 0.55);
      border-radius: 3px;
      padding: 16px 13px 12px;
      box-shadow: 2px 4px 10px rgba(37, 35, 34, 0.24);
      transition: transform 0.22s ease, box-shadow 0.22s ease;
    }
    [data-theme="noir"] .evidence-note {
      background: #EFE7D8;
      color: #1F1D1B;
      border-color: rgba(196, 169, 142, 0.65);
      box-shadow: 3px 5px 14px rgba(0, 0, 0, 0.52);
    }
    .evidence-note.tilt-a { transform: rotate(-1.6deg); }
    .evidence-note.tilt-b { transform: rotate(1.4deg); }
    .evidence-note.tilt-c { transform: rotate(-0.9deg); }
    .evidence-note.tilt-d { transform: rotate(1.9deg); }
    .evidence-note:hover,
    .evidence-note:focus-within,
    .evidence-note.is-open {
      transform: rotate(0deg) translateY(-2px);
      box-shadow: 4px 8px 18px rgba(37, 35, 34, 0.34);
      z-index: 4;
    }

    .evidence-note-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 4px;
    }
    .evidence-note-name {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 0.98rem;
      color: #252322;
      line-height: 1.25;
    }
    .evidence-type-badge {
      font-family: var(--font-pixel);
      font-size: 0.82rem;
      padding: 1px 6px;
      border-radius: 3px;
      color: #FDFBF7;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }
    .evidence-type-badge.type-family { background: #C84B31; }
    .evidence-type-badge.type-mentor { background: #B57D14; }
    .evidence-type-badge.type-ally   { background: #4F6F50; }
    .evidence-type-badge.type-rival  { background: #5C4B6E; }

    .evidence-note-labels {
      font-size: 0.8rem;
      font-weight: 600;
      color: #5C4738;
      margin: 0 0 6px;
      line-height: 1.4;
    }
    .evidence-details summary {
      cursor: pointer;
      font-family: var(--font-pixel);
      font-size: 0.92rem;
      color: #B8292F;
      letter-spacing: 0.04em;
      list-style: none;
      user-select: none;
    }
    .evidence-details summary::-webkit-details-marker {
      display: none;
    }
    .evidence-details summary::before {
      content: '▸ ';
    }
    .evidence-details[open] summary::before {
      content: '▾ ';
    }
    .evidence-details p {
      margin: 6px 0 0;
      font-size: 0.83rem;
      line-height: 1.5;
      color: #36302B;
    }
    .evidence-profile-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-top: 8px;
      font-size: 0.8rem;
      font-weight: 700;
      color: #B55419;
      border-bottom: 1px dashed #B55419;
    }
    .evidence-profile-link:hover {
      color: #252322;
      border-bottom-color: #252322;
    }

    /* ---------- Fun Facts Note & Modern Persona ---------- */
    .funfacts-note-box {
      padding: 15px 18px;
      border-radius: var(--radius-sm);
      background: var(--olive-soft);
      border: 2px dashed var(--olive);
    }
    .funfacts-list {
      margin: 0;
      padding-left: 18px;
      display: grid;
      gap: 7px;
      font-size: 0.92rem;
      line-height: 1.55;
      color: var(--ink);
    }
    .modern-persona-box {
      margin-top: 14px;
      padding: 15px 18px;
      border-radius: var(--radius-sm);
      background: var(--accent-soft);
      border: 1.5px solid var(--accent);
      border-left: 4px solid var(--accent);
    }
    .modern-persona-box h4 {
      margin: 0 0 6px;
      font-family: var(--font-display);
      font-size: 1.04rem;
      color: var(--accent-dark);
    }
    .modern-persona-box p {
      margin: 0;
      font-size: 0.93rem;
      line-height: 1.65;
      color: var(--ink);
      white-space: pre-line;
    }

    /* ---------- Critiques & Legacy ---------- */
    .critiques-box {
      padding: 14px 18px;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-left: 4px solid var(--ink-muted);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    }
    .critiques-box ul {
      margin: 0;
      padding-left: 18px;
      display: grid;
      gap: 8px;
      font-size: 0.93rem;
      line-height: 1.6;
      color: var(--ink);
    }
    .critiques-box p {
      margin: 0;
      font-size: 0.93rem;
      line-height: 1.65;
      color: var(--ink);
      white-space: pre-line;
    }

    @media (max-width: 760px) {
      .timeline-item {
        grid-template-columns: 1fr;
        gap: 4px;
      }
      .evidence-board {
        padding: 16px 14px 18px 26px;
        border-width: 6px;
      }
      .evidence-strings {
        display: none;
      }
      .evidence-grid {
        grid-template-columns: 1fr;
        gap: 14px;
        padding-left: 16px;
        border-left: 3px solid #B8292F;
      }
      [data-theme="noir"] .evidence-grid {
        border-left-color: #E04B48;
      }
      .evidence-col {
        gap: 14px;
      }
      .evidence-center-card {
        max-width: none;
        display: flex;
        align-items: center;
        gap: 12px;
        text-align: left;
        padding: 12px 14px;
      }
      .evidence-center-avatar {
        width: 54px;
        height: 54px;
        margin: 0;
        flex-shrink: 0;
      }
      .evidence-note.tilt-a,
      .evidence-note.tilt-b,
      .evidence-note.tilt-c,
      .evidence-note.tilt-d {
        transform: rotate(0deg);
      }
      .evidence-note .evidence-pin {
        left: -25px;
        top: 18px;
        transform: none;
      }
      .evidence-center-card .evidence-pin.pin-center {
        left: -26px;
        top: 50%;
        transform: translateY(-50%);
      }
    }

    [data-theme="noir"] .standalone-card {
      background: var(--paper);
      border-color: var(--border-strong);
    }
    [data-theme="noir"] .reader-prose blockquote,
    [data-theme="noir"] .dossier-quote {
      background: #1B1D24;
      color: var(--ink);
    }
    [data-theme="noir"] ol.ref-list.ref-list-apa {
      color: #D7C6B2;
    }
    [data-theme="noir"] .reader-refs {
      background: #1B1D24;
      border-color: var(--border-strong);
    }
    [data-theme="noir"] .concept-chip.is-active,
    [data-theme="noir"] .concept-chip:not(.is-link):hover {
      color: var(--accent-dark);
    }
    /* ---------- Skills MOBA Kit (P, Q, W, E, R) ---------- */
    .skill-key-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 5px;
    }
    .skill-key-row .skill-key {
      margin-bottom: 0;
    }
    .skill-slot.is-passive .skill-key {
      background: var(--olive);
      color: #FDFBF7;
    }
    .skill-slot.is-ultimate {
      grid-column: 1 / -1;
      border-color: var(--accent);
      border-width: 2px;
      background: linear-gradient(135deg, var(--accent-soft), var(--bg));
      box-shadow: 3px 3px 0 rgba(217, 107, 39, 0.22);
    }
    .skill-slot.is-ultimate .skill-key {
      background: var(--accent);
      color: #FDFBF7;
    }
    .skill-ult-tag {
      font-family: var(--font-pixel);
      font-size: 0.86rem;
      letter-spacing: 0.08em;
      padding: 1px 7px;
      border-radius: 3px;
      border: 1.5px solid var(--accent);
      color: var(--accent-dark);
      background: var(--paper);
      line-height: 1.15;
    }
    [data-theme="noir"] .skill-slot.is-ultimate {
      background: linear-gradient(135deg, rgba(226, 122, 53, 0.22), #1B1D24);
      box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.45);
    }
    [data-theme="noir"] .skill-ult-tag {
      background: #202229;
      color: #F29552;
      border-color: #E27A35;
    }
    @media (max-width: 700px) {
      .skill-slot.is-ultimate {
        grid-column: auto;
      }
    }

    @media (max-width: 640px) {
      .dossier-head {
        grid-template-columns: 1fr;
        text-align: center;
      }
      .dossier-avatar {
        margin-inline: auto;
      }
    }
  </style>
</head>
<body>
  ${showProgress ? `<div class="standalone-progress" aria-hidden="true"><div class="standalone-progress-bar" id="page-progress-bar"></div></div>` : ''}

  <div class="masthead-strip">
    <div class="container masthead-strip-inner">
      <span class="pixel-meta">${escapeHTML(metaIssue || 'PSYCHILL PRESS')}</span>
      <span class="masthead-center">BLOG CHILL CÙNG TÂM LÝ HỌC</span>
      <span class="pixel-meta">HỒ SƠ 1930s • NOIR EDITION</span>
    </div>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand" aria-label="PsyChill - Quay lại trang chủ">
        ${renderBrandLogoSVG()}
        <div class="brand-text">
          <span class="brand-name">PsyChill</span>
          <span class="brand-slogan">HỌC CÁCH CHILL - FEEL TÂM LÝ</span>
        </div>
      </a>

      <nav class="main-nav" aria-label="Điều hướng chính">
        <a href="../index.html#roster-section">Nhân vật</a>
        <a href="../index.html#posts-section">Bài viết</a>
        <a href="../index.html#about-section">Giới thiệu</a>
      </nav>

      <div class="header-actions">
        <button type="button" class="theme-btn" id="theme-toggle" aria-label="Chuyển chế độ Giấy báo ấm hoặc Đêm Noir" title="Đổi chế độ màu">
          <span class="theme-dot" aria-hidden="true"></span>
          <span id="theme-label">Đêm Noir</span>
        </button>
      </div>
    </div>
  </header>

  <main class="standalone-main">
    <div class="container">
      <div class="standalone-back-row${cardClass ? ` ${escapeHTML(cardClass)}` : ''}">
        <a href="../index.html" class="back-home-btn">← Quay lại trang chủ</a>
        <span class="pixel-meta" style="color:var(--ink-muted);">${escapeHTML(metaIssue || 'PSYCHILL ARCHIVE')}</span>
      </div>

      <div class="standalone-card${cardClass ? ` ${escapeHTML(cardClass)}` : ''}">
        <span class="deco-corner tl" aria-hidden="true"></span>
        <span class="deco-corner tr" aria-hidden="true"></span>
        <span class="deco-corner bl" aria-hidden="true"></span>
        <span class="deco-corner br" aria-hidden="true"></span>
        ${bodyHTML}
      </div>

      <div class="standalone-bottom-nav${cardClass ? ` ${escapeHTML(cardClass)}` : ''}">
        <a href="../index.html" class="back-home-btn">← Quay lại trang chủ PsyChill</a>
      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="brand-name footer-wordmark">PsyChill</span>
        <span class="brand-slogan">HỌC CÁCH CHILL - FEEL TÂM LÝ</span>
        <p class="footer-note">
          Chia sẻ kiến thức tâm lý học theo tinh thần gần gũi &amp; học thuật nhẹ nhàng. Không thay thế tư vấn hay trị liệu tâm lý chuyên sâu.
        </p>
      </div>

      <div class="footer-links">
        <a href="../index.html#roster-section">Nhân vật</a>
        <a href="../index.html#posts-section">Bài viết</a>
        <a href="../index.html#about-section">Giới thiệu</a>
        <a href="mailto:chillcungtamlyhoc@gmail.com">Email</a>
        <a href="https://www.facebook.com/share/1MK9QJYfgT/" target="_blank" rel="noopener noreferrer">Facebook ↗</a>
        <a href="https://www.tiktok.com/@chillcungtamly?_r=1&amp;_t=ZS-9CKssqj8oB5" target="_blank" rel="noopener noreferrer">TikTok ↗</a>
      </div>
    </div>

    <div class="container footer-bottom">
      <span class="pixel-meta">© 2026 PSYCHILL • CHILL CÙNG TÂM LÝ HỌC • BLOG TÂM LÝ HỌC</span>
    </div>
  </footer>

  <script>
    (() => {
      const themeToggle = document.getElementById('theme-toggle');
      const themeLabel = document.getElementById('theme-label');
      function applyTheme(t) {
        const next = t === 'noir' ? 'noir' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('psychill_theme', next); } catch {}
        if (themeLabel) themeLabel.textContent = next === 'noir' ? 'Giấy báo ấm' : 'Đêm Noir';
        if (themeToggle) {
          themeToggle.setAttribute('aria-pressed', next === 'noir' ? 'true' : 'false');
          themeToggle.setAttribute('title', next === 'noir' ? 'Chuyển sang Giấy báo ấm' : 'Chuyển sang Đêm Noir');
        }
      }
      let saved = 'light';
      try { saved = localStorage.getItem('psychill_theme') || document.documentElement.getAttribute('data-theme') || 'light'; } catch {}
      applyTheme(saved);
      if (themeToggle) {
        themeToggle.addEventListener('click', () => {
          const cur = document.documentElement.getAttribute('data-theme') || 'light';
          applyTheme(cur === 'noir' ? 'light' : 'noir');
        });
      }
      window.addEventListener('storage', e => {
        if (e.key === 'psychill_theme' && (e.newValue === 'noir' || e.newValue === 'light')) {
          applyTheme(e.newValue);
        }
      });
      const bar = document.getElementById('page-progress-bar');
      if (bar) {
        window.addEventListener('scroll', () => {
          const doc = document.documentElement;
          const scrollable = doc.scrollHeight - doc.clientHeight;
          const pct = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 100;
          bar.style.width = pct + '%';
        }, { passive: true });
      }
      function isSameOriginHomeReferrer() {
        if (!document.referrer) return false;
        try {
          const ref = new URL(document.referrer);
          if (ref.origin !== window.location.origin) return false;
          return !/\/(bai-viet|nhan-vat)\//.test(ref.pathname);
        } catch {
          return false;
        }
      }
      document.querySelectorAll('.back-home-btn, a.brand[href="../index.html"]').forEach(link => {
        link.addEventListener('click', e => {
          try {
            sessionStorage.setItem('psychill_from_detail', '1');
          } catch {}
          if (link.classList.contains('back-home-btn') && isSameOriginHomeReferrer() && window.history.length > 1) {
            e.preventDefault();
            window.history.back();
          }
        });
      });

      // Concept chips interactive tooltip box
      const conceptBox = document.getElementById('concept-tooltip-box');
      const conceptBtns = document.querySelectorAll('button.concept-chip[data-desc]');
      if (conceptBox && conceptBtns.length) {
        conceptBtns.forEach(btn => {
          btn.addEventListener('click', () => {
            const isSame = btn.classList.contains('is-active');
            conceptBtns.forEach(b => b.classList.remove('is-active'));
            if (isSame) {
              conceptBox.hidden = true;
              conceptBox.textContent = '';
              return;
            }
            btn.classList.add('is-active');
            const titleEl = document.createElement('strong');
            titleEl.textContent = (btn.dataset.keyword || '') + ':';
            conceptBox.textContent = '';
            conceptBox.appendChild(titleEl);
            conceptBox.appendChild(document.createTextNode(' ' + (btn.dataset.desc || '')));
            conceptBox.hidden = false;
          });
        });
      }

      // Evidence Board SVG red strings
      const board = document.getElementById('evidence-board');
      const svg = document.getElementById('evidence-strings');
      const centerCard = document.getElementById('evidence-center-card');
      function drawEvidenceStrings() {
        if (!board || !svg || !centerCard) return;
        if (window.innerWidth <= 760) {
          svg.innerHTML = '';
          return;
        }
        const bRect = board.getBoundingClientRect();
        const w = Math.max(1, Math.round(bRect.width));
        const h = Math.max(1, Math.round(bRect.height));
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.setAttribute('width', String(w));
        svg.setAttribute('height', String(h));

        const cRect = centerCard.getBoundingClientRect();
        const cx = cRect.left - bRect.left + cRect.width / 2;
        const cy = cRect.top - bRect.top + 8;

        const notes = board.querySelectorAll('.evidence-note');
        let paths = '';
        notes.forEach((note, idx) => {
          const pin = note.querySelector('.evidence-pin') || note;
          const pRect = pin.getBoundingClientRect();
          const tx = pRect.left - bRect.left + pRect.width / 2;
          const ty = pRect.top - bRect.top + pRect.height / 2;
          const mx = (cx + tx) / 2;
          const sag = 18 + (idx % 3) * 10;
          const my = (cy + ty) / 2 + sag;
          paths += '<path class="evidence-string-path" d="M ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>';
        });
        svg.innerHTML = paths;
      }
      if (board && svg && centerCard) {
        drawEvidenceStrings();
        window.addEventListener('resize', drawEvidenceStrings);
        window.addEventListener('load', drawEvidenceStrings);
        board.querySelectorAll('.evidence-details').forEach(det => {
          det.addEventListener('toggle', () => {
            const note = det.closest('.evidence-note');
            if (note) note.classList.toggle('is-open', det.open);
            requestAnimationFrame(drawEvidenceStrings);
            setTimeout(drawEvidenceStrings, 240);
          });
        });
      }
    })();
  </script>
</body>
</html>
`;
}

function normalizeReferenceText(ref = '') {
  return String(ref).trim().replace(/^\d+\.\s*/, '');
}

function renderReferencesBlock(refs, heading) {
  const cleanRefs = (Array.isArray(refs) ? refs : [])
    .map(normalizeReferenceText)
    .filter(Boolean);
  if (!cleanRefs.length) return '';
  const itemsHTML = cleanRefs
    .map(r => `          <li>${escapeHTML(r)}</li>`)
    .join('\n');
  return `
      <div class="reader-refs">
        <h4>${escapeHTML(heading)}</h4>
        <ol class="ref-list ref-list-apa">
${itemsHTML}
        </ol>
      </div>`;
}

function renderPostPage(post, charactersById) {
  const slug = toSafeSlug(post.id);
  const url = `${SITE_DOMAIN}/bai-viet/${slug}.html`;
  const isExp = post.category === 'Hoạt động trải nghiệm';
  const issueLabel = post.issue || `PSYCHILL • ${formatDate(post.date)}`;
  const readTime = post.readTime || 5;

  const contentHTML = (post.content || []).map(block => {
    if (block.type === 'h3') return `<h3>${escapeHTML(block.text)}</h3>`;
    if (block.type === 'quote') return `<blockquote>“${escapeHTML(block.text)}”</blockquote>`;
    if (block.type === 'list') {
      return `<ul>${(block.items || []).map(item => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`;
    }
    return `<p>${escapeHTML(block.text)}</p>`;
  }).join('\n      ');

  const coverHTML = post.coverImage
    ? `<figure class="standalone-cover"><img src="${escapeHTML(resolveRelativeAsset(post.coverImage))}" alt="${escapeHTML(post.title)}"></figure>`
    : '';

  const galleryItems = Array.isArray(post.gallery) ? post.gallery.filter(Boolean) : [];
  const galleryHTML = galleryItems.length
    ? `<div class="standalone-gallery">${galleryItems.map(src => `<img src="${escapeHTML(resolveRelativeAsset(src))}" alt="${escapeHTML(post.title)}" loading="lazy">`).join('')}</div>`
    : '';

  const relatedChars = (post.relatedCharacters || [])
    .map(id => charactersById.get(id))
    .filter(Boolean);

  const tagsHTML = (post.tags || []).length
    ? `<div class="standalone-tags">${post.tags.map(tag => `<span class="tag-pill">#${escapeHTML(tag)}</span>`).join('')}</div>`
    : '';

  const refs = (post.references || []).filter(Boolean);

  const bodyHTML = `
    <article class="reader-article standalone-article">
      <div class="reader-meta">
        <span class="category-stamp ${isExp ? 'is-exp' : ''}">${escapeHTML(post.category || 'Tản mạn')}</span>
        <span>${escapeHTML(formatDate(post.date))}</span>
        <span>•</span>
        <span>${escapeHTML(post.author || 'PsyChill')}</span>
        <span>•</span>
        <span>${escapeHTML(String(readTime))} phút đọc</span>
      </div>

      <h1>${escapeHTML(post.title)}</h1>
      <p class="reader-lead">${escapeHTML(post.excerpt || '')}</p>
      ${tagsHTML}
      ${coverHTML}

      <div class="reader-prose">
        ${contentHTML}
      </div>

      ${galleryHTML}

      ${relatedChars.length ? `
      <div class="reader-related-chars">
        <span class="pixel-meta" style="color:var(--ink-muted);">NHÂN VẬT LIÊN QUAN:</span>
        ${relatedChars.map(c => `
          <a class="reader-char-btn" href="../nhan-vat/${escapeHTML(toSafeSlug(c.id))}.html">
            ${escapeHTML(c.name)} →
          </a>
        `).join('')}
      </div>` : ''}

      ${renderReferencesBlock(post.references, 'NGUỒN & TÀI LIỆU THAM KHẢO')}
    </article>
  `;

  return renderLayout({
    title: `${post.title} — PsyChill`,
    description: post.excerpt || `${post.title} — Bài viết từ blog PsyChill (Chill cùng tâm lý học).`,
    url,
    ogType: 'article',
    ogImage: resolveAbsoluteAsset(post.coverImage),
    metaIssue: issueLabel,
    showProgress: true,
    bodyHTML
  });
}

const REL_TYPE_META = {
  family: { label: 'Gia đình', pinClass: 'pin-family', badgeClass: 'type-family' },
  mentor: { label: 'Thầy – Trò', pinClass: 'pin-mentor', badgeClass: 'type-mentor' },
  ally:   { label: 'Cộng sự', pinClass: 'pin-ally', badgeClass: 'type-ally' },
  rival:  { label: 'Đối lập', pinClass: 'pin-rival', badgeClass: 'type-rival' }
};

function normalizeTextList(val) {
  if (Array.isArray(val)) return val.map(v => String(v || '').trim()).filter(Boolean);
  if (typeof val === 'string' && val.trim()) return [val.trim()];
  return [];
}

function renderEvidenceNoteCard(rel, idx, charactersById) {
  const tilts = ['tilt-a', 'tilt-b', 'tilt-c', 'tilt-d'];
  const tilt = tilts[idx % tilts.length];
  const rawType = String(rel.type || 'ally').toLowerCase().trim();
  const meta = REL_TYPE_META[rawType] || REL_TYPE_META.ally;
  const targetSlug = rel.targetId ? toSafeSlug(rel.targetId) : '';
  const hasPage = targetSlug && charactersById && charactersById.has(targetSlug);
  const displayName = rel.targetName || (hasPage ? charactersById.get(targetSlug).name : targetSlug);
  const labels = String(rel.labels || '').trim();
  const detail = String(rel.detail || '').trim();

  const detailHTML = (detail || hasPage) ? `
                <details class="evidence-details">
                  <summary>${detail ? 'Xem chi tiết' : 'Mở hồ sơ'}</summary>
                  ${detail ? `<p>${escapeHTML(detail)}</p>` : ''}
                  ${hasPage ? `<a class="evidence-profile-link" href="../nhan-vat/${escapeHTML(targetSlug)}.html">Xem hồ sơ ${escapeHTML(displayName)} →</a>` : ''}
                </details>` : '';

  return `
              <div class="evidence-note ${tilt}">
                <span class="evidence-pin ${meta.pinClass}" aria-hidden="true"></span>
                <div class="evidence-note-head">
                  <span class="evidence-note-name">${escapeHTML(displayName)}</span>
                  <span class="evidence-type-badge ${meta.badgeClass}">${escapeHTML(meta.label)}</span>
                </div>
                ${labels ? `<p class="evidence-note-labels">${escapeHTML(labels)}</p>` : ''}
                ${detailHTML}
              </div>`;
}

function renderCharacterPage(char, posts, charactersById) {
  const slug = toSafeSlug(char.id);
  const url = `${SITE_DOMAIN}/nhan-vat/${slug}.html`;

  const postsById = new Map(posts.map(p => [p.id, p]));
  const relatedMap = new Map();
  const manualRelated = Array.isArray(char.relatedPosts) ? char.relatedPosts : [];
  for (const item of manualRelated) {
    if (typeof item === 'string') {
      const p = postsById.get(item.trim());
      if (p) {
        relatedMap.set(p.id, { slug: toSafeSlug(p.id), title: p.title, meta: `${p.category || 'Tản mạn'} • ${formatDate(p.date)}` });
      }
    } else if (item && typeof item === 'object') {
      const s = toSafeSlug(item.slug || item.id || '');
      if (!s) continue;
      const p = postsById.get(item.slug || item.id) || postsById.get(s);
      relatedMap.set(s, {
        slug: s,
        title: item.title || (p ? p.title : s),
        meta: p ? `${p.category || 'Tản mạn'} • ${formatDate(p.date)}` : 'Bài viết liên quan'
      });
    }
  }
  for (const p of posts) {
    if ((p.relatedCharacters || []).includes(char.id)) {
      const s = toSafeSlug(p.id);
      if (!relatedMap.has(s)) {
        relatedMap.set(s, { slug: s, title: p.title, meta: `${p.category || 'Tản mạn'} • ${formatDate(p.date)}` });
      }
    }
  }
  const relatedPosts = Array.from(relatedMap.values());

  // Quick Facts (Hồ sơ trích ngang)
  const birth = String(char.birthDate || '').trim();
  const death = String(char.deathDate || '').trim();
  const lifeRange = birth && death ? `${birth} – ${death}` : (birth || death);
  const origin = String(char.origin || '').trim();
  const occupation = String(char.occupation || '').trim();
  const quickFacts = [];
  if (lifeRange) quickFacts.push({ label: birth && death ? 'Sinh – Mất' : (birth ? 'Ngày sinh' : 'Ngày mất'), value: lifeRange });
  if (origin) quickFacts.push({ label: 'Quê quán / Quốc tịch', value: origin });
  if (occupation) quickFacts.push({ label: 'Nghề nghiệp / Vai trò', value: occupation });

  const extraQuotes = normalizeTextList(char.extraQuotes);
  const keyConcepts = (Array.isArray(char.keyConcepts) ? char.keyConcepts : [])
    .filter(k => k && String(k.keyword || '').trim());
  const skills = Array.isArray(char.skills) ? char.skills : [];
  const bioSections = (Array.isArray(char.bioSections) ? char.bioSections : [])
    .filter(b => b && (String(b.title || '').trim() || String(b.content || '').trim()));
  const timeline = (Array.isArray(char.timeline) ? char.timeline : [])
    .filter(t => t && (String(t.year || '').trim() || String(t.event || '').trim()));
  const notableWorks = (Array.isArray(char.notableWorks) ? char.notableWorks : [])
    .filter(w => w && String(w.title || '').trim());
  const relationships = (Array.isArray(char.relationships) ? char.relationships : [])
    .filter(r => r && (String(r.targetName || '').trim() || String(r.targetId || '').trim()));

  const funFactsList = normalizeTextList(char.funFacts);
  const legacyFunFact = String(char.funFact || '').trim();
  const allFunFacts = funFactsList.length
    ? (legacyFunFact && !funFactsList.includes(legacyFunFact) ? [legacyFunFact, ...funFactsList] : funFactsList)
    : (legacyFunFact ? [legacyFunFact] : []);
  const modernPersona = String(char.modernPersona || '').trim();
  const critiquesList = normalizeTextList(char.critiques);
  const refs = (Array.isArray(char.references) ? char.references : [])
    .map(normalizeReferenceText)
    .filter(Boolean);

  // Build quick-jump TOC dynamically from sections that have data
  const tocItems = [];
  if (keyConcepts.length) tocItems.push({ id: 'sec-concepts', label: 'Keywords' });
  if (skills.length) tocItems.push({ id: 'sec-skills', label: 'Kỹ năng' });
  if (bioSections.length) tocItems.push({ id: 'sec-bio', label: 'Tiểu sử' });
  if (timeline.length) tocItems.push({ id: 'sec-timeline', label: 'Timeline' });
  if (notableWorks.length) tocItems.push({ id: 'sec-works', label: 'Tác phẩm' });
  if (relationships.length) tocItems.push({ id: 'sec-relations', label: 'Bảng quan hệ' });
  if (allFunFacts.length || modernPersona) tocItems.push({ id: 'sec-funfacts', label: 'Fun Facts' });
  if (critiquesList.length) tocItems.push({ id: 'sec-critiques', label: 'Phê bình' });
  if (relatedPosts.length) tocItems.push({ id: 'sec-posts', label: 'Bài viết' });
  if (refs.length) tocItems.push({ id: 'sec-refs', label: 'Tham khảo' });

  const tocHTML = tocItems.length >= 2 ? `
      <nav class="dossier-toc" aria-label="Mục lục hồ sơ nhân vật">
        <span class="dossier-toc-label">NHẢY NHANH:</span>
        ${tocItems.map(item => `<a class="dossier-toc-pill" href="#${item.id}">${escapeHTML(item.label)}</a>`).join('\n        ')}
      </nav>` : '';

  // Split relationships left / right around central card on desktop
  const leftRels = [];
  const rightRels = [];
  relationships.forEach((rel, idx) => {
    if (idx % 2 === 0) leftRels.push({ rel, idx });
    else rightRels.push({ rel, idx });
  });

  const bodyHTML = `
    <article class="standalone-dossier">
      <div class="dossier-stamp-row">
        <span class="classified-stamp">HỒ SƠ MẬT • CLASSIFIED</span>
        <span class="patch-badge ${patchClass(char.patch)}" style="position:static;">${escapeHTML(char.patch || 'STARTER')}</span>
        <span class="pixel-meta" style="color:var(--ink-muted);">MÃ: ${escapeHTML(char.code || char.id.toUpperCase())}</span>
      </div>

      <div class="dossier-head standalone-dossier-head">
        <div class="dossier-avatar">${createAvatarSVG(char)}</div>
        <div>
          <span class="char-school-badge">${escapeHTML(char.school || 'Tâm lý học')}</span>
          <h1>${escapeHTML(char.name)}</h1>
          ${char.era ? `<span class="char-era">${escapeHTML(char.era)}</span>` : ''}
          ${char.quote ? `<blockquote class="dossier-quote">“${escapeHTML(char.quote)}”</blockquote>` : ''}
        </div>
      </div>

      ${quickFacts.length ? `
      <div class="dossier-quick-facts" aria-label="Hồ sơ trích ngang">
        ${quickFacts.map(f => `
          <div class="quick-fact-item">
            <span class="quick-fact-label">${escapeHTML(f.label)}</span>
            <span class="quick-fact-value">${escapeHTML(f.value)}</span>
          </div>`).join('')}
      </div>` : ''}

      ${tocHTML}

      ${(char.bio || extraQuotes.length) ? `
      <div class="dossier-block">
        ${char.bio ? `<h3>Tiểu sử ngắn</h3><p style="margin:0;">${escapeHTML(char.bio)}</p>` : ''}
        ${extraQuotes.length ? `
          <h4 style="margin:${char.bio ? '14px' : '0'} 0 8px;font-family:var(--font-display);font-size:1.02rem;color:var(--ink-muted);">Những câu nói nổi tiếng khác</h4>
          <ul class="extra-quotes-list">
            ${extraQuotes.map(q => `<li>“${escapeHTML(q)}”</li>`).join('\n            ')}
          </ul>` : ''}
      </div>` : ''}

      ${keyConcepts.length ? `
      <div class="dossier-block" id="sec-concepts">
        <h3>Khái niệm cốt lõi (Keywords)</h3>
        <div class="concepts-list">
          ${keyConcepts.map(kc => {
            const kw = String(kc.keyword || '').trim();
            const desc = String(kc.shortDesc || '').trim();
            const aSlug = toSafeSlug(kc.articleSlug || '');
            if (aSlug) {
              return `<a class="concept-chip is-link" href="../bai-viet/${escapeHTML(aSlug)}.html"${desc ? ` title="${escapeHTML(desc)}"` : ''}>${escapeHTML(kw)} <span class="concept-arrow" aria-hidden="true">↗</span></a>`;
            }
            if (desc) {
              return `<button type="button" class="concept-chip" data-keyword="${escapeHTML(kw)}" data-desc="${escapeHTML(desc)}" title="${escapeHTML(desc)}">${escapeHTML(kw)}</button>`;
            }
            return `<span class="concept-chip">${escapeHTML(kw)}</span>`;
          }).join('\n          ')}
        </div>
        <div id="concept-tooltip-box" class="concept-tooltip-box" hidden aria-live="polite"></div>
      </div>` : ''}

      ${skills.length ? `
      <div class="dossier-block" id="sec-skills">
        <h3>Bộ kỹ năng đặc trưng</h3>
        <div class="skills-grid">
          ${skills.map(sk => {
            const rawKey = String(sk.key || '').trim();
            const upperKey = rawKey.toUpperCase();
            const isUlt = /^R(\b|\s|[-–:])/.test(upperKey) || upperKey.includes('ULTIMATE') || upperKey.includes('CHIÊU CUỐI');
            const isPassive = /^P(\b|\s|[-–:])/.test(upperKey) || upperKey.includes('NỘI TẠI') || upperKey.includes('PASSIVE');
            const slotCls = ['skill-slot', isUlt ? 'is-ultimate' : '', isPassive ? 'is-passive' : ''].filter(Boolean).join(' ');
            return `
            <div class="${slotCls}">
              <div class="skill-key-row">
                <span class="skill-key">${escapeHTML(rawKey)}</span>
                ${isUlt ? '<span class="skill-ult-tag">ULTIMATE</span>' : ''}
              </div>
              <strong>${escapeHTML(sk.name)}</strong>
              <p>${escapeHTML(sk.desc)}</p>
            </div>`;
          }).join('')}
        </div>
      </div>` : ''}

      ${bioSections.length ? `
      <div class="dossier-block" id="sec-bio">
        <h3>Tiểu sử chi tiết</h3>
        <div class="bio-sections-grid">
          ${bioSections.map(sec => `
            <div class="bio-section-card">
              ${sec.title ? `<h4>${escapeHTML(sec.title)}</h4>` : ''}
              ${sec.content ? `<p>${escapeHTML(sec.content)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>` : ''}

      ${timeline.length ? `
      <div class="dossier-block" id="sec-timeline">
        <h3>Dòng thời gian cuộc đời</h3>
        <ol class="dossier-timeline">
          ${timeline.map(item => `
            <li class="timeline-item">
              <span class="timeline-year">${escapeHTML(item.year || '')}</span>
              <span class="timeline-event">${escapeHTML(item.event || '')}</span>
            </li>
          `).join('')}
        </ol>
      </div>` : ''}

      ${notableWorks.length ? `
      <div class="dossier-block" id="sec-works">
        <h3>Tác phẩm tiêu biểu</h3>
        <div class="works-grid">
          ${notableWorks.map(work => `
            <div class="work-card">
              <div class="work-card-head">
                <strong>${escapeHTML(work.title)}</strong>
                ${work.year ? `<span class="work-year">${escapeHTML(work.year)}</span>` : ''}
              </div>
              ${work.summary ? `<p>${escapeHTML(work.summary)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>` : ''}

      ${relationships.length ? `
      <div class="dossier-block" id="sec-relations">
        <h3>Bảng điều tra quan hệ nhân thân</h3>
        <div class="evidence-legend" aria-label="Chú giải màu đinh ghim">
          <span class="legend-item"><span class="legend-pin pin-family"></span>Gia đình</span>
          <span class="legend-item"><span class="legend-pin pin-mentor"></span>Thầy – Trò</span>
          <span class="legend-item"><span class="legend-pin pin-ally"></span>Cộng sự / Đồng minh</span>
          <span class="legend-item"><span class="legend-pin pin-rival"></span>Đối lập / Tranh luận</span>
        </div>
        <div class="evidence-board" id="evidence-board">
          <svg class="evidence-strings" id="evidence-strings" aria-hidden="true"></svg>
          <div class="evidence-grid">
            <div class="evidence-col evidence-col-left">
              ${leftRels.map(({ rel, idx }) => renderEvidenceNoteCard(rel, idx, charactersById)).join('')}
            </div>
            <div class="evidence-center-wrap">
              <div class="evidence-center-card" id="evidence-center-card">
                <span class="evidence-pin pin-center" aria-hidden="true"></span>
                <div class="evidence-center-avatar">${createAvatarSVG(char)}</div>
                <div>
                  <strong>${escapeHTML(char.name)}</strong>
                  <span class="evidence-center-sub">${escapeHTML(char.school || 'Tâm lý học')}</span>
                </div>
              </div>
            </div>
            <div class="evidence-col evidence-col-right">
              ${rightRels.map(({ rel, idx }) => renderEvidenceNoteCard(rel, idx, charactersById)).join('')}
            </div>
          </div>
        </div>
      </div>` : ''}

      ${(allFunFacts.length || modernPersona) ? `
      <div class="dossier-block" id="sec-funfacts">
        <h3>Fun Facts &amp; Hồ sơ bên lề</h3>
        ${allFunFacts.length === 1
          ? `<div class="funfacts-note-box">${escapeHTML(allFunFacts[0])}</div>`
          : (allFunFacts.length > 1
            ? `<div class="funfacts-note-box"><ul class="funfacts-list">${allFunFacts.map(f => `<li>${escapeHTML(f)}</li>`).join('')}</ul></div>`
            : '')}
        ${modernPersona ? `
        <div class="modern-persona-box">
          <h4>Nếu ${escapeHTML(char.name)} sống ở thời hiện đại…</h4>
          <p>${escapeHTML(modernPersona)}</p>
        </div>` : ''}
      </div>` : ''}

      ${critiquesList.length ? `
      <div class="dossier-block" id="sec-critiques">
        <h3>Tranh luận &amp; Di sản hiện đại</h3>
        <div class="critiques-box">
          ${critiquesList.length === 1
            ? `<p>${escapeHTML(critiquesList[0])}</p>`
            : `<ul>${critiquesList.map(c => `<li>${escapeHTML(c)}</li>`).join('')}</ul>`}
        </div>
      </div>` : ''}

      <div class="dossier-block" id="sec-posts">
        <h3>Bài viết liên quan</h3>
        ${relatedPosts.length
          ? `<div class="related-list">
              ${relatedPosts.map(p => `
                <a class="related-link" href="../bai-viet/${escapeHTML(p.slug)}.html">
                  <span><strong>${escapeHTML(p.title)}</strong><br><small style="color:var(--ink-muted);">${escapeHTML(p.meta)}</small></span>
                  <span class="post-read-cta">→</span>
                </a>
              `).join('')}
            </div>`
          : `<p style="margin:0;color:var(--ink-muted);font-size:0.9rem;">Chưa có bài viết gắn với ${escapeHTML(char.name)}.</p>`}
      </div>

      ${refs.length ? `<div id="sec-refs" class="dossier-block">${renderReferencesBlock(char.references, 'NGUỒN & TÀI LIỆU THAM KHẢO')}</div>` : ''}
    </article>
  `;

  return renderLayout({
    title: `${char.name} (${char.school}) — Hồ sơ nhân vật PsyChill`,
    description: char.quote
      ? `${char.name} — ${char.school}: “${char.quote}”`
      : char.bio || `Hồ sơ mật nhà tâm lý ${char.name} trên PsyChill.`,
    url,
    ogType: 'profile',
    ogImage: resolveAbsoluteAsset(char.avatar),
    metaIssue: `HỒ SƠ MẬT • ${char.code || char.id.toUpperCase()}`,
    showProgress: false,
    cardClass: 'is-dossier',
    bodyHTML
  });
}

function cleanHtmlDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  for (const entry of fs.readdirSync(dirPath)) {
    if (entry.endsWith('.html')) {
      fs.unlinkSync(path.join(dirPath, entry));
    }
  }
}

function buildSitemapXML(posts, characters) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_DOMAIN}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
    ...posts.map(p => ({
      loc: `${SITE_DOMAIN}/bai-viet/${toSafeSlug(p.id)}.html`,
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : today,
      changefreq: 'monthly',
      priority: '0.8'
    })),
    ...characters.map(c => ({
      loc: `${SITE_DOMAIN}/nhan-vat/${toSafeSlug(c.id)}.html`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.7'
    }))
  ];

  const items = urls.map(u => `  <url>
    <loc>${escapeXML(u.loc)}</loc>
    <lastmod>${escapeXML(u.lastmod)}</lastmod>
    <changefreq>${escapeXML(u.changefreq)}</changefreq>
    <priority>${escapeXML(u.priority)}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>
`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_DOMAIN}/sitemap.xml
`;
}

function readJsonList(filePath, key) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data[key])) return data[key];
  throw new Error(`Không tìm thấy mảng dữ liệu "${key}" trong ${filePath}`);
}

function main() {
  const postsPath = path.join(DATA_DIR, 'posts.json');
  const charsPath = path.join(DATA_DIR, 'characters.json');

  const posts = readJsonList(postsPath, 'posts');
  const characters = readJsonList(charsPath, 'characters');
  const charactersById = new Map(characters.map(c => [c.id, c]));

  cleanHtmlDir(POSTS_OUT_DIR);
  cleanHtmlDir(CHARS_OUT_DIR);

  let postCount = 0;
  for (const post of posts) {
    const slug = toSafeSlug(post.id);
    if (!slug) {
      console.warn(`Bỏ qua bài viết thiếu id hợp lệ: ${post.title}`);
      continue;
    }
    const html = renderPostPage(post, charactersById);
    fs.writeFileSync(path.join(POSTS_OUT_DIR, `${slug}.html`), html, 'utf8');
    postCount++;
  }

  let charCount = 0;
  for (const char of characters) {
    const slug = toSafeSlug(char.id);
    if (!slug) {
      console.warn(`Bỏ qua nhân vật thiếu id hợp lệ: ${char.name}`);
      continue;
    }
    const html = renderCharacterPage(char, posts, charactersById);
    fs.writeFileSync(path.join(CHARS_OUT_DIR, `${slug}.html`), html, 'utf8');
    charCount++;
  }

  fs.writeFileSync(path.join(SITE_DIR, 'sitemap.xml'), buildSitemapXML(posts, characters), 'utf8');
  fs.writeFileSync(path.join(SITE_DIR, 'robots.txt'), buildRobotsTxt(), 'utf8');

  console.log(`Đã sinh thành công:`);
  console.log(`- ${postCount} trang bài viết tại psychill-blog/bai-viet/`);
  console.log(`- ${charCount} trang nhân vật tại psychill-blog/nhan-vat/`);
  console.log(`- psychill-blog/sitemap.xml (${1 + postCount + charCount} URL)`);
  console.log(`- psychill-blog/robots.txt`);
}

main();
