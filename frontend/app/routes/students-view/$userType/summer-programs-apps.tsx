import type { LoaderFunction, MetaFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import StudentsSummerPrograms from '~/components/organisms/StudentsSummerPrograms'
import { requireUserToken } from '~/utils/session.server'
import StudentViewNav from '~/components/molecules/StudentsViewNav'

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export const meta: MetaFunction = () => ({
	title: 'Summer Programs Applications'
})

export default function Meetings() {
	return <Fragment>
		<StudentViewNav />
		<StudentsSummerPrograms />
	</Fragment>
}
