import { Id } from './index'

export interface College {
    // selected: boolean
    // _id: Id
    // name: string
    // address: string
    // ranking: string
    // location: {
    //     country: string
    //     state: string
    //     city: string
    //     address: string
    // }
    // regularDate: string
    // portalLink: string
    // earlyDate: string
    // earlyTypes: string[]
    // avgSAT: string
    // avgACT: string
    // avgGPA: string
    // supplements: string[]
    _id: Id
    name: string
    phoneNumber: string
    email: string
    avgSAT: string
    avgACT: string
    avgGPA: string
    admissionsNotes: string
    portfolioInfo: string
    intlStudentInfo: string
    updateLetterInstructions: string
    location: {
        country: string
        state: string
        city: string
        address: string
    }
    notes: string
    portalLink: string
    isLAC: boolean
    ranking: string
    earlyTypes: string[]
    earlyDate: string
    regularDate: string
    typeOfApp: string
    scoreChoicePolicy: string
    selfReportPolicy: string
    lastACTForEarly: string
    lastACTForRegular: string
    lastSATForEarly: string
    lastSATForRegular: string
    numTeacherRecsRequired: number
    maxExtraTeacherRecs: number
    extraRecLetterInfo: string
    majorTransferDifficulty: string
    worthVisiting: string
    offCampusInterviewInfo: string
    onCampusInterviewInfo: string
    majorsOffered: string
    // supplements: []
    // uploadedFiles: []
    scoreChoiceLastUpdated: Date
    selfReportLastUpdated: Date
    lastUpdated: Date
}
