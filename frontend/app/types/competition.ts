import { Id } from '.'

export interface Competition {
    deadline: string
    _id: Id
    name: string
    subjects: string[]
    gradeReq: string[]
    link: string
    description: string
    lastUpdated: Date
}
