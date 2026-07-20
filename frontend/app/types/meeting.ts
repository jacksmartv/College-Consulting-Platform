import { Id } from '.'
import { Programs } from '~/utils/filedMapping'

export interface Meeting {
    _id: Id,
    meetingLink: string,
    meetingDate: string,
    program: Programs,
    lastUpdated: string
}
