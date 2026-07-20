import { Outlet } from '@remix-run/react'
import Error from '~/components/molecules/Error'
import { useUser } from '~/utils/useRootData'

export default function Users() {
	const user = useUser()

	if (!user?.isAdmin)
		return <Error code={403} message="You don't have access to this page" />

	return <Outlet />
}
