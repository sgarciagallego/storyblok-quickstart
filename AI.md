# How AI was used to build this demo

I wrote this log during the build, not afterwards, and added to it at the end of each phase.

## Tools used

I used Claude Code (Opus 5.5) in the terminal for both the frontend and the Storyblok space. It reached the space through the Storyblok MCP server (`https://mcp.storyblok.com`), connected through Storyblok's Claude Code plugin. The plugin also ships skills for content modelling, frontend generation and using the MCP server. For the accessibility, performance and SEO pass, I used the web-quality-skills plugin.

## Prompts that did the most work

### 1. Planning (Claude Code)

I gave Claude Code the brief as a PDF and pointed it at an empty Next.js foundation set up with my usual tooling (Biome, lefthook, commitlint). I asked it to plan the demo around Storyblok's MCP server and plugin skills. Before it planned anything, I asked one question:

> Will creating a Storyblok schema aid in the development of this demo over using the Storyblok UI editors on their website?

Its answer was that schema as code (`@storyblok/schema`, pushed with the CLI) gives you types and a reproducible space. However, schema as code has no MCP equivalent, so it would skip the part of the brief that tests MCP. As a result, the space is the source of truth, modelled over MCP, and the block types in the repo are written by hand.

### 2. First content model and stories (MCP-connected assistant)

After signing in to the MCP server through OAuth, this prompt built the first version of the space:

> Feel free to choose the theme based on my interests, I enjoy cycling, hiking, retro modding consoles. The space ID is #297106567497316

That was enough because the agreed plan already described the model: a `page` holding a `hero` and a `card_grid` of `card`s. The assistant made nine MCP calls in about a minute:

1. One read-only `listManagementComponents` call to audit the space. It found the starter blocks (`page`, `teaser`, `grid`, `feature`) and an unpublished `Home` story.
2. It created `card`, then `card_grid` (with `cards` limited to `card`), then `hero`. Children came before parents, so each whitelist pointed at a block that already existed.
3. It restricted the existing `page.body` to `hero` and `card_grid` with a read-modify-write `updateComponent`, keeping the field's existing `id`. The Management API replaces a schema in full, so leaving the field out would have deleted it.
4. It created and published `Rides`, `Hikes` and `Retro mods`. Then it rewrote `Home` with cards linking to them, using the story UUIDs from the create responses.

The copy is the assistant's own. I gave it the theme and let it write the words.

### 3. A generic site with a blog (MCP-connected assistant)

Once the first version worked, I decided a personal theme was the wrong fit. The developer in the brief never said what they wanted to build, so the demo should look like a starting point for anything. This prompt rebuilt the space and most of the frontend:

> I feel we should change the theme. The developer didn't detail specifics of what site he wanted to build using Storyblok, so we should keep it generic. I want you to create a couple pages with demo text, let's say "Home", "About", "Blog", "Contact", and the blog should hold a listing of a post content type that the Storyblok MCP will create with a few dummy posts. Keep the UI minimal yet functional, and use placeholder images where you find it would better the finished demo. Use https://placehold.co/ for placeholder image generation.

Before writing anything, the assistant set out the new model and asked me to confirm each deletion separately. Then, over MCP, it:

1. Downloaded seven PNGs from placehold.co and uploaded them to the space as assets, so the images go through Storyblok's asset field and CDN, not an outside host.
2. Created a `post` content type and two new blocks: `text_section` for rich text and `post_list` for a listing. It added an `image` field to `hero` and allowed the new blocks in `page.body`.
3. Created a `blog` folder with `post` as its default content type, a start page holding the listing, and three posts. The posts explain the demo itself: getting started, how the preview works, and adding a block.
4. Created `About` and `Contact`, and rebuilt `Home` with a hero image, cards linking to the three sections, and the two newest posts.
5. Deleted the old theme's three stories and the unused starter blocks (`teaser`, `grid`, `feature`).

The `post_list` block is the interesting part of the frontend. It's an async Server Component that queries the Content Delivery API for `post` stories under `blog/`, sorted by their `date` field. A new post appears on the blog and the home page as soon as it's published, with no code change.

## What I rewrote by hand, and why

Nothing yet.

## Where I went against the docs

The Next.js quickstart and its Visual Preview page hard-code `version: 'draft'`, so production would serve unpublished drafts too. This demo checks the Visual Editor's signed `_storyblok_tk` parameters instead, a SHA-1 of `space_id:preview_token:timestamp`. It only fetches drafts when they match, and everyone else gets the published story.

The SDK warns that `renderContent` is a public Server Action and suggests Next.js draft mode to protect it. Draft mode needs an API route in the preview URL, and the docs don't say how Storyblok adds its own query parameters to a preview URL that already has a query string. So the page binds the signed token to the action, and the action checks it again on every call.

The docs use one access token for everything. This demo uses two. A Public token, which can only read published content, fetches every visitor's page, so even a bug that asked for drafts couldn't get them. The Preview token is only used for requests that pass the editor check. My first idea was to show draft posts in the listing whenever a Preview token was configured. The assistant pointed out that every visitor would then see unpublished posts, so the listing follows the editor check instead, passed to every block as a typed `preview` prop.

Links are plain `<a>` tags, not `next/link`. The SDK reference says client-side navigation drops the Visual Editor's URL parameters and stops live editing. With four pages, full page loads cost very little.

## Where the AI got Storyblok wrong

### The wrong `Story` type for the Server Action

- What it produced: `renderContent(story: Story)`, with `Story` imported from `@storyblok/react`.
- How I noticed: `tsc` rejected passing it to `StoryblokPreview`, which expects `(story: LivePreviewStory<Story>) => Promise<ReactNode>`. During live editing the Visual Editor sends a looser story, and `content` can be missing while it shows an older version.
- What would have stopped it: the Server Action examples in the docs are plain JavaScript, so they never show the parameter's type. One TypeScript example using `LivePreviewStory` would have done it.

### A made-up docs URL

- What it produced: a README link to Storyblok's MCP docs at `storyblok.com/docs/ai/mcp-server`, written from memory.
- How I noticed: the assistant fetched its own link before finishing the README. The URL is a 404, and the real page is `storyblok.com/docs/tooling/mcp-server`.
- What would have stopped it: on my side, checking every link an assistant writes. On Storyblok's side, a link to the MCP setup guide in the plugin's skills, so the assistant has a real URL to copy.

### A near miss: the SDK changed under the model

The model remembers `@storyblok/react` 7 (`storyblokInit`, `StoryblokComponent`, `StoryblokStory`), and its first plan used `storyblokInit`. Version 8 replaced all three with `defineStoryblokBlocks`, `StoryblokBlock` and `StoryblokPreview`, and moved fetching to `@storyblok/api-client`. The plugin skill tells the assistant to read the installed package before writing code, and version 8 ships its full reference at `dist/docs/reference.md`. Because of that, the first draft of the code used the right API. Without the file in the package, it would have been version 7 code.

## Smaller findings

A folder's start page sets its own slug. The assistant sent `index`, and Storyblok saved it as `blog`, with a full slug of `blog/`. The Content Delivery API returns the start page for both `blog` and `blog/`, and Next.js redirects `/blog/` to `/blog` with the query string intact. As a result, the Visual Editor works on the blog page with no special routing.

A number field arrives as a string (`"2"`, not `2`), so `post_list` parses `limit` before using it.

The MCP server has no operation for changing space settings. Pointing the Visual Editor at `https://localhost:3000/`, and later adding the Vercel preview URL, had to happen in the Storyblok UI. The assistant could read the settings back through `getSpace`, though, which confirmed each change landed.

The plugin skill and the MCP server give different advice. The server's instructions say to always call `describe` before running an operation. The skill says to run it directly and only use `search` and `describe` after an error. The assistant followed the skill and every call worked first time, partly because the skill's reference files include the payload shapes.

Two snippets in the Next.js quickstart are broken. The `defineStoryblokBlocks` example has `components: {}` followed by a second `components` key. The Visual Preview page's `page.js` has duplicate imports and two `return` statements.

`@storyblok/react` defines `AssetFieldValue` and `MultilinkFieldValue` but doesn't export them, so this demo has its own small versions in `src/types/storyblok.ts`.

## Timeline

The build took about 1 hour 18 minutes, from 17:21 to 18:39, plus planning beforehand. Going from a new space to live editing in the Visual Editor took under 20 minutes. Most of my own time in that went on two steps in the Storyblok UI: copying the Preview token and setting the preview URL.

| Phase                 | What happened                                                                                                               | Time           |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------- |
| Plan                  | Brief read, foundation and previous demo reviewed, plan agreed                                                              | Before 17:21   |
| 0. MCP setup          | Space created, MCP connected through OAuth, no problems                                                                     | 17:21          |
| 1a. Model and stories | 3 blocks created, `page` extended, 4 stories published                                                                      | 17:24 to 17:25 |
| 1b. Frontend          | SDK read, blocks and preview built, Visual Editor working, Lighthouse run                                                   | 17:26 to 17:38 |
| 1c. Docs              | README and `.env.example` written, this file updated throughout                                                             | 17:38 to 17:42 |
| Rework                | Generic theme: 7 images uploaded, `post` type and 2 blocks added, 7 stories created, old content deleted, frontend restyled | 17:56 to 18:20 |
| Deploy                | Public and Preview tokens split, draft post added, deployed to Vercel as two environments                                   | 18:20 to 18:38 |

## Checks

`pnpm check`, `pnpm typecheck` and `pnpm build` all pass. Every story returns 200, including all three posts, and an unknown slug returns 404. The home page cards link to About, Blog and Contact.

A request with forged `_storyblok_tk` parameters gets the published page. A real Visual Editor session gets the draft, and the server log shows every edit running the Server Action. After the rework, signed requests to the blog start page, a post and Contact still get the draft.

After the token split, the Public token returns 200 for published content and 401 for a draft request, so it can't read drafts even when asked. The space has one unpublished post, "This post is a draft". It appears in the listing on Home and Blog only for a signed editor request. Visitors and forged requests don't see it, and its own page is a 404 for visitors. With the Preview token left empty, every page still serves, and a correctly signed editor link gets the published page.

For deploying to Vercel, a production server started with `VERCEL_ENV=preview` sends `noindex, nofollow`, and its canonical links point at `VERCEL_PROJECT_PRODUCTION_URL`. Without those variables, neither tag changes.

The demo is deployed on Vercel as two environments. [Production](https://storyblok-quickstart.vercel.app/) holds only the Public token. [Preview](https://storyblok-quickstart-git-preview-sgarciagallegos-projects.vercel.app/) is the `preview` branch and holds both tokens. On both, visitors and forged editor links never see the draft post, and its page is a 404. A signed editor link gets the draft and editable markers on Preview, but the published page on Production, because Production can't read drafts. Only Preview sends `noindex`, and both point canonical links at the production domain. I added the Preview URL in Storyblok's Visual Editor settings and checked live editing there myself. The assistant suggested also adding `https://localhost:3000/` as a named preview URL, but I left it out, because the default location already appears in the editor's menu.

The first Preview URL I copied from Vercel had a deployment hash in it. That address points at one build, so it goes stale after the next push. The assistant caught it and pointed me at the branch URL, which always serves the latest build of `preview`. On top of this, the `preview` branch didn't deploy at first, because I pushed it before importing the project into Vercel. An empty commit to the branch triggered the first build.

After the rework, Lighthouse on the production build scored 98 to 99 for performance on Home, Blog and a post, and 100 for accessibility, best practices and SEO, with a CLS of 0 on every page.

## What I'd do next

The route reads the query string to spot Visual Editor requests. That makes every page render on demand with `Cache-Control: no-store`, which also rules out the back/forward cache. A `proxy.ts` that rewrites signed editor requests to a separate preview route would let published pages be static, regenerated by a Storyblok publish webhook.

The prompt in the README for recreating the space describes what the assistant did here, but nobody has run it as written against a fresh space yet.

Redirects managed in Storyblok, for a developer moving an existing site across. Storyblok's [redirects tutorial](https://www.storyblok.com/tp/managing-redirects-with-a-headless-cms) (August 2023, Astro) builds them into the framework config at build time, so every change needs a rebuild. For this app I'd add a `config` content type holding `redirect` blocks, each with a `source` path, a `target` link and a permanent or temporary choice. A link field also accepts external URLs, unlike the tutorial's story picker. I'd apply the redirects at runtime in `proxy.ts`, reading the published config story with a short cache, so editors' changes take effect within a minute without a rebuild. The catch-all route would return a 404 for the config story, so it never renders as a page. I left this out to stay near the two-hour budget.

On top of this, I'd add Playwright tests for the routes and the preview check, as in my previous Storyblok demo. I'd also move the header navigation into a Storyblok story so editors can change it.
