# Research record

Reviewed on 2026-11-04, with Uiverse and Lapa Ninja added on 2026-11-25. This is a curated implementation reference, not an exhaustive market survey or a measured ranking. Provider claims describe advertised capabilities; they do not establish that every component is accessible, secure, fast, or appropriately licensed for a particular project.

## Design and standards

| Source | Evidence used |
| --- | --- |
| [NN/g: State of UX 2026](https://www.nngroup.com/articles/state-of-ux-2026/) | Published January 16, 2026. Differentiation beyond standardized UI, AI fatigue, user control, transparency, and failure support. |
| [Material: Start building with M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive) | Published May 13, 2025. Selective emphasis through type, shape, color roles, and motion. Platform-specific research, not a universal web conversion claim. |
| [Apple design](https://developer.apple.com/design/) | Official platform design resources and Liquid Glass direction. The queried new-design-gallery route returned this general design page. |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) | Keyboard, focus, inputs, loading, hit targets, motion, and detailed UI behavior. |
| [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) | Accessibility criteria, including contrast, reflow, focus, and target sizing. |
| [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) | Widget semantics, keyboard behavior, names, and examples. |

## Components and implementation

| Source | Evidence used |
| --- | --- |
| [shadcn registry](https://ui.shadcn.com/docs/registry) | Source distribution can support multiple frameworks; it is not limited to React. |
| [shadcn CLI](https://ui.shadcn.com/docs/cli) | Current configuration, framework and base options, and command discovery. |
| [shadcn MCP](https://ui.shadcn.com/docs/mcp) | Registry configuration, authentication, and agent discovery workflow. |
| [shadcn skills](https://ui.shadcn.com/docs/skills) | Official project-aware skill and documented install command. |
| [Watermelon machine-readable docs](https://ui.watermelon.sh/llms.txt) | Source-backed components, blocks, dashboards, and developer entry points. |
| [Cult machine-readable docs](https://www.cult-ui.com/llms.txt) | Registry URLs, built-in CLI namespace, MCP configuration distinction, Markdown docs, and dependencies. |
| [Skiper quick start](https://skiper-ui.com/docs/quick-start) | Free and Pro installation, numeric item names, and license-key authentication. |
| [Magic UI MCP](https://magicui.design/docs/mcp) | Official MCP and reuse through the shadcn registry. |
| [Tailark](https://tailark.com/) | Marketing blocks and stated Radix/Base UI compatibility. |
| [shadcnblocks](https://www.shadcnblocks.com/) | Blocks, templates, installation options, and premium collection. |
| [React Bits](https://reactbits.dev/) | Animated source components with language and styling variants. |
| [21st](https://21st.dev/) | Multi-author source, previews, templates, and install commands. |
| [Uiverse elements](https://uiverse.io/elements) and [Galaxy mirror](https://github.com/uiverse-io/galaxy) | Added 2026-11-25. The site returned 403 to direct fetching; evidence is the Galaxy README and search excerpts: CSS or Tailwind elements, category folders, MIT statement, and attribution requested but described as optional. The LICENSE text, individual elements, and other export formats were not checked. |
| [AI Elements](https://ai-sdk.dev/elements) | shadcn-based AI components and AI SDK integration. |
| [Base UI quick start](https://base-ui.com/react/overview/quick-start) | Unstyled React components and composition/setup requirements. |
| [React Aria](https://react-spectrum.adobe.com/react-aria/index.html) | Accessible behavior, internationalization, style-free composition, and examples. |
| [Astro islands](https://docs.astro.build/en/concepts/islands/) | Static HTML with selective client hydration; basis for preserving the user's native-Astro preference. |
| [Motion docs](https://motion.dev/docs) | React and vanilla JavaScript APIs. |

## References and agent tools

| Source | Evidence used |
| --- | --- |
| [Mobbin](https://mobbin.com/) | Real product screens and flows. |
| [Mobbin MCP](https://mobbin.com/mcp) | Search capabilities, OAuth, plan access, and collection writes. Not configured or exercised locally. |
| [Page Flows](https://pageflows.com/) | Recorded flows and annotations. |
| [Curated](https://www.curated.design/) | Website and section inspiration, with paid filtering options. |
| [Lapa Ninja](https://www.lapa.ninja/) | Added 2026-11-25. The site returned 403 to direct fetching; evidence is search excerpts only: landing-page gallery with subscription access to some filters, categories, and older versions. Terms of reuse were not verified. |
| [Awwwards](https://www.awwwards.com/websites/) | Current curated examples of experiential and marketing web design. No claim that the listed sites passed a usability audit. |
| [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/) | Design context, component mappings, and read/write capability distinctions. Not configured or exercised locally. |
| [Motion AI Kit](https://motion.dev/docs/ai-kit) | Official skill/MCP, current docs, premium examples, and free/paid distinction. Not configured or exercised locally. |
| [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp) | Browser inspection and performance capabilities. Article published September 23, 2025, with a newer documentation pointer. |
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) | Browser automation and its CLI-plus-skills alternative for coding agents. |
| [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) | Screenshot assertions and environment-dependent baselines. |
| [Vercel agent skills](https://github.com/vercel-labs/agent-skills) | Official React, composition, and web-interface review guidance. |
| [Anthropic frontend-design source](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md) | Subject-specific visual direction. Inspected as an alternative to the installed design skill. |
| [Emil Kowalski skills](https://github.com/emilkowalski/skills) | Upstream design-engineering and animation skill collection. |
| [Skills directory](https://skills.sh/) | Discovery of companion skills; rankings and install counts are not retained as quality claims. |

The installed Impeccable skill and Pi skill-authoring documentation were also read locally. The updated skill uses progressive disclosure rather than loading the entire catalog and all design guidance on every request.

## What was exercised

Live calls to the connected tools returned:

- Watermelon `search` for pricing blocks: `pricing-1` and `pricing-2`.
- Watermelon `get_inspiration` for a dashboard: three source-backed dashboard candidates.
- Watermelon `get_component` for `pricing-1`: preview URL, registry URL, install command, source, and props.
- shadcn `get_add_command_for_items` for `@shadcn/button`: `npx shadcn@latest add @shadcn/button`.
- The documented Cult registry `curl` recipe: valid JSON containing named registry items.
- Direct retrieval of Watermelon's `pricing-1` registry: source containing `Pricing1`, package dependencies `lucide-react` and `react-icons`, and registry dependencies `badge`, `button`, and `utils`.

The Watermelon search and component responses disagreed on dependency summaries. The recipes therefore instruct the agent to inspect item source and registry dependencies before installation. This is a concrete reason not to trust discovery metadata as the final installation contract.

No library was installed into a sample application, no paid account was connected, and no third-party component's runtime quality was certified. The Astro snippet is illustrative. The research used fetched text and tool responses, not a visual audit of every linked website.

The fetch service returned errors for the requested web.dev Core Web Vitals pages and Apple's materials detail page. This update does not claim to have verified those pages and does not derive numeric performance budgets from them. The official Apple design index was used for the narrower platform-direction claim.

## Refresh the selected sources, not the whole internet

Before adopting a component:

1. Open its current official docs and item source.
2. Check its license, dependency versions, framework support, and actual exported API.
3. Discover current MCP tool schemas or CLI help. Do not assume tools in this snapshot are installed.
4. Check plan and authentication requirements before recommending paid or account-linked tools.
5. Record the source and verification date in the task's existing notes when the decision needs provenance.

When maintaining this skill, update changed entries and remove stale recommendations. Keep the main workflow short. Add a new library only when it fills a distinct need, has inspectable source or clearly documented reference value, and has enough evidence to explain its trade-offs.
