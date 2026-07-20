export const subjectMap: Record<string, string> = {
	subject_stem: 'STEM',
	subject_premed: 'Pre-med',
	subject_bio: 'Biology',
	subject_physics: 'Physics',
	subject_chemistry: 'Chemistry',
	subject_math: 'Math',
	subject_cs: 'CS',
	subject_engineering: 'Engineering',
	subject_prelaw: 'Pre-law',
	subject_humanities: 'Humanities',
	subject_psychology: 'Psychology',
	subject_business: 'Business',
	subject_precollege: 'Pre-college',
	subject_art: 'Art',
	subject_socialsciences: 'Social Sciences',
	subject_music: 'Music',
	subject_debate: 'Debate',
	subject_environmental: 'Environmental Science'
}

export const plat = 'Premium Application Program'
export const gold = 'Standard Application Program'
export const silver = 'Essay Editing Program'
export const regular = 'Academic Counseling Program'
export const senior = 'Senior Cohort'
export const newRegular = 'New Academic Counseling Program'
export const newGold = 'New Standard Application Program'
export const newPlat = 'New Premium Application Program'
export const programOfferings = [plat, gold, silver, regular, senior, newRegular, newGold, newPlat] as const

export type Programs = 'Premium Application Program'
	| 'Standard Application Program'
	| 'Essay Editing Program'
	| 'Academic Counseling Program'
	| 'Senior Cohort'
	| 'New Academic Counseling Program'
	| 'New Standard Application Program'
	| 'New Premium Application Program'

export const subjectFields = [
	'subject_stem',
	'subject_premed',
	'subject_bio',
	'subject_physics',
	'subject_chemistry',
	'subject_math',
	'subject_cs',
	'subject_engineering',
	'subject_prelaw',
	'subject_humanities',
	'subject_psychology',
	'subject_business',
	'subject_precollege',
	'subject_art',
	'subject_socialsciences',
	'subject_music',
	'subject_debate',
	'subject_environmental'
]

export const subjectOptions = subjectFields.map((s: string) => ({
	value: s,
	label: subjectMap[s]
}))

export const gradeMap = [
	{ value: 'grade_7', label: 'Grade 7' },
	{ value: 'grade_8', label: 'Grade 8' },
	{ value: 'grade_9', label: 'Grade 9' },
	{ value: 'grade_10', label: 'Grade 10' },
	{ value: 'grade_11', label: 'Grade 11' },
	{ value: 'grade_12', label: 'Grade 12' }
] as const

export const programsOfferingsWithPortfolio: Record<string, string> = {
	100000001: 'New Premium Application Program',
	100000002: 'New Standard Application Program',
	100000003: 'New Academic Counseling Program',
	100000004: 'Senior Cohort'
}

export const programsOfferingsWithPortfolioOptions = Object.entries(programsOfferingsWithPortfolio).map(([value, label]) => ({
	value,
	label
}))
