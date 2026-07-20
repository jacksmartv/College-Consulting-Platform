import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef } from 'react'

export default function NewTest({
	open,
	setClose,
	fullPath
}: {
	open: boolean
	setClose: (opt: boolean) => void
	fullPath: string
}) {
	const transition = useNavigation()

	const isAdding = transition.state === 'submitting' && transition.formData.get('_action') === 'newTest'

	const formRef = useRef<HTMLFormElement>(null)

	useEffect(() => {
		if (!isAdding && formRef.current) {
			if (formRef.current)
				formRef.current.reset()
			setClose(false)
		}
	}, [isAdding])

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
						<p className="text-2xl text-blue py-3 font-bold">Add Test</p>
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
						method="POST"
						encType="multipart/form-data"
						replace
						ref={formRef}
					>
						<input type="hidden" name="path" value={fullPath} />

						<div className="flex w-full flex-col space-y-3 py-3">
							<label htmlFor="name">Name</label>
							<input
								type="text"
								id="name"
								name="name"
								placeholder="file name"
								required
							/>
						</div>

						<div className="py-4">
							<label className="block">
								<span className="sr-only">Choose profile photo</span>
								<input
									type="file"
									name="file"
									id='file'
									className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-violet-700 hover:file:bg-primary"
								/>
							</label>
						</div>

						<button
							type="submit"
							name="_action"
							value="newTest"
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
