import { V2_MetaFunction } from '@remix-run/node'
import { useLoaderData } from '@remix-run/react'
import type { LoaderFunction } from '@remix-run/server-runtime'
import StudentsBookMeetings from '~/components/organisms/StudentsBookMeetings'
import { Meeting } from '~/types/meeting'
import { API_URL } from '~/utils'
import { getDefaultOptions } from '~/utils/http.server'
import { requireUserToken } from '~/utils/session.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Book My Meetings'
		}
	]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const options = await getDefaultOptions(request)

	const meetings = await fetch(`${API_URL}/meetings`, options)

	return await meetings.json()
}

export default function StudentBookMeetings() {
	const { data } = useLoaderData<{ data: Meeting[] }>()

	return <StudentsBookMeetings {...{ data }} />
}
