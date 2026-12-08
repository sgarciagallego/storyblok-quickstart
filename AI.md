# How AI was used to build this demo

I wrote this log during the build and added to it at the end of each phase. The notes on where the AI got Storyblok wrong are in [FINDINGS.md](FINDINGS.md), and the part 2 explanation is in [EXPLAINER.md](EXPLAINER.md).

## Tools used

- Claude Code (Opus 5.5) in the terminal, for both the frontend and the Storyblok space.
- [Storyblok's MCP server](https://www.storyblok.com/docs/tooling/mcp-server), connected through Storyblok's Claude Code plugin and signed in with OAuth.
- [Storyblok Agent Skills](https://www.storyblok.com/lp/agent-skills), installed with the same plugin, for official guidance on content modelling, frontend generation and using the MCP server.
- [Web Quality Skills](https://github.com/addyosmani/web-quality-skills), for accessibility, performance and SEO.

## The prompts that did the most work

### 1. Planning (Claude Code)

_A developer has asked on the Storyblok discord: "I'm evaluating headless CMSs for my site. How fast can I get something real working with Storyblok, and does it play nicely with AI tools?"_

_We'll use Storyblok Agent Skills and /storyblok-use-mcp to create a demo site for the developer. The UI style is your choice, but use the /web-quality-skills guidance so the developer has a good experience with the finished demo._

_The finished demo should be plug and play for a developer to take and use, so think environment variables, `.env.example` and clear documentation (README). Follow my own /novicist coding style, and write useful comments that guide the developer where applicable following best practices for this type of environment._

### 2. A generic site with a blog (MCP-connected assistant)

_The developer didn't say what kind of site they want to build with Storyblok, so we are going to change the site theme. Create a few pages with demo text: "Home", "About", "Blog" and "Contact". The blog should list stories of a `post` content type, which the assistant will create over the Storyblok MCP server along with a few dummy posts. Keep the UI minimal but functional, and use placeholder images where they would improve the finished demo. Use the https://placehold.co/ image service as the placeholder images._

### 3. Splitting the tokens (Claude Code)

_Draft posts should only show in the listing when the access token in use is a preview token. We'll now create a public token that only reads published posts, and build the logic for this. As well as this, we don't know whether the developer is migrating from an existing site, so I'd like to add redirects that editors can change in Storyblok, through a `config` content type, following this tutorial: https://www.storyblok.com/tp/managing-redirects-with-a-headless-cms, however, we may need to put a hold on this as I only have 75 minutes to build this._

## What I rewrote by hand, and why

I didn't write any of the code by hand, because the brief asks for a working demo that can be shared, not hand-written code. Claude Code wrote every file. My part was deciding what to build, guiding the process, ideating and checking the result. This process works incredibly well as long as Claude has the right context, information, and documentation to refer to, which is why I chose to use a few plugins to ensure an easy process when building out this demo. However, I did change the AI generated documentation to make it more human-readable, as well as the process in these places:

- I changed the theme after the first version worked. A site about my hobbies answered a question the developer never asked.
- I wanted drafts kept out of the public site, as this is a feature a developer would end up building themselves anyway. I proposed splitting the tokens and showing drafts whenever the site used a Preview token. The assistant pointed out that every visitor to that deployment would then see unpublished posts, and suggested tying drafts to the Visual Editor's signed check instead. I agreed, and that's what the demo does.
- I suggested creating a redirects config that weren't in the brief, in case the developer was migrating from another site, but as this wasn't confirmed and I didn't have time, I moved them to [what I'd do next](#what-id-do-next).
- I copied the two tokens and set the Visual Editor's preview URLs as this is a gap that the Storyblok MCP cannot do. I also declined a proposed `https://localhost:3000/` preview URL by the AI, because it repeated the default location.
- I tested live editing in the Visual Editor myself, on localhost and on the Vercel preview deployment.

## Where I went against the docs

Storyblok's official Next.js quickstart and its Visual Preview page hard-code `version: 'draft'`, so production would serve unpublished drafts too. This demo checks the Visual Editor's signed `_storyblok_tk` parameters instead, a SHA-1 of `space_id:preview_token:timestamp`. It only fetches drafts when they match, and everyone else gets the published story.

The SDK warns that `renderContent` is a public Server Action and suggests Next.js draft mode to protect it. Draft mode needs an API route in the preview URL, and the docs don't say how Storyblok adds its own query parameters to a preview URL that already has a query string. So the page binds the signed token to the action, and the action checks it again on every call.

The docs use one access token for everything. This demo uses two. The public token can only read published content, so even a bug that asked for drafts couldn't get them.

Links are plain `<a>` tags, not `next/link`. The SDK reference says client-side navigation drops the Visual Editor's URL parameters and stops live editing. With four pages, full page loads cost very little.

## Checks

`pnpm check`, `pnpm typecheck` and `pnpm build` all pass. Every story returns 200, and an unknown slug returns 404.

A request with forged `_storyblok_tk` parameters gets the published page, and a real Visual Editor session gets the draft. The public token returns 401 for a draft request. The space has one unpublished post, "This post is a draft", which appears in the listing only for a signed editor request. Its own page is a 404 for visitors.

The demo runs on Vercel as two environments:

- [Production](https://storyblok-quickstart.vercel.app/) holds only the public token, so a signed editor link still gets the published page.
- [Preview](https://storyblok-quickstart-git-preview-sgarciagallegos-projects.vercel.app/) is the `preview` branch, holds both tokens, and sends `noindex`. The assistant caught that the first preview URL I copied from Vercel pointed at one build, and gave me the branch URL, which always serves the latest build.

Lighthouse on the production build scored 98 to 99 for performance on Home, Blog and a post, and 100 for accessibility, best practices and SEO, with a CLS of 0, although this means very little for a demo, it is just another thing that was tested as part of the plugins I use.

## What I'd do next

- Pages render on demand, because the route reads the query string to spot Visual Editor requests. A `proxy.ts` that sends signed editor requests to a separate preview route would let published pages be static, regenerated by a Storyblok publish webhook.
- The README's prompt for recreating the space describes what the assistant did here, but no one aside me has run it as written.
- I'd add redirects that editors manage in a `config` story, applied at runtime in `proxy.ts`, so a developer moving an existing site across keeps their old URLs.
- I would move the header navigation over to Storyblok.
