import { V2_MetaFunction } from '@remix-run/node'
import { useUser } from '~/utils/useRootData'
import Iframe from '~/components/Iframe'
import StaffFixView from '~/components/molecules/ StaffFixView'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Summit Consulting Portal'
		}
	]
}

export default function Page() {
	const user = useUser()
	return <section>
		{user?.meetingsLink
			? <Iframe iframe={user.meetingsLink} />
			: <StaffFixView name={'' + user?.name.split(' ')[0]} />}
	</section>
}
