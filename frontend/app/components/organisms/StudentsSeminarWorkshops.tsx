import { useLoaderData } from '@remix-run/react'
import Iframe from '../Iframe'
import { useUser } from '~/utils/useRootData'

export default function StudentsSeminarWorkshops() {
	const user = useUser()
	const globalLinks = useLoaderData()

	if (!user) return null

	return (
		<div>
			{globalLinks?.seminarsAndWorkshopsAcademic && globalLinks?.seminarsAndWorkshopsGoldPlat
				? <Iframe iframe={user.program === 'New Academic Counseling Program' ? globalLinks.seminarsAndWorkshopsAcademic : globalLinks.seminarsAndWorkshopsGoldPlat} />
				: <div className="flex justify-center items-center h-full w-full py-40 font-primary">
					<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
						<h3 className="text-2xl font-bold py-4">
							Hello {user?.name.split(' ')[0]}!
						</h3>
						<p className="text-2xl font-bold py-4">
							Your seminars and workshops link will be available shortly.
						</p>
						<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
					</div>
				</div>
			}
		</div>
	)
}
