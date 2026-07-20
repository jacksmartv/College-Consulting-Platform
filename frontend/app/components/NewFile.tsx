import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef } from 'react'
import TextArea from '~/components/molecules/form/TextArea'

export default function NewFile({
	open,
	setClose
}: {
	open: boolean
	setClose: (open: boolean) => void
}) {
	const transition = useNavigation()
	const formRef = useRef<HTMLFormElement>(null)
	const isAdding = transition.state === 'submitting' && transition.formData.get('_action') === 'upload'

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
			<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

				<div className="relative bg-white rounded py-4 px-5 w-[30rem] max-h-[40rem] overflow-y-auto mx-auto">
					<h3 className="text-blue text-2xl font-bold text-center font-primary">
						Add file
					</h3>

					<Form
						method="post"
						encType="multipart/form-data"
						className="flex gap-5 flex-col"
						replace
						ref={formRef}
					>
						<div>
							<label htmlFor="name">Name</label>
							<input
								type="text"
								className="w-full rouned-sm"
								id="name"
								name="name"
								placeholder="name"
							/>
						</div>

						<div>
							<label htmlFor="desc" className="block">
								Description
							</label>

							<TextArea
								name="description"
								placeholder="description here"
								id="desc"
								className="w-full"
							/>
						</div>

						<div>
							<label className="block">
								<span className="sr-only">Choose profile photo</span>
								<input
									type="file"
									name="file"
									required
									className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-violet-700 hover:file:bg-primary"
								/>
							</label>
						</div>

						<button
							className="bg-blue w-full cursor-pointer rounded-sm text-white px-2 py-3"
							type="submit"
							name="_action"
							value="upload"
							disabled={isAdding}
						>
							Save
						</button>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
