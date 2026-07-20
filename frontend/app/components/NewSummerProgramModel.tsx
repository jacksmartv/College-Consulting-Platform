import { Dialog } from '@headlessui/react'
import { useEffect, useRef, useState } from 'react'
import { Form, useNavigation } from '@remix-run/react'
import TextArea from './molecules/form/TextArea'
import { gradeMap, subjectOptions } from '~/utils/filedMapping'

export function NewSummerProgramModel({
	open,
	setClose
}: {
	open: boolean
	setClose(opt: boolean): void
}) {
	const transition = useNavigation()
	const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])

	const seletedSubjRef = useRef<HTMLInputElement>(null)

	const [selectedGrades, setSelectedGrades] = useState<string[]>([])

	const gradesSubjRef = useRef<HTMLInputElement>(null)

	function checkIfSubjExists(subj: string) {
		return selectedSubjects?.includes(subj)
	}

	function checkIfGradeExists(subj: string) {
		return selectedGrades?.includes(subj)
	}

	function handleCheckSubject(subj: string) {
		if (checkIfSubjExists(subj))
			setSelectedSubjects(selectedSubjects?.filter((item) => item !== subj))
		else
			setSelectedSubjects([...(selectedSubjects || []), subj])
	}
	function handleCheckGrade(grade: string) {
		if (checkIfGradeExists(grade))
			setSelectedGrades(selectedGrades?.filter((item) => item !== grade))
		else
			setSelectedGrades([...(selectedGrades || []), grade])
	}

	useEffect(() => {
		if (seletedSubjRef.current && gradesSubjRef.current) {
			seletedSubjRef.current.value = JSON.stringify(selectedSubjects)
			gradesSubjRef.current.value = JSON.stringify(selectedGrades)
		}
	}, [selectedSubjects, selectedGrades])

	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />
				<div className="relative bg-white rounded w-[80rem] h-[40rem] overflow-y-auto py-5 px-7 font-primary">
					<Dialog.Title className="flex justify-between items-center gap-20">
						<p className="py-5 font-bold text-blue text-2xl">Add new summer program</p>
						<button
							className="text-3xl outline-none text-blue focus:outline-none"
							onClick={() => {
								setClose(false)
							}}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								className="h-10 w-10"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</button>
					</Dialog.Title>

					<Form method="post"
						onSubmit={() => {
							setClose(false)
						}}>
						<input type="hidden" name="type" value="new" />
						<input type="hidden" name="subjects" ref={seletedSubjRef} />
						<input type="hidden" name="gradeReq" ref={gradesSubjRef} />
						<section>
							<h3 className="text-blue font-bold">General</h3>
							<div className="grid grid-cols-2 py-4 gap-8">
								<div className="flex flex-col gap-4">
									<div className="flex justify-between">
										<label htmlFor="name">Name</label>
										<input
											type="text"
											name="name"
											id="name"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="link">Link</label>
										<input
											type="text"
											name="link"
											id="link"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="phoneNumber">Phone Number</label>
										<input
											type="text"
											name="phone"
											id="phoneNumber"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="email">Email</label>
										<input
											type="text"
											name="email"
											id="email"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="location">Location</label>
										<input
											type="text"
											name="location"
											id="location"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="location">Program dates <br /> <span className='text-[#bb0a1e] text-xs'>(this field is hidden from end users)</span></label>
										<input
											type="text"
											name="programDates"
											id="programDates"
											className="w-3/5"
										/>
									</div>

									<div>
										<p className="py-2">Grade Requirement</p>
										{gradeMap.map(({ label, value }) => (
											<div key={value} className="flex space-x-3">
												<input
													type="checkbox"
													id={value}
													checked={checkIfGradeExists(value)}
													onChange={() => handleCheckGrade(value)}
													value={value}
												/>
												<label htmlFor={value}>{label}</label>
											</div>
										))}
									</div>
								</div>
								<div>
									<p className="py-2">Subjects</p>
									{subjectOptions.map(({ label, value }) => (
										<div key={value} className="flex space-x-3">
											<input
												type="checkbox"
												id={value}
												checked={checkIfSubjExists(value)}
												onChange={() => handleCheckSubject(value)}
												value={value}
											/>
											<label htmlFor={value}>{label}</label>
										</div>
									))}
								</div>
							</div>
						</section>
						<section>
							<h3 className="text-blue font-bold py-4">Application</h3>
							<div className="flex gap-8 flex-col">
								<div className="flex justify-between">
									<label htmlFor="admissionsDifficulty">
										Admissions Difficulty
									</label>
									<input
										type="text"
										name="admissionsDifficulty"
										id="admissionsDifficulty"
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="earlyDate">Early Date <span className='text-[#bb0a1e] text-xs'>(this field is hidden from end users)</span></label>
									<input
										type="text"
										name="earlyDate"
										id="earlyDate"
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="regularDate">Regular Date <span className='text-[#bb0a1e] text-xs'>(this field is hidden from end users)</span></label>
									<input
										type="text"
										name="regularDate"
										id="regularDate"
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="numRecsRequired">Number of Recs required</label>
									<input
										type="text"
										name="numRecsRequired"
										id="numRecsRequired"
										className="w-3/5"
									/>
								</div>
							</div>
						</section>
						<section>
							<h3 className="font-bold text-blue py-4">Details</h3>
							<div className="py-4 flex flex-col gap-4">
								<div className="flex gap-8 justify-between">
									<label htmlFor="description">Description</label>
									<TextArea
										id="description"
										name="description"
										className="w-3/5"
									/>
								</div>

								<div className="flex gap-8 justify-between">
									<label htmlFor="gradeNotes">Grade notes</label>

									<TextArea
										id="gradeNotes"
										name="gradeReqNotes"
										className="w-3/5"
									/>
								</div>

								<div className="flex gap-8 justify-between">
									<label htmlFor="subjectNotes">Subject notes</label>

									<TextArea
										id="subjectNotes"
										name="subjectNotes"
										className="w-3/5"
									/>
								</div>
							</div>
						</section>

						<input
							type="submit"
							value={transition.state === 'submitting' ? 'Saving...' : 'Save'}
							className="bg-blue py-2 px-5 text-white rounded-sm"
						/>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
