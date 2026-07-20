import { useLoaderData } from '@remix-run/react'
import type { LoaderFunction, MetaFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import CopyParentEmail from '~/components/atoms/CopyParentEmail'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import RequestIframes from '~/components/RequestIframes'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'
import { useUser } from '~/utils/useRootData'

export const meta: MetaFunction = () => {
	return {
		title: 'College Applications Essay-Editing Request Form'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const requests = await fetch(`${API_URL}/editingRequests/62d4433819de4f28bd333449`)

	return await requests.json()
}

export default function StudentEditingRequests() {
	const user = useUser()
	const loadData = useLoaderData()

	if (!user)
		return null

	return (
		<Fragment>
			<StudentsViewNav />
			<section className="py-4 px-20">
				<h2 className="text-xl font-bold">Request College App Essay Editing</h2>
				<section className="flex justify-center items-center flex-col">
					{user.parentEmail && <div className="mb-2">
						<div className="text-center text-xl font-primary flex items-center gap-4">
							<p className="text-[#bb0a1e]">Your Family Email Address is: </p><CopyParentEmail email={user.parentEmail} />
						</div>
					</div>}
					<section className="border-2 w-[60rem] border-card">
						<div>
							{loadData.data && <section>
								<RequestIframes iframe={loadData.data.collegeEssayEditingLink} />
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
		</Fragment>
	)
}
