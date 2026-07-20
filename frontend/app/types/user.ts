import { HighSchool } from './highschool'
import { Id } from '.'
import { Programs } from '~/utils/filedMapping'

export type Score = {
	name: string
	score: number
}

export type CollegeStatus = {
	_id: Id
	status: string
}

export interface User {
	_id: Id
	password: string
	name: string
	email: string
	sessionExpires: string
	sessionToken: string
	isAdmin: boolean
	year: number
	parentEmail1: string
	parentEmail2: string
	registrationDate: string
	program: Programs
	isFormer: boolean
	studentID: string
	GPA: number
	SAT: number
	ACT: number
	parentEmail: string
	SAT2s: Score[]
	APs: Score[]
	major: string
	activities: string
	highschoolName: string
	awards: string
	isDomestic: boolean
	summerProgramNotes: string
	notes: string
	announcements: string[]
	highschool?: HighSchool
	colleges: CollegeStatus[]
	summerPrograms: { $oid: string }[]
	competitions: { $oid: string }[]
	myFourYearPlanLink: string
	myScheduleLink: string
	myPlanLink: string
	myEssayLink: string
	summerProgramsLink: string
	myBoardLink: string
	profilePicture: Id
	lastLogin: string
	lastUpdated: Date
	meetingsLink: string
	todoListLink: string
	googleDriveLink: string
	collegeJourneyLink: string
	counselingPlanLink: string
	seminarsLink: string
	collegeAppsEssays: string
}
