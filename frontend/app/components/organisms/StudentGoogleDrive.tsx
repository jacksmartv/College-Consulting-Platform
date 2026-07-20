import { useEffect, useState } from 'react'
import Iframe from '../Iframe'
import { useUser } from '~/utils/useRootData'

export default function GoogleDrive() {
	const user = useUser()
	const [loader, setLoader] = useState(false)
	useEffect(() => {
		if (user?.googleDriveLink) {
			setLoader(true)
			const iframeDoc = (window as any).frames.googleDoc
			iframeDoc.onload = () => {
				setLoader(false)
			}
		}
	}, [])
	if (!user) return null

	return (
		<div>
			<div style={{ maxWidth: '90%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
				<h1 className="flex items-center space-x-4">
					<span className="text-blue font-bold text-4xl">My Drive</span>
				</h1>
			</div>
			<div style={{ maxWidth: '90%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
      This is a snapshot of your files that we have stored for you.<br /> <br />Clicking on any of these will open a new tab to view the file or folder directly in Google Drive.<br />You cannot add things directly to this folder at this time.<br /><br />
      Please email us at <a className="text-blue py-4 font-bold" href='mailto:admissions@example.com' >admissions@example.com</a> (Premium/Standard Students) or <a className="text-blue py-4 font-bold" href="mailto:counseling@example.com" >counseling@example.com</a> (Academic Students)  and we will add your additional files here.

				{loader && <div className="flex justify-center items-center h-full w-[60rem] text-2xl font-bold py-40 font-primary">Loading...</div>}
			</div>
			{user?.googleDriveLink
				? <Iframe iframe={user.program === 'Senior Cohort' || user.program === 'New Academic Counseling Program' ? user.googleDriveLink : user.googleDriveLink} />
				: <div className="flex justify-center items-center h-full w-full py-30 font-primary">
					<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
						<h3 className="text-2xl font-bold py-4">
							Hello {user?.name.split(' ')[0]}!
						</h3>
						<p className="text-2xl font-bold py-4">
							Your My Drive link will be available shortly.
						</p>
						<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
					</div>
				</div>
			}
		</div>
	)
}
