export default function NotFound() {
	return (
		<section className="mx-auto max-w-5xl px-6 py-24">
			<h1 className="text-4xl font-bold">Page not found</h1>
			<p className="text-ink-muted mt-4">
				There's no story at this address.{' '}
				<a
					href="/"
					className="text-accent underline underline-offset-4"
				>
					Go to the home page
				</a>
				.
			</p>
		</section>
	);
}
