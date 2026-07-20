import { Dialog } from '@headlessui/react'
import { Form, useNavigation } from '@remix-run/react'
import { useEffect, useRef } from 'react'
import type { AppsGuide } from '~/types/appsGuide'

export default function DeleteAppsGuide({
	open,
	setClose,
	deleteGuide
}: {
    open: boolean
    setClose: (opt: boolean) => void
    deleteGuide?: AppsGuide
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
						<p className="text-2xl text-blue py-3 font-bold">Delete {deleteGuide?.appsguideType}</p>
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
						<input type="hidden" name="appsGuideType" value={deleteGuide?.appsguideType} />
						<input type="hidden" name="id" value={deleteGuide?._id.$oid} />
						<input type="hidden" name="lastUpdated" value={deleteGuide?.lastUpdated} />
						<input type="hidden" name="appsGuideUrl" value={deleteGuide?.appsguideUrl} />
						<input type="hidden" name="delguide" value="true" />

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
