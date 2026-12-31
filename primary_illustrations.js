/**
 * Myro Educational Platform — Premium Grades 1–5 Visual Design & Illustration System
 *
 * One cohesive, storybook-quality handcrafted SVG visual asset system shared across:
 *   - Student Portal (/app)
 *   - Independent Learner Portal (/independent)
 *   - Teacher Interactive Homework Builder & Live Student Preview (/teacher)
 *
 * Includes:
 *   1. 55+ richly shaded custom SVG objects (fruits, Kenyan foods, shapes, everyday items, animals, baskets)
 *   2. Smart English + Kiswahili auto-resolver (`resolveVisualKindFromText`) for sorting & matching cards
 *   3. "Mia" the Maturing Learning Companion (5 grade-scaled designs x 5 expressive moods)
 *   4. Interactive Visual Learning World scenes (Mango Fruit Market, Nature Garden, Storybook Treehouse, etc.)
 *   5. Unique per-render gradient IDs so zero SVG <defs> collisions ever happen on screen
 */
(function (global) {
  'use strict';

  let _uidSeq = 0;
  function uid(prefix) {
    _uidSeq = (_uidSeq + 1) % 999999;
    return `${prefix}_${_uidSeq}`;
  }

  function svgWrap(size, viewBox, body, extraClass) {
    const s = Number(size) || 56;
    const cls = extraClass ? ` class="${extraClass}"` : '';
    return `<svg width="${s}" height="${s}" viewBox="${viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg"${cls} aria-hidden="true">${body}</svg>`;
  }

  // ===========================================================================
  // 1. COHESIVE HANDCRAFTED SVG OBJECT LIBRARY (Storybook Vector Style)
  // ===========================================================================
  function getIllustrationSvg(rawKind, size) {
    const kind = String(rawKind || 'star').toLowerCase().trim();
    const s = Number(size) || 56;
    const g1 = uid('g1');
    const g2 = uid('g2');

    switch (kind) {
      // --- FRUITS & KENYAN FOODS ---
      case 'mango':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="12" y1="10" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FDE047"/>
              <stop offset="48%" stop-color="#FB923C"/>
              <stop offset="100%" stop-color="#EA580C"/>
            </linearGradient>
          </defs>
          <ellipse cx="34" cy="56" rx="16" ry="4" fill="#0F172A" opacity="0.10"/>
          <path d="M32 14 C35 8, 43 7, 48 11 C44 16, 37 17, 32 14 Z" fill="#22C55E" stroke="#15803D" stroke-width="2" stroke-linejoin="round"/>
          <path d="M31 15 C30 11, 29 8, 27 6" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
          <path d="M31 15 C45 14, 54 25, 50 40 C46 52, 31 57, 21 52 C11 47, 11 32, 18 22 C22 17, 26 15, 31 15 Z" fill="url(#${g1})" stroke="#9A3412" stroke-width="2.4"/>
          <path d="M22 25 C20 31, 20 39, 25 44" stroke="#FEF9C3" stroke-width="3.5" stroke-linecap="round" opacity="0.7"/>
          <circle cx="25" cy="21" r="2.3" fill="#FFFBEB" opacity="0.85"/>
        `);

      case 'apple':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <radialGradient id="${g1}" cx="36%" cy="30%" r="68%">
              <stop offset="0%" stop-color="#FCA5A5"/>
              <stop offset="45%" stop-color="#EF4444"/>
              <stop offset="100%" stop-color="#B91C1C"/>
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="15" ry="3.8" fill="#0F172A" opacity="0.10"/>
          <path d="M32 17 C31 11, 33 8, 36 6" stroke="#78350F" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M34 12 C40 7, 47 9, 48 14 C42 17, 37 16, 34 12 Z" fill="#22C55E" stroke="#15803D" stroke-width="2"/>
          <path d="M32 20 C24 14, 12 20, 12 34 C12 47, 21 55, 29 54 C31 53.7, 33 53.7, 35 54 C43 55, 52 47, 52 34 C52 20, 40 14, 32 20 Z" fill="url(#${g1})" stroke="#991B1B" stroke-width="2.4"/>
          <path d="M20 27 C18 32, 18 37, 21 41" stroke="#FEE2E2" stroke-width="3.4" stroke-linecap="round" opacity="0.72"/>
        `);

      case 'banana':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="12" y1="14" x2="54" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="55%" stop-color="#FACC15"/>
              <stop offset="100%" stop-color="#EAB308"/>
            </linearGradient>
          </defs>
          <ellipse cx="34" cy="56" rx="18" ry="3.6" fill="#0F172A" opacity="0.10"/>
          <path d="M46 13 C48 25, 42 40, 26 47 C18 50, 11 49, 9 45 C14 44, 24 41, 33 32 C40 25, 42 17, 43 12 Z" fill="url(#${g1})" stroke="#A16207" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M51 16 C54 29, 46 46, 28 52 C20 55, 13 53, 12 49 C19 49, 30 45, 39 36 C46 29, 48 20, 48 15 Z" fill="url(#${g1})" stroke="#A16207" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M43 11 L50 15 L47 18 L41 14 Z" fill="#78350F"/>
          <path d="M44 26 C41 34, 34 41, 25 45" stroke="#FEF9C3" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>
        `);

      case 'orange':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <radialGradient id="${g1}" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stop-color="#FDE047"/>
              <stop offset="45%" stop-color="#FB923C"/>
              <stop offset="100%" stop-color="#EA580C"/>
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="15" ry="3.6" fill="#0F172A" opacity="0.10"/>
          <circle cx="32" cy="35" r="20" fill="url(#${g1})" stroke="#C2410C" stroke-width="2.4"/>
          <path d="M32 15 C36 9, 44 8, 47 13 C42 17, 36 18, 32 15 Z" fill="#22C55E" stroke="#15803D" stroke-width="2"/>
          <circle cx="32" cy="16" r="2.5" fill="#15803D"/>
          <path d="M21 28 C19 32, 19 37, 22 41" stroke="#FFEDD5" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
          <circle cx="39" cy="31" r="1.3" fill="#C2410C" opacity="0.45"/>
          <circle cx="43" cy="37" r="1.3" fill="#C2410C" opacity="0.45"/>
          <circle cx="37" cy="43" r="1.3" fill="#C2410C" opacity="0.45"/>
        `);

      case 'samosa':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="16" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FDE68A"/>
              <stop offset="50%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#B45309"/>
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56" rx="20" ry="4" fill="#0F172A" opacity="0.10"/>
          <path d="M32 10 L54 48 C55 51, 53 53, 50 53 L14 53 C11 53, 9 51, 10 48 L32 10 Z" fill="url(#${g1})" stroke="#92400E" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M32 17 L46 47 L18 47 Z" fill="#FBBF24" opacity="0.45"/>
          <path d="M22 42 Q32 37 42 42" stroke="#92400E" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
          <circle cx="28" cy="33" r="2" fill="#FEF3C7" opacity="0.8"/>
          <circle cx="37" cy="37" r="1.8" fill="#92400E" opacity="0.45"/>
          <circle cx="26" cy="45" r="1.7" fill="#92400E" opacity="0.4"/>
        `);

      case 'maize':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="32" cy="57" rx="14" ry="3.5" fill="#0F172A" opacity="0.10"/>
          <rect x="22" y="10" width="20" height="36" rx="10" fill="#FACC15" stroke="#B45309" stroke-width="2.4"/>
          <path d="M24 20 H40 M23 27 H41 M24 34 H40 M32 11 V44 M27 13 V43 M37 13 V43" stroke="#D97706" stroke-width="1.5" opacity="0.65"/>
          <path d="M22 30 C13 36, 14 52, 32 54 C24 46, 23 39, 25 33 Z" fill="#22C55E" stroke="#15803D" stroke-width="2"/>
          <path d="M42 30 C51 36, 50 52, 32 54 C40 46, 41 39, 39 33 Z" fill="#16A34A" stroke="#15803D" stroke-width="2"/>
        `);

      case 'water-jug':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="16" y1="16" x2="48" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#0284C7"/>
            </linearGradient>
          </defs>
          <ellipse cx="31" cy="57" rx="16" ry="3.8" fill="#0F172A" opacity="0.12"/>
          <path d="M44 22 H50 C54 22, 55 26, 55 32 C55 38, 53 42, 49 42 H44" stroke="#0369A1" stroke-width="4.5" stroke-linecap="round"/>
          <rect x="23" y="8" width="16" height="6" rx="3" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
          <path d="M21 14 H41 L46 23 V49 C46 52.5, 43.5 55, 40 55 H22 C18.5 55, 16 52.5, 16 49 V23 L21 14 Z" fill="url(#${g1})" stroke="#075985" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M18 33 Q24 29 31 33 T44 33 V49 C44 51, 42 53, 40 53 H22 C20 53, 18 51, 18 49 Z" fill="#0EA5E9" opacity="0.55"/>
          <path d="M22 24 V44" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        `);

      case 'milk':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="32" cy="57" rx="14" ry="3.5" fill="#0F172A" opacity="0.10"/>
          <path d="M21 19 L32 10 L43 19 V51 C43 53, 41 55, 39 55 H25 C23 55, 21 53, 21 51 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="21" y="29" width="22" height="16" fill="#38BDF8"/>
          <path d="M21 19 H43" stroke="#0284C7" stroke-width="2"/>
          <circle cx="32" cy="37" r="4.5" fill="#FFFFFF"/>
        `);

      case 'bread':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="32" cy="55" rx="20" ry="3.8" fill="#0F172A" opacity="0.10"/>
          <path d="M12 36 C12 22, 21 16, 32 16 C43 16, 52 22, 52 36 V47 C52 50, 49 52, 46 52 H18 C15 52, 12 50, 12 47 Z" fill="#F59E0B" stroke="#92400E" stroke-width="2.5"/>
          <path d="M20 26 L26 32 M30 24 L36 30 M40 26 L45 31" stroke="#FEF3C7" stroke-width="3" stroke-linecap="round"/>
        `);

      case 'sukuma':
      case 'leaf':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#4ADE80"/>
              <stop offset="100%" stop-color="#15803D"/>
            </linearGradient>
          </defs>
          <path d="M14 50 C14 26, 28 12, 52 12 C52 36, 38 50, 14 50 Z" fill="url(#${g1})" stroke="#14532D" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M12 52 L44 20 M24 40 L23 28 M33 31 L43 32 M27 37 L38 38" stroke="#DCFCE7" stroke-width="2.4" stroke-linecap="round"/>
        `);

      // --- SORTING & EVERYDAY OBJECTS ---
      case 'stone':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="14" y1="16" x2="50" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#94A3B8"/>
              <stop offset="55%" stop-color="#64748B"/>
              <stop offset="100%" stop-color="#334155"/>
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="54" rx="22" ry="5" fill="#0F172A" opacity="0.18"/>
          <path d="M10 44 C8 32, 16 18, 30 16 C43 14, 54 24, 55 38 C56 48, 48 52, 34 52 C20 52, 11 50, 10 44 Z" fill="url(#${g1})" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M19 29 C24 23, 33 21, 41 24" stroke="#CBD5E1" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>
          <path d="M27 37 L36 33 L42 38" stroke="#1E293B" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
          <circle cx="22" cy="42" r="2.2" fill="#334155" opacity="0.55"/>
          <circle cx="44" cy="44" r="2.8" fill="#1E293B" opacity="0.45"/>
        `);

      case 'feather':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="14" y1="50" x2="52" y2="10" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#38BDF8"/>
              <stop offset="55%" stop-color="#2DD4BF"/>
              <stop offset="100%" stop-color="#FDE047"/>
            </linearGradient>
          </defs>
          <path d="M14 52 C18 32, 31 14, 53 10 C50 28, 38 43, 19 48 Z" fill="url(#${g1})" stroke="#0F766E" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M10 55 L46 17" stroke="#0F766E" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M28 36 L26 24 M36 28 L35 17 M34 30 L44 29 M26 39 L37 39" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
        `);

      case 'brick':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="32" cy="54" rx="22" ry="4.2" fill="#0F172A" opacity="0.16"/>
          <polygon points="10,32 24,20 54,20 40,32" fill="#F87171" stroke="#991B1B" stroke-width="2.3" stroke-linejoin="round"/>
          <polygon points="10,32 40,32 40,49 10,49" fill="#DC2626" stroke="#991B1B" stroke-width="2.3" stroke-linejoin="round"/>
          <polygon points="40,32 54,20 54,37 40,49" fill="#B91C1C" stroke="#991B1B" stroke-width="2.3" stroke-linejoin="round"/>
          <ellipse cx="26" cy="26" rx="3.2" ry="1.6" fill="#991B1B" opacity="0.5"/>
          <ellipse cx="39" cy="26" rx="3.2" ry="1.6" fill="#991B1B" opacity="0.5"/>
        `);

      case 'paper':
      case 'cotton':
        return svgWrap(s, '0 0 64 64', `
          <path d="M18 10 H40 L50 20 V52 C50 54, 48 55, 46 55 H18 C16 55, 14 54, 14 52 V14 C14 12, 16 10, 18 10 Z" fill="#F8FAFC" stroke="#64748B" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M40 10 V20 H50" fill="#E2E8F0" stroke="#64748B" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M21 28 H43 M21 36 H43 M21 44 H35" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round"/>
        `);

      case 'bicycle-wheel':
        return svgWrap(s, '0 0 64 64', `
          <circle cx="32" cy="32" r="23" fill="#F8FAFC" stroke="#1E293B" stroke-width="5.5"/>
          <circle cx="32" cy="32" r="18" fill="none" stroke="#0EA5E9" stroke-width="2.4"/>
          <path d="M32 14 V50 M14 32 H50 M19 19 L45 45 M45 19 L19 45" stroke="#64748B" stroke-width="2"/>
          <circle cx="32" cy="32" r="5" fill="#F59E0B" stroke="#92400E" stroke-width="2"/>
        `);

      case 'door':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#D97706"/>
              <stop offset="100%" stop-color="#92400E"/>
            </linearGradient>
          </defs>
          <rect x="15" y="7" width="34" height="50" rx="3.5" fill="url(#${g1})" stroke="#451A03" stroke-width="2.6"/>
          <rect x="20" y="13" width="24" height="16" rx="2" fill="#F59E0B" opacity="0.45" stroke="#78350F" stroke-width="1.8"/>
          <rect x="20" y="34" width="24" height="17" rx="2" fill="#F59E0B" opacity="0.35" stroke="#78350F" stroke-width="1.8"/>
          <circle cx="42" cy="33" r="3" fill="#FDE047" stroke="#78350F" stroke-width="1.6"/>
        `);

      case 'clock':
        return svgWrap(s, '0 0 64 64', `
          <circle cx="32" cy="32" r="23" fill="#FFFFFF" stroke="#0D9488" stroke-width="4.5"/>
          <circle cx="32" cy="32" r="18" fill="#F0FDFA"/>
          <path d="M32 15 V19 M32 45 V49 M15 32 H19 M45 32 H49" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M32 32 V21 M32 32 L41 36" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="32" cy="32" r="3" fill="#F59E0B"/>
        `);

      case 'book':
        return svgWrap(s, '0 0 64 64', `
          <rect x="13" y="10" width="38" height="44" rx="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.6"/>
          <path d="M21 10 V54" stroke="#1E3A8A" stroke-width="3"/>
          <rect x="26" y="18" width="18" height="10" rx="2.5" fill="#FEF08A" stroke="#1E3A8A" stroke-width="1.6"/>
          <path d="M26 35 H44 M26 41 H39" stroke="#BFDBFE" stroke-width="2.6" stroke-linecap="round"/>
        `);

      case 'pencil':
        return svgWrap(s, '0 0 64 64', `
          <g transform="rotate(-38 32 32)">
            <rect x="10" y="25" width="34" height="14" rx="2" fill="#FACC15" stroke="#A16207" stroke-width="2.4"/>
            <rect x="44" y="25" width="8" height="14" rx="2" fill="#FB7185" stroke="#9F1239" stroke-width="2.2"/>
            <rect x="41" y="25" width="4" height="14" fill="#CBD5E1"/>
            <polygon points="10,25 2,32 10,39" fill="#FDE68A" stroke="#A16207" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="5,30 2,32 5,34" fill="#1E293B"/>
            <path d="M14 32 H39" stroke="#EAB308" stroke-width="2.2"/>
          </g>
        `);

      case 'school-bag':
        return svgWrap(s, '0 0 64 64', `
          <path d="M24 16 C24 10, 40 10, 40 16" stroke="#0F766E" stroke-width="4" stroke-linecap="round"/>
          <rect x="14" y="17" width="36" height="38" rx="11" fill="#14B8A6" stroke="#0F766E" stroke-width="2.6"/>
          <path d="M14 28 C22 33, 42 33, 50 28" stroke="#0F766E" stroke-width="2.4"/>
          <rect x="20" y="34" width="24" height="15" rx="5" fill="#F59E0B" stroke="#92400E" stroke-width="2.2"/>
          <rect x="29" y="26" width="6" height="6" rx="2" fill="#FEF08A" stroke="#92400E" stroke-width="1.8"/>
        `);

      case 'coin':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="50%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#B45309"/>
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="22" fill="url(#${g1})" stroke="#78350F" stroke-width="2.8"/>
          <circle cx="32" cy="32" r="16" fill="#FDE68A" stroke="#B45309" stroke-width="1.8" stroke-dasharray="3 2"/>
          <text x="32" y="37" text-anchor="middle" font-size="14" font-weight="900" fill="#78350F" font-family="sans-serif">KSh</text>
        `);

      case 'drum':
        return svgWrap(s, '0 0 64 64', `
          <path d="M16 20 L21 52 H43 L48 20 Z" fill="#D97706" stroke="#78350F" stroke-width="2.5" stroke-linejoin="round"/>
          <ellipse cx="32" cy="20" rx="16" ry="7" fill="#FEF3C7" stroke="#78350F" stroke-width="2.5"/>
          <path d="M18 25 L26 48 L32 27 L38 48 L46 25" stroke="#FEF08A" stroke-width="2.5" stroke-linejoin="round"/>
        `);

      case 'football':
        return svgWrap(s, '0 0 64 64', `
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.8"/>
          <polygon points="32,22 40,28 37,38 27,38 24,28" fill="#1E293B"/>
          <path d="M32 22 V10 M40 28 L52 24 M37 38 L45 50 M27 38 L19 50 M24 28 L12 24" stroke="#1E293B" stroke-width="2.4"/>
        `);

      case 'umbrella':
        return svgWrap(s, '0 0 64 64', `
          <path d="M10 32 C12 16, 22 10, 32 10 C42 10, 52 16, 54 32 Q46 28 39 32 Q32 28 25 32 Q18 28 10 32 Z" fill="#EC4899" stroke="#9D174D" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M32 30 V49 C32 54, 39 54, 39 49" stroke="#334155" stroke-width="3.2" stroke-linecap="round"/>
        `);

      case 'bulb':
        return svgWrap(s, '0 0 64 64', `
          <path d="M22 38 C16 32, 16 14, 32 14 C48 14, 48 32, 42 38 L40 44 H24 Z" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5"/>
          <rect x="25" y="44" width="14" height="8" rx="3" fill="#94A3B8" stroke="#475569" stroke-width="2"/>
          <path d="M28 30 L32 24 L36 30" stroke="#B45309" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        `);

      // --- GEOMETRIC SHAPES (Vibrant & Distinct!) ---
      case 'circle':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <radialGradient id="${g1}" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stop-color="#7DD3FC"/>
              <stop offset="100%" stop-color="#0284C7"/>
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="22" fill="url(#${g1})" stroke="#075985" stroke-width="3"/>
          <path d="M21 22 C24 18, 29 16, 35 16" stroke="#E0F2FE" stroke-width="3.2" stroke-linecap="round" opacity="0.8"/>
        `);

      case 'triangle':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="32" y1="8" x2="32" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FDE047"/>
              <stop offset="100%" stop-color="#EA580C"/>
            </linearGradient>
          </defs>
          <polygon points="32,10 55,52 9,52" fill="url(#${g1})" stroke="#9A3412" stroke-width="3" stroke-linejoin="round"/>
          <path d="M32 20 L21 44" stroke="#FEF9C3" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        `);

      case 'square':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#A78BFA"/>
              <stop offset="100%" stop-color="#6D28D9"/>
            </linearGradient>
          </defs>
          <rect x="12" y="12" width="40" height="40" rx="6" fill="url(#${g1})" stroke="#4C1D95" stroke-width="3"/>
          <path d="M19 20 H34" stroke="#EDE9FE" stroke-width="3.2" stroke-linecap="round" opacity="0.75"/>
        `);

      case 'rectangle':
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="8" y1="16" x2="56" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#34D399"/>
              <stop offset="100%" stop-color="#059669"/>
            </linearGradient>
          </defs>
          <rect x="7" y="17" width="50" height="30" rx="6" fill="url(#${g1})" stroke="#065F46" stroke-width="3"/>
          <path d="M15 24 H36" stroke="#D1FAE5" stroke-width="3.2" stroke-linecap="round" opacity="0.75"/>
        `);

      case 'oval':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="32" cy="32" rx="24" ry="15" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
          <path d="M18 25 C23 22, 30 21, 37 22" stroke="#FCE7F3" stroke-width="3" stroke-linecap="round"/>
        `);

      case 'diamond':
        return svgWrap(s, '0 0 64 64', `
          <polygon points="32,8 55,32 32,56 9,32" fill="#2DD4BF" stroke="#0F766E" stroke-width="3" stroke-linejoin="round"/>
          <path d="M32 17 L20 32" stroke="#CCFBF1" stroke-width="3" stroke-linecap="round"/>
        `);

      // --- KENYAN NATURE & ANIMALS ---
      case 'lion':
        return svgWrap(s, '0 0 64 64', `
          <circle cx="32" cy="34" r="22" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>
          <circle cx="19" cy="18" r="6" fill="#F59E0B" stroke="#78350F" stroke-width="2.2"/>
          <circle cx="45" cy="18" r="6" fill="#F59E0B" stroke="#78350F" stroke-width="2.2"/>
          <circle cx="32" cy="35" r="15" fill="#FDE68A" stroke="#92400E" stroke-width="2"/>
          <circle cx="26" cy="32" r="2.4" fill="#1E293B"/>
          <circle cx="38" cy="32" r="2.4" fill="#1E293B"/>
          <polygon points="29,37 35,37 32,41" fill="#78350F"/>
          <path d="M28 43 Q32 46 36 43" stroke="#78350F" stroke-width="2.2" stroke-linecap="round"/>
        `);

      case 'giraffe':
        return svgWrap(s, '0 0 64 64', `
          <path d="M27 56 V28 C27 20, 31 14, 37 14 C43 14, 48 18, 48 23 C48 27, 43 29, 38 29 V56 Z" fill="#FACC15" stroke="#92400E" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M34 14 L32 8 M40 14 L42 8" stroke="#92400E" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="32" cy="8" r="2.2" fill="#92400E"/>
          <circle cx="42" cy="8" r="2.2" fill="#92400E"/>
          <circle cx="41" cy="20" r="2.2" fill="#1E293B"/>
          <circle cx="32" cy="36" r="3" fill="#B45309"/>
          <circle cx="33" cy="46" r="3.2" fill="#B45309"/>
          <circle cx="28" cy="41" r="2" fill="#B45309"/>
        `);

      case 'elephant':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="16" cy="32" rx="9" ry="14" fill="#94A3B8" stroke="#475569" stroke-width="2.4"/>
          <ellipse cx="48" cy="32" rx="9" ry="14" fill="#94A3B8" stroke="#475569" stroke-width="2.4"/>
          <circle cx="32" cy="32" r="15" fill="#CBD5E1" stroke="#475569" stroke-width="2.4"/>
          <path d="M32 37 C32 46, 37 52, 43 50" stroke="#94A3B8" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M32 37 C32 46, 37 52, 43 50" stroke="#475569" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="26" cy="29" r="2.3" fill="#1E293B"/>
          <circle cx="38" cy="29" r="2.3" fill="#1E293B"/>
        `);

      case 'goat':
      case 'cow':
        return svgWrap(s, '0 0 64 64', `
          <path d="M22 18 C17 11, 20 8, 25 13 M42 18 C47 11, 44 8, 39 13" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="32" cy="35" rx="16" ry="15" fill="#F8FAFC" stroke="#475569" stroke-width="2.5"/>
          <ellipse cx="32" cy="43" rx="10" ry="7" fill="#FDE68A" stroke="#92400E" stroke-width="1.8"/>
          <circle cx="26" cy="30" r="2.3" fill="#1E293B"/>
          <circle cx="38" cy="30" r="2.3" fill="#1E293B"/>
          <circle cx="28" cy="42" r="1.5" fill="#78350F"/>
          <circle cx="36" cy="42" r="1.5" fill="#78350F"/>
        `);

      case 'fish':
        return svgWrap(s, '0 0 64 64', `
          <polygon points="46,32 58,20 58,44" fill="#38BDF8" stroke="#0369A1" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="29" cy="32" rx="19" ry="13" fill="#0EA5E9" stroke="#0369A1" stroke-width="2.5"/>
          <circle cx="20" cy="29" r="3" fill="#FFFFFF"/>
          <circle cx="19.5" cy="29" r="1.5" fill="#0F172A"/>
          <path d="M28 24 C32 29, 32 35, 28 40 M35 25 C38 29, 38 35, 35 39" stroke="#BAE6FD" stroke-width="2.2" stroke-linecap="round"/>
        `);

      case 'butterfly':
        return svgWrap(s, '0 0 64 64', `
          <ellipse cx="20" cy="26" rx="12" ry="10" fill="#F472B6" stroke="#9D174D" stroke-width="2.3"/>
          <ellipse cx="44" cy="26" rx="12" ry="10" fill="#F472B6" stroke="#9D174D" stroke-width="2.3"/>
          <ellipse cx="22" cy="41" rx="9" ry="8" fill="#FACC15" stroke="#B45309" stroke-width="2.3"/>
          <ellipse cx="42" cy="41" rx="9" ry="8" fill="#FACC15" stroke="#B45309" stroke-width="2.3"/>
          <rect x="29" y="18" width="6" height="30" rx="3" fill="#1E293B"/>
          <path d="M30 18 L24 10 M34 18 L40 10" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        `);

      case 'tree':
        return svgWrap(s, '0 0 64 64', `
          <rect x="28" y="34" width="8" height="22" rx="3" fill="#92400E" stroke="#451A03" stroke-width="2.2"/>
          <ellipse cx="32" cy="24" rx="22" ry="13" fill="#22C55E" stroke="#15803D" stroke-width="2.5"/>
          <ellipse cx="22" cy="26" rx="10" ry="7" fill="#4ADE80" opacity="0.6"/>
        `);

      case 'flower':
        return svgWrap(s, '0 0 64 64', `
          <path d="M32 36 V56" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="32" cy="16" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
          <circle cx="44" cy="26" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
          <circle cx="39" cy="39" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
          <circle cx="25" cy="39" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
          <circle cx="20" cy="26" r="8" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
          <circle cx="32" cy="28" r="8.5" fill="#FACC15" stroke="#B45309" stroke-width="2.2"/>
        `);

      case 'sun':
        return svgWrap(s, '0 0 64 64', `
          <circle cx="32" cy="32" r="14" fill="#FACC15" stroke="#D97706" stroke-width="2.8"/>
          <path d="M32 6 V13 M32 51 V58 M6 32 H13 M51 32 H58 M14 14 L19 19 M45 45 L50 50 M50 14 L45 19 M19 45 L14 50" stroke="#F59E0B" stroke-width="3.6" stroke-linecap="round"/>
        `);

      case 'moon':
        return svgWrap(s, '0 0 64 64', `
          <path d="M40 12 C25 13, 15 24, 16 38 C17 50, 29 56, 44 52 C33 49, 28 39, 30 28 C31 20, 35 15, 40 12 Z" fill="#FDE047" stroke="#B45309" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="46" cy="22" r="2.5" fill="#FDE047"/>
          <circle cx="51" cy="31" r="1.8" fill="#FDE047"/>
        `);

      case 'cloud':
      case 'rain':
        return svgWrap(s, '0 0 64 64', `
          <path d="M18 40 H47 C52 40, 56 36, 56 31 C56 26, 52 22, 47 22 C45 15, 38 12, 31 14 C26 15, 22 19, 21 24 C15 24, 10 28, 10 33 C10 37, 14 40, 18 40 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.5"/>
          ${kind === 'rain' ? '<path d="M22 46 L19 54 M33 46 L30 54 M44 46 L41 54" stroke="#0EA5E9" stroke-width="3.2" stroke-linecap="round"/>' : ''}
        `);

      case 'house':
        return svgWrap(s, '0 0 64 64', `
          <polygon points="32,10 56,30 8,30" fill="#EA580C" stroke="#9A3412" stroke-width="2.6" stroke-linejoin="round"/>
          <rect x="14" y="30" width="36" height="24" rx="2" fill="#FEF3C7" stroke="#92400E" stroke-width="2.5"/>
          <rect x="27" y="38" width="10" height="16" rx="2" fill="#B45309"/>
          <rect x="18" y="36" width="6" height="6" rx="1" fill="#38BDF8" stroke="#0369A1" stroke-width="1.5"/>
          <rect x="40" y="36" width="6" height="6" rx="1" fill="#38BDF8" stroke="#0369A1" stroke-width="1.5"/>
        `);

      case 'mountain':
        return svgWrap(s, '0 0 64 64', `
          <polygon points="8,54 29,14 50,54" fill="#0F766E" stroke="#134E4A" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="29,14 36,27 32,24 29,28 25,24 22,27" fill="#F8FAFC"/>
          <polygon points="28,54 44,24 58,54" fill="#14B8A6" stroke="#0F766E" stroke-width="2.2" stroke-linejoin="round"/>
        `);

      case 'water-drop':
        return svgWrap(s, '0 0 64 64', `
          <path d="M32 10 C32 10, 14 31, 14 41 C14 50, 22 56, 32 56 C42 56, 50 50, 50 41 C50 31, 32 10, 32 10 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.6"/>
          <path d="M23 39 C23 44, 26 48, 30 49" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>
        `);

      // --- ILLUSTRATED BASKETS (For Drag-and-Drop Sorting & Counting!) ---
      case 'basket-woven':
      case 'basket-general':
      case 'basket-heavy':
      case 'basket-light':
      case 'basket-living':
      case 'basket-nonliving': {
        const colors = {
          'basket-heavy': { rim: '#EA580C', body: '#FDBA74', stroke: '#9A3412', badge: '#C2410C' },
          'basket-light': { rim: '#0284C7', body: '#BAE6FD', stroke: '#075985', badge: '#0369A1' },
          'basket-living': { rim: '#16A34A', body: '#BBF7D0', stroke: '#14532D', badge: '#15803D' },
          'basket-nonliving': { rim: '#7C3AED', body: '#DDD6FE', stroke: '#4C1D95', badge: '#6D28D9' },
          'basket-woven': { rim: '#D97706', body: '#FDE68A', stroke: '#92400E', badge: '#B45309' },
          'basket-general': { rim: '#0D9488', body: '#99F6E4', stroke: '#115E59', badge: '#0F766E' }
        }[kind] || { rim: '#D97706', body: '#FDE68A', stroke: '#92400E', badge: '#B45309' };
        return svgWrap(s, '0 0 64 64', `
          <path d="M20 24 C20 11, 44 11, 44 24" stroke="${colors.stroke}" stroke-width="4" stroke-linecap="round"/>
          <path d="M10 24 H54 L49 52 C48.4 55, 46 57, 43 57 H21 C18 57, 15.6 55, 15 52 L10 24 Z" fill="${colors.body}" stroke="${colors.stroke}" stroke-width="2.6" stroke-linejoin="round"/>
          <rect x="7" y="21" width="50" height="7" rx="3.5" fill="${colors.rim}" stroke="${colors.stroke}" stroke-width="2.4"/>
          <path d="M15 36 H49 M17 46 H47 M24 28 L26 56 M32 28 V56 M40 28 L38 56" stroke="${colors.stroke}" stroke-width="1.8" opacity="0.45"/>
        `);
      }

      case 'trophy':
        return svgWrap(s, '0 0 64 64', `
          <path d="M18 14 H46 V26 C46 35, 40 42, 32 42 C24 42, 18 35, 18 26 Z" fill="#FACC15" stroke="#B45309" stroke-width="2.6"/>
          <path d="M18 18 H10 C10 28, 14 32, 19 31 M46 18 H54 C54 28, 50 32, 45 31" stroke="#D97706" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="29" y="42" width="6" height="8" fill="#D97706"/>
          <rect x="20" y="50" width="24" height="7" rx="3" fill="#B45309"/>
          <polygon points="32,20 34.4,25.2 40,26 36,29.8 37,35.4 32,32.7 27,35.4 28,29.8 24,26 29.6,25.2" fill="#FEF9C3"/>
        `);

      case 'compass':
        return svgWrap(s, '0 0 64 64', `
          <circle cx="32" cy="32" r="23" fill="#CCFBF1" stroke="#0F766E" stroke-width="3"/>
          <polygon points="32,12 39,32 32,37 25,32" fill="#EF4444"/>
          <polygon points="32,52 25,32 32,27 39,32" fill="#0F766E"/>
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" stroke="#0F766E" stroke-width="2"/>
        `);

      case 'sparkles':
        return svgWrap(s, '0 0 64 64', `
          <path d="M32 8 L37 27 L56 32 L37 37 L32 56 L27 37 L8 32 L27 27 Z" fill="#F472B6" stroke="#BE185D" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M32 18 L35 29 L46 32 L35 35 L32 46 L29 35 L18 32 L29 29 Z" fill="#FEF08A"/>
        `);

      case 'star':
      default:
        return svgWrap(s, '0 0 64 64', `
          <defs>
            <linearGradient id="${g1}" x1="14" y1="6" x2="50" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FEF9C3"/>
              <stop offset="42%" stop-color="#FDE047"/>
              <stop offset="78%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#EA580C"/>
            </linearGradient>
          </defs>
          <!-- Soft Warm Glow Halo -->
          <circle cx="32" cy="33" r="24" fill="#FDE047" opacity="0.18"/>
          <polygon points="32,6 39.8,21.8 57.2,24.4 44.6,36.6 47.6,54 32,45.8 16.4,54 19.4,36.6 6.8,24.4 24.2,21.8" fill="url(#${g1})" stroke="#B45309" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Radiant Faceted Highlight -->
          <polygon points="32,14 36.8,24.2 47.8,25.8 39.8,33.5 41.6,44.4 32,39.2 22.4,44.4 24.2,33.5 16.2,25.8 27.2,24.2" fill="#FEF9C3" opacity="0.72"/>
          <circle cx="29" cy="24" r="2.2" fill="#FFFFFF" opacity="0.9"/>
          <!-- Twinkling Corner Sparkles -->
          <path d="M53 10 L54.2 13.8 L58 15 L54.2 16.2 L53 20 L51.8 16.2 L48 15 L51.8 13.8 Z" fill="#FDE047" stroke="#D97706" stroke-width="0.6"/>
          <circle cx="11" cy="14" r="2.2" fill="#38BDF8" opacity="0.85"/>
        `);
    }
  }

  // ===========================================================================
  // 2. SMART ENGLISH + KISWAHILI VISUAL AUTO-RESOLVER
  // Maps sorting/matching card labels to crisp custom SVG illustrations automatically
  // ===========================================================================
  function resolveVisualKindFromText(text, fallback) {
    const s = String(text || '').toLowerCase();
    if (/mango|embe|maembe/.test(s)) return 'mango';
    if (/apple|tufaha/.test(s)) return 'apple';
    if (/banana|ndizi/.test(s)) return 'banana';
    if (/orange|chungwa/.test(s)) return 'orange';
    if (/samosa|mandazi|pizza|roof|slice/.test(s)) return 'samosa';
    if (/maize|mahindi|corn/.test(s)) return 'maize';
    if (/water container|jerrycan|jug|bucket|full water/.test(s)) return 'water-jug';
    if (/water|maji|liquid|river|lake/.test(s)) return 'water-drop';
    if (/milk|maziwa/.test(s)) return 'milk';
    if (/bread|mkate|ugali|chapati/.test(s)) return 'bread';
    if (/sukuma|spinach|kale|leaf|leaves|jani|plant|seedling|sprout/.test(s)) return 'leaf';
    if (/stone|rock|boulder|jiwe/.test(s)) return 'stone';
    if (/feather|unyoya|plume/.test(s)) return 'feather';
    if (/brick|matofali/.test(s)) return 'brick';
    if (/paper|cotton|tissue|karatasi/.test(s)) return 'paper';
    if (/wheel|bicycle|tyre|tire/.test(s)) return 'bicycle-wheel';
    if (/door|mlango|blackboard|chalkboard|desk|table/.test(s)) return 'door';
    if (/clock|watch|saa|time/.test(s)) return 'clock';
    if (/school bag|backpack|mkoba/.test(s)) return 'school-bag';
    if (/book|kitabu|vitabu|story|notebook/.test(s)) return 'book';
    if (/pencil|pen|kalamu|crayon|chalk/.test(s)) return 'pencil';
    if (/coin|shilling|ksh|kes|money|pesa|note/.test(s)) return 'coin';
    if (/drum|ngoma|music/.test(s)) return 'drum';
    if (/ball|football|mpira/.test(s)) return 'football';
    if (/umbrella|mwavuli/.test(s)) return 'umbrella';
    if (/bulb|lamp|light|torch|electric/.test(s)) return 'bulb';
    if (/circle|duara|round/.test(s)) return 'circle';
    if (/triangle|pembetatu|3 sides|three sides/.test(s)) return 'triangle';
    if (/rectangle|mstatili/.test(s)) return 'rectangle';
    if (/square|mraba|tile/.test(s)) return 'square';
    if (/oval|egg/.test(s)) return 'oval';
    if (/diamond|rhombus/.test(s)) return 'diamond';
    if (/lion|simba/.test(s)) return 'lion';
    if (/giraffe|twiga/.test(s)) return 'giraffe';
    if (/elephant|ndovu|tembo/.test(s)) return 'elephant';
    if (/goat|mbuzi|cow|ng'ombe|sheep|cat|dog|hen|animal|mnyama/.test(s)) return 'goat';
    if (/fish|samaki/.test(s)) return 'fish';
    if (/butterfly|bee|insect|bird|ndege/.test(s)) return 'butterfly';
    if (/tree|mti|acacia|forest/.test(s)) return 'tree';
    if (/flower|ua|petal/.test(s)) return 'flower';
    if (/sun|jua|daytime|morning|solar/.test(s)) return 'sun';
    if (/moon|mwezi|night|usiku/.test(s)) return 'moon';
    if (/rain|mvua/.test(s)) return 'rain';
    if (/cloud|wingu|air|gas|wind/.test(s)) return 'cloud';
    if (/house|nyumba|home|school|shelter/.test(s)) return 'house';
    if (/mountain|mlima|kenya|hill|landform|compass|north|east|south|west/.test(s)) return 'mountain';
    if (/heavy|nzito/.test(s)) return 'basket-heavy';
    if (/light|nyepesi/.test(s)) return 'basket-light';
    if (/non-living|nonliving/.test(s)) return 'basket-nonliving';
    if (/living/.test(s)) return 'basket-living';
    if (/star|nyota/.test(s)) return 'star';
    return fallback || 'star';
  }

  // ===========================================================================
  // 3. ORIGINAL MYRO MONSTER MASCOT & SELECTABLE AVATAR SYSTEM (6 Monsters × 5 Moods)
  // Replaces default human profile art with Bubu & friends — playful, original, non-speaking!
  // ===========================================================================
  const MONSTER_STORAGE_KEY = 'myro_monster_avatar_id';
  const MYRO_MONSTER_ROSTER = [
    {
      id: 'bubu',
      name: 'Bubu',
      tagline: 'Teal Star-Antenna Explorer',
      body1: '#2DD4BF', body2: '#0D9488', stroke: '#115E59',
      belly: '#CCFBF1', cheek: '#FB7185', accent: '#FACC15',
      bg1: '#FEF9C3', bg2: '#CCFBF1', ring: '#0D9488',
      feature: 'star-antennae'
    },
    {
      id: 'milo',
      name: 'Milo',
      tagline: 'Sunny Mango Leaf Monster',
      body1: '#FDBA74', body2: '#F97316', stroke: '#9A3412',
      belly: '#FEF3C7', cheek: '#F43F5E', accent: '#22C55E',
      bg1: '#FEF3C7', bg2: '#FFEDD5', ring: '#EA580C',
      feature: 'leaf-tufts'
    },
    {
      id: 'kiki',
      name: 'Kiki',
      tagline: 'Sky-Blue Smart Cloud Monster',
      body1: '#7DD3FC', body2: '#0284C7', stroke: '#075985',
      belly: '#E0F2FE', cheek: '#F472B6', accent: '#FDE047',
      bg1: '#E0F2FE', bg2: '#DDD6FE', ring: '#0284C7',
      feature: 'cloud-specs'
    },
    {
      id: 'zuzu',
      name: 'Zuzu',
      tagline: 'Berry-Purple Bouncy Monster',
      body1: '#C084FC', body2: '#7C3AED', stroke: '#4C1D95',
      belly: '#F3E8FF', cheek: '#FB7185', accent: '#2DD4BF',
      bg1: '#F5F3FF', bg2: '#FCE7F3', ring: '#7C3AED',
      feature: 'spring-horns'
    },
    {
      id: 'toto',
      name: 'Toto',
      tagline: 'Emerald Sprout Garden Monster',
      body1: '#4ADE80', body2: '#16A34A', stroke: '#14532D',
      belly: '#DCFCE7', cheek: '#FB923C', accent: '#FACC15',
      bg1: '#ECFDF5', bg2: '#FEF9C3', ring: '#16A34A',
      feature: 'garden-sprout'
    },
    {
      id: 'pipo',
      name: 'Pipo',
      tagline: 'Coral-Gold Adventure Monster',
      body1: '#FDA4AF', body2: '#F43F5E', stroke: '#9F1239',
      belly: '#FFE4E6', cheek: '#FACC15', accent: '#14B8A6',
      bg1: '#FFF1F2', bg2: '#FEF3C7', ring: '#E11D48',
      feature: 'triple-tuft'
    }
  ];

  let _selectedMonsterId = 'bubu';
  try {
    const saved = localStorage.getItem(MONSTER_STORAGE_KEY);
    if (saved && MYRO_MONSTER_ROSTER.some(m => m.id === saved)) _selectedMonsterId = saved;
  } catch (_e) {}

  function getSelectedMonsterId() {
    return _selectedMonsterId || 'bubu';
  }

  function getMonsterMeta(monsterId) {
    const id = String(monsterId || _selectedMonsterId || 'bubu').toLowerCase();
    return MYRO_MONSTER_ROSTER.find(m => m.id === id) || MYRO_MONSTER_ROSTER[0];
  }

  function getAuthHeadersForPrefs() {
    const h = { 'Content-Type': 'application/json' };
    try {
      const tok = localStorage.getItem('myro_student_token')
        || localStorage.getItem('myro_independent_token')
        || localStorage.getItem('myro_session_token')
        || localStorage.getItem('myro_teacher_token');
      if (tok) h['Authorization'] = 'Bearer ' + tok;
    } catch (_e) {}
    return h;
  }

  function applyMonsterAvatarToDOM() {
    try {
      const mId = getSelectedMonsterId();
      const gNum = Number(document.body?.dataset?.gradeNumber || 1);
      // Update every live monster avatar slot & sidebar profile avatar (for Grades 1–5!)
      document.querySelectorAll('[data-myro-monster-avatar]').forEach(el => {
        const sz = Number(el.getAttribute('data-monster-size') || 64);
        const mood = el.getAttribute('data-monster-mood') || 'happy';
        const g = Number(el.getAttribute('data-monster-grade') || gNum || 1);
        el.innerHTML = getMonsterAvatarSvg(mId, { size: sz, mood, gradeNum: g });
      });
      if (gNum >= 1 && gNum <= 5) {
        const sideAv = document.getElementById('sidebar-user-avatar');
        if (sideAv) {
          sideAv.className = 'w-9 h-9 rounded-full overflow-hidden flex items-center justify-center shadow-xs border-2 border-teal-400 bg-white cursor-pointer flex-shrink-0';
          sideAv.innerHTML = getMonsterAvatarSvg(mId, { size: 36, mood: 'happy', gradeNum: gNum });
          sideAv.setAttribute('data-monster-avatar-applied', mId);
          sideAv.setAttribute('title', `${getMonsterMeta(mId).name} — Click to change monster avatar`);
        }
      }
      document.querySelectorAll('[data-myro-monster-name]').forEach(el => {
        el.textContent = getMonsterMeta(mId).name;
      });
    } catch (_e) {}
  }

  function setSelectedMonsterId(nextId, { syncServer = true } = {}) {
    const found = MYRO_MONSTER_ROSTER.find(m => m.id === String(nextId || '').toLowerCase());
    if (!found) return _selectedMonsterId;
    _selectedMonsterId = found.id;
    try { localStorage.setItem(MONSTER_STORAGE_KEY, _selectedMonsterId); } catch (_e) {}
    applyMonsterAvatarToDOM();
    if (syncServer && typeof fetch === 'function') {
      fetch('/api/primary/preferences', {
        method: 'POST',
        headers: getAuthHeadersForPrefs(),
        credentials: 'include',
        body: JSON.stringify({ monsterAvatarId: _selectedMonsterId })
      }).catch(() => {});
    }
    return _selectedMonsterId;
  }

  async function syncMonsterAvatarFromServer() {
    if (typeof fetch !== 'function') return _selectedMonsterId;
    try {
      const res = await fetch('/api/primary/preferences', {
        method: 'GET',
        headers: getAuthHeadersForPrefs(),
        credentials: 'include'
      });
      if (!res.ok) return _selectedMonsterId;
      const data = await res.json();
      const srvId = data?.preferences?.monsterAvatarId;
      if (srvId && MYRO_MONSTER_ROSTER.some(m => m.id === srvId)) {
        setSelectedMonsterId(srvId, { syncServer: false });
      }
    } catch (_e) {}
    return _selectedMonsterId;
  }

  /**
   * Renders one of the 6 original playful Myro Monster Mascots in crisp vector artwork.
   * Adapts smoothly from 32px sidebar badge to 112px hero celebration mascot across 5 moods & Grades 1–5!
   */
  function getMonsterAvatarSvg(monsterId, opts) {
    const o = opts || {};
    const mon = getMonsterMeta(monsterId);
    const s = Number(o.size || 76);
    const g = Math.max(1, Math.min(5, Number(o.gradeNum || 1)));
    const m = String(o.mood || 'happy').toLowerCase();
    const bgId = uid('mon_bg');
    const bodyId = uid('mon_bd');

    // Top head feature unique to each monster silhouette
    let topFeature = '';
    if (mon.feature === 'star-antennae') {
      topFeature = `
        <path d="M29 24 C26 16, 22 13, 19 13" stroke="${mon.stroke}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M51 24 C54 16, 58 13, 61 13" stroke="${mon.stroke}" stroke-width="2.6" stroke-linecap="round"/>
        <polygon points="19,8 20.8,11.6 24.8,12 21.8,14.6 22.6,18.4 19,16.4 15.4,18.4 16.2,14.6 13.2,12 17.2,11.6" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
        <polygon points="61,8 62.8,11.6 66.8,12 63.8,14.6 64.6,18.4 61,16.4 57.4,18.4 58.2,14.6 55.2,12 59.2,11.6" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
      `;
    } else if (mon.feature === 'leaf-tufts') {
      topFeature = `
        <path d="M22 28 C14 21, 15 12, 24 15 C27 17, 28 22, 26 27 Z" fill="${mon.body1}" stroke="${mon.stroke}" stroke-width="2"/>
        <path d="M58 28 C66 21, 65 12, 56 15 C53 17, 52 22, 54 27 Z" fill="${mon.body1}" stroke="${mon.stroke}" stroke-width="2"/>
        <path d="M40 20 C35 10, 44 7, 48 14 C45 18, 42 20, 40 20 Z" fill="#22C55E" stroke="#15803D" stroke-width="1.8"/>
      `;
    } else if (mon.feature === 'cloud-specs') {
      topFeature = `
        <circle cx="28" cy="21" r="8" fill="${mon.body1}" stroke="${mon.stroke}" stroke-width="1.8"/>
        <circle cx="40" cy="17" r="9.5" fill="${mon.body1}" stroke="${mon.stroke}" stroke-width="1.8"/>
        <circle cx="52" cy="21" r="8" fill="${mon.body1}" stroke="${mon.stroke}" stroke-width="1.8"/>
      `;
    } else if (mon.feature === 'spring-horns') {
      topFeature = `
        <path d="M27 24 C22 18, 25 11, 31 12 C28 16, 29 20, 31 23 Z" fill="#FDE047" stroke="#A16207" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M53 24 C58 18, 55 11, 49 12 C52 16, 51 20, 49 23 Z" fill="#FDE047" stroke="#A16207" stroke-width="1.8" stroke-linejoin="round"/>
      `;
    } else if (mon.feature === 'garden-sprout') {
      topFeature = `
        <path d="M40 22 C40 16, 40 12, 40 10" stroke="#15803D" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M40 13 C33 7, 26 9, 27 15 C32 18, 37 16, 40 13 Z" fill="#86EFAC" stroke="#15803D" stroke-width="1.8"/>
        <path d="M40 12 C47 6, 54 8, 53 14 C48 17, 43 15, 40 12 Z" fill="#22C55E" stroke="#15803D" stroke-width="1.8"/>
      `;
    } else {
      topFeature = `
        <path d="M31 22 C28 12, 34 10, 37 18 C39 9, 44 9, 45 18 C49 11, 54 14, 50 23 Z" fill="#FACC15" stroke="${mon.stroke}" stroke-width="1.8" stroke-linejoin="round"/>
      `;
    }

    // Expressive big friendly monster eyes (5 moods)
    let eyes = `
      <circle cx="31" cy="39" r="6.8" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.8"/>
      <circle cx="49" cy="39" r="6.8" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.8"/>
      <circle cx="32.2" cy="39.5" r="3.6" fill="#0F172A"/>
      <circle cx="47.8" cy="39.5" r="3.6" fill="#0F172A"/>
      <circle cx="33.6" cy="37.8" r="1.4" fill="#FFFFFF"/>
      <circle cx="49.2" cy="37.8" r="1.4" fill="#FFFFFF"/>
    `;
    if (m === 'celebrate') {
      eyes = `
        <circle cx="31" cy="39" r="6.8" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.8"/>
        <circle cx="49" cy="39" r="6.8" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.8"/>
        <path d="M27.5 40 Q31 35 34.5 40" stroke="#0F172A" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M45.5 40 Q49 35 52.5 40" stroke="#0F172A" stroke-width="2.6" stroke-linecap="round"/>
      `;
    } else if (m === 'thinking') {
      eyes = `
        <circle cx="31" cy="39" r="6.8" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.8"/>
        <circle cx="49" cy="39" r="6.8" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.8"/>
        <circle cx="33" cy="37" r="3.4" fill="#0F172A"/>
        <circle cx="51" cy="37" r="3.4" fill="#0F172A"/>
        <circle cx="34.2" cy="35.6" r="1.2" fill="#FFFFFF"/>
        <circle cx="52.2" cy="35.6" r="1.2" fill="#FFFFFF"/>
      `;
    }

    // Playful monster mouth with cute single rounded tooth!
    let mouth = `
      <path d="M31 50 Q40 58 49 50" stroke="${mon.stroke}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M36 52.5 L37.5 55.8 L39.6 53.2 Z" fill="#FFFFFF" stroke="${mon.stroke}" stroke-width="1.1" stroke-linejoin="round"/>
    `;
    if (m === 'celebrate' || m === 'happy') {
      mouth = `
        <path d="M30 49.5 Q40 60 50 49.5 Z" fill="#9F1239" stroke="${mon.stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M35 50.2 L36.6 53.8 L38.6 50.4 Z" fill="#FFFFFF"/>
        <path d="M42 50.4 L43.6 53.6 L45.2 50.2 Z" fill="#FFFFFF"/>
        <ellipse cx="40" cy="56" rx="4.5" ry="2.2" fill="#FB7185"/>
      `;
    } else if (m === 'thinking') {
      mouth = `<path d="M34 52 Q40 50 46 52.5" stroke="${mon.stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
    } else if (m === 'encourage') {
      mouth = `<path d="M32 51 Q40 56.5 48 51" stroke="${mon.stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
    }

    // Grade-scaled or monster-specific playful accessories
    const glasses = (mon.feature === 'cloud-specs' || g >= 4)
      ? `<circle cx="31" cy="39" r="7.8" fill="#FFFFFF" fill-opacity="0.16" stroke="#0F3D56" stroke-width="1.9"/><circle cx="49" cy="39" r="7.8" fill="#FFFFFF" fill-opacity="0.16" stroke="#0F3D56" stroke-width="1.9"/><line x1="38.8" y1="39" x2="41.2" y2="39" stroke="#0F3D56" stroke-width="2"/>`
      : '';

    const chestBadge = g >= 4
      ? `<polygon points="40,61 42,65 46.5,65.5 43.2,68.4 44,72.5 40,70.4 36,72.5 36.8,68.4 33.5,65.5 38,65" fill="#FACC15" stroke="#B45309" stroke-width="1.1"/>`
      : `<ellipse cx="40" cy="67" rx="11" ry="6.5" fill="${mon.belly}" opacity="0.88"/><circle cx="40" cy="67" r="3" fill="${mon.accent}"/>`;

    const arms = m === 'celebrate'
      ? `<path d="M18 56 C10 49, 8 40, 12 35" stroke="${mon.body2}" stroke-width="6.5" stroke-linecap="round"/><path d="M62 56 C70 49, 72 40, 68 35" stroke="${mon.body2}" stroke-width="6.5" stroke-linecap="round"/>`
      : `<path d="M19 55 C13 57, 12 62, 15 65" stroke="${mon.body2}" stroke-width="6" stroke-linecap="round"/><path d="M61 55 C67 57, 68 62, 65 65" stroke="${mon.body2}" stroke-width="6" stroke-linecap="round"/>`;

    const sparkles = m === 'celebrate'
      ? `<polygon points="12,18 14,22 18,23 15,26 16,30 12,28 8,30 9,26 6,23 10,22" fill="#FACC15" stroke="#B45309" stroke-width="1"/><polygon points="69,17 71,21 75,22 72,25 73,29 69,27 65,29 66,25 63,22 67,21" fill="#38BDF8"/>`
      : (m === 'thinking'
        ? `<circle cx="67" cy="18" r="5.5" fill="#FEF08A" stroke="#D97706" stroke-width="1.5"/><text x="67" y="21" text-anchor="middle" font-size="8.5" font-weight="900" fill="#92400E">?</text>`
        : '');

    return `<svg width="${s}" height="${s}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${mon.name} the Myro Monster">
      <defs>
        <radialGradient id="${bgId}" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stop-color="${mon.bg1}"/>
          <stop offset="100%" stop-color="${mon.bg2}"/>
        </radialGradient>
        <linearGradient id="${bodyId}" x1="20" y1="20" x2="60" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${mon.body1}"/>
          <stop offset="100%" stop-color="${mon.body2}"/>
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="37" fill="url(#${bgId})" stroke="${mon.ring}" stroke-width="3"/>
      ${topFeature}
      ${arms}
      <!-- Plump Friendly Monster Body -->
      <path d="M18 52 C17 31, 26 21, 40 21 C54 21, 63 31, 62 52 C62 66, 54 74, 40 74 C26 74, 18 66, 18 52 Z" fill="url(#${bodyId})" stroke="${mon.stroke}" stroke-width="2.4"/>
      <!-- Soft Highlight & Playful Spots -->
      <path d="M25 32 C26 27, 30 25, 34 24.5" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.5"/>
      <circle cx="23.5" cy="46.5" r="3.2" fill="${mon.cheek}" opacity="0.45"/>
      <circle cx="56.5" cy="46.5" r="3.2" fill="${mon.cheek}" opacity="0.45"/>
      ${chestBadge}
      ${eyes}
      ${glasses}
      ${mouth}
      ${sparkles}
    </svg>`;
  }

  // Unified companion entrypoint — now renders the student's chosen Myro Monster Mascot!
  function getCompanionSvg(gradeNum, mood, size, monsterIdOverride) {
    return getMonsterAvatarSvg(monsterIdOverride || getSelectedMonsterId(), {
      gradeNum: gradeNum || 1,
      mood: mood || 'happy',
      size: size || 76
    });
  }

  /**
   * Opens the playful 6-Monster Avatar Picker modal for Student & Independent Learner accounts.
   * Saves selection immediately to localStorage + /api/primary/preferences!
   */
  function openMonsterAvatarPicker(gradeNum) {
    const old = document.getElementById('myro-monster-picker-modal');
    if (old) old.remove();
    const g = Math.max(1, Math.min(5, Number(gradeNum || document.body?.dataset?.gradeNumber || 1)));
    const curId = getSelectedMonsterId();

    const modal = document.createElement('div');
    modal.id = 'myro-monster-picker-modal';
    modal.setAttribute('data-monster-picker', '1');
    modal.className = 'fixed inset-0 z-[96] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto';
    modal.innerHTML = `
      <div class="w-full max-w-2xl rounded-3xl bg-white dark:bg-surface-900 border-4 border-teal-400 shadow-2xl p-6 sm:p-7 space-y-5 myro-stage-enter">
        <div class="flex items-center justify-between gap-3">
          <div>
            <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black uppercase tracking-wider">★ Myro Monster Friends</span>
            <h2 class="text-xl sm:text-2xl font-black text-surface-900 dark:text-white mt-1.5">Choose Your Learning Monster Avatar!</h2>
            <p class="text-xs sm:text-sm font-semibold text-surface-500">Pick your favourite friendly monster — it will appear on your profile and cheer you on!</p>
          </div>
          <button type="button" onclick="document.getElementById('myro-monster-picker-modal')?.remove()"
            class="px-3.5 py-2 rounded-xl bg-surface-100 hover:bg-surface-200 dark:bg-surface-800 text-surface-700 dark:text-surface-200 text-xs font-black">Close ✕</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          ${MYRO_MONSTER_ROSTER.map(mon => {
            const isSel = mon.id === curId;
            return `
              <button type="button" data-pick-monster="${mon.id}"
                onclick="MyroIllustrations.selectMonsterAndClose('${mon.id}')"
                class="p-4 rounded-2xl border-2 text-center flex flex-col items-center gap-2 transition hover:-translate-y-0.5 ${isSel ? 'border-teal-600 bg-teal-50/80 dark:bg-teal-950/50 ring-4 ring-teal-200 shadow-sm' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 hover:border-teal-400'}">
                <div class="transition-transform hover:scale-105">${getMonsterAvatarSvg(mon.id, { size: 78, mood: isSel ? 'celebrate' : 'happy', gradeNum: g })}</div>
                <div class="text-sm font-black text-surface-900 dark:text-white">${mon.name} ${isSel ? '✓' : ''}</div>
                <div class="text-[11px] font-semibold text-surface-500 leading-tight">${mon.tagline}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function selectMonsterAndClose(monsterId) {
    setSelectedMonsterId(monsterId, { syncServer: true });
    try { if (global.MyroSoundFX && typeof global.MyroSoundFX.playStar === 'function') global.MyroSoundFX.playStar(); } catch (_e) {}
    const m = document.getElementById('myro-monster-picker-modal');
    if (m) m.remove();
  }

  // ===========================================================================
  // 3B. ORIGINAL MULTI-SHAPE ILLUSTRATED BADGE ARTWORK ENGINE (Phase 3)
  // Renders distinct collectible shapes (shield, star-crest, hexagon, scalloped-seal, ribbon-medal)
  // with unique vibrant palettes & bespoke Kenyan learning center icons!
  // ===========================================================================
  function renderBadgeArtworkSvg(badge, size, unlockedOverride) {
    const s = Number(size || 88);
    const b = badge || {};
    const isUnlocked = unlockedOverride !== undefined ? Boolean(unlockedOverride) : (b.unlocked !== false);
    const rimId = uid('bdg_rim');
    const coreId = uid('bdg_core');

    const palettes = {
      amber:   { o1: '#FDE047', o2: '#D97706', i1: '#FFFBEB', i2: '#FEF08A', stroke: '#92400E', rib: '#F59E0B' },
      teal:    { o1: '#2DD4BF', o2: '#0F766E', i1: '#F0FDFA', i2: '#99F6E4', stroke: '#115E59', rib: '#0D9488' },
      sky:     { o1: '#38BDF8', o2: '#0284C7', i1: '#F0F9FF', i2: '#BAE6FD', stroke: '#075985', rib: '#0284C7' },
      emerald: { o1: '#4ADE80', o2: '#15803D', i1: '#ECFDF5', i2: '#BBF7D0', stroke: '#14532D', rib: '#16A34A' },
      purple:  { o1: '#C084FC', o2: '#7C3AED', i1: '#FAF5FF', i2: '#E9D5FF', stroke: '#4C1D95', rib: '#7C3AED' },
      coral:   { o1: '#FB7185', o2: '#E11D48', i1: '#FFF1F2', i2: '#FECDD3', stroke: '#9F1239', rib: '#F43F5E' },
      orange:  { o1: '#FB923C', o2: '#C2410C', i1: '#FFF7ED', i2: '#FED7AA', stroke: '#7C2D12', rib: '#EA580C' },
      indigo:  { o1: '#818CF8', o2: '#4338CA', i1: '#EEF2FF', i2: '#C7D2FE', stroke: '#312E81', rib: '#4F46E5' }
    };

    const catToPal = {
      maths: 'orange', english: 'purple', languages: 'teal', science: 'emerald',
      creative: 'coral', religious: 'amber', practical: 'emerald', humanities: 'sky', general: 'amber'
    };
    const palKey = b.palette || catToPal[String(b.category || '').toLowerCase()] || 'amber';
    const pal = isUnlocked
      ? (palettes[palKey] || palettes.amber)
      : { o1: '#CBD5E1', o2: '#94A3B8', i1: '#F8FAFC', i2: '#E2E8F0', stroke: '#64748B', rib: '#94A3B8' };

    const shape = b.shape || ({
      maths: 'hexagon', english: 'ribbon-medal', languages: 'scalloped-seal',
      science: 'shield', creative: 'star-crest', religious: 'scalloped-seal',
      practical: 'shield', humanities: 'hexagon', general: 'ribbon-medal'
    }[String(b.category || '').toLowerCase()] || 'ribbon-medal');

    // Pick joyful illustrated center artwork matching the badge theme!
    const tLow = String(b.title || '').toLowerCase();
    const artKey = b.artworkKey
      || (tLow.includes('mango') ? 'mango'
        : (tLow.includes('shape') ? 'triangle'
          : (tLow.includes('read') || tLow.includes('story') || tLow.includes('word') ? 'book'
            : (tLow.includes('kiswahili') ? 'sun'
              : (tLow.includes('animal') ? 'lion'
                : (tLow.includes('nature') || tLow.includes('green') || tLow.includes('agri') ? 'flower'
                  : (tLow.includes('scientist') ? 'water-drop'
                    : (tLow.includes('creative') ? 'drum'
                      : (tLow.includes('kenya') || tLow.includes('explorer') || tLow.includes('trail') ? 'compass'
                        : (tLow.includes('champion') || tLow.includes('golden') || tLow.includes('full marks') ? 'trophy'
                          : (tLow.includes('addition') || tLow.includes('calculator') || tLow.includes('number') ? 'coin'
                            : 'star')))))))))));

    let frameSvg = '';
    if (shape === 'shield') {
      frameSvg = `
        <path d="M66 10 L114 26 V64 C114 93, 92 114, 66 124 C40 114, 18 93, 18 64 V26 Z" fill="url(#${rimId})" stroke="${pal.stroke}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M66 20 L104 33 V63 C104 86, 86 104, 66 113 C46 104, 28 86, 28 63 V33 Z" fill="url(#${coreId})" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>
      `;
    } else if (shape === 'hexagon') {
      frameSvg = `
        <polygon points="66,8 116,37 116,95 66,124 16,95 16,37" fill="url(#${rimId})" stroke="${pal.stroke}" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="66,19 106,42 106,90 66,113 26,90 26,42" fill="url(#${coreId})" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>
      `;
    } else if (shape === 'star-crest') {
      frameSvg = `
        <polygon points="66,6 81,28 108,24 102,51 124,66 102,81 108,108 81,104 66,126 51,104 24,108 30,81 8,66 30,51 24,24 51,28" fill="url(#${rimId})" stroke="${pal.stroke}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="66" cy="66" r="39" fill="url(#${coreId})" stroke="#FFFFFF" stroke-width="3"/>
      `;
    } else if (shape === 'scalloped-seal') {
      frameSvg = `
        <circle cx="66" cy="66" r="54" fill="url(#${rimId})" stroke="${pal.stroke}" stroke-width="4"/>
        <circle cx="66" cy="66" r="46" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="6 5"/>
        <circle cx="66" cy="66" r="41" fill="url(#${coreId})" stroke="#FFFFFF" stroke-width="2.5"/>
      `;
    } else {
      // ribbon-medal
      frameSvg = `
        <polygon points="44,96 32,127 52,118 62,127 62,98" fill="${pal.rib}" stroke="${pal.stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="88,96 100,127 80,118 70,127 70,98" fill="${pal.rib}" stroke="${pal.stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="66" cy="58" r="50" fill="url(#${rimId})" stroke="${pal.stroke}" stroke-width="4"/>
        <circle cx="66" cy="58" r="41" fill="url(#${coreId})" stroke="#FFFFFF" stroke-width="3"/>
      `;
    }

    const innerSz = Math.round(s * 0.44);
    const topPct = shape === 'ribbon-medal' ? '22%' : '27%';
    const innerArt = getIllustrationSvg(artKey, innerSz);

    return `
      <div class="relative inline-flex items-center justify-center flex-shrink-0 ${isUnlocked ? '' : 'opacity-65 grayscale'}" style="width:${s}px;height:${s}px;" data-badge-art-shape="${shape}" data-badge-art-key="${artKey}">
        <svg width="${s}" height="${s}" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="${rimId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${pal.o1}"/>
              <stop offset="100%" stop-color="${pal.o2}"/>
            </linearGradient>
            <radialGradient id="${coreId}" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stop-color="${pal.i1}"/>
              <stop offset="100%" stop-color="${pal.i2}"/>
            </radialGradient>
          </defs>
          ${frameSvg}
        </svg>
        <div class="absolute flex items-center justify-center pointer-events-none" style="top:${topPct};">
          ${innerArt}
        </div>
      </div>
    `;
  }

  function getCompanionDialogue(gradeNum, context) {
    const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
    const lines = {
      sorting: g <= 2
        ? 'Drag each picture into the right basket! You can also tap a picture, then tap a basket.'
        : 'Drag each item into its matching group basket, then check your work!',
      matching: g <= 2
        ? 'Drag each picture on the left onto its matching partner on the right!'
        : 'Drag each illustrated card onto its matching pair to connect them!',
      'number-sequence': g <= 2
        ? 'Drag the right number into the ? box to finish the pattern!'
        : 'Drag or tap the missing number tile to complete the sequence.',
      'visual-counter': 'Drag or tap the right number of objects into the woven basket!',
      'word-builder': 'Drag or tap the letter tiles in order to build the word!',
      'picture-select': 'Look closely at each illustrated card and tap the best match!',
      retry: g <= 2
        ? "Nice try! Look closely at the clue — you've got this!"
        : "Almost there! Check the clue and give it another try.",
      celebrate: g <= 2
        ? 'Hooray! You did it! Ready for the next fun step?'
        : 'Great thinking! You nailed that one!',
      world: g <= 2
        ? 'Welcome! Pick any colourful destination on our map to begin your adventure!'
        : `Welcome back! Choose a Grade ${g} destination below to earn stars and master new topics.`
    };
    return lines[context] || (g <= 2 ? "Let's learn and explore together!" : "Take your time and think each step through!");
  }

  // ===========================================================================
  // 4. VISUAL LEARNING WORLD META & ILLUSTRATED DESTINATION SCENES
  // Turns subject hubs into inviting illustrated worlds (Fruit Market, Nature Garden, etc.)
  // ===========================================================================
  function getWorldMeta(subjectKey, gradeNum) {
    const sk = String(subjectKey || '').toLowerCase();
    const g = Math.max(1, Math.min(5, Number(gradeNum) || 1));
    if (sk.includes('math')) {
      return {
        worldName: g <= 2 ? 'Mango Fruit Market' : (g === 3 ? 'Savanna Number Market' : `Grade ${g} Maths Observatory`),
        subtitle: g <= 2 ? 'Count juicy mangoes, weigh market baskets & match everyday shapes!' : 'Explore visual maths stations, market shillings, patterns & multi-step challenges.',
        themeBg: g >= 4 ? 'from-[#0F3D56] via-[#126273] to-[#128F88]' : 'from-amber-100 via-orange-50 to-teal-50',
        pathColor: '#F59E0B',
        accentBadge: 'bg-amber-100 text-amber-900 border-amber-300',
        sceneType: 'market',
        landmarks: ['mango', 'basket-woven', 'bicycle-wheel', 'coin', 'clock', 'star']
      };
    }
    if (sk.includes('english')) {
      return {
        worldName: g <= 2 ? 'Storybook Treehouse' : `Grade ${g} Word & Story Village`,
        subtitle: g <= 2 ? 'Discover letters, phonics pictures & joyful Kenyan stories!' : 'Build vocabulary, grammar, comprehension and confident reading skills.',
        themeBg: g >= 4 ? 'from-indigo-800 via-purple-700 to-teal-700' : 'from-purple-100 via-pink-50 to-amber-50',
        pathColor: '#8B5CF6',
        accentBadge: 'bg-purple-100 text-purple-900 border-purple-300',
        sceneType: 'treehouse',
        landmarks: ['book', 'pencil', 'butterfly', 'flower', 'sun', 'star']
      };
    }
    if (sk.includes('kiswahili')) {
      return {
        worldName: g <= 2 ? 'Soko la Pwani (Swahili Coast)' : `Bahari ya Kiswahili — Gredi ${g}`,
        subtitle: 'Jifunze maneno mapya, maamkizi, wanyama na hadithi za Kiswahili!',
        themeBg: g >= 4 ? 'from-cyan-800 via-teal-700 to-emerald-700' : 'from-cyan-100 via-teal-50 to-amber-50',
        pathColor: '#0D9488',
        accentBadge: 'bg-teal-100 text-teal-900 border-teal-300',
        sceneType: 'coast',
        landmarks: ['sun', 'fish', 'mango', 'lion', 'drum', 'book']
      };
    }
    if (sk.includes('env') || sk.includes('science')) {
      return {
        worldName: g <= 3 ? 'Kenya Nature Garden' : `Grade ${g} Discovery Science Park`,
        subtitle: g <= 3 ? 'Explore living plants, Kenyan wildlife, weather & clean water!' : 'Investigate matter, energy, living organisms & environmental conservation.',
        themeBg: g >= 4 ? 'from-emerald-800 via-teal-700 to-cyan-700' : 'from-emerald-100 via-green-50 to-sky-50',
        pathColor: '#10B981',
        accentBadge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        sceneType: 'garden',
        landmarks: ['tree', 'lion', 'water-drop', 'flower', 'butterfly', 'sun']
      };
    }
    if (sk.includes('agri')) {
      return {
        worldName: 'Green Shamba Farm Garden',
        subtitle: 'Grow healthy crops, conserve fertile soil, care for animals & plan balanced meals!',
        themeBg: 'from-lime-700 via-emerald-700 to-teal-700',
        pathColor: '#65A30D',
        accentBadge: 'bg-lime-100 text-lime-900 border-lime-300',
        sceneType: 'garden',
        landmarks: ['maize', 'leaf', 'goat', 'water-jug', 'mango', 'sun']
      };
    }
    if (sk.includes('social')) {
      return {
        worldName: 'Kenya Heritage & Map Trail',
        subtitle: 'Journey across Kenyan counties, compass directions, landforms & civic life!',
        themeBg: 'from-sky-800 via-teal-700 to-amber-700',
        pathColor: '#0284C7',
        accentBadge: 'bg-sky-100 text-sky-900 border-sky-300',
        sceneType: 'heritage',
        landmarks: ['mountain', 'compass', 'house', 'tree', 'drum', 'sun']
      };
    }
    if (sk.includes('creative')) {
      return {
        worldName: 'Rainbow Art & Rhythm Studio',
        subtitle: 'Create patterns, Kenyan drums, songs, drawings and joyful craft!',
        themeBg: g >= 4 ? 'from-rose-700 via-fuchsia-700 to-amber-600' : 'from-rose-100 via-amber-50 to-purple-50',
        pathColor: '#EC4899',
        accentBadge: 'bg-pink-100 text-pink-900 border-pink-300',
        sceneType: 'studio',
        landmarks: ['drum', 'pencil', 'sparkles', 'flower', 'circle', 'star']
      };
    }
    return {
      worldName: 'Kindness & Community Garden',
      subtitle: 'Learn gratitude, respect, sharing, and caring for our community!',
      themeBg: g >= 4 ? 'from-amber-700 via-orange-700 to-teal-700' : 'from-amber-100 via-yellow-50 to-emerald-50',
      pathColor: '#F59E0B',
      accentBadge: 'bg-amber-100 text-amber-900 border-amber-300',
      sceneType: 'garden',
      landmarks: ['sun', 'flower', 'house', 'tree', 'star', 'book']
    };
  }

  function getWorldSceneSvg(subjectKey, gradeNum) {
    const meta = getWorldMeta(subjectKey, gradeNum);
    const sId = uid('wscene');
    if (meta.sceneType === 'market') {
      return `<svg viewBox="0 0 360 110" preserveAspectRatio="xMidYMid slice" class="w-full h-24 sm:h-28 rounded-2xl block" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs><linearGradient id="${sId}" x1="0" y1="0" x2="360" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FEF3C7"/><stop offset="60%" stop-color="#E0F2FE"/><stop offset="100%" stop-color="#D1FAE5"/></linearGradient></defs>
        <rect width="360" height="110" rx="18" fill="url(#${sId})"/>
        <circle cx="310" cy="28" r="16" fill="#FACC15"/>
        <path d="M0 86 Q95 62 190 80 T360 74 V110 H0 Z" fill="#86EFAC"/>
        <path d="M0 95 Q130 78 260 92 T360 88 V110 H0 Z" fill="#22C55E"/>
        <!-- Market Stall -->
        <rect x="34" y="48" width="96" height="44" rx="4" fill="#FEF9C3" stroke="#B45309" stroke-width="2.2"/>
        <path d="M26 48 L36 30 H128 L138 48 Z" fill="#EA580C" stroke="#9A3412" stroke-width="2"/>
        <path d="M48 30 L42 48 M70 30 L68 48 M94 30 L96 48 M116 30 L122 48" stroke="#FEF3C7" stroke-width="4"/>
        <!-- Baskets of Mangoes & Bananas -->
        <rect x="44" y="66" width="28" height="18" rx="5" fill="#D97706"/>
        <circle cx="52" cy="64" r="6" fill="#FB923C"/><circle cx="62" cy="64" r="6" fill="#FACC15"/>
        <rect x="82" y="66" width="34" height="18" rx="5" fill="#0D9488"/>
        <circle cx="92" cy="64" r="5.5" fill="#EF4444"/><circle cx="104" cy="64" r="5.5" fill="#22C55E"/>
        <!-- Acacia Tree & Rolling Road -->
        <rect x="234" y="54" width="7" height="32" fill="#78350F"/>
        <ellipse cx="238" cy="48" rx="34" ry="12" fill="#15803D"/>
        <path d="M134 92 Q205 84 285 96" stroke="#FDE68A" stroke-width="6" stroke-dasharray="10 6" stroke-linecap="round"/>
      </svg>`;
    }
    if (meta.sceneType === 'garden') {
      return `<svg viewBox="0 0 360 110" preserveAspectRatio="xMidYMid slice" class="w-full h-24 sm:h-28 rounded-2xl block" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs><linearGradient id="${sId}" x1="0" y1="0" x2="360" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#BAE6FD"/><stop offset="65%" stop-color="#ECFDF5"/><stop offset="100%" stop-color="#FEF9C3"/></linearGradient></defs>
        <rect width="360" height="110" rx="18" fill="url(#${sId})"/>
        <circle cx="54" cy="28" r="15" fill="#FACC15"/>
        <polygon points="150,82 208,22 266,82" fill="#0F766E" opacity="0.6"/>
        <polygon points="208,22 222,38 208,33 195,38" fill="#FFFFFF"/>
        <path d="M0 82 Q120 66 240 82 T360 76 V110 H0 Z" fill="#4ADE80"/>
        <rect x="64" y="54" width="8" height="32" fill="#78350F"/><ellipse cx="68" cy="46" rx="28" ry="14" fill="#16A34A"/>
        <circle cx="290" cy="70" r="8" fill="#FB7185"/><circle cx="290" cy="70" r="4" fill="#FACC15"/>
        <circle cx="316" cy="76" r="7" fill="#A78BFA"/><circle cx="316" cy="76" r="3.5" fill="#FEF08A"/>
        <ellipse cx="148" cy="96" rx="44" ry="8" fill="#38BDF8" opacity="0.75"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 360 110" preserveAspectRatio="xMidYMid slice" class="w-full h-24 sm:h-28 rounded-2xl block" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="${sId}" x1="0" y1="0" x2="360" y2="110" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#E0E7FF"/><stop offset="55%" stop-color="#CCFBF1"/><stop offset="100%" stop-color="#FEF3C7"/></linearGradient></defs>
      <rect width="360" height="110" rx="18" fill="url(#${sId})"/>
      <circle cx="305" cy="28" r="15" fill="#FACC15"/>
      <path d="M0 84 Q110 62 220 82 T360 74 V110 H0 Z" fill="#34D399"/>
      <rect x="46" y="42" width="58" height="44" rx="8" fill="#FFFFFF" stroke="#0F766E" stroke-width="2.4"/>
      <polygon points="38,44 75,20 112,44" fill="#0D9488" stroke="#115E59" stroke-width="2"/>
      <rect x="67" y="60" width="16" height="26" rx="3" fill="#F59E0B"/>
      <rect x="215" y="54" width="7" height="32" fill="#78350F"/><ellipse cx="218" cy="48" rx="30" ry="13" fill="#15803D"/>
      <path d="M110 92 Q195 78 295 94" stroke="#FEF9C3" stroke-width="6" stroke-dasharray="10 6" stroke-linecap="round"/>
    </svg>`;
  }

  function getDestinationLandmarkSvg(subjectKey, index, size) {
    const meta = getWorldMeta(subjectKey, 1);
    const kind = meta.landmarks[index % meta.landmarks.length] || 'star';
    return getIllustrationSvg(kind, size || 44);
  }

  const api = {
    MYRO_MONSTER_ROSTER,
    getIllustrationSvg,
    resolveVisualKindFromText,
    getMonsterAvatarSvg,
    getSelectedMonsterId,
    getMonsterMeta,
    setSelectedMonsterId,
    syncMonsterAvatarFromServer,
    applyMonsterAvatarToDOM,
    openMonsterAvatarPicker,
    selectMonsterAndClose,
    renderBadgeArtworkSvg,
    getCompanionSvg,
    getCompanionDialogue,
    getWorldMeta,
    getWorldSceneSvg,
    getDestinationLandmarkSvg
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MyroIllustrations = api;
})(typeof window !== 'undefined' ? window : globalThis);
