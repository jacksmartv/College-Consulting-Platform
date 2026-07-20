import { Id } from '.'

export type Subject = string

export interface SummerProgram {
    location: string
    email: string
    phone: string
    earlyDate: string
    regularDate: string
    gradeReqNotes: string
    subjectNotes: string
    admissionsDifficulty: string
    applicationDetails: string
    recLetterDetails: string
    numRecsRequired: number
    programDates: string
    supplements: string[]
    studentComments: string[]
    _id: Id
    name: string
    subjects: Subject[]
    gradeReq: string[]
    link: string
    description: string
    lastUpdated: Date
}
