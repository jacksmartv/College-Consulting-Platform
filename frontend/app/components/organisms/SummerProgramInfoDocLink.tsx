import { useLoaderData } from '@remix-run/react'
import { useEffect, useState } from 'react'
import Iframe from '../Iframe'
import { useUser } from '~/utils/useRootData'

export default function SummerProgramInfoDocLink() {
	const user = useUser()
	const globalLinks = useLoaderData()
	const [loader, setLoader] = useState(false)
	useEffect(() => {
		setLoader(true)
		const iframeDoc = (window as any).frames.googleDoc
		iframeDoc.onload = () => {
			setLoader(false)
		}
	}, [])

	if (!user) return null

	return (
		<div>
			<div style={{ maxWidth: '60%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
				<h1 className="flex items-center space-x-4">
					<span className="text-blue font-bold text-4xl">Summer Program Info Doc</span>
				</h1>
			</div>

			<div style={{ maxWidth: '60%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
			This document contains a wealth of information on summer programs most applied to by our students. You can get information like deadlines, application and essay requirements, and other information useful during the application process.
				{loader && <div className="flex justify-center items-center h-full w-[60rem] text-2xl font-bold py-40 font-primary">Loading...</div>}
			</div>

			{globalLinks?.summerProgramInfoDocLink
				? <Iframe iframe={user.program === 'Senior Cohort' ? globalLinks.summerProgramInfoDocLink : globalLinks.summerProgramInfoDocLink} />
				: <div className="flex justify-center items-center h-full w-full py-40 font-primary">
					<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
						<h3 className="text-2xl font-bold py-4">
							Hello {user?.name.split(' ')[0]}!
						</h3>
						<p className="text-2xl font-bold py-4">
							Your Summer Program Info Doc link will be available shortly.
						</p>
						<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
					</div>
				</div>
			}
		</div>
	)
}
