/**
 * Open and close lifecycle of a modal dialog. Flags the site as having a modal open,
 * opens on mount, closes on `dismiss` or Escape, and calls `onClose` once the exit
 * transition of `target` has finished (or right away with reduced motion, which has
 * none). Bind `isOpen` as the `is-open` class.
 * While it is mounted the rest of the page is inert, so Tab stays inside the dialog.
 * Focus moves into the dialog on mount and, once it unmounts, returns to the element
 * that had it before.
 * @param options - The dialog's elements and callbacks.
 * @param options.root - The dialog, teleported into `#teleports`: it is the one element
 * that stays interactive.
 * @param options.target - The element whose own transitions mark the end of the exit,
 * not its descendants'.
 * @param options.initialFocus - The element that gets focus when the dialog opens.
 * @param options.canReturnFocus - Whether focus returns to the element that had it
 * before the dialog opened. Defaults to `true`; pass `false` when `onClose`'s owner
 * moves focus itself.
 * @param options.onClose - Called once when closing finishes: unmount the modal there.
 * @returns `isOpen`, `isClosing` and `dismiss`.
 */
export const useModal = (options: {
  root: Readonly<Ref<HTMLElement | null | undefined>>
  target: Readonly<Ref<HTMLElement | null | undefined>>
  initialFocus: MaybeRefOrGetter<HTMLElement | null | undefined>
  canReturnFocus?: boolean
  onClose: () => void
}) =>
{
  const siteState = useSiteState();
  const isOpen = ref(false);
  const isClosing = ref(false);
  let isUnmounted = false;
  let inertElements: Element[] = [];
  let opener: Element | null = null;

  const isolate = () =>
  {
    const teleports = document.getElementById('teleports');
    // Only the elements that weren't inert already, so the cleanup restores exactly them:
    inertElements = [
      ...document.body.children,
      ...(teleports?.children ?? []),
    ].filter(el =>
      el !== teleports &&
      el !== options.root.value &&
      !el.hasAttribute('inert')
    );
    inertElements.forEach(el => el.setAttribute('inert', ''));
  };

  const returnFocus = () =>
  {
    if (options.canReturnFocus === false) return;
    if (!(opener instanceof HTMLElement) || !opener.isConnected) return;
    opener.focus({ preventScroll: true });
  };

  const dismiss = async () =>
  {
    // Closes once, however many times it is dismissed while it exits:
    if (isClosing.value) return;

    isClosing.value = true;
    isOpen.value = false;
    siteState.isModalOpen.value = false;

    // The transition exists once the class is out of the DOM:
    await nextTick();
    if (options.target.value) await waitForTransitions(options.target.value);
    // A modal unmounted meanwhile (e.g. its owner left the page) must not close again:
    if (isUnmounted) return;
    options.onClose();
  };

  const onKeydown = (event: KeyboardEvent) =>
  {
    if (event.key !== 'Escape') return;
    dismiss();
  };

  siteState.isModalOpen.value = true;

  onMounted(async () =>
  {
    // Before focus moves into the dialog:
    opener = document.activeElement;
    document.addEventListener('keydown', onKeydown);
    isolate();
    toValue(options.initialFocus)?.focus({ preventScroll: true });
    await nextTick();
    await skipFrame();
    // Dismissed before the first frame:
    if (isClosing.value) return;
    isOpen.value = true;
  });

  onUnmounted(() =>
  {
    isUnmounted = true;
    document.removeEventListener('keydown', onKeydown);
    siteState.isModalOpen.value = false;
    // The opener can't take focus while it is inert:
    inertElements.forEach(el => el.removeAttribute('inert'));
    returnFocus();
  });


  return {
    isOpen,
    isClosing,
    dismiss,
  };
};
