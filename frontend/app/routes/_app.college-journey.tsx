import { V2_MetaFunction } from '@remix-run/node'
import type { LoaderFunction } from '@remix-run/server-runtime'
import CollegeJourney from '~/components/organisms/StudentCollegeJourney'
import { requireUserToken } from '~/utils/session.server'

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export const meta: V2_MetaFunction = () => ([{
	title: 'My College App Checks'
}])

export default function Page() {
	return <CollegeJourney />
}
