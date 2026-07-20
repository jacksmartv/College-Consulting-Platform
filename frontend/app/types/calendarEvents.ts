import { Id } from '.'

export type CalendarEvent = {
    _id: Id,
    calendarUrl: string,
    calendarType: string,
    lastUpdated: string,
}
