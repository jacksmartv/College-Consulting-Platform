import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef, useState } from 'react'
import { PracticeTest } from '~/types/practiceTest'

export default function RenameTest({
	open,
	setClose,
	file
}: {
	open: boolean
	file: PracticeTest | undefined
	setClose: (open: boolean) => void
}) {
	if (!file) return null

	const transition = useNavigation()

	const formRef = useRef<HTMLFormElement>(null)

	const isRenaming = transition.state === 'submitting' && transition.formData.get('_action') === 'rename'
	const [currentName, setCurrentName] = useState(file.name)

	useEffect(() => {
		if (!isRenaming && formRef.current) {
			if (formRef.current)
				formRef.current.reset()
			setClose(false)
		}
	}, [isRenaming])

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
						Update {file?.isFolder ? 'folder' : 'file'} {file?.name} name
					</h3>

					<Form
						method="post"
						encType="multipart/form-data"
						className="flex gap-5 flex-col"
						replace
						ref={formRef}
					>
						<input type="hidden" name="id" value={file?._id.$oid} />
						<div>
							<label htmlFor="name">Name</label>
							<input
								type="text"
								className="w-full rouned-sm"
								id="name"
								name="name"
								value={currentName}
								onChange={(e) => {
									setCurrentName(e.target.value)
								}}
								placeholder="name"
							/>
						</div>

						<button
							className="bg-blue w-full cursor-pointer rounded-sm text-white px-2 py-3"
							name="_action"
							value="rename"
							disabled={isRenaming}
						>
							Update
						</button>
					</Form>

				</div>
			</div>
		</Dialog>
	)
}
