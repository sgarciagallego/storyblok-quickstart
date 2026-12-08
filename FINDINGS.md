# Where the AI got Storyblok wrong

I built this demo with Claude Code, connected to Storyblok's MCP server through Storyblok's Claude Code plugin, which also installs Storyblok Agent Skills. These are the three places where it got Storyblok wrong or couldn't help, followed by what worked well and some smaller notes on the docs.

## 1. The wrong `Story` type for the Server Action

- **What it produced:** `renderContent(story: Story)`, with `Story` imported from `@storyblok/react`.
- **How I noticed:** `tsc` rejected passing the action to `StoryblokPreview`, which expects `(story: LivePreviewStory<Story>) => Promise<ReactNode>`. During live editing the Visual Editor sends a looser story, and `content` can be missing while it shows an older version.
- **What would have stopped it:** the Server Action examples in the docs are plain JavaScript, so they never show the parameter's type. One TypeScript example using `LivePreviewStory` would have been enough.

## 2. The MCP server couldn't set the preview URL

- **What it produced:** after building the space, the assistant tried to point the Visual Editor at `https://localhost:3000/`. It searched the MCP server for an operation to update the space's preview domain, found none, and handed the step back to me.
- **How I noticed:** the assistant told me, and I set the URL in Settings → Visual Editor. It then read the settings back with `getSpace`, which confirmed each change landed.
- **What would have stopped it:** an MCP operation for the space's preview URLs. The Visual Editor is the step that makes Storyblok different, and it's the one step of the setup the assistant couldn't do. Failing that, a list of what the MCP server can't do in the [MCP server guide](https://www.storyblok.com/docs/tooling/mcp-server) would let an assistant say so upfront instead of searching for it.

## 3. A made-up docs URL

- **What it produced:** a README link to Storyblok's MCP docs at `storyblok.com/docs/ai/mcp-server`, written from the model's memory.
- **How I noticed:** the assistant fetched its own link before finishing the README. The URL is a 404, and the real page is `storyblok.com/docs/tooling/mcp-server`.
- **What would have stopped it:** on my side, checking every link an assistant writes. On Storyblok's side, a link to the MCP setup guide inside Storyblok Agent Skills, so the assistant has a real URL to copy.

## What worked well

The model remembers `@storyblok/react` 7 (`storyblokInit`, `StoryblokComponent`, `StoryblokStory`), and its first plan used `storyblokInit`. Version 8 replaced all three with `defineStoryblokBlocks`, `StoryblokBlock` and `StoryblokPreview`, and moved fetching to `@storyblok/api-client`. The plugin's skill tells the assistant to read the installed package before writing code, and version 8 ships its full reference at `dist/docs/reference.md`. As a result, the first draft of the code used the right API. Without that file, it would have been version 7 code.

The same skill also kept the content model safe. A block update through the Management API replaces the whole schema, so the assistant read each block first, added to it, and sent it back with every field's `id`. All the MCP calls worked first time.

## Smaller findings

- The plugin's skill and the MCP server give different advice. The server's instructions say to always call `describe` before running an operation. The skill says to run it directly and only use `search` and `describe` after an error. The assistant followed the skill, partly because the skill's reference files include the payload shapes.
- Two snippets in the Next.js quickstart are broken. The `defineStoryblokBlocks` example has `components: {}` followed by a second `components` key. The Visual Preview page's `page.js` has duplicate imports and two `return` statements.
- The Next.js quickstart hard-codes `version: 'draft'`, so a site built from it serves unpublished drafts in production. [AI.md](AI.md#where-i-went-against-the-docs) explains what this demo does instead.
- `@storyblok/react` defines `AssetFieldValue` and `MultilinkFieldValue` but doesn't export them, so this demo has its own small versions in `src/types/storyblok.ts`.
- A number field arrives as a string (`"2"`, not `2`), so `post_list` parses `limit` before using it.
- A folder's start page sets its own slug. The assistant sent `index`, and Storyblok saved it as `blog`, with a full slug of `blog/`. The Content Delivery API returns the start page for both `blog` and `blog/`, so the blog page needed no special routing.
