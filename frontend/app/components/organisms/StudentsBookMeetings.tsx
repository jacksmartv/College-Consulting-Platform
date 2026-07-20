import React from 'react'
import { Meeting } from '~/types/meeting'
import { classNames } from '~/utils/others'
import { useUser } from '~/utils/useRootData'

export default function StudentsBookMeetings({ data }: { data: Meeting[] }) {
	const user = useUser()

	if (!user) return null

	return <section className="py-6 px-[10rem] font-primary">
		<h3 className="font-bold text-xl font-primary">Book My Meetings</h3>
		{data && <section>
			{data.length !== 0 &&
				data
					.filter((item: Meeting) => item.program === user.program)
					.map((meeting: Meeting, index: number) =>
						<div key={index} className="flex justify-between items-center py-4">
							<div className={classNames(index % 2 === 0 ? 'bg-[#ebebeb]' : '', 'grid grid-cols-3 gap-[5rem] justify-between')}>
								<h3 className="col-span-2 px-1 py-2">{user.program === 'New Academic Counseling Program' ? 'Academic' : 'College Counseling'} Meeting #{index + 1}  {meeting.program === 'New Academic Counseling Program' ? `(${meeting.meetingDate})` : null}</h3>
								<a href={meeting.meetingLink} target="_blank" className="flex gap-2 bg-blue text-white rounded-sm py-2 px-4 col-span-1" rel="noreferrer">
									<span>Book Meeting</span>
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
										<path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
									</svg>
								</a>
							</div>
						</div>
					)}
		</section>
		}
	</section>
}
