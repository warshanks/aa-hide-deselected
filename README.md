# Artificial Analysis: Hide Deselected Models

A Firefox/Zen extension that removes the faded-out "ghost" models from the scatter
charts on [artificialanalysis.ai](https://artificialanalysis.ai/). Only the models or
releases you've selected are drawn.

Besides the faded dots and labels, this removes the ghosts' tooltips and the "Other
Models" legend entry. The labels that remain get laid out again in the freed space.
Images saved with the chart's own download button are clean too.

The dotted Pareto line still means what the site says it means: the frontier across
*all* models. It now connects only the frontier models you've selected, so a selected
model that is off the line may be beaten by one you've hidden.

## Install in Zen

Permanent install (the extension isn't signed by Mozilla, so allow unsigned add-ons first):

1. Go to `about:config` and set `xpinstall.signatures.required` to `false`.
2. Go to `about:addons`, click the gear icon, choose **Install Add-on From File…**
   and pick `aa-hide-deselected.xpi`.
3. Reload any Artificial Analysis tabs that are already open.

To try it without changing that setting, open `about:debugging#/runtime/this-firefox`,
click **Load Temporary Add-on…** and pick `manifest.json`. A temporary add-on is
removed when Zen restarts.

To see the ghosts again, disable the extension in `about:addons` and reload the page.

## Development

    node --test test/                                              # unit tests
    zip -X aa-hide-deselected.xpi manifest.json hide-ghosts.js     # rebuild the .xpi

All the logic is in `hide-ghosts.js`. It runs in the page's own context at document
start and wraps React's `jsx` function, so it can drop unselected models from a scatter
chart's `items` before the chart renders. Hiding the faded SVG with CSS doesn't work:
the site fades selected models to the same 25% opacity while you hover another one.

If the ghosts come back after a site update, check that the chart component still takes
`items`, `getData` and `paretoAutoAddedIds`, and that `getData` still sets `muted`.
