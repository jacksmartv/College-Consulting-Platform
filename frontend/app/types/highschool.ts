import { Id } from '.'

export interface Classes {
    name: string
    teacher: string
    grade_level: number
    notes: string
    last_updated?: Date
}

export interface HighSchool {
    _id: Id
    name: string
    grades: string
    isPrivate: boolean
    location: string
    tier: string
    notes: string
    tierNotes: string
    scheduleNotes: string
    classes: Classes[]
    uploadedFiles: string[]
    lastUpdated: Date
}
