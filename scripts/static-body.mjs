// Turns a page rendered by React into plain, light HTML for the pre-rendered
// file: headings, paragraphs, lists, tables and links, in page order.
//
// Why not ship React's own markup? The page is replaced on mount, not hydrated,
// so the full markup would add weight on 3G for nothing. framer-motion also
// starts most of it at opacity 0. And a form that is visible before its script
// loads submits natively, which would put a visitor's answers in the address.
// So forms, buttons and fields never reach this output.
//
// The input is always React's own output (well-formed, text already escaped),
// which is why a small tokeniser is enough and no HTML parser is needed.

const VOID = new Set(["img", "br", "hr", "input", "meta", "link", "source", "wbr", "track", "area", "col"]);
const SKIP = new Set([
  "script", "style", "noscript", "template", "svg", "form", "input", "select", "textarea",
  "button", "iframe", "video", "audio", "canvas", "nav", "footer", "title", "dialog",
]);
const INLINE = new Set(["strong", "b", "em", "i", "sup", "sub"]);
const FLATTEN = new Set(["span", "small", "label", "time", "abbr", "cite", "q", "u", "mark", "br", "img", "wbr"]);
const HEADING = /^h[1-6]$/;
const LEAF = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p", "th", "td", "dt", "dd", "caption", "figcaption"]);
const STRUCT = new Set(["ul", "ol", "li", "table", "thead", "tbody", "tr", "dl", "blockquote"]);

const CLASSES = {
  h1: "text-[2rem] sm:text-[2.5rem] font-extrabold font-heading leading-[1.1] text-text-primary mb-5",
  h2: "text-[1.55rem] font-extrabold font-heading text-text-primary mt-12 mb-4 leading-tight",
  h3: "text-[1.2rem] font-bold font-heading text-text-primary mt-9 mb-3 leading-tight",
  p: "text-[1.05rem] leading-[1.85] text-text-secondary font-body mb-6",
  ul: "list-disc pl-6 mb-6 space-y-2 text-[1.05rem] leading-[1.7] text-text-secondary font-body marker:text-primary",
  ol: "list-decimal pl-6 mb-6 space-y-2 text-[1.05rem] leading-[1.7] text-text-secondary font-body marker:text-primary",
  a: "font-bold text-primary",
};
const open = (tag, attrs = "") =>
  `<${tag}${attrs}${CLASSES[tag] ? ` class="${CLASSES[tag]}"` : ""}>`;

const tagName = (token) => token.match(/^<\/?([a-zA-Z0-9-]+)/)[1].toLowerCase();
// `hidden` is not on this list: a closed accordion's answer is still the page's
// text. Use aria-hidden or data-no-prerender for decoration and phone mockups.
const isDecoration = (token) => /\s(aria-hidden="true"|data-no-prerender)/.test(token);
const visibleText = (html) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

// An accordion's button is the heading of what it opens. Every other button is
// a control, and is dropped.
const unwrapAccordions = (html) =>
  html.replace(/<button\s([^>]*)>([\s\S]*?)<\/button>/g, (button, attrs, inner) => {
    if (!attrs.includes("aria-expanded=") || attrs.includes("aria-haspopup=")) return "";
    return /<h[1-6][\s>]/.test(inner) ? `<div>${inner}</div>` : `<h3>${inner}</h3>`;
  });

/** React's rendered page -> the light HTML for its <main>, without a wrapper. */
export function pageToStaticHtml(rendered) {
  const main = rendered.match(/<main[\s>][\s\S]*<\/main>/)?.[0] ?? rendered;
  const tokens = unwrapAccordions(main.replace(/<!--[\s\S]*?-->/g, "")).match(/<[^>]+>|[^<]+/g) || [];

  const out = [];
  const seen = new Set();
  const structs = [];
  let buffer = "";
  let leaf = null; // the heading, paragraph or cell being filled
  let cardLink = null; // a link around whole blocks, such as a card
  let skipDepth = 0;
  let crossedTag = false; // a tag has gone by since the last text

  const flush = () => {
    let html = buffer.replace(/<(a|strong|b|em|i|sup|sub)(?: [^>]*)?>\s*<\/\1>/g, "").replace(/\s+/g, " ").trim();
    buffer = "";
    const text = visibleText(html);
    if (!text) return;
    // The phone and desktop copies of a sentence are both in the markup.
    if (text.length > 40) {
      if (seen.has(text)) return;
      seen.add(text);
    }
    // Link a card by its heading, or by its first line if it has none.
    if (cardLink && !cardLink.used && (!cardLink.hasHeading || HEADING.test(leaf))) {
      html = `${open("a", ` href="${cardLink.href}"`)}${html}</a>`;
      cardLink.used = true;
    }
    const tag = leaf === "figcaption" ? "p" : leaf || (structs.at(-1) === "li" ? null : "p");
    out.push(tag ? `${open(tag)}${html}</${tag}>` : `${html} `);
  };

  tokens.forEach((token, index) => {
    if (!token.startsWith("<")) {
      if (skipDepth) return;
      // Neighbouring elements are often spaced by CSS, which is gone here.
      if (crossedTag && /[\p{L}\p{N}.!?)]$/u.test(visibleText(buffer).slice(-1)) && !/\s$/.test(buffer) && /^[\p{L}\p{N}(]/u.test(token)) {
        buffer += " ";
      }
      buffer += token;
      if (token.trim()) crossedTag = false;
      return;
    }

    const closing = token.startsWith("</");
    const tag = tagName(token);
    const isVoid = VOID.has(tag) || token.endsWith("/>");

    if (skipDepth) {
      if (!isVoid) skipDepth += closing ? -1 : 1;
      return;
    }
    if (!closing && (SKIP.has(tag) || isDecoration(token))) {
      if (!isVoid) skipDepth = 1;
      crossedTag = true;
      return;
    }

    if (INLINE.has(tag)) {
      buffer += closing ? `</${tag}>` : `<${tag}>`;
    } else if (FLATTEN.has(tag)) {
      if (tag === "br") buffer += " ";
      crossedTag = true;
    } else if (tag === "a") {
      crossedTag = true;
      if (closing) {
        if (cardLink) {
          flush();
          cardLink = null;
        } else buffer += "</a>";
        return;
      }
      const href = token.match(/\shref="([^"]*)"/)?.[1] || "";
      const inside = tokens
        .slice(index + 1, tokens.indexOf("</a>", index))
        .filter((t) => t.startsWith("<") && !t.startsWith("</"))
        .map(tagName);
      if (inside.some((t) => LEAF.has(t) || STRUCT.has(t) || t === "div")) {
        flush();
        cardLink = { href, used: !href, hasHeading: inside.some((t) => HEADING.test(t)) };
      } else {
        if (/[\p{L}\p{N}.!?)>]$/u.test(buffer)) buffer += " ";
        buffer += open("a", ` href="${href}"`);
      }
    } else if (LEAF.has(tag)) {
      flush();
      leaf = closing ? null : tag;
      crossedTag = false;
    } else if (STRUCT.has(tag)) {
      flush();
      if (closing) structs.pop();
      else structs.push(tag);
      out.push(closing ? `</${tag}>` : open(tag));
      crossedTag = false;
    } else if (leaf) {
      buffer += " ";
    } else {
      // div, section, article, main...: a break between blocks.
      flush();
      crossedTag = false;
    }
  });
  flush();

  // Drop wrappers whose whole content was skipped (a list of icons, say).
  let html = out.join("");
  for (let previous = ""; previous !== html; ) {
    previous = html;
    html = html.replace(/<(ul|ol|li|table|thead|tbody|tr|dl|blockquote)(?: class="[^"]*")?>\s*<\/\1>/g, "");
  }
  return html;
}

/** Point internal links at the trailing-slash URL the server serves directly. */
export function withCanonicalLinks(html, routes) {
  return html.replace(/href="\/([^"#?]*)([#?][^"]*)?"/g, (match, path, rest = "") => {
    const route = path.replace(/\/+$/, "");
    return route && routes.has(route) ? `href="/${route}/${rest}"` : match;
  });
}
