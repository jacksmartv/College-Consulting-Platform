import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import TextArea from './molecules/form/TextArea'

export default function NewHighSchool({
	open,
	setClose
}: {
	open: boolean
	setClose(opt: boolean): void
}) {
	const transition = useNavigation()

	// TODO: add classes options to form
	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />
				<div className="relative bg-white rounded w-[80rem] h-[40rem] overflow-y-auto py-5 px-7 font-primary">
					<Dialog.Title className="flex justify-between items-center gap-20">
						<h3 className="py-5 font-bold text-blue text-2xl">Add new high school</h3>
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
						<fieldset disabled={transition.state === 'submitting'}>
							<input type="hidden" name="type" value="new" />

							<h3 className="text-blue font-bold text-xl py-6">Basic Info</h3>
							<section className="grid grid-cols-2 gap-4">
								<section className="flex flex-col gap-4">
									<div className="flex justify-between">
										<label htmlFor="name">Name</label>
										<input
											type="text"
											id="name"
											name="name"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="grades">Grades</label>
										<input
											type="text"
											id="grades"
											name="grades"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="tier">Tier</label>
										<input
											type="text"
											id="tier"
											name="tier"
											className="w-3/5"
										/>
									</div>
								</section>

								<section className="flex flex-col gap-4">
									<div className="flex justify-between">
										<label htmlFor="location">Location</label>
										<input
											type="text"
											id="location"
											name="location"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="address">Private School</label>
										<select name="isPrivate" className="w-3/5">
											<option value="">Select option</option>
											<option value="true">Yes</option>
											<option value="true">No</option>
										</select>
									</div>
								</section>
							</section>

							<div>
								<h3 className="text-blue font-bold text-xl py-6">Notes</h3>
								<section className="flex gap-6 flex-col">
									<div className="flex justify-between gap-28">
										<label htmlFor="notes">Notes</label>
										<TextArea
											name="notes"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between gap-28">
										<label htmlFor="notes">Tier Notes</label>
										<TextArea
											name="tierNotes"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between gap-28">
										<label htmlFor="notes">Schedule</label>
										<TextArea
											name="scheduleNotes"
											className="w-3/5"
										/>
									</div>
								</section>
							</div>

							<div>
								<h1 className="font-bold text-blue text-xl py-5">Classes</h1>
								<p>O in list</p>

								<div className="bg-subheader text-blue rounded-md py-10 px-5 my-5">
									<p className="text-center font-bold">No results</p>
								</div>
							</div>

							<input
								type="submit"
								value={transition.state === 'submitting' ? 'Saving...' : 'Save'}
								className="bg-blue text-white font-bold py-2 px-4 rounded-md"
							/>
						</fieldset>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
