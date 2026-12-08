# Modelling content in Storyblok with an AI assistant

This demo's content model was built by an AI assistant through Storyblok's MCP server, without opening the Block Library. This page explains what a content model is in Storyblok, how the assistant built this one and the mistake to watch for.

## Stories and blocks

In Storyblok, each website is a space and each page of content is a story. A story gets its fields from a block. There are three kinds of blocks, two of which are used in this demo:

- A content type sits at the root of a story. This demo has two: `page` and `post`.
- A nestable block goes inside another block, such as `hero`, `card_grid` and `card`.
- A universal block that can be used as a content type block and nestable block.

A block holds fields: text, rich text, an image, a link and so on. Nesting comes from one field type, the blocks field, which holds a list of other blocks. You choose which blocks it accepts. Here, `page.body` accepts `hero`, `card_grid`, `text_section` and `post_list`, and `card_grid.cards` only accepts `card`. As a result, an editor builds a page from sections, and one of those sections holds a list of cards.

## Connecting the assistant

Storyblok's MCP server gives an AI assistant tools for the Management API, so it can read and create blocks, stories and assets in your space. The [MCP server guide](https://www.storyblok.com/docs/tooling/mcp-server) covers the setup for each assistant. I used Claude Code with Storyblok's plugin, which signs you in through OAuth and installs [Storyblok Agent Skills](https://www.storyblok.com/lp/agent-skills) to guide the assistant.

## Asking for the model

Describe the model in plain words and give the assistant your space ID, from Settings → Space. The [README's prompt](README.md#1-set-up-a-storyblok-space) is a good start. The assistant turns your description into one call per block. This is the call it made for the card grid (trimmed):

```json
{
	"operation": "createComponent",
	"parameters": {
		"space_id": 297106567497316,
		"component": {
			"name": "card_grid",
			"is_root": false,
			"is_nestable": true,
			"schema": {
				"headline": { "type": "text", "pos": 0 },
				"intro": { "type": "textarea", "pos": 1 },
				"cards": {
					"type": "bloks",
					"pos": 2,
					"restrict_components": true,
					"component_whitelist": ["card"]
				}
			}
		}
	}
}
```

`is_root` and `is_nestable` set the kind of block. `component_whitelist` lists the blocks the `cards` field accepts. The assistant created `card` before `card_grid`, so the list only named a block that already existed.

## The mistake to watch for

Things go wrong when you change a block that already exists. An update through the Management API replaces the block's whole schema. If you ask for a new field on `hero` and the assistant sends only that field, every other field disappears from the block.

The safe order is read, change, write: fetch the block, add the new field to the ones it has, and send the whole schema back with each field's existing `id`. Storyblok Agent Skills tell the assistant to do this, and it did here. With a different setup, check the update before you approve it.

## Checking the result

What the assistant says it did isn't proof. Open the Block Library in Storyblok, or ask the assistant to read the blocks back, then create a story and look at the fields an editor sees. The MCP server can't change space settings either, so you still set the Visual Editor's preview URL yourself, under Settings → Visual Editor.

## From the model to your site

Every block name is also a key in the frontend. `src/lib/storyblok.tsx` maps `card_grid` to the React component that renders it, and the card grid renders each card through the same map. The names have to match exactly, or the block renders nothing.
