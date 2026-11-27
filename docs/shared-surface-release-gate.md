# Shared surface release gate
Python-derived common renderer is the single UI source for Home, Learn, Deepen and My. Together uses the existing shared invitation page; Deep Learning Together remains unavailable. Never mark visual parity PASS on static CSS, DOM count or build READY alone.

Run on the exact candidate SHA: `npm run test:shared-surface:contract`, then `npm run test:shared-surface:mobile` with the actual candidate URL. The browser spec compares layout at 320/375px and produces screenshots. Inspect iPhone/Safari screenshots and verify actual node activation, resume, storage/XP/Churu, language, PWA update, and all required release safety gates. Any visual mismatch, crash, clipped control or data-loss defect blocks Production. No server-side deployment policy was modified.

For WebKit, set `MEOWDE_TEST_BROWSER=webkit` when running the same mobile gate; this still does not replace actual iPhone verification. Legacy browser selectors that depended on removed `.trail`, `.tabbar` and grid classes must be migrated before claiming the full historic browser suite passes.

The common component owns its spacing. Legacy Linux button/map styles explicitly exclude shared controls and paths; legacy Python practice padding excludes the shared overview. Compare the shell against one reference across every supported tab at each mobile width, while comparing subject body widths and map-node dimensions within each tab.
