# Choose a design direction

## Start with the page's job

Use the mode names from the installed Impeccable skill when it is available:

| Mode | Visitor's success | Design priority |
| --- | --- | --- |
| Persuade | Decide whether to buy, join, or contact | Clear proposition, credible proof, objections, and a primary action |
| Operate | Complete a task accurately | Predictable controls, useful density, clear state, and recovery |
| Read | Understand and find information | Structure, readable type, navigation, and examples |
| Experience | Engage with the work itself | Art direction and content, with controls that stay usable |

A product can contain all four modes. An accounting product's landing page is not its transaction editor.

## What current sources support

These are design directions to evaluate, not a forecast or a requirement to look fashionable. The linked sources have different authority: standards define requirements; platform guidance describes a system; galleries provide examples, not usability evidence.

### Expressive hierarchy, used selectively

[Material 3 Expressive](https://m3.material.io/blog/building-with-m3-expressive) uses emphasized type, shape, color roles, and spring motion to guide attention. Its guidance reserves the strongest combinations for one or two important moments.

Apply this by making a meaningful action or result unmistakable. Do not import Material's entire visual identity into an unrelated web app, or apply a promotional animation to every row of a work queue. Google's reported research results are about its studied designs, not proof that any expressive redesign improves usability.

### Product-specific identity instead of generated defaults

[NN/g's State of UX 2026](https://www.nngroup.com/articles/state-of-ux-2026/) argues that standardized UI alone provides less differentiation and that thoughtful behavior, context, and trust matter more.

Make the interface specific through real vocabulary, information architecture, useful examples, and original or licensed imagery. A serif heading is an option, not a cure. Inter is not a defect. Avoid fabricated logos, testimonials, metrics, and customer counts.

### Material and depth with a purpose

[Apple's design resources](https://developer.apple.com/design/) document a platform direction that includes Liquid Glass. That establishes a platform reference, not a rule for web dashboards.

Use translucency only when it communicates layering and remains legible over actual content. Test contrast, reduced-transparency alternatives where relevant, and rendering cost. Opaque surfaces are often the better choice for dense data. Avoid using blur and glow to make an ordinary form look current.

### Motion that explains cause and effect

[Motion](https://motion.dev/docs) supports animation across React and vanilla JavaScript. [Vercel's guidelines](https://vercel.com/design/guidelines) emphasize interaction details and reduced-motion support.

Use motion to connect a trigger to its result, preserve spatial context, or confirm feedback. Keep repeated actions responsive and animations interruptible. Prefer transforms and opacity where appropriate; inspect actual rendering cost rather than assuming every CSS animation is cheap. Do not scroll-jack, hide essential content until an animation completes, or require hover to discover an action.

### AI actions with visible state and user control

NN/g identifies transparency, control, consistency, and failure support as central to AI trust. [AI Elements](https://ai-sdk.dev/elements) supplies reusable UI for AI applications, but does not define your product's safety model.

When AI is part of the task, show what is pending, running, completed, failed, or awaiting permission. Provide cancellation, retry, editing, and confirmation where appropriate. Distinguish generated content from verified records. Display citations only when they exist. Avoid fabricated reasoning traces and do not replace efficient forms with chat because chat looks modern.

### Agent-readable systems, not prompt-only aesthetics

The [shadcn skill](https://ui.shadcn.com/docs/skills) reads project configuration; [Figma MCP](https://developers.figma.com/docs/figma-mcp-server/) can provide design context and component mappings. These help an agent reuse actual decisions rather than approximate screenshots.

Keep existing tokens, component variants, and stories authoritative. Record missing decisions in the project's established design documentation. Do not create a parallel token system or a second design document that disagrees with code.

## Compose each kind of page deliberately

### Landing pages and pricing

- Establish the proposition, intended audience, and primary action before choosing a hero.
- Use a real product view, diagram, or licensed image when it explains the offer better than decoration.
- Choose sections that answer actual questions. Do not add testimonials or pricing tiers without real content.
- Make billing period, currency, limits, and commitment clear. Do not hide a material condition behind a tooltip.
- Give repeated sections a shared grid and type scale, but vary emphasis according to importance.
- Use animation-heavy catalogs for a specific moment, not the entire page.

### Dashboards and workspaces

- Start with the user's decisions and next actions. Remove decorative metrics that support neither.
- Design filters, search, sorting, selection, detail views, and permission states together.
- Preserve data relationships on small screens. Use an intentional table overflow region or a task-specific alternative rather than dropping important columns silently.
- Separate zero, unknown, loading, stale, and error values. Zero is not a missing-data placeholder.
- Use direct chart labels, units, time range, and accessible text summaries. Color must not carry meaning alone.
- Prefer stable navigation and useful density to oversized marketing typography.

### Forms, onboarding, and settings

- Use persistent labels, appropriate input types, autofill, and clear required-field rules.
- Keep entered values after validation errors. Place an actionable error near the field and provide a summary when helpful.
- Explain permissions and irreversible consequences before the user commits.
- Use progressive disclosure for secondary complexity, not to conceal costs or critical options.
- Make saving, saved, failed, and unsaved states distinct. Avoid optimistic success when failure cannot be recovered.

### Reading and documentation

- Establish heading hierarchy, readable line length, code examples, and navigation before decoration.
- Support text resizing, deep links, search, and long titles.
- Do not animate body copy or hide ordinary prose behind carousels.

### Portfolios and experiential pages

- Let the actual work determine layout and motion.
- Keep navigation, touch controls, reduced motion, and a usable static fallback.
- Treat WebGL, custom cursors, and scroll choreography as explicit performance and accessibility costs.

## Avoid replacing one formula with another

The previous skill prescribed display serifs, hairline rules, no heading eyebrows, no pills, and no gradients. Those were useful observations from one project, not universal rules.

Keep the underlying lessons:

- Choose typography for the subject, language coverage, and reading size. Use optical sizing only when the font supports it. Use tabular numerals where alignment matters.
- Use cards when grouping needs boundaries. Use spacing and rules when containers add noise.
- Use a heading label when it adds orientation, not when it repeats the title.
- Use status text with an additional visual cue. Pills, dots, and icons are all valid when readable and consistent.
- Use captions when users need explanation. A complicated chart may need a legend, a summary, or a different chart; never remove essential context merely to look minimal.
- Develop one recognizable detail when the brief warrants it, and reuse it consistently. It need not be animated.

For a novel direction, compare two or three concepts against the same real content. Explain the trade-off in comprehension, identity, accessibility, and implementation cost. Prefer the concept that supports the task, not the one with the most effects.
