/**
 * Page content for the home page.
 * @returns {{title:string, eyebrow:string, intro:string, galleryHref:string, galleryLabel:string, themesEyebrow:string, themesHeading:string, themesIntro:string, themes:Array<{title:string, text:string}>, archiveEyebrow:string, archiveHeading:string, archiveText:string}} plain content values. Never throws.
 */
export function getContent() {
  return {
    title: 'A quiet sanctuary for seasonal blooms.',
    eyebrow: 'Botanical Monograph',
    intro: 'Petale is an unhurried digital space celebrating botanical form, delicate stems, and the quiet rhythm of the seasons.',
    galleryHref: 'gallery.html',
    galleryLabel: 'Flower gallery',
    themesEyebrow: 'Curated Themes',
    themesHeading: 'Three quiet studies in botanical form.',
    themesIntro: 'Each collection observes stems in their natural poise\u2014honoring subtle shifts in color, line, and seasonal rhythm.',
    themes: [
      { title: 'Seasonal Studies', text: 'Fleeting blooms documented at their peak, from early spring hellebores to late-autumn seed heads.' },
      { title: 'Form & Color', text: 'An exploration of natural geometry, muted terracotta tones, and quiet sage foliage.' },
      { title: 'Quiet Stems', text: 'Single-stem compositions arranged with generous breathing room and unhurried balance.' }
    ],
    archiveEyebrow: 'The Archive',
    archiveHeading: 'Step into the Flower Gallery.',
    archiveText: 'Browse our complete index of botanical illustrations, seasonal notes, and stem studies at your own pace.'
  };
}

/**
 * Checks that a link target is a relative internal path.
 * @param {string} href non-empty relative path such as 'gallery.html'; no scheme, no leading '//'.
 * @returns {string} the same href when valid.
 * @throws {TypeError} when href is not a string.
 * @throws {Error} when href is empty or external (has a scheme or starts with '//').
 */
export function validateInternalHref(href) {
  if (typeof href !== 'string') throw new TypeError('href must be a string');
  const h = href.trim();
  if (h === '' || h.startsWith('//') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(h)) {
    throw new Error('href must be an internal relative path');
  }
  return h;
}
