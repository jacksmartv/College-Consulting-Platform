import { Id } from '.'

export interface FileDoc {
	_id: Id
	description: string
	gridID: Id
	lastUpdated: string
	name: string
}
