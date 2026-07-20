import { Id } from '.'

export interface Announcement {
	_id: Id
	title: string
	body: string
	dateStart: Date
	dateEnd: Date
	lastUpdated: string
	isActive: boolean
	daysLeft: number
}
