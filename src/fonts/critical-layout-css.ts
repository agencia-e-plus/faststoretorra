/**
 * CSS do 1º paint: precisa ir no `<head>` (WebFonts). O bundle Tailwind chega
 * tarde e o spacer/hero colapsavam — CLS ~1.0 no Lighthouse mobile.
 */
export const CRITICAL_LAYOUT_CSS = `
[data-header-spacer]{display:block;height:168px}
@media (min-width:768px){[data-header-spacer]{height:248px}}
@media (min-width:1220px){[data-header-spacer]{height:182px}}
[data-section]{margin-top:var(--section-mt-mobile,0px);margin-bottom:var(--section-mb-mobile,0px)}
@media (min-width:1220px){[data-section]{margin-top:var(--section-mt-desktop,0px);margin-bottom:var(--section-mb-desktop,0px)}}
[data-banner-slider]{width:100%;aspect-ratio:570/650}
@media (min-width:768px){[data-banner-slider]{aspect-ratio:1920/550}}
[data-banner-slider="1920x350 | 570x650"]{aspect-ratio:570/650}
@media (min-width:768px){[data-banner-slider="1920x350 | 570x650"]{aspect-ratio:1920/350}}
[data-banner-slider="1920x350 | 720x750"]{aspect-ratio:720/750}
@media (min-width:768px){[data-banner-slider="1920x350 | 720x750"]{aspect-ratio:1920/350}}
[data-benefits]{min-height:79px}
`.trim();
