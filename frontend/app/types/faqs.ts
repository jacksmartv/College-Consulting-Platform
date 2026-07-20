import { Id } from './index'
export interface Faq {
    _id: Id
    question: string
    answer: string
    lastUpdated: Date
    topic: string
}
