import { Dialog } from '@headlessui/react'

export default function PreviewBoardLink({
	open,
	setClose,
	value
}: {
	open: boolean
	setClose: (opt: boolean) => void
	value: string
}) {
	// get url from iframe link
	const url = value.match(/"(.*?)"/) ?? []

	const iframe = `<iframe
    src = ${url[1]}
    title = "preview"
    frameborder="0"
    style="position:absolute;bottom:0;left:0;width:100%;height:calc(100% - 80px);border: 0;"
    />`

	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

				<div className="relative bg-white rounded w-[80rem] h-[40rem] py-5 px-7 font-primary">
					<Dialog.Title className="flex justify-between items-center gap-20">
						<span className="py-5 block font-bold text-blue text-xl">
							Preview
						</span>
						<button
							className="text-3xl outline-none text-blue focus:outline-none"
							onClick={() => {
								setClose(false)
							}}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								className="h-10 w-10"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</button>
					</Dialog.Title>

					{url.length > 1
						? (
							<div dangerouslySetInnerHTML={{ __html: iframe }} />
						)
						: (
							<p> No Link Found </p>
						)}
				</div>
			</div>
		</Dialog>
	)
}
