import type { LoaderFunction, MetaFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import StudentsSeminarWorkshops from '~/components/organisms/StudentsSeminarWorkshops'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const req = await fetch(`${API_URL}/editingRequests/6302012c85c1b35902ee1fce`)
	const resp = await req.json()

	return resp?.data
}

export const meta: MetaFunction = () => ({
	title: 'Seminars and Workshops'
})

export default function Meetings() {
	return <Fragment>
		<StudentsViewNav />
		<StudentsSeminarWorkshops />
	</Fragment>
}
