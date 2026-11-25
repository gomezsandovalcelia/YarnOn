# Resource catalog

Research snapshot: 2026-11-04; Uiverse and Lapa Ninja added 2026-11-25. Provider documentation supports the descriptions below, not blanket claims of production quality. Check a selected item's source, license, framework support, and dependencies before use. Do not hardcode catalog counts or popularity rankings.

## Component and source libraries

| Resource | Best use | Access and cautions |
| --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com/docs) | A project's reusable controls, forms, navigation, and blocks | CLI, registry, official skill, and MCP. Source is copied into the project; underlying libraries remain dependencies. Inspect the chosen base and version. |
| [Watermelon UI](https://ui.watermelon.sh/llms.txt) | Source-backed page sections, dashboards, and broad exploration | Use the connected MCP's search, inspiration, composition, and component tools. An entry may not have installable source. Search metadata can differ from the retrieved item; inspect the item and registry. |
| [Cult UI](https://www.cult-ui.com/llms.txt) | Distinctive controls, animated blocks, and AI-input patterns | shadcn namespace `@cult-ui`, direct registry JSON, and Markdown docs. Inspect Motion and framework dependencies. |
| [Skiper UI](https://skiper-ui.com/docs/quick-start) | Deliberate scroll, text, and hero effects | Registry and demos; names such as `skiper40` are opaque. Free and Pro access differ. Inspect the source's exports rather than assuming the docs' import path matches installation. |
| [Tailark](https://tailark.com/) | Cohesive marketing blocks and pages | shadcn-oriented source; the site documents Radix and Base UI compatibility. Check the selected variant and terms rather than mixing them. |
| [shadcnblocks](https://www.shadcnblocks.com/) | Broad marketing and application blocks, including complete templates | Copy source or use documented CLI installation. Much of the collection is paid; check the specific item and template framework. |
| [Magic UI](https://magicui.design/docs/mcp) | Focused marketing animation and visual accents | Official MCP or the existing shadcn MCP with `@magicui`. Prefer the existing server when sufficient. |
| [React Bits](https://reactbits.dev/) | Creative animation, text effects, and backgrounds | Source variants include JavaScript or TypeScript, CSS or Tailwind. Inspect GPU cost, dependencies, semantics, and the selected license. |
| [21st](https://21st.dev/) | Comparing different authors' implementations of the same component or section | Live previews, source, and install commands. Quality, licenses, and dependencies are item-specific; it is not one consistent design system. |
| [AI Elements](https://ai-sdk.dev/elements) | AI chat, tool status, workflow, and related interface components | shadcn-based registry with AI SDK integration. Check SDK compatibility and implement real backend states rather than demo behavior. |
| [Uiverse](https://uiverse.io/elements) | Small standalone elements in plain CSS or Tailwind: buttons, cards, checkboxes, toggles, radios, inputs, forms, loaders, tooltips, notifications, and patterns | Community source, stated as MIT. The site may refuse automated fetches; inspect source in its official [Galaxy mirror](https://github.com/uiverse-io/galaxy). Authors vary, so check semantics, labels, focus, contrast, and reduced motion per element. Map hardcoded colors and sizes to project tokens, scope class names, and do not combine unrelated styles. Check the license file and keep the required notice and author credit. |

Do not search every library for every task. Start with the project and Watermelon, then use a focused alternative when the candidate lacks something concrete.

## Accessible interaction foundations

- [Base UI](https://base-ui.com/react/overview/quick-start): unstyled React components. Follow its composition, portal, and styling requirements for the installed version.
- [React Aria](https://react-spectrum.adobe.com/react-aria/index.html): accessible behavior, internationalization, adaptive interactions, and style-free components. Useful for complex controls when already in the project or deliberately selected.
- The project's existing Radix or shadcn foundation: prefer reuse to replacing tested interaction behavior for a visual difference.
- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/): reference interaction patterns and keyboard behavior. APG examples are not a substitute for product testing.

A CSS port does not carry the accessibility behavior of a React library with it.

## Reference sites: study, do not copy source

| Resource | What to study | Limitation |
| --- | --- | --- |
| [Mobbin](https://mobbin.com/) | Shipped screens, product patterns, and multi-step flows | Access depends on plan. Screenshots are reference material, not permission to redistribute product assets. |
| [Page Flows](https://pageflows.com/) | Recorded onboarding, checkout, search, subscription, and other flows | Study transitions and recovery, not only the first screen. Access may be paid. |
| [Curated](https://www.curated.design/) | Real websites and section-level art direction | Check the live page, responsive behavior, and context; some discovery features are paid. |
| [Lapa Ninja](https://www.lapa.ninja/) | Landing-page composition, section order, hero treatment, typography, and color | Gallery of third-party sites, not component source. Some filters, categories, and older versions require a subscription. The site may refuse automated fetches, and no reuse terms were verified: open the original live page and do not copy its code, images, or branding. |
| [Awwwards](https://www.awwwards.com/websites/) | Portfolio, campaign, and experiential art direction | Award selection is not proof of accessibility, conversion, or suitability for operational software. |
| [Material 3 Expressive](https://m3.material.io/blog/building-with-m3-expressive) | Hierarchy, emphasis, shape, motion, and adaptive composition | Platform-system guidance; translate the principle rather than importing its identity blindly. |
| [Apple design](https://developer.apple.com/design/) | Platform conventions, materials, typography, and native interaction | Native conventions are not automatically web conventions. |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) | Interaction details, loading, forms, focus, animation, and content | Practical review checklist, not a replacement for WCAG or user testing. |

For each reference, record the exact page or flow URL and what you intend to borrow. If access is blocked, say so and use public material; do not invent what happens behind the login.

## MCP and agent tools

Discover connected tools and read their schemas before calling them. Tool names below are provider capabilities, not a promise that every client exposes identical names.

| Tool | Purpose | Selection rule |
| --- | --- | --- |
| Watermelon MCP | Search source-backed UI and compose page candidates | Already available in the research session; use it before hand-writing a replacement block. Check for source availability. |
| [shadcn MCP](https://ui.shadcn.com/docs/mcp) | Search registries, inspect code and examples, obtain add commands | Already available in the research session. Use the project's configuration and actual working directory. |
| [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/) | Read design context, variables, components, screenshots, and code mappings | Use when a Figma artifact is the authority. Some capabilities write to Figma; keep work read-only unless changes are authorized. Check seat, plan, and client restrictions. |
| [Mobbin MCP](https://mobbin.com/mcp) | Search real screens, flows, and website sections | Optional. Docs describe OAuth and paid-plan access. It can also manage saved collections; avoid account writes unless requested. |
| [Motion AI Kit](https://motion.dev/docs/ai-kit) | Current Motion docs, examples, animation review, and editing | Optional when motion is substantial. Docs and best practices are free at the research date; premium examples and additional tools require Motion+. |
| [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp) | Inspect the rendered page, console, network, and performance | Already available in the research session. Use the connected browser and inspect actual results. |
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) or existing Playwright tests | Repeatable flow tests and browser automation | Alternative, not mandatory alongside DevTools. Its docs also point coding agents toward CLI plus skills. Use the project's existing test setup first. |

Do not install all of these. A component source tool and one browser tool usually cover a small UI task. Add Figma, Mobbin, or Motion access only when the work needs it and the user authorizes setup.

## Companion skills

Inspect upstream instructions and bundled scripts before installation. Popularity is a discovery signal, not evidence that a skill is safe or appropriate. Never load several opinionated visual-design skills as competing authorities.

- Installed `impeccable`: primary design direction, critique, refinement, accessibility, and responsive guidance in this environment. This skill supplies source selection and reuse.
- [Official shadcn skill](https://ui.shadcn.com/docs/skills): project-aware component APIs, base selection, CLI, registry authoring, and theming. Official documented installation is `npx skills add shadcn/ui`; run it only when authorized and choose the intended scope.
- [Vercel agent skills](https://github.com/vercel-labs/agent-skills): `web-design-guidelines` for UI review, React best practices for performance, and composition guidance. Inspect current skill names before selecting an install.
- [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design): an alternative source of visual-direction guidance, not an additional authority to stack on Impeccable.
- [Emil Kowalski's skills](https://github.com/emilkowalski/skills): focused design-engineering and animation guidance. Choose the relevant skill after reviewing its instructions.
- [Skills directory](https://skills.sh/): discovery only. Follow the link to the actual repository and read the current skill before recommending installation.

Do not add unverified "UI trend" skill packs just to increase the number of tools available. Prefer a small, comprehensible toolchain with explicit responsibilities.
