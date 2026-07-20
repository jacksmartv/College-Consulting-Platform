import type { LoaderFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import type { MetaFunction } from '@remix-run/node'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import Meetings from '~/components/organisms/StudentMeetings'
import { requireUserToken } from '~/utils/session.server'

export const meta: MetaFunction = () => {
	return {
		title: 'Student Meetings',
		description: 'Student Meetings'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export default function Page() {
	return <Fragment>
		<StudentsViewNav />
		<Meetings />
	</Fragment>
}
