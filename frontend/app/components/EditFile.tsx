import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef } from 'react'
import TextArea from '~/components/molecules/form/TextArea'
import { FileDoc } from '~/types/filedoc'

export default function EditFile({
	open,
	setClose,
	file
}: {
	open: boolean
	file: FileDoc | undefined
	setClose: (open: boolean) => void
}) {
	const transition = useNavigation()

	const formRef = useRef<HTMLFormElement>(null)

	const isAdding = transition.state === 'submitting' &&
		(transition.formData.get('_action') === 'update' || transition.state === 'submitting') &&
		transition.formData.get('_action') === 'delete'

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
						Edit file
					</h3>

					<Form
						method="post"
						encType="multipart/form-data"
						className="flex gap-5 flex-col"
						replace
						ref={formRef}
					>
						<input type="hidden" name="id" value={file?.gridID.$oid} />
						<div>
							<label htmlFor="name">Name</label>
							<input
								type="text"
								className="w-full rouned-sm"
								id="name"
								name="name"
								defaultValue={file?.name + ''}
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
								defaultValue={file?.description}
								className="w-full"
							/>
						</div>

						<button
							className="bg-blue w-full cursor-pointer rounded-sm text-white px-2 py-3"
							type="submit"
							name="_action"
							value="update"
						>
							Save
						</button>
					</Form>

					<Form className="mt-6" method="post"
						encType="multipart/form-data"
						replace
						ref={formRef}>
						<input type="hidden" name="id" value={file?.gridID.$oid} />
						<button
							className="bg-red w-full cursor-pointer rounded-sm bg-blue text-white px-2 py-3"
							type="submit"
							name="_action"
							value="delete"
						>
							Delete
						</button>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
