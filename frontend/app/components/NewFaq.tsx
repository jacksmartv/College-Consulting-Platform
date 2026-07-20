import { Dialog } from '@headlessui/react'
import { Form, useActionData } from '@remix-run/react'
import { useEffect } from 'react'
import toast from 'react-hot-toast'
import TextArea from './molecules/form/TextArea'

export default function NewFaq({
	open,
	setOpen
}: {
	open: boolean
	setOpen: (open: boolean) => void
}) {
	const actionData = useActionData()

	useEffect(() => {
		if (actionData?.formSucess) {
			toast.success('FAQ added')
			setOpen(false)
		}
	}, [actionData])

	return (
		<Dialog
			open={open}
			onClose={() => setOpen(false)}
			className="fixed z-10 inset-0 overflow-y-auto shadow-md font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

				<div className="relative bg-white rounded w-[60rem] max-h-[40rem] overflow-y-auto mx-auto py-6 px-5">
					<Dialog.Title className="flex justify-between">
						<p className="text-2xl text-blue py-3 font-bold">Add new FAQ</p>
						<button
							className="text-3xl outline-none text-blue focus:outline-none"
							onClick={() => {
								setOpen(false)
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

					<Form method="POST">
						<div className="py-2">
							<label htmlFor="topic">Topic</label>
							<input
								type="text"
								className="w-full rounded-sm"
								id="topic"
								name="topic"
								placeholder="topic"
								required
							/>
						</div>

						<div className="py-2">
							<label htmlFor="question">Question</label>

							<TextArea
								placeholder="question here"
								id="question"
								name="question"
								className="w-full"
							/>
						</div>

						<div className="py-2">
							<label htmlFor="answer">Answer</label>

							<TextArea
								placeholder="answer here"
								id="answer"
								name="answer"
								className="w-full"
							/>
						</div>

						<input
							type="submit"
							className="w-full bg-blue cursor-pointer text-white rounded-sm py-3"
						/>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
