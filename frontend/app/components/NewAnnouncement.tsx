import { Dialog } from '@headlessui/react'
import { Form } from '@remix-run/react'
import TextArea from './molecules/form/TextArea'

export default function NewAnnouncement({
	open,
	setClose
}: {
    open: boolean
    setClose: (opt: boolean) => void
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
						<p className="text-2xl text-blue py-3 font-bold">Add Announcement</p>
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
						onSubmit={() => {
							setClose(false)
						}}
					>
						<h3 className="text-blue py-4">General</h3>
						<div className="flex flex-col w-full gap-4">
							<label htmlFor="title">Title</label>
							<input type="text" id="title" name="title" placeholder="title here" />
						</div>

						<div className="flex flex-col w-full gap-4 py-2">
							<label htmlFor="body">Body</label>
							<TextArea name="body" id="body" placeholder="body here" />
						</div>

						<div className="flex flex-col w-full gap-4 py-2">
							<label htmlFor="dateStart">Date start</label>
							<input
								type="date"
								id="dateStart"
								name="dateStart"
								placeholder="date start here"
							/>
						</div>

						<div className="flex flex-col w-full gap-4 py-2">
							<label htmlFor="dateEnd">Date end</label>
							<input
								type="date"
								id="dateEnd"
								name="dateEnd"
								placeholder="date end here"
							/>
						</div>

						<button
							type="submit"
							name="_action"
							value="create"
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
