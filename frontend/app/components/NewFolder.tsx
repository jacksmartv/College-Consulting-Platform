import { Dialog } from '@headlessui/react'
import { Form } from '@remix-run/react'

export default function NewFolder({
	open,
	setClose,
	fullPath
}: {
	open: boolean
	setClose: (opt: boolean) => void
	fullPath?: string
}) {
	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto shadow-md font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

				<div className="relative bg-white rounded w-[50rem] max-h-[40rem] overflow-y-auto mx-auto py-6 px-5">
					<Dialog.Title className="flex justify-between">
						<p className="text-2xl text-blue py-3 font-bold">Add Folder</p>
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

					<Form
						method="post"
						action="/files/tests"
						onSubmit={() => {
							setClose(false)
						}}
					>
						<input type="hidden" name="path" value={fullPath} />

						<div className="flex w-full flex-col space-y-3 py-3">
							<label htmlFor="name">Name</label>
							<input
								type="text"
								id="name"
								name="name"
								placeholder="folder name"
								required
							/>
						</div>

						<button
							type="submit"
							name="_action"
							value="newFolder"
							className="bg-blue text-white py-2 px-5 rounded-md"
						>
							Save
						</button>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
