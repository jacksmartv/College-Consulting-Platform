import type { MetaFunction } from '@remix-run/server-runtime'
import { useUser } from '~/utils/useRootData'
import Iframe from '~/components/Iframe'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import StaffFixView from '~/components/molecules/ StaffFixView'

export const meta: MetaFunction = () => {
	return {
		title: 'Admin - Users',
		description: 'Admin students view'
	}
}

export default function Page() {
	const user = useUser()
	return <section>
		<StudentsViewNav />
		{user?.meetingsLink
			? <Iframe iframe={user.meetingsLink} />
			: <StaffFixView name={'' + user?.name.split(' ')[0]} />}
	</section>
}
