/**
 * Why: `toHTML` turns CMS plain text into the markup `v-html` renders (escaping first,
 * formatting link text but never link URLs) and `isExternalUrl` picks the link component,
 * so both hold logic that breaks silently.
 *
 * Left out on purpose: `capitalize`, which is a one-liner over string methods.
 */
import { describe, expect, it } from 'vitest';
import { isExternalUrl, toHTML } from '~/utils/string';


describe('toHTML', () =>
{
  it('turns line breaks into <br />', () =>
  {
    expect(toHTML('one\ntwo')).toBe('one<br />two');
  });

  it('turns markdown links into anchors', () =>
  {
    expect(toHTML('see [the docs](https://example.com/docs)'))
      .toBe('see <a href="https://example.com/docs">the docs</a>');
  });

  it('turns **text** into strong and *text* into em', () =>
  {
    expect(toHTML('**bold** and *italic*')).toBe('<strong>bold</strong> and <em>italic</em>');
  });

  it('formats the text of a link', () =>
  {
    expect(toHTML('[**read** more](/more)')).toBe('<a href="/more"><strong>read</strong> more</a>');
  });

  it('never formats the URL of a link', () =>
  {
    expect(toHTML('[a](/x*y*)')).toBe('<a href="/x*y*">a</a>');
    expect(toHTML('[a](/x**y**) and *b* [c](/z*)')).toBe('<a href="/x**y**">a</a> and <em>b</em> <a href="/z*">c</a>');
  });

  it('leaves plain text untouched', () =>
  {
    expect(toHTML('Just words.')).toBe('Just words.');
  });

  it('escapes `& < > " \'` so typed HTML shows as text', () =>
  {
    expect(toHTML('<script>alert("x")</script>'))
      .toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(toHTML('Tom & Jerry\'s')).toBe('Tom &amp; Jerry&#39;s');
    expect(toHTML('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('escapes the text of links and formatting but keeps its own markup', () =>
  {
    expect(toHTML('**<b>bold</b>**\n*a & b*')).toBe('<strong>&lt;b&gt;bold&lt;/b&gt;</strong><br /><em>a &amp; b</em>');
    expect(toHTML('[<i>docs</i>](/a?x=1&y=2)')).toBe('<a href="/a?x=1&amp;y=2">&lt;i&gt;docs&lt;/i&gt;</a>');
  });

  it('keeps a quote in a link URL from closing the href', () =>
  {
    expect(toHTML('[x](/a" onclick="alert)')).toBe('<a href="/a&quot; onclick=&quot;alert">x</a>');
  });
});


describe('isExternalUrl', () =>
{
  it('is true for http, https, mailto and tel links', () =>
  {
    expect(isExternalUrl('http://example.com')).toBe(true);
    expect(isExternalUrl('https://example.com/page')).toBe(true);
    expect(isExternalUrl('mailto:hello@example.com')).toBe(true);
    expect(isExternalUrl('tel:+34123456789')).toBe(true);
  });

  it('is false for paths, anchors and protocol-relative links', () =>
  {
    expect(isExternalUrl('/about')).toBe(false);
    expect(isExternalUrl('#contact')).toBe(false);
    expect(isExternalUrl('//example.com')).toBe(false);
  });

  it('ignores the whitespace around the link', () =>
  {
    expect(isExternalUrl('  https://example.com  ')).toBe(true);
  });

  it.todo('covers `startCase` and `makeKey` (utils/string.ts) if they gain rules');
});
