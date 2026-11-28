/** First focusable element on every page. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="type-label fixed top-3 left-3 z-(--z-skip) -translate-y-24 bg-gold px-4 py-3 text-obsidian transition-transform duration-(--duration-micro) focus-visible:translate-y-0"
    >
      Skip to content
    </a>
  );
}
