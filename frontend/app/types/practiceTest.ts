import { Id } from '.'

export interface PracticeTest {
	_id: Id;
	lastUpdated: string;
	name: string;
	children?: PracticeTest[];
	gridID: Id;
	isFolder: boolean;
	fullPath: string;
}
