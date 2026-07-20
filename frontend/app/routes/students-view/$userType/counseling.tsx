import { LoaderFunction } from '@remix-run/node'
import { Fragment } from 'react'
import type { MetaFunction } from '@remix-run/node'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import StudentCounselling from '~/components/organisms/StudentCounseling'
import { requireUserToken } from '~/utils/session.server'

export const meta: MetaFunction = () => {
	return {
		title: 'Student Counselling',
		description: 'Student Counselling'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export default function Counselling() {
	return <Fragment>
		<StudentsViewNav />
		<StudentCounselling />
	</Fragment>
}
