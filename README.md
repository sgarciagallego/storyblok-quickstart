# Trail & Solder: Storyblok + Next.js with live Visual Editor preview

A small Next.js site whose pages come from Storyblok, with live editing in Storyblok's Visual Editor. The content model and stories were created by an AI assistant through Storyblok's MCP server. [AI.md](AI.md) covers how.

Verified with Next.js 16.5, React 19.3, `@storyblok/react` 8.1.1 and `@storyblok/api-client` 0.15.0.

## Prerequisites

- Node.js 26 (see `.nvmrc`) and pnpm 12
- A free [Storyblok](https://www.storyblok.com) account

## Try it yourself

### 1. Set up a Storyblok space

Create a new space in Storyblok. It needs the content model this site renders:

| Block       | Kind                                     | Fields                                                                                |
| ----------- | ---------------------------------------- | ------------------------------------------------------------------------------------- |
| `page`      | Content type (the default one, extended) | `body`: blocks, only `hero` and `card_grid`                                           |
| `hero`      | Nestable                                 | `headline`: text, required. `intro`: textarea                                         |
| `card_grid` | Nestable                                 | `headline`: text. `intro`: textarea. `cards`: blocks, only `card`                     |
| `card`      | Nestable                                 | `title`: text, required. `intro`: textarea. `image`: asset, images. `link`: multilink |

The quickest way to create it is how this demo did: ask an AI assistant to build it through [Storyblok's MCP server](https://www.storyblok.com/docs/tooling/mcp-server). Connect your assistant to the server, then paste this prompt with your space ID:

```text
In Storyblok space <your space ID>, create a content model with nestable blocks
`card` (title: text, required; intro: textarea; image: asset, images only;
link: multilink), `card_grid` (headline: text; intro: textarea; cards: bloks,
only `card`) and `hero` (headline: text, required; intro: textarea). Then
restrict the default `page` content type's `body` field to `hero` and
`card_grid`, keeping its existing field. Then create and publish four stories
(home, rides, hikes, retro-mods), each with a hero and a card grid of three
cards, and make the home page's cards link to the other three stories.
```

You can also build the same blocks by hand in the Block Library.

### 2. Configure and run

```bash
git clone https://github.com/sgarciagallego/storyblok-quickstart.git
cd storyblok-quickstart
pnpm install
cp .env.example .env.local
```

Fill in `.env.local` (see [Configuration](#configuration)), then start the site over HTTPS, which the Visual Editor requires:

```bash
pnpm dev:https
```

The first run creates a local certificate for `https://localhost:3000`, and may ask for your password.

### 3. Connect the Visual Editor

In your space, open **Settings → Visual Editor** and set the default environment to `https://localhost:3000/`. Open any story: the preview shows your site, and edits appear as you type, before you save.

## Configuration

| Variable                       | Required | What it's for                                                                                  |
| ------------------------------ | -------- | ---------------------------------------------------------------------------------------------- |
| `STORYBLOK_DELIVERY_API_TOKEN` | Yes      | A Preview token from Settings → Access Tokens. It reads drafts, which the Visual Editor needs. |
| `STORYBLOK_SPACE_ID`           | Yes      | Your space ID, from Settings → Space. Visual Editor requests from any other space are ignored. |
| `STORYBLOK_REGION`             | No       | `eu` (default), `us`, `ca`, `ap` or `cn`: the region your space was created in.                |
| `SITE_URL`                     | No       | The deployed URL, for canonical links. Defaults to `https://localhost:3000`.                   |

The app never needs a personal access token. Keep yours out of `.env.local`.

## How preview works

Visitors always see the published version of a story. When the Visual Editor opens a page, it adds signed `_storyblok_tk` parameters to the URL. If they check out against your Preview token, the page fetches the draft instead and wraps it in `StoryblokPreview`, which re-renders the blocks on the server each time you change a field. A visitor who adds `?_storyblok` to a URL by hand still gets the published page.

## Scripts

| Script                      | What it does                                            |
| --------------------------- | ------------------------------------------------------- |
| `pnpm dev`                  | Starts the dev server over HTTP                         |
| `pnpm dev:https`            | Starts the dev server over HTTPS, for the Visual Editor |
| `pnpm build` / `pnpm start` | Builds and serves the production site                   |
| `pnpm check` / `pnpm fix`   | Lints and formats with Biome, or fixes what it can      |
| `pnpm typecheck`            | Type-checks with TypeScript                             |

## Where to look

- `src/app/[[...slug]]/page.tsx`: one route for every story. It picks draft or published and turns on live editing.
- `src/lib/storyblok.tsx`: the block registry. Each Storyblok block name maps to the component that renders it.
- `src/components/`: one component per block (`page`, `hero`, `card_grid`, `card`), plus the site header.
- `src/lib/preview.ts`: checks that a request comes from the Visual Editor for your space.
- `src/lib/actions.tsx`: the Server Action that re-renders a story during live editing.
- `src/app/db/storyblok.ts`: fetches stories through the Content Delivery API.
- `src/types/storyblok.ts`: TypeScript types for the blocks, kept in step with the space by hand.

## Adding a block

1. Create the block in Storyblok (or ask your MCP-connected assistant to), and allow it in the parent's blocks field.
2. Add a component in `src/components/` that takes `{ block, editable }` and spreads `editable` onto its root element.
3. Register it in `src/lib/storyblok.tsx` under the block's exact Storyblok name, and add its type to `src/types/storyblok.ts`.

## Licence

[MIT](LICENSE)
