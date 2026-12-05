const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';
const INDEX_ATTRIBUTE = 'data-split-copy-index';
const FOCUS_CLASS = 'is-focus-visible';


/**
 * Keyboard support for the reveal components, which render their content twice: a
 * `hidden` copy, visually hidden, which is the real one for screen readers and keyboard
 * users, and a `split` copy, which SplitText splits and animates and is `aria-hidden`.
 * It is not `inert`, so a mouse can click the links in it.
 *
 * The design, so that nothing is focusable inside `aria-hidden` and no element is a tab
 * stop twice:
 * - Every focusable element of the split copy gets `tabindex="-1"`: it is clickable but
 *   not reachable by keyboard. The hidden copy keeps the real tab stops.
 * - On mount, each of them is also stamped with its index in document order, which is
 *   the index of its twin in the hidden copy. The stamp, not the position, is what links
 *   them afterwards, because SplitText clones a link that wraps onto another line
 *   (attributes included), so the split copy can end up with more elements.
 * - When a focusable element of the hidden copy gets focus by keyboard
 *   (`:focus-visible`), its twins in the split copy get the `is-focus-visible` class,
 *   which the component styles with `fx.focus-ring`, and lose it on blur. The sighted
 *   keyboard user sees the ring on the text they see.
 *
 * The slot content is rendered twice, so it must be plain markup (text, inline elements,
 * links), not stateful components: each copy would have its own state. Browser APIs
 * are only touched once mounted, and the listeners are removed on unmount.
 * @param options - The two copies of the content.
 * @param options.hidden - The visually hidden copy.
 * @param options.split - The copy SplitText splits.
 * @returns `removeTabStops`, to call again after SplitText splits (it keeps the
 * elements, and clones attributes, but this makes sure of it).
 */
export const useSplitCopy = (options: {
  hidden: Readonly<Ref<HTMLElement | null | undefined>>
  split: Readonly<Ref<HTMLElement | null | undefined>>
}) =>
{
  // The refs are already empty when unmounted, so the element is kept to unlisten from it:
  let listened: HTMLElement | undefined;

  const removeTabStops = () =>
  {
    options.split.value?.querySelectorAll<HTMLElement>(FOCUSABLE)
      .forEach(element => element.setAttribute('tabindex', '-1'));
  };

  const clearFocus = () =>
  {
    options.split.value?.querySelectorAll(`.${FOCUS_CLASS}`)
      .forEach(element => element.classList.remove(FOCUS_CLASS));
  };

  const onFocusIn = (event: FocusEvent) =>
  {
    if (!options.hidden.value || !options.split.value) return;
    if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;

    const index = Array.from(options.hidden.value.querySelectorAll(FOCUSABLE))
      .indexOf(event.target);
    if (index < 0) return;
    options.split.value.querySelectorAll(`[${INDEX_ATTRIBUTE}="${index}"]`)
      .forEach(element => element.classList.add(FOCUS_CLASS));
  };


  onMounted(() =>
  {
    // `focusin` and `focusout` bubble, so the hidden copy listens for all its elements:
    listened = options.hidden.value ?? undefined;
    listened?.addEventListener('focusin', onFocusIn);
    listened?.addEventListener('focusout', clearFocus);
    // Before any split, both copies have the same focusable elements in the same order:
    options.split.value?.querySelectorAll(FOCUSABLE)
      .forEach((element, index) => element.setAttribute(INDEX_ATTRIBUTE, String(index)));
    removeTabStops();
  });
  onUnmounted(() =>
  {
    listened?.removeEventListener('focusin', onFocusIn);
    listened?.removeEventListener('focusout', clearFocus);
  });


  return { removeTabStops };
};
