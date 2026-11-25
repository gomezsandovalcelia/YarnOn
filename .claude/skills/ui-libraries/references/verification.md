# Verify the integrated UI

Run checks against the target application, not only the library demo. Scale coverage to the change, and report untested requirements explicitly.

## Behavior

- Exercise the primary task with realistic content. Click the CTA, submit the form, change the filter, open and close the dialog, or complete the relevant flow.
- Check pending, empty, no-match, success, error, and recovery states where applicable. Preserve user input after failures.
- Test back navigation, deep links, and refresh when the feature depends on them.
- Check client and server rendering boundaries, hydration warnings, console errors, and failed network requests.
- For a port, compare its behavior with the source demo. Document intentional differences and missing capabilities.
- Confirm that every visible control works or is clearly disabled with an understandable reason.

## Accessibility

Use [WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/) as the standards reference and [APG](https://www.w3.org/WAI/ARIA/apg/) for widget interaction patterns. These bullets are a focused checklist, not a complete conformance audit.

- Use native elements and accessible names. Do not make a `div` act as a button when a button works.
- Traverse the full flow by keyboard. Check visible, unobscured focus, expected key behavior, focus order, Escape where appropriate, and focus restoration after overlays.
- Check labels, descriptions, error associations, required states, and restrained live announcements. Add a screen-reader smoke test for changed complex interactions when possible; report when not performed.
- Check text contrast of at least 4.5:1 for ordinary text and 3:1 for qualifying large text. Check applicable non-text UI contrast requirements of 3:1. Account for exemptions and real backgrounds rather than comparing token values in isolation.
- WCAG 2.2 AA target size is 24 by 24 CSS pixels or compliant spacing, with defined exceptions. Prefer larger touch targets, commonly around 44 by 44, when practical. Do not mislabel 44 pixels as the AA minimum.
- Check text resize at 200% and reflow at a 320 CSS-pixel viewport. Data tables and other genuinely two-dimensional content have specific exceptions; provide a usable overflow strategy.
- Test reduced motion. Disable nonessential movement without hiding content or breaking state changes.
- Check high-contrast or forced-colors behavior for important controls where supported. Color alone must not identify status or selection.
- Run the project's automated accessibility checks if available. Automated results do not replace keyboard and assistive-technology checks.

## Responsive and visual review

Use at least a narrow mobile view and a wide desktop view, for example 390 and 1440 CSS pixels, plus a relevant intermediate width for layout changes. Add the 320-pixel reflow check separately. Check all supported themes; do not create a dark theme just to satisfy this checklist if the product does not support one.

Test long headings, large numbers, missing images, empty data, translated text, and user-generated content. Use real content as soon as available. Check touch interactions and at least the browsers required by the project. Desktop viewport emulation alone does not prove mobile-browser behavior.

Review the whole page and important detail states. Look for clipped focus rings, sticky elements covering content, inconsistent spacing, text over images, excessive line length, and horizontal overflow. For design fidelity, compare the integrated result with the approved direction, not every incidental detail in a library demo.

When using [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots):

- Keep the browser, OS, fonts, data, and rendering environment stable.
- Wait for fonts and relevant content. Freeze or control nondeterministic data and animation.
- Capture open menus, errors, dialogs, and empty states as needed, not only the initial viewport.
- Review new baselines manually. Do not update screenshots blindly to turn a failure green.

## Performance and dependencies

Inspect what the selected block adds to the application:

- Client JavaScript, hydration scope, duplicate UI foundations, and duplicate icon or animation packages.
- Image sizes, dimensions, responsive sources, font loading, and layout shifts.
- Animation rendering cost, long tasks, event handlers, and unnecessary continuous loops.
- Network requests or third-party assets copied from the demo.
- Behavior on a slower device or a relevant CPU/network profile when the change is substantial.

Run the project's build, type checks, and tests. Use browser performance traces for changes involving heavy motion, large data views, or new client dependencies. Report the conditions and actual observations; do not claim field performance from a local screenshot or one Lighthouse score. Use the project's performance budget and current official metric definitions rather than invented thresholds.

## Handoff

State:

1. Components and patterns reused, with source links and license/access notes.
2. Adaptations and any intentional differences from the demo.
3. Added dependencies or framework boundaries, if any.
4. Exact checks performed and outcomes.
5. What remains untested, blocked, or incomplete.

If the app cannot run, distinguish source review from runtime verification. Do not describe it as verified or production-ready.
