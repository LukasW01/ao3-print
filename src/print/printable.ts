export interface Printable {
  title: string;
  html: string;
}

const escapeHtml = (text: string): string => {
  return text.replace(/[&<>"']/g, (char: string) => `&#${char.charCodeAt(0)};`);
};

export const toPrintable = (html: string): Printable => {
  const dom = new DOMParser().parseFromString(html, "text/html");

  dom
    .querySelectorAll(
      "script, noscript, iframe, frame, object, embed, base, link, meta",
    )
    .forEach((el) => el.remove());
  dom.querySelectorAll("*").forEach((el: Element): void => {
    Array.from(el.attributes).forEach((attribute: Attr): void => {
      if (
        /^on/i.test(attribute.name) ||
        /^\s*(javascript|vbscript):/i.test(attribute.value)
      ) {
        el.removeAttribute(attribute.name);
      }
    });
  });

  const styles = Array.from(
    dom.head.querySelectorAll("style"),
    (style: HTMLStyleElement) => style.outerHTML,
  ).join("");

  return { title: escapeHtml(dom.title), html: styles + dom.body.innerHTML };
};
