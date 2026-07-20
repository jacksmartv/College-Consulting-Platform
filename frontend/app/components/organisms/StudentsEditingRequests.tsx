import { useLoaderData } from '@remix-run/react'
import React from 'react'
import CopyParentEmail from '../atoms/CopyParentEmail'
import RequestIframes from '../RequestIframes'
import { useUser } from '~/utils/useRootData'

export interface EditingRequest {
	_id: string;
	summerProgramsEssayEditingLink: string;
	collegeEssayEditingLink: string;
	collegeAppCheckEmbedLink: string;
	seminarsAndWorkshopsLink: string;
}

export default function StudentsEditingRequests() {
	const user = useUser()
	const { data } = useLoaderData<{ data: EditingRequest }>()

	if (!user)
		return null

	return (
		<section className="py-4 px-20 font-primary">
			<h2 className="text-xl font-bold">Request Summer App Essay-Editing</h2>
			<section className="flex justify-center items-center flex-col">
				{user.parentEmail && <div className="mb-2">
					<div className="text-center text-xl font-primary flex items-center gap-4">
						<p className="text-[#bb0a1e]">Your Family Email Address is: </p><CopyParentEmail email={user.parentEmail} />
					</div>
				</div>}
				<section className="border-2 w-[60rem] border-card">
					<div>
						{data?.summerProgramsEssayEditingLink && <section>
							<RequestIframes iframe={data?.summerProgramsEssayEditingLink} />
						</section>}
					</div>
				</section>
				{user.parentEmail && <div className="mt-2">
					<div className="text-center text-xl font-primary flex items-center gap-4">
						<p className="text-[#bb0a1e]">Your Family Email Address is: </p><CopyParentEmail email={user.parentEmail} />
					</div>
				</div>}
			</section>
		</section>
	)
}
