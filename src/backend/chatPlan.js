/** Price and apply the same draft the card displays, including edits made
    since the message arrived. The canvas bridge can change between calls. */
export function chatPlan(bridge, message, plan, uploads, ask) {
  return {
    plan,
    rowsFor: (refs) => bridge.current.rowsFor(message, plan, uploads, refs),
    apply: (choice, keep, go, refs, auto) =>
      bridge.current.apply(
        message,
        plan,
        uploads,
        choice,
        keep,
        go,
        refs,
        ask,
        auto,
      ),
  };
}
