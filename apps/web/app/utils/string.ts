export function capitalize(string: string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export const startCase = (str: string): string => {
  if (!str) return '';
  return str
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  '\'': '&#39;',
};

// A private-use character, which stands in for a link URL while `toHTML` formats the text:
const URL_MARK = String.fromCodePoint(0xE000);
const URL_MARK_PATTERN = new RegExp(`${URL_MARK}(\\d+)${URL_MARK}`, 'g');

/**
 * Turns CMS plain text into the HTML `v-html` renders: escapes `& < > " '`
 * first, then adds its own markup (`\n` to `<br />`, `[text](url)` to a link,
 * `**text**` to `<strong>`, `*text*` to `<em>`). HTML typed in the text shows
 * as text; only the markup created here is HTML.
 *
 * The text of a link is formatted, but its URL never is: a `*` in it stays as typed.
 *
 * Links are not filtered by protocol: a `javascript:` URL would stay a link.
 * Only pass text from trusted editors.
 */
export const toHTML = (string: string) =>
{
  const urls: string[] = [];

  return string
    // Escape first, so the markup added below is the only HTML:
    .replace(/[&<>"']/g, character => HTML_ESCAPES[character]!)
    // Line breaks:
    .replace(/\n/g, '<br />')
    // Links, with each URL set aside so the formatting below can't touch it:
    .replace(/\[(.*?)\]\((.*?)\)/g, (_, text: string, url: string) =>
    {
      urls.push(url);
      return `<a href="${URL_MARK}${urls.length - 1}${URL_MARK}">${text}</a>`;
    })
    // Bold:
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Italic:
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // The URLs back in:
    .replace(URL_MARK_PATTERN, (_, index: string) => urls[Number(index)] ?? '');
};

export const makeKey = (...parts: (string | number | undefined)[]) => {
  return parts
    .filter(part => part)
    .join('-')
    .toLowerCase();
};

export const isExternalUrl = (url: string) =>
{
  const value = url.trim();
  return (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('mailto:') ||
    value.startsWith('tel:')
  );
};
