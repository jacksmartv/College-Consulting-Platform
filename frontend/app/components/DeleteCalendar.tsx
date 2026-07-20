import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef } from 'react'
import type { CalendarEvent } from '~/types/calendarEvents'

export default function DeleteCalendar({
	open,
	setClose,
	deleteCalendar
}: {
    open: boolean
    setClose: (opt: boolean) => void
    deleteCalendar?: CalendarEvent
}) {
	const transition = useNavigation()
	const formRef = useRef<HTMLFormElement>(null)
	const isDeleting = transition.state === 'submitting' && transition.formData.get('_action') === 'delete'
	useEffect(() => {
		if (!isDeleting && formRef.current) {
			if (formRef.current)
				formRef.current.reset()
			setClose(false)
			window.location.reload()
		}
	}, [isDeleting])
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
						<p className="text-2xl text-blue py-3 font-bold">Delete {deleteCalendar?.calendarType === 'ed' ? 'Early Admissions College Counseling Calendar' : deleteCalendar?.calendarType}</p>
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
						ref={formRef}
						replace
						encType="multipart/form-data"
						className="flex flex-col"
					>
						<input type="hidden" name="calendarType" value={deleteCalendar?.calendarType} />
						<input type="hidden" name="id" value={deleteCalendar?._id.$oid} />
						<input type="hidden" name="lastUpdated" value={deleteCalendar?.lastUpdated} />
						<input type="hidden" name="calendarUrl" value={deleteCalendar?.calendarUrl} />
						<input type="hidden" name="delcal" value="true" />

						<button
							type="submit"
							name="_action"
							value="delete"
							id='sub1'
							className="bg-blue text-white py-2 px-5 rounded-md"
						>
              Delete
						</button>
					</Form>
				</div>
			</div >
		</Dialog >
	)
}
