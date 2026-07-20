import { Fragment } from 'react'
import { json, LoaderArgs, MetaFunction } from '@remix-run/node'
import { Outlet } from '@remix-run/react'
import { User } from '~/types/user'
import { Video } from '~/types/video'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'
import StudentViewNav from '~/components/molecules/StudentsViewNav'

export const meta: MetaFunction = () => {
	return {
		title: 'Videos',
		description: 'Summit Consulting portal'
	}
}

export type LoaderDataType = {
	user: User
	videos: Video
}

export async function loader({ request, params }: LoaderArgs) {
	await requireUserToken(request)

	const portfolio = params?.userType === 'Academic' ? '1099932' : params?.userType === 'Gold' ? '1316891' : params?.userType === 'Platinum' ? '1100811' : params?.userType === 'Senior' ? '1706770' : ''

	const page = new URL(request.url).searchParams.get('page') || 1

	const resp = await fetch(`${API_URL}/videos/portfolio/${portfolio}?page=${page}`)

	if (!resp.ok)
		return json({})

	const videos = (await resp.json())?.data

	return json({ videos })
}

export const handle = {
	id: 'videos'
}

export default function videos() {
	return (
		<Fragment>
			<StudentViewNav />
			<Outlet />
		</Fragment >
	)
}
