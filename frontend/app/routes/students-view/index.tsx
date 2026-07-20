import { redirect } from '@remix-run/server-runtime'
import type { LoaderArgs } from '@remix-run/server-runtime'
import { requireUserToken } from '~/utils/session.server'

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)

	return redirect('/students-view/academic')
}

export default function StudentsViewIndexPage() {
	return (
		<div>index</div>
	)
}
