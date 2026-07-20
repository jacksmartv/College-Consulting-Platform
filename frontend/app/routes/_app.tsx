import { Outlet } from '@remix-run/react'
import Nav from '~/components/molecules/Nav'

export default function Page() {
	return <section>
		<Nav />
		<Outlet />
	</section>
}
