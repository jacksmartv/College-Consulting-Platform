import { V2_MetaFunction } from '@remix-run/node'
import type { LoaderFunction } from '@remix-run/server-runtime'
import SummerProgramInfoDocLink from '~/components/organisms/SummerProgramInfoDocLink'
import { API_URL } from '~/utils/constants'
import { requireUserToken } from '~/utils/session.server'

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const userLinks = await fetch(`${API_URL}/editingRequests/6302012c85c1b35902ee1fce`)
	const usersData = (await userLinks.json())?.data

	if (!usersData) return null

	return usersData
}

export const meta: V2_MetaFunction = () => ([{
	title: 'Summer Program Info Doc Link'
}])

export default function Page() {
	return <SummerProgramInfoDocLink />
}
