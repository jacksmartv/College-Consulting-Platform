import { V2_MetaFunction } from '@remix-run/node'
import type { LoaderFunction } from '@remix-run/server-runtime'
import StudentsSeminarWorkshops from '~/components/organisms/StudentsSeminarWorkshops'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const req = await fetch(`${API_URL}/editingRequests/6302012c85c1b35902ee1fce`)
	const resp = await req.json()

	return resp?.data
}

export const meta: V2_MetaFunction = () => ([{
	title: 'Seminars and Workshops'
}])

export default function Meetings() {
	return <StudentsSeminarWorkshops />
}
