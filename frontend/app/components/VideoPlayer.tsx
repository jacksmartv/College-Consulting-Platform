import { Dialog } from '@headlessui/react'

export default function VideoPlayer({
	open,
	setClose,
	selected
}: {
	open: boolean
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	selected: any
	setClose: (open: boolean) => void
}) {
	const link = selected?.embed?.html.split(' ')[1].split('"')[1]

	const output = `<iframe src="${link}" width="1000" height="700" allowfullscreen allow="autoplay; encrypted-media" frameborder="0" style="border: 0;"></iframe>`

	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

				<div className="relative bg-white rounded mx-auto">
					<div dangerouslySetInnerHTML={{ __html: output }} />
				</div>
			</div>
		</Dialog>
	)
}
