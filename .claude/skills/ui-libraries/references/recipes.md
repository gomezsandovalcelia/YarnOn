# Reuse recipes

Examples show the discovery and integration sequence, not permission to install packages or change project configuration. Use current tool schemas. The Watermelon search and component example below was exercised on 2026-11-04; catalog contents can change.

## Find a page section with Watermelon

Call the connected Watermelon tools with these arguments:

1. `search`

```json
{"query":"pricing","kinds":["blocks"],"limit":2}
```

2. Inspect a returned item with `get_component`, using its returned slug and kind:

```json
{"kind":"blocks","slug":"pricing-1"}
```

The researched response included:

- Preview: `https://ui.watermelon.sh/block/pricing-1`
- Registry: `https://registry.watermelon.sh/r/pricing-1.json`
- Install command: `npx shadcn@latest add https://registry.watermelon.sh/r/pricing-1.json`
- Source file: `src/components/watermelon-ui/pricing-1.tsx`
- Export: `Pricing1`, accepting `plans` and an optional `className`.

These are observed values, not a permanent API contract. Retrieve the item again before use. In this research, search and component responses listed different dependencies. Source inspection showed imports from `react-icons`, local Button and Badge components, and a `cn` helper. Check the registry's dependencies and registry dependencies rather than treating search metadata as authoritative.

Before integration, resolve the real pricing content, CTA behavior, currency, billing period, and availability. The retrieved example's plan type did not establish a checkout destination. Do not ship an attractive but inert button.

For broader discovery, call `get_inspiration`:

```json
{"prompt":"Accessible quiet B2B dashboard with table filters and empty states","kinds":["dashboards","blocks"],"limit":3}
```

For a page plan, call `compose_page`:

```json
{"prompt":"A developer tool landing page with real product proof, clear pricing, and restrained motion","sections":["hero","features","pricing","faq"]}
```

A composition result is a shortlist, not a finished design. Read the chosen sections, normalize their tokens and spacing, and remove redundant content. Do not assume separate blocks share dependencies or interaction behavior.

## Inspect a shadcn registry item

Use the configured registry, not a guessed namespace. For the standard registry, a typical sequence is:

```text
search_items_in_registries({"registries":["@shadcn"],"query":"dialog","limit":3})
view_items_in_registries({"items":["@shadcn/dialog"]})
get_item_examples_from_registries({"registries":["@shadcn"],"query":"dialog-demo"})
get_add_command_for_items({"items":["@shadcn/dialog"]})
```

Use returned item identifiers after search. The example syntax describes tool calls, not a shell script. Inspect actual exports, base library, focus behavior, and usage before adapting them.

If a project needs additional registries, merge only the selected entries into its existing `components.json`:

```json
{
  "registries": {
    "@cult-ui": "https://www.cult-ui.com/r/{name}.json",
    "@skiper-ui": "https://skiper-ui.com/r/{name}.json",
    "@magicui": "https://magicui.design/r/{name}.json"
  }
}
```

This is a fragment, not a replacement for the project's configuration. Current Cult and Skiper CLI namespaces can resolve without these explicit entries; a particular MCP server may still need configuration.

For authorized Skiper Pro access, its documented registry entry is:

```json
{
  "@skiper-ui": {
    "url": "https://skiper-ui.com/r/{name}.json",
    "headers": { "Authorization": "Bearer ${SKIPER_LICENSE_KEY}" }
  }
}
```

Keep the actual key in an excluded environment file using the provider's documented setup. Never paste it into chat or a literal command argument. Confirm that the invoked tool loads that environment file; do not assume every MCP process does.

## Fetch source for an Astro port

No React installation or shadcn initialization is needed to inspect public registry JSON. For example:

```sh
curl --fail --silent --show-error --location \
  https://www.cult-ui.com/r/registry.json \
  --output /tmp/cult-registry.json
```

Read the index and select an actual item name. Then fetch its documented item URL into a scratch file. For Skiper, browse the live component directory because numeric names do not describe behavior. Use free items unless paid access is authorized.

Inspect `files`, `dependencies`, and `registryDependencies`. File content is commonly in `files[].content`, but check the actual response. Reject unexpected paths and never execute downloaded source just to discover what it contains. Check the upstream license separately; registry delivery alone does not grant reuse rights.

### Port a disclosure without React

For a simple FAQ, native `details` preserves basic disclosure semantics and keyboard operation without a custom state machine. The example assumes the project's Tailwind theme already defines these semantic tokens:

```astro
---
interface Props {
  question: string;
  open?: boolean;
}

const { question, open = false } = Astro.props;
---

<details open={open} class="border-b border-border py-4">
  <summary class="cursor-pointer text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
    {question}
  </summary>
  <div class="pt-3 text-muted-foreground">
    <slot />
  </div>
</details>
```

Keep the disclosure marker or provide an equally clear state indicator. Verify the focus outline against the actual background. Place the component under an appropriate page heading. This is a structural example, not a tested production component or an exact port of an external library item.

Do not apply this shortcut to menus, tabs, listboxes, or comboboxes. Those have different keyboard and focus contracts. Preserve a mature implementation, implement the complete pattern, or discuss a scoped island.

For motion, prefer CSS transitions or keyframes. Use CSS scroll timelines only after checking target browser support; retain readable static content without them. Use `IntersectionObserver` for simple entry detection or Motion's vanilla API for interactions that need springs or timelines. Do not recreate a complex spring with ad hoc timers.

## Reuse a dashboard without inheriting demo assumptions

1. Search local table, filter, navigation, and chart patterns.
2. Compare source-backed dashboard candidates against the actual user task.
3. Keep the existing table and form behavior; borrow a candidate's layout only when that avoids duplicate foundations.
4. Replace demo values with the real data model. Add loading, empty, no-match, stale, permission, and failure states as required.
5. Wire filtering, sorting, pagination, links, and actions. Remove controls outside scope rather than leaving dead interactions.
6. Test mobile data access, keyboard traversal, and chart alternatives. Inspect both supported themes.

A dashboard screenshot with no interaction tests does not establish that the dashboard works.

## Record a decision without creating paperwork

Keep the record in the existing design brief, task notes, or handoff. For repeated reuse across projects, promote the actual component and its examples to the existing internal library or registry.

```text
Need: pricing comparison for three existing plans.
Candidate: Watermelon pricing-1; source and preview URLs recorded.
Borrow: responsive column structure, not its shadows or Popular badge.
Keep: project's Button, type scale, colors, and checkout navigation.
Check: license, registry dependencies, long translated prices, CTA wiring.
Decision: adapt source in React; for Astro, port markup without React.
Verification: pending integration in the target app.
```

For an internal registry, follow the current shadcn registry schema. Include source, dependencies, required tokens, usage, supported states, and license metadata where supported. A private registry is worthwhile for recurring reuse, not as infrastructure for a single page.
