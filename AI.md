# How AI was used to build this demo

I wrote this log during the build, not afterwards, and added to it at the end of each phase.

## Tools used

I used Claude Code (Opus 5.5) in the terminal for both the frontend and the Storyblok space. It reached the space through the Storyblok MCP server (`https://mcp.storyblok.com`), connected through Storyblok's Claude Code plugin. The plugin also ships skills for content modelling, frontend generation and using the MCP server. For the accessibility, performance and SEO pass, I used the web-quality-skills plugin.

## Prompts that did the most work

### 1. Planning (Claude Code)

I gave Claude Code the brief as a PDF and pointed it at an empty Next.js foundation set up with my usual tooling (Biome, lefthook, commitlint). I asked it to plan the demo around Storyblok's MCP server and plugin skills. Before it planned anything, I asked one question:

> Will creating a Storyblok schema aid in the development of this demo over using the Storyblok UI editors on their website?

Its answer was that schema as code (`@storyblok/schema`, pushed with the CLI) gives you types and a reproducible space. However, schema as code has no MCP equivalent, so it would skip the part of the brief that tests MCP. As a result, the space is the source of truth, modelled over MCP, and the block types in the repo are written by hand.

### 2. Content model and stories (MCP-connected assistant)

After signing in to the MCP server through OAuth, this prompt built the whole space:

> Feel free to choose the theme based on my interests, I enjoy cycling, hiking, retro modding consoles. The space ID is #297106567497316

That was enough because the agreed plan already described the model: a `page` holding a `hero` and a `card_grid` of `card`s. The assistant made nine MCP calls in about a minute:

1. One read-only `listManagementComponents` call to audit the space. It found the starter blocks (`page`, `teaser`, `grid`, `feature`) and an unpublished `Home` story.
2. It created `card`, then `card_grid` (with `cards` limited to `card`), then `hero`. Children came before parents, so each whitelist pointed at a block that already existed.
3. It restricted the existing `page.body` to `hero` and `card_grid` with a read-modify-write `updateComponent`, keeping the field's existing `id`. The Management API replaces a schema in full, so leaving the field out would have deleted it.
4. It created and published `Rides`, `Hikes` and `Retro mods`. Then it rewrote `Home` with cards linking to them, using the story UUIDs from the create responses.

The copy is the assistant's own. I gave it the theme and let it write the words.

## What I rewrote by hand, and why

Nothing yet.

## Where I went against the docs

The Next.js quickstart and its Visual Preview page hard-code `version: 'draft'`, so production would serve unpublished drafts too. This demo checks the Visual Editor's signed `_storyblok_tk` parameters instead, a SHA-1 of `space_id:preview_token:timestamp`. It only fetches drafts when they match, and everyone else gets the published story.

The SDK warns that `renderContent` is a public Server Action and suggests Next.js draft mode to protect it. Draft mode needs an API route in the preview URL, and the docs don't say how Storyblok adds its own query parameters to a preview URL that already has a query string. So the page binds the signed token to the action, and the action checks it again on every call.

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

The MCP server has no operation for changing space settings. Pointing the Visual Editor at `https://localhost:3000/` has to happen in the Storyblok UI.

The plugin skill and the MCP server give different advice. The server's instructions say to always call `describe` before running an operation. The skill says to run it directly and only use `search` and `describe` after an error. The assistant followed the skill and every call worked first time, partly because the skill's reference files include the payload shapes.

Two snippets in the Next.js quickstart are broken. The `defineStoryblokBlocks` example has `components: {}` followed by a second `components` key. The Visual Preview page's `page.js` has duplicate imports and two `return` statements.

`@storyblok/react` defines `AssetFieldValue` and `MultilinkFieldValue` but doesn't export them, so this demo has its own small versions in `src/types/storyblok.ts`.

## Timeline

Going from a new space to live editing in the Visual Editor took under 20 minutes. Most of my own time in that went on two steps in the Storyblok UI: copying the Preview token and setting the preview URL.

| Phase                 | What happened                                                             | Time           |
| --------------------- | ------------------------------------------------------------------------- | -------------- |
| Plan                  | Brief read, foundation and previous demo reviewed, plan agreed            | Before 17:21   |
| 0. MCP setup          | Space created, MCP connected through OAuth, no problems                   | 17:21          |
| 1a. Model and stories | 3 blocks created, `page` extended, 4 stories published                    | 17:24 to 17:25 |
| 1b. Frontend          | SDK read, blocks and preview built, Visual Editor working, Lighthouse run | 17:26 to 17:38 |
| 1c. Docs              | README and `.env.example` written, this file updated throughout           | 17:38 to 17:42 |

## Checks

`pnpm check`, `pnpm typecheck` and `pnpm build` all pass. All four stories return 200, an unknown slug returns 404, and the home page cards link to the other three pages.

A request with forged `_storyblok_tk` parameters gets the published page. A real Visual Editor session gets the draft, and the server log shows every edit running the Server Action.

Lighthouse on the production home page scored 97 for performance and 100 for accessibility, best practices and SEO, with a CLS of 0.

## What I'd do next

The route reads the query string to spot Visual Editor requests. That makes every page render on demand with `Cache-Control: no-store`, which also rules out the back/forward cache. A `proxy.ts` that rewrites signed editor requests to a separate preview route would let published pages be static, regenerated by a Storyblok publish webhook.

The prompt in the README for recreating the space describes what the assistant did here, but nobody has run it as written against a fresh space yet.

The `image` field and its `next/image` rendering are in place, but no images are uploaded.

On top of this, I'd add Playwright tests for the routes and the preview check, as in my previous Storyblok demo. I'd also move the header navigation into a Storyblok story so editors can change it.
