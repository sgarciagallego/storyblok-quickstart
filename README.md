# Storyblok Quickstart: Next.js pages and a blog with live Visual Editor preview

A small Next.js site with Home, About, Blog and Contact pages and three blog posts, all from Storyblok, with live editing in the Visual Editor.

How fast can you get something real working with Storyblok? From a new space to live editing took under 20 minutes. Does it work with AI tools? An assistant connected to Storyblok's MCP server created the whole content model, the stories and the images, and every call worked first time. The only setup it couldn't do was the Visual Editor's preview URL, which is a space setting.

- [AI.md](AI.md): the prompts that did the most work, and what I changed by hand.
- [EXPLAINER.md](EXPLAINER.md): how to model content in Storyblok with an AI assistant, for developers new to Storyblok.
- [FINDINGS.md](FINDINGS.md): where the AI got Storyblok wrong, and what worked well.

The demo is live at [storyblok-quickstart.vercel.app](https://storyblok-quickstart.vercel.app/).

Verified with Next.js 16.5, React 19.3, `@storyblok/react` 8.1.1 and `@storyblok/api-client` 0.15.0.

## Prerequisites

- Node.js 26 (see `.nvmrc`) and pnpm 12
- A free [Storyblok](https://www.storyblok.com) account, to build the demo in your own space

## Run it against the demo space

To see the site running locally without creating a space, use the demo space's Public token. It can only read published content, so it's safe to share.

```bash
git clone https://github.com/sgarciagallego/storyblok-quickstart.git
cd storyblok-quickstart
pnpm install
echo "STORYBLOK_PUBLIC_TOKEN=cerFJmPIQkAkqTogviqOQAtt" > .env.local
pnpm dev
```

Open `http://localhost:3000`. Live editing needs your own space, because the Visual Editor only opens spaces you can sign in to.

## Build it in your own space

### 1. Set up a Storyblok space

Create a new space in Storyblok. The site renders two content types and five blocks:

| Block          | Kind                                     | Fields                                                                                        |
| -------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------- |
| `page`         | Content type (the default one, extended) | `body`: blocks, only `hero`, `card_grid`, `text_section` and `post_list`                      |
| `post`         | Content type                             | `title`: text, required. `date`: date. `excerpt`: textarea. `image`: asset. `body`: rich text |
| `hero`         | Nestable                                 | `headline`: text, required. `intro`: textarea. `image`: asset                                 |
| `card_grid`    | Nestable                                 | `headline`: text. `intro`: textarea. `cards`: blocks, only `card`                             |
| `card`         | Nestable                                 | `title`: text, required. `intro`: textarea. `image`: asset. `link`: multilink                 |
| `text_section` | Nestable                                 | `headline`: text. `body`: rich text                                                           |
| `post_list`    | Nestable                                 | `headline`: text. `limit`: number. Lists the newest posts from the `blog` folder              |

The stories are `home`, `about` and `contact`, plus a `blog` folder. The folder's start page holds a `post_list`, and each post in it is a `post` story.

The quickest way to create all of this is how this demo did: ask an AI assistant to build it through [Storyblok's MCP server](https://www.storyblok.com/docs/tooling/mcp-server). Connect your assistant to the server, then paste this prompt with your space ID:

```text
In Storyblok space <your space ID>, create this content model: a `post` content
type (title: text, required; date: date only; excerpt: textarea; image: asset,
images; body: richtext), and nestable blocks `card` (title: text, required;
intro: textarea; image: asset, images; link: multilink), `card_grid` (headline:
text; intro: textarea; cards: bloks, only `card`), `hero` (headline: text,
required; intro: textarea; image: asset, images), `text_section` (headline:
text; body: richtext) and `post_list` (headline: text; limit: number). Restrict
the default `page` content type's `body` field to `hero`, `card_grid`,
`text_section` and `post_list`, keeping its existing field. Then create and
publish: `home` (hero, a card grid linking to About, Blog and Contact, and a
post list limited to 2), `about` and `contact` (hero and text sections), a
`blog` folder whose start page has a hero and a post list, and three `post`
stories in that folder with demo text, dates and placeholder images.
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

| Variable                  | Required         | What it's for                                                                                                                          |
| ------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `STORYBLOK_PUBLIC_TOKEN`  | Yes              | A Public token from Settings → Access Tokens. It reads published stories only, and every visitor's page uses it.                       |
| `STORYBLOK_PREVIEW_TOKEN` | For live editing | A Preview token from the same place. It reads drafts, and only Visual Editor requests use it. Leave it empty to turn live editing off. |
| `STORYBLOK_SPACE_ID`      | For live editing | Your space ID, from Settings → Space. Visual Editor requests from any other space are ignored.                                         |
| `STORYBLOK_REGION`        | No               | `eu` (default), `us`, `ca`, `ap` or `cn`: the region your space was created in.                                                        |
| `SITE_URL`                | No               | The deployed URL, for canonical links. On Vercel it defaults to the production domain, elsewhere to `https://localhost:3000`.          |

The app never needs a personal access token. Keep yours out of `.env.local`.

## How preview works

Visitors always see the published version of a story, fetched with the Public token, which can't read drafts at all. When the Visual Editor opens a page, it adds signed `_storyblok_tk` parameters to the URL. If they check out against your Preview token, the page fetches the draft with that token instead and wraps it in `StoryblokPreview`, which re-renders the blocks on the server each time you change a field. A visitor who adds `?_storyblok` to a URL by hand still gets the published page.

The page passes the result of that check to every block as a `preview` prop. The post list uses it to include draft posts inside the Visual Editor, so editors see a new post in the listing before they publish it. The demo space has one unpublished post, "This post is a draft", to show this: open Home or Blog in the Visual Editor and it's in the listing, while visitors don't see it.

## Deploying to Vercel

Vercel builds this repo with no extra configuration. To show the difference between the two tokens, give its two environments different variables, under Settings → Environment Variables:

| Vercel environment | Variables                                                          | What it serves                                                                                                  |
| ------------------ | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Production         | `STORYBLOK_PUBLIC_TOKEN`, `STORYBLOK_SPACE_ID`, `STORYBLOK_REGION` | The live site. Published content only, and no live editing, because the deployment never holds a Preview token. |
| Preview            | The same, plus `STORYBLOK_PREVIEW_TOKEN`                           | The editing site, for the Visual Editor. Drafts and live editing work here.                                     |

Then:

1. Import the repo into Vercel and add the variables to each environment.
2. Push a branch called `preview`. Vercel deploys it to the Preview environment at a URL that stays the same between deployments: `<project>-git-preview-<team>.vercel.app`. Merge `main` into `preview` whenever you want the editing site to catch up.
3. In Settings → Deployment Protection, turn off Vercel Authentication for preview deployments. Otherwise Vercel's sign-in page loads inside the Visual Editor instead of your site.
4. In Storyblok, open Settings → Visual Editor and add the `preview` branch URL as a preview URL, next to `https://localhost:3000/`. Editors switch between the two from the Visual Editor's environment menu.

Preview deployments send a `noindex` tag, so search engines only index production. Canonical links point at the production domain automatically, through Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, so `SITE_URL` is only needed for a custom domain.

Pages render on each request, so a published change appears in production within about a minute, when the in-memory cache expires. You don't need a rebuild or a webhook.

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
- `src/components/`: one component per block and content type, plus the site header and the post cards the post list builds.
- `src/components/organisms/post-list/index.tsx`: a block that fetches its own data, the newest posts from the `blog` folder.
- `src/lib/preview.ts`: checks that a request comes from the Visual Editor for your space.
- `src/lib/actions.tsx`: the Server Action that re-renders a story during live editing.
- `src/app/db/storyblok.ts`: fetches one story, or lists the posts, through the Content Delivery API.
- `src/types/storyblok.ts`: TypeScript types for the blocks, kept in step with the space by hand. Schema as code (`@storyblok/schema`, pushed with the CLI) would generate them, but it has no MCP equivalent, so this demo models the space over MCP instead.

## Adding a block

1. Create the block in Storyblok (or ask your MCP-connected assistant to), and allow it in the parent's blocks field.
2. Add a component in `src/components/` that takes `{ block, editable }` and spreads `editable` onto its root element.
3. Register it in `src/lib/storyblok.tsx` under the block's exact Storyblok name, and add its type to `src/types/storyblok.ts`.

## Licence

[MIT](LICENSE)
