import type { LoaderFunction } from '@remix-run/server-runtime'
import { V2_MetaFunction } from '@remix-run/node'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'
import StudentEditingRequests from '~/components/organisms/StudentsEditingRequests'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Summer Applications Essay-Editing Request Form'
		}
	]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const requests = await fetch(`${API_URL}/editingRequests/62d4433819de4f28bd333449`)

	return await requests.json()
}

export default function StudentEditingRequestsPage() {
	return <StudentEditingRequests />
}
