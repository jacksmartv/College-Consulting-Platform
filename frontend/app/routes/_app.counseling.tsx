import { V2_MetaFunction } from '@remix-run/node'
import type { LoaderFunction } from '@remix-run/server-runtime'
import StudentCounselling from '~/components/organisms/StudentCounseling'
import { requireUserToken } from '~/utils/session.server'

export const meta: V2_MetaFunction = () => ([{
	title: 'My Counseling Meetings'
}])

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export default function Counselling() {
	return <StudentCounselling />
}
