/*
 * Types for the blocks in this space, written by hand to match the schema
 * the Storyblok MCP server created. If you add a field in Storyblok, add it
 * here too: nothing checks the two stay in step.
 */

import type { StoryblokBlockData } from '@storyblok/react';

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
};

export type PageBlock = {
	// The schema allows `hero` and `card_grid` here.
	body?: StoryblokBlockData[];
};
