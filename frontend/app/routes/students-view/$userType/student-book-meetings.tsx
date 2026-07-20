import { useLoaderData } from '@remix-run/react'
import type { LoaderFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import StudentsBookMeetings from '~/components/organisms/StudentsBookMeetings'
import { Meeting } from '~/types/meeting'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'

export const meta = () => {
	return {
		title: 'Book My Meetings'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const meetings = await fetch(`${API_URL}/meetings`)

	return await meetings.json()
}

export default function StudentBookMeetingsPage() {
	const { data } = useLoaderData<{ data: Meeting[] }>()

	return <Fragment>
		<StudentsViewNav />
		<StudentsBookMeetings {...{ data }} />
	</Fragment>
}
