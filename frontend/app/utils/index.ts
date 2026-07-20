import { User } from '~/types'
import { gold, newGold, newPlat, newRegular, plat, regular, senior, silver } from '~/utils/filedMapping'

export { API_URL } from './constants'
export { logout } from './session.server'

export const getPortfolio = (user: User) => {
	switch (user.program) {
	case plat:
	case newPlat:
		return '1100811'
	case gold:
	case newGold:
		return '1316891'
	case silver:
		return '805066'
	case regular:
	case newRegular:
		return '1099932'
	case senior:
		return '1706770'
	default:
		return '1099932'
	}
}
