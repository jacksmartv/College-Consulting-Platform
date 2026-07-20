import type { LoaderFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import type { MetaFunction } from '@remix-run/node'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import { requireUserToken } from '~/utils/session.server'
import GoogleDrive from '~/components/organisms/StudentGoogleDrive'

export const meta: MetaFunction = () => {
	return {
		title: 'Student My Drive',
		description: 'Student My Drive'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export default function Page() {
	return <Fragment>
		<StudentsViewNav />
		<GoogleDrive />
	</Fragment>
}
