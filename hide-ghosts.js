// Runs in Artificial Analysis's own page context ("world": "MAIN") at document_start,
// so the hook below is in place before React loads.
(() => {
  'use strict';

  // Every scatter chart on the site is one component that takes `items` plus a
  // `getData` that turns a model into a point. Models you haven't selected arrive in
  // two ways, and both are drawn at 25% opacity:
  //   - backdrop models, whose point has `muted: true`
  //   - models on the Pareto frontier, listed in `paretoAutoAddedIds`
  // Removing them here, rather than hiding the faded SVG, means the site never lays
  // out their labels or shows their tooltips. It also can't confuse them with selected
  // models, which the site fades to the same 25% while you hover another one.
  function withoutGhosts(props) {
    if (!props || !('paretoAutoAddedIds' in props)) return props;
    if (!Array.isArray(props.items) || typeof props.getData !== 'function') return props;
    let items;
    try {
      items = props.items.filter((item) => {
        const point = props.getData(item);
        return !point.muted && !props.paretoAutoAddedIds?.has(point.id);
      });
    } catch {
      return props; // The site changed; better the normal chart than a broken one.
    }
    return items.length === props.items.length ? props : { ...props, items };
  }

  // React's runtime is bundled privately, but it publishes its element factory with a
  // plain `exports.jsx = fn`. An inherited setter sees that assignment and wraps it.
  function hookJsx(proto) {
    Object.defineProperty(proto, 'jsx', {
      configurable: true,
      enumerable: false,
      get: () => undefined,
      set(value) {
        const wrapped =
          typeof value === 'function' ? (type, props, key) => value(type, withoutGhosts(props), key) : value;
        Object.defineProperty(this, 'jsx', {
          value: wrapped,
          configurable: true,
          enumerable: true,
          writable: true,
        });
      },
    });
  }

  if (typeof document === 'undefined') {
    module.exports = { withoutGhosts, hookJsx }; // loaded by the Node tests
    return;
  }

  hookJsx(Object.prototype);
})();
