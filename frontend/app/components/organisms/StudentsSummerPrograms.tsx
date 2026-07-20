import React from 'react'
import Iframe from '../Iframe'
import { useUser } from '~/utils/useRootData'

export default function StudentsSummerPrograms() {
	const user = useUser()

	if (!user) return null

	return (
		<div className="font-primary">
			{user?.summerProgramsLink
				? <Iframe iframe={user.summerProgramsLink} />
				: <div className="flex justify-center items-center h-full w-full py-40 font-primary">
					<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
						<h3 className="text-2xl font-bold py-4">
							Hello {user?.name.split(' ').at(0)}!
						</h3>
						<p className="text-2xl font-bold py-4">
							Your summer programs link will be available shortly.
						</p>
						<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
					</div>
				</div>
			}
		</div>
	)
}
