/**
 * Formats a Storyblok date field (`2026-12-01 00:00`) for display, such as
 * "1 December 2026". Returns `undefined` for an empty field.
 *
 * The value has no time zone, so it's read and formatted as UTC. Otherwise a
 * server west of UTC would show the day before.
 */
export default function formatDate(value?: string) {
	if (!value) {
		return undefined;
	}

	const date = new Date(`${value.replace(' ', 'T')}Z`);

	return {
		iso: date.toISOString().slice(0, 10),
		label: date.toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			timeZone: 'UTC',
		}),
	};
}
