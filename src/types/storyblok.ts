/*
 * Types for the blocks in this space, written by hand to match the schema
 * the Storyblok MCP server created. If you add a field in Storyblok, add it
 * here too: nothing checks the two stay in step.
 */

import type {
	StoryblokBlockData,
	StoryblokRichTextDoc,
} from '@storyblok/react';

/**
 * Props every block receives on top of `block` and `editable`. `preview` is
 * true inside the Visual Editor, so a block that fetches its own data, like the
 * post list, knows to fetch drafts too. Blocks that render nested blocks pass
 * it on.
 */
export type BlockProps = {
	preview: boolean;
};

/**
 * An asset field. Storyblok stores the whole asset object, not a URL: the
 * image itself is at `filename`, and the alt text an editor wrote is at `alt`.
 * An empty asset field still arrives as an object, with an empty `filename`.
 */
export type AssetField = {
	id: number | null;
	filename: string;
	alt: string | null;
};

/**
 * A link field (multilink). Links to a story carry the story's path in
 * `cached_url`; external links carry the address in `url`. An empty link field
 * still arrives as an object, with both empty.
 */
export type LinkField = {
	linktype: 'story' | 'url' | 'email' | 'asset';
	cached_url?: string;
	url?: string;
};

export type CardBlock = {
	title: string;
	intro?: string;
	image?: AssetField;
	link?: LinkField;
};

export type CardGridBlock = {
	headline?: string;
	intro?: string;
	// Nested blocks. The schema only allows `card` here.
	cards?: StoryblokBlockData[];
};

export type HeroBlock = {
	headline: string;
	intro?: string;
	image?: AssetField;
};

export type TextSectionBlock = {
	headline?: string;
	body?: StoryblokRichTextDoc;
};

export type PostListBlock = {
	headline?: string;
	// Number fields arrive as strings, so this is parsed before use.
	limit?: string;
};

export type PageBlock = {
	// The schema allows `hero`, `card_grid`, `text_section` and `post_list`.
	body?: StoryblokBlockData[];
};

/**
 * The `post` content type: each story in the `blog` folder is one. `date` is
 * a date field, which Storyblok stores as `YYYY-MM-DD HH:mm`.
 */
export type PostBlock = {
	title: string;
	date?: string;
	excerpt?: string;
	image?: AssetField;
	body?: StoryblokRichTextDoc;
};
