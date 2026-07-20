import { Outlet, useParams } from '@remix-run/react'
import { useState } from 'react'
import { UnAuthorized } from '~/components/molecules/Error'
import { Programs, newGold, newPlat, newRegular, senior } from '~/utils/filedMapping'
import { useUser } from '~/utils/useRootData'

export function getProgramByPortfolio(portfolio: string) {
	switch (portfolio) {
	case '1100811':
		return newPlat
	case '1316891':
		return newGold
	case '1099932':
		return newRegular
	case '1706770':
		return senior
	default:
		return newRegular
	}
}

function canViewVideo(program: Programs, user_program: Programs) {
	if (user_program === 'New Academic Counseling Program' && program !== 'New Academic Counseling Program')
		return false
	else if ((user_program === 'New Standard Application Program' ||
		user_program === 'New Premium Application Program') &&
		(program === 'New Standard Application Program' || program === 'New Premium Application Program'))
		return true
	else if (user_program === 'Senior Cohort')
		return true
	else
		return user_program === program
}

export default function SinglePortifolio() {
	const user = useUser()
	const params = useParams()
	const [portfolio] = useState<Programs>(getProgramByPortfolio(params?.portifolio as string))

	if (!user) return <UnAuthorized />

	if (!user.isAdmin && !canViewVideo(portfolio, user?.program))
		return <UnAuthorized message="You don't have access to view this video" />

	return <section>
		<Outlet />
	</section>
}
