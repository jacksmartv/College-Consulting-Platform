import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef } from 'react'
import type { CalendarEvent } from '~/types/calendarEvents'

export default function NewCalendar({
	open,
	setClose,
	activeCalendar
}: {
    open: boolean
    setClose: (opt: boolean) => void
    activeCalendar?: CalendarEvent
}) {
	const transition = useNavigation()
	const formRef = useRef<HTMLFormElement>(null)
	const isAdding = transition.state === 'submitting' && transition.formData.get('_action') === 'create'
	useEffect(() => {
		if (!isAdding && formRef.current) {
			if (formRef.current)
				formRef.current.reset()
			setClose(false)
			window.location.reload()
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
						<p className="text-2xl text-blue py-3 font-bold">Edit {activeCalendar?.calendarType === 'ed' ? 'Early Admissions College Counseling Calendar' : activeCalendar?.calendarType}</p>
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
						replace
						ref={formRef}
						encType="multipart/form-data"
						className="flex flex-col"
					>
						<input type="hidden" name="calendarType" value={activeCalendar?.calendarType} />
						<input type="hidden" name="id" value={activeCalendar?._id.$oid} />
						<input type="hidden" name="lastUpdated" value={activeCalendar?.lastUpdated} />
						<label className="block py-12">
							<span className="sr-only">Choose a calendar file</span>
							<input type="file" className="block w-full text-sm text-slate-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-violet-50 file:text-violet-700
                            hover:file:bg-violet-100" accept="application/pdf" name="calendarUrl" />
						</label>

						<button
							type="submit"
							name="_action"
							value="create"
							className="bg-blue text-white py-2 px-5 rounded-md"
							disabled={isAdding}
						>
                            Update
						</button>
					</Form>
				</div>
			</div >
		</Dialog >
	)
}
