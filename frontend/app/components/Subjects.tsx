import { Fragment } from 'react'
import type { Subject } from '~/types/summerPrograms'

export default function Subjects(subjects: Subject[]) {
	return (
		<Fragment>
			{subjects.map((subject, index) => (
				<span key={index} className="inline-block mr-2">
					{subject}
				</span>
			))}
		</Fragment>
	)
}
