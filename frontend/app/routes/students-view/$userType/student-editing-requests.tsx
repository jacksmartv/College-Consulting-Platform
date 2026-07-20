import type { LoaderFunction, MetaFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import StudentsEditingRequests from '~/components/organisms/StudentsEditingRequests'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'
import StudentViewNav from '~/components/molecules/StudentsViewNav'

export const meta: MetaFunction = () => {
	return {
		title: 'Summer Applications Essay-Editing Request Form'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const requests = await fetch(`${API_URL}/editingRequests/62d4433819de4f28bd333449`)

	console.log(request.text())

	const editingResponse = await requests.json()

	// console.log(editingResponse)

	return editingResponse
}

export default function StudentEditingRequests() {
	return <Fragment>
		<StudentViewNav />
		<StudentsEditingRequests />
	</Fragment>
}
