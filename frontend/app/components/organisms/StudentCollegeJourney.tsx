import Iframe from '../Iframe'
import { useUser } from '~/utils/useRootData'

export default function CollegeJourney() {
	const user = useUser()

	if (!user) return null

	return <section>
		{user?.collegeJourneyLink
			? <><div style={{ maxWidth: '90%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
				<h1 className="flex items-center space-x-4">
					<span className="text-blue font-bold text-4xl">My College App Checks</span>
				</h1>
			</div><Iframe iframe={user.collegeJourneyLink} /></>
			: <><div style={{ maxWidth: '90%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
				<h1 className="flex items-center space-x-4">
					<span className="text-blue font-bold text-4xl">My College App Checks</span>
				</h1>
			</div><div className="flex justify-center items-center h-full w-full py-40 font-primary">
				<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
					<h3 className="text-2xl font-bold py-4">
							Hello {user?.name.split(' ').at(0)}!
					</h3>
					<p className="text-2xl font-bold py-4">
							Your college journey link will be available shortly
					</p>
					<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
				</div>
			</div></>}
	</section>
}
