/**
 * Closes a popover or menu on Escape and, optionally, on a press outside it. The
 * listeners are on the document only while it is open, and are removed on unmount.
 * Closing returns focus to `trigger` when it was inside `panel`, as hiding the panel
 * would drop it.
 * @param isOpen - Whether it is open. Set to `false` when dismissed.
 * @param options - The elements and callbacks it works with.
 * @param options.panel - The popover or menu itself.
 * @param options.trigger - The element that opens it. A press on it is not outside, so
 * its own click can toggle.
 * @param options.canDismissOutside - Whether a press outside `panel` and `trigger` also
 * closes it. Defaults to `true`.
 * @param options.onDismiss - Called after it is closed this way.
 * @returns `dismiss`, to close it the same way from elsewhere (e.g. after a choice).
 */
export const useDismissable = (
  isOpen: Ref<boolean>,
  options: {
    panel: Readonly<Ref<HTMLElement | null | undefined>>
    trigger: Readonly<Ref<HTMLElement | null | undefined>>
    canDismissOutside?: boolean
    onDismiss?: () => void
  }
) =>
{
  const dismiss = () =>
  {
    if (options.panel.value?.contains(document.activeElement))
    {
      options.trigger.value?.focus({ preventScroll: true });
    }
    isOpen.value = false;
    options.onDismiss?.();
  };

  const onKeydown = (event: KeyboardEvent) =>
  {
    if (event.key === 'Escape') dismiss();
  };

  const onPointerDown = (event: PointerEvent) =>
  {
    if (!(event.target instanceof Node)) return;
    if (options.panel.value?.contains(event.target)) return;
    if (options.trigger.value?.contains(event.target)) return;
    dismiss();
  };

  const removeListeners = () =>
  {
    document.removeEventListener('keydown', onKeydown);
    document.removeEventListener('pointerdown', onPointerDown);
  };


  watch(isOpen, open =>
  {
    if (!import.meta.client) return;
    removeListeners();
    if (!open) return;
    document.addEventListener('keydown', onKeydown);
    if (options.canDismissOutside ?? true)
    {
      document.addEventListener('pointerdown', onPointerDown);
    }
  }, { immediate: true });

  onUnmounted(() =>
  {
    if (import.meta.client) removeListeners();
  });


  return { dismiss };
};
