export type ArtView = 'front' | 'back' | 'fabric';

export const REAL_PRODUCT_IMAGES: Record<string, Partial<Record<ArtView, string>>> = {
  'pleated-chino-stone': {
    front: '/images/pleated-chino-stone-front.png',
    back: '/images/pleated-chino-stone-back.png',
    fabric: '/images/pleated-chino-stone-fabric.jpg',
  },
  'court-sneaker-green': {
    front: '/images/court-sneaker-green-front.png',
  },
  'chelsea-boots-black': {
    front: '/images/chelsea-boots-black-front.png',
    back: '/images/chelsea-boots-black-back.png',
  },
  'tee-white': {
    front: '/images/tee-white-front.png',
    back: '/images/tee-white-back.png',
    fabric: '/images/tee-white-fabric.jpg',
  },
  'hoodie-cream': {
    front: '/images/hoodie-cream-front.png',
  },
  'linen-blazer-sage': {
    front: '/images/linen-blazer-sage-front.png',
  },
  'trench-coat-beige': {
    front: '/images/trench-coat-beige-front.png',
    back: '/images/trench-coat-beige-back.png',
  },
  'puffer-black': {
    front: '/images/puffer-black-front.png',
  },
  'denim-jacket-indigo': {
    front: '/images/denim-jacket-indigo-front.png',
    back: '/images/denim-jacket-indigo-back.png',
  },
  'cap-green': {
    front: '/images/cap-green-front.png',
  },
  'tote-tan': {
    front: '/images/tote-tan-front.png',
  },
  'zip-hoodie-charcoal': {
    front: '/images/zip-hoodie-charcoal-front.png',
  },
  'knit-runner': {
    front: '/images/knit-runner-front.png',
  },
  'derby-shoe-black': {
    front: '/images/derby-shoe-black-front.png',
  },
  'suede-loafer-taupe': {
    front: '/images/suede-loafer-taupe-front.png',
  },
  'beanie-charcoal': {
    front: '/images/beanie-charcoal-front.png',
  },
  'backpack-olive': {
    front: '/images/backpack-olive-front.png',
  },
  'doctor-bag-black': {
    front: '/images/doctor-bag-black-front.png',
  },
  'watch-steel-cream': {
    front: '/images/watch-steel-cream-front.png',
  },
  'oxford-shirt-sand': {
    front: '/images/oxford-shirt-sand-front.png',
  },
  'jeans-straight': {
    front: '/images/jeans-straight-front.png',
    back: '/images/jeans-straight-back.png',
    fabric: '/images/jeans-straight-fabric.jpg',
  },
  'scarf-grey': {
    front: '/images/scarf-grey-front.png',
  },
  'aviators-gold': {
    front: '/images/aviators-gold-front.png',
  },
  'merino-knit-olive': {
    front: '/images/merino-knit-olive-front.png',
    back: '/images/merino-knit-olive-back.png',
  },
  'mule-slip-olive': {
    front: '/images/mule-slip-olive-front.png',
    fabric: '/images/mule-slip-olive-fabric.jpg',
  },
  'canvas-low-cream': {
    front: '/images/canvas-low-cream-front.png',
    back: '/images/canvas-low-cream-back.png',
  },
  'bucket-hat-khaki': {
    front: '/images/bucket-hat-khaki-front.png',
    fabric: '/images/bucket-hat-khaki-fabric.jpg',
  },
  'cap-corduroy-cream': {
    front: '/images/cap-corduroy-cream-front.png',
  },
  'cap-black': {
    front: '/images/cap-black-front.png',
  },
  'cap-stone': {
    front: '/images/cap-stone-front.png',
  },
  'hobo-espresso': {
    front: '/images/hobo-espresso-front.png',
  },
  'duffel-sand': {
    front: '/images/duffel-sand-front.png',
  },
  'satchel-cognac': {
    front: '/images/satchel-cognac-front.png',
  },
  'bowler-burgundy': {
    front: '/images/bowler-burgundy-front.png',
  },
  'mini-backpack-taupe': {
    front: '/images/mini-backpack-taupe-front.png',
  },
  'belt-leather-black': {
    front: '/images/belt-leather-black-front.png',
  },
  'wallet-espresso': {
    front: '/images/wallet-espresso-front.png',
  },
};

export function resolveProductImage(
  slug: string,
  artType: string,
  primaryColor: string,
  accentColor: string,
  view: ArtView = 'front',
  withHanger = false,
  useRealPhoto = true
): string {
  if (useRealPhoto) {
    const real = REAL_PRODUCT_IMAGES[slug];
    if (real) {
      if (real[view]) return real[view]!;
      // If front exists and user clicks back/fabric where not provided, fall back to SVG for fabric/back
    }
  }
  return getProductArtUrl(artType, primaryColor, accentColor, view, withHanger);
}

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
}

export function getProductArtUrl(
  artType: string,
  primaryColor: string,
  accentColor: string,
  view: ArtView = 'front',
  withHanger = false
): string {
  const light = shadeColor(primaryColor, 14);
  const dark = shadeColor(primaryColor, -18);
  const stroke = primaryColor.toLowerCase() === '#1a1612' ? '#3A352F' : '#1A1612';
  const strokeOpacity = '0.28';

  if (view === 'fabric') {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 360">
        <defs>
          <pattern id="weave" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill="${primaryColor}"/>
            <path d="M0 3 H12 M0 9 H12" stroke="${dark}" stroke-width="1.4" opacity="0.4"/>
            <path d="M3 0 V12 M9 0 V12" stroke="${light}" stroke-width="1.2" opacity="0.35"/>
          </pattern>
          <radialGradient id="spot" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#1A1612" stop-opacity="0.22"/>
          </radialGradient>
        </defs>
        <rect width="320" height="360" rx="18" fill="url(#weave)"/>
        <rect width="320" height="360" rx="18" fill="url(#spot)"/>
        <circle cx="160" cy="180" r="88" fill="none" stroke="${accentColor}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>
        <text x="160" y="328" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" letter-spacing="3" fill="${stroke}" opacity="0.55">STUDIO TEXTILE MACRO</text>
      </svg>
    `;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
  }

  const hangerSvg = withHanger
    ? `
      <g>
        <path d="M160 12 C160 5, 169 5, 169 12 C169 17, 160 20, 160 26" fill="none" stroke="#8C7A65" stroke-width="3" stroke-linecap="round"/>
        <path d="M160 26 L94 60 C89 63, 91 69, 97 69 L223 69 C229 69, 231 63, 226 60 Z" fill="#C4A882" stroke="#8C7A65" stroke-width="1.5"/>
      </g>
    `
    : '';

  const yOff = withHanger ? 24 : 0;
  let body = '';

  switch (artType) {
    case 'tee':
      body = `
        <g transform="translate(0, ${yOff})">
          <path d="M118 46 L72 68 L52 114 L88 128 L98 98 L98 286 L222 286 L222 98 L232 128 L268 114 L248 68 L202 46 C188 58, 132 58, 118 46 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          ${
            view === 'front'
              ? `<path d="M124 47 C136 68, 184 68, 196 47" fill="none" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`
              : `<path d="M124 47 C140 54, 180 54, 196 47" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
                 <line x1="100" y1="92" x2="220" y2="92" stroke="${dark}" stroke-width="1" stroke-dasharray="3 3" opacity="0.45"/>`
          }
          <line x1="98" y1="274" x2="222" y2="274" stroke="${dark}" stroke-width="1.2" opacity="0.45"/>
        </g>
      `;
      break;

    case 'hoodie':
      body = `
        <g transform="translate(0, ${yOff})">
          <path d="M114 48 L70 72 L46 168 L76 178 L96 106 L96 286 L224 286 L224 106 L244 178 L274 168 L250 72 L206 48 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M116 48 C118 14, 202 14, 204 48 C192 66, 128 66, 116 48 Z" fill="${light}" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          ${
            view === 'front'
              ? `<path d="M112 204 L208 204 L216 254 L104 254 Z" fill="${dark}" opacity="0.18" stroke="${stroke}" stroke-opacity="0.22" stroke-width="1.5"/>`
              : `<path d="M130 52 C145 78, 175 78, 190 52" fill="${dark}" opacity="0.2"/>`
          }
          <rect x="96" y="270" width="128" height="16" rx="3" fill="${dark}" opacity="0.24"/>
        </g>
      `;
      break;

    case 'jeans':
    case 'trousers':
      body = `
        <g transform="translate(0, ${yOff})">
          <path d="M104 46 L216 46 L226 296 L176 296 L160 144 L144 296 L94 296 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          <rect x="104" y="46" width="112" height="18" fill="${dark}" opacity="0.25"/>
          <line x1="160" y1="64" x2="160" y2="112" stroke="${dark}" stroke-width="2" opacity="0.45"/>
          ${
            view === 'front'
              ? `<circle cx="160" cy="55" r="3.5" fill="#B6895B"/>
                 <path d="M106 72 C122 76, 130 88, 132 102 M214 72 C198 76, 190 88, 188 102" fill="none" stroke="${dark}" stroke-width="1.5" opacity="0.5"/>`
              : `<rect x="114" y="84" width="32" height="34" rx="3" fill="none" stroke="${dark}" stroke-width="1.5" opacity="0.5"/>
                 <rect x="174" y="84" width="32" height="34" rx="3" fill="none" stroke="${dark}" stroke-width="1.5" opacity="0.5"/>`
          }
        </g>
      `;
      break;

    case 'blazer':
    case 'trench':
    case 'jacket':
    case 'puffer':
      body = `
        <g transform="translate(0, ${yOff})">
          <path d="M116 44 L68 68 L44 176 L76 184 L96 106 L96 292 L224 292 L224 106 L244 184 L276 176 L252 68 L204 44 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          ${
            artType === 'puffer'
              ? `<line x1="98" y1="104" x2="222" y2="104" stroke="${dark}" stroke-width="2.5" opacity="0.45"/>
                 <line x1="98" y1="150" x2="222" y2="150" stroke="${dark}" stroke-width="2.5" opacity="0.45"/>
                 <line x1="98" y1="196" x2="222" y2="196" stroke="${dark}" stroke-width="2.5" opacity="0.45"/>
                 <line x1="98" y1="242" x2="222" y2="242" stroke="${dark}" stroke-width="2.5" opacity="0.45"/>`
              : `<path d="M132 44 L160 142 L188 44" fill="none" stroke="${dark}" stroke-width="2.2" opacity="0.55"/>`
          }
          <line x1="160" y1="130" x2="160" y2="290" stroke="${dark}" stroke-width="1.8" opacity="0.4"/>
          ${
            artType === 'trench'
              ? `<rect x="94" y="168" width="132" height="14" rx="3" fill="${accentColor}" opacity="0.85"/>`
              : `<circle cx="160" cy="158" r="4" fill="#1A1612" opacity="0.55"/>
                 <circle cx="160" cy="192" r="4" fill="#1A1612" opacity="0.55"/>`
          }
        </g>
      `;
      break;

    case 'kurta':
    case 'shirt':
    case 'sweater':
      body = `
        <g transform="translate(0, ${yOff})">
          <path d="M120 46 L72 70 L48 172 L78 180 L98 106 L98 294 L222 294 L222 106 L242 180 L272 172 L248 70 L200 46 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M134 46 C144 58, 176 58, 186 46" fill="none" stroke="${dark}" stroke-width="3"/>
          <line x1="160" y1="54" x2="160" y2="146" stroke="${dark}" stroke-width="2" opacity="0.45"/>
          <circle cx="160" cy="76" r="2.5" fill="${dark}" opacity="0.6"/>
          <circle cx="160" cy="102" r="2.5" fill="${dark}" opacity="0.6"/>
          <circle cx="160" cy="128" r="2.5" fill="${dark}" opacity="0.6"/>
        </g>
      `;
      break;

    case 'sneaker':
    case 'runner':
      body = `
        <g transform="translate(0, 18)">
          <path d="M44 218 C44 196, 58 168, 92 162 L134 126 C146 116, 168 122, 182 142 L248 168 C268 176, 278 194, 276 218 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M44 218 L276 218 C276 234, 266 242, 248 242 L68 242 C52 242, 44 234, 44 218 Z" fill="#EFE8D8" stroke="${stroke}" stroke-opacity="0.28" stroke-width="2"/>
          <path d="M236 164 L268 178 C272 184, 273 194, 272 204 L232 204 Z" fill="${accentColor}" opacity="0.92"/>
          <line x1="126" y1="148" x2="152" y2="158" stroke="${dark}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="116" y1="160" x2="142" y2="170" stroke="${dark}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="106" y1="172" x2="132" y2="182" stroke="${dark}" stroke-width="2.5" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 'boot':
      body = `
        <g transform="translate(0, 10)">
          <path d="M126 76 L218 76 L224 196 L262 212 C274 218, 276 238, 266 244 L106 244 L106 216 L124 186 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2" stroke-linejoin="round"/>
          <rect x="156" y="96" width="38" height="84" rx="14" fill="${accentColor}" opacity="0.7"/>
          <path d="M104 244 L270 244 L270 260 L196 260 L184 254 L152 254 L144 260 L104 260 Z" fill="#221E1A"/>
          <path d="M196 76 L196 58 L210 58 L210 76" fill="none" stroke="${stroke}" stroke-width="2.5"/>
        </g>
      `;
      break;

    case 'loafer':
      body = `
        <g transform="translate(0, 22)">
          <path d="M52 214 C52 188, 76 168, 120 162 C148 134, 198 134, 228 164 L268 186 C276 192, 276 214, 268 220 L52 220 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <rect x="134" y="150" width="52" height="18" rx="6" fill="${dark}" opacity="0.35"/>
          <path d="M50 220 L270 220 L270 234 L126 234 L112 228 L50 228 Z" fill="#2A241E"/>
        </g>
      `;
      break;

    case 'cap':
      body = `
        <g transform="translate(0, 12)">
          <path d="M72 192 C72 114, 124 88, 174 88 C222 88, 254 124, 254 188 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <path d="M40 194 C88 176, 166 178, 212 196 C172 212, 86 212, 40 194 Z" fill="${dark}" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <circle cx="168" cy="88" r="6" fill="${accentColor}"/>
          <path d="M168 88 C152 126, 148 158, 150 186" fill="none" stroke="${dark}" stroke-width="1.5" opacity="0.45"/>
        </g>
      `;
      break;

    case 'beanie':
      body = `
        <g transform="translate(0, 10)">
          <path d="M84 202 C84 112, 122 78, 160 78 C198 78, 236 112, 236 202 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <rect x="78" y="184" width="164" height="46" rx="14" fill="${dark}" opacity="0.88" stroke="${stroke}" stroke-opacity="0.3" stroke-width="1.5"/>
          <line x1="112" y1="186" x2="112" y2="228" stroke="${light}" stroke-width="1.5" opacity="0.25"/>
          <line x1="144" y1="186" x2="144" y2="228" stroke="${light}" stroke-width="1.5" opacity="0.25"/>
          <line x1="176" y1="186" x2="176" y2="228" stroke="${light}" stroke-width="1.5" opacity="0.25"/>
          <line x1="208" y1="186" x2="208" y2="228" stroke="${light}" stroke-width="1.5" opacity="0.25"/>
        </g>
      `;
      break;

    case 'bucket':
      body = `
        <g transform="translate(0, 12)">
          <path d="M104 106 L216 106 L228 182 L92 182 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <path d="M56 218 L92 182 L228 182 L264 218 C220 232, 100 232, 56 218 Z" fill="${dark}" opacity="0.9" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <line x1="94" y1="172" x2="226" y2="172" stroke="${dark}" stroke-width="2" opacity="0.45"/>
        </g>
      `;
      break;

    case 'tote':
    case 'hobo':
      body = `
        <g transform="translate(0, 10)">
          <path d="M118 118 C118 54, 202 54, 202 118" fill="none" stroke="${accentColor}" stroke-width="9" stroke-linecap="round"/>
          <path d="M78 118 L242 118 L228 286 C226 294, 218 298, 210 298 L110 298 C102 298, 94 294, 92 286 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <line x1="100" y1="144" x2="220" y2="144" stroke="${dark}" stroke-width="1.5" opacity="0.4"/>
        </g>
      `;
      break;

    case 'backpack':
      body = `
        <g transform="translate(0, 10)">
          <path d="M138 78 C138 56, 182 56, 182 78" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
          <rect x="86" y="78" width="148" height="206" rx="34" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <rect x="104" y="172" width="112" height="84" rx="16" fill="${dark}" opacity="0.22" stroke="${stroke}" stroke-opacity="0.25" stroke-width="1.5"/>
          <line x1="118" y1="194" x2="202" y2="194" stroke="#B6895B" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 'duffel':
    case 'bowler':
    case 'doctor':
    case 'satchel':
      body = `
        <g transform="translate(0, 16)">
          <path d="M114 134 C114 86, 206 86, 206 134" fill="none" stroke="${accentColor}" stroke-width="8" stroke-linecap="round"/>
          <rect x="58" y="132" width="204" height="132" rx="28" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <line x1="88" y1="132" x2="88" y2="264" stroke="${accentColor}" stroke-width="6" opacity="0.6"/>
          <line x1="232" y1="132" x2="232" y2="264" stroke="${accentColor}" stroke-width="6" opacity="0.6"/>
          <rect x="148" y="162" width="24" height="16" rx="4" fill="#D4A24C"/>
        </g>
      `;
      break;

    case 'belt':
      body = `
        <g transform="translate(0, 10)">
          <circle cx="160" cy="176" r="78" fill="none" stroke="${primaryColor}" stroke-width="24"/>
          <circle cx="160" cy="176" r="78" fill="none" stroke="${dark}" stroke-width="2" opacity="0.4"/>
          <rect x="140" y="84" width="40" height="28" rx="5" fill="none" stroke="#D4A24C" stroke-width="6"/>
          <line x1="160" y1="84" x2="160" y2="112" stroke="#D4A24C" stroke-width="4"/>
        </g>
      `;
      break;

    case 'wallet':
      body = `
        <g transform="translate(0, 12)">
          <rect x="74" y="114" width="172" height="126" rx="14" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <rect x="82" y="122" width="156" height="110" rx="10" fill="none" stroke="${light}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.45"/>
          <line x1="160" y1="114" x2="160" y2="240" stroke="${dark}" stroke-width="2" opacity="0.45"/>
        </g>
      `;
      break;

    case 'aviators':
      body = `
        <g transform="translate(0, 18)">
          <path d="M58 148 C58 128, 128 128, 138 146 C144 186, 124 210, 94 210 C68 210, 58 184, 58 148 Z" fill="${accentColor}" fill-opacity="0.72" stroke="${primaryColor}" stroke-width="5"/>
          <path d="M182 146 C192 128, 262 128, 262 148 C262 184, 252 210, 226 210 C196 210, 176 186, 182 146 Z" fill="${accentColor}" fill-opacity="0.72" stroke="${primaryColor}" stroke-width="5"/>
          <path d="M132 138 L188 138" stroke="${primaryColor}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M140 152 C152 146, 168 146, 180 152" fill="none" stroke="${primaryColor}" stroke-width="3.5" stroke-linecap="round"/>
        </g>
      `;
      break;

    case 'watch':
      body = `
        <g transform="translate(0, 0)">
          <rect x="136" y="48" width="48" height="86" rx="8" fill="${accentColor}" stroke="${stroke}" stroke-opacity="0.3" stroke-width="1.5"/>
          <rect x="136" y="226" width="48" height="86" rx="8" fill="${accentColor}" stroke="${stroke}" stroke-opacity="0.3" stroke-width="1.5"/>
          <circle cx="160" cy="180" r="54" fill="#C9C2B6" stroke="#8C8272" stroke-width="4"/>
          <circle cx="160" cy="180" r="46" fill="${primaryColor}" stroke="#1A1612" stroke-width="1.5"/>
          <line x1="160" y1="180" x2="160" y2="148" stroke="#1A1612" stroke-width="3" stroke-linecap="round"/>
          <line x1="160" y1="180" x2="184" y2="192" stroke="#1A1612" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="160" cy="180" r="3.5" fill="#B3261E"/>
        </g>
      `;
      break;

    case 'scarf':
      body = `
        <g transform="translate(0, 10)">
          <path d="M104 68 C104 54, 216 54, 216 68 L216 146 L186 146 L186 276 L134 276 L134 146 L104 146 Z" fill="url(#grad)" stroke="${stroke}" stroke-opacity="${strokeOpacity}" stroke-width="2"/>
          <path d="M100 108 C126 124, 194 124, 220 108" fill="none" stroke="${dark}" stroke-width="3" opacity="0.45"/>
          <line x1="142" y1="276" x2="142" y2="296" stroke="${dark}" stroke-width="2.5"/>
          <line x1="154" y1="276" x2="154" y2="296" stroke="${dark}" stroke-width="2.5"/>
          <line x1="166" y1="276" x2="166" y2="296" stroke="${dark}" stroke-width="2.5"/>
          <line x1="178" y1="276" x2="178" y2="296" stroke="${dark}" stroke-width="2.5"/>
        </g>
      `;
      break;

    default:
      body = `<rect x="88" y="88" width="144" height="184" rx="22" fill="url(#grad)" />`;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 340">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${light}"/>
          <stop offset="55%" stop-color="${primaryColor}"/>
          <stop offset="100%" stop-color="${dark}"/>
        </linearGradient>
      </defs>
      ${hangerSvg}
      ${body}
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}
