import { convert } from 'html2figma/convert';

// Dipakai oleh capture.mjs lewat page.evaluate().
window.__h2fConvert = (el, opts) => convert(el, opts);
