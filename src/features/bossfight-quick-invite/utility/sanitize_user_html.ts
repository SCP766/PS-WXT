import DOMPurify from "dompurify";

const GAME_URL = "https://prisonstruggle.com/";

/**
 * A saved name is HTML copied from the game (colours, stars, image names).
 * Keeps how it looks, drops anything that could run code, and makes its URLs
 * absolute so images also load on the extension's own pages.
 */
export function sanitizeUserHtml(html: string, baseUrl = GAME_URL): string {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "a", "b", "br", "div", "em", "font", "i", "img", "s", "small", "span",
      "strong", "sub", "sup", "u",
    ],
    ALLOWED_ATTR: [
      "alt", "class", "color", "height", "href", "src", "style", "title",
      "width",
    ],
    ALLOW_DATA_ATTR: false,
  });
  const { body } = new DOMParser().parseFromString(clean, "text/html");

  for (const attribute of ["src", "href"]) {
    body.querySelectorAll(`[${attribute}]`).forEach((element) => {
      const value = element.getAttribute(attribute) ?? "";
      if (URL.canParse(value, baseUrl)) {
        element.setAttribute(attribute, new URL(value, baseUrl).href);
      } else {
        element.removeAttribute(attribute);
      }
    });
  }

  return body.innerHTML;
}
