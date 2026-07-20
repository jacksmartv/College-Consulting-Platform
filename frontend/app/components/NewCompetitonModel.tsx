import { Dialog } from '@headlessui/react'
import { useEffect, useRef, useState } from 'react'
import { Form, useNavigation } from '@remix-run/react'
import TextArea from './molecules/form/TextArea'
import { gradeMap, subjectOptions } from '~/utils/filedMapping'

export default function NewCompetitionModel({
	open,
	setClose
}: {
	open: boolean
	setClose(opt: boolean): void
}) {
	const transition = useNavigation()
	const [selectedGrade, setSelectedGrades] = useState<string[]>([])
	const [selectedSubject, setSelectedSubject] = useState<string[]>([])

	const selectedGradeRef = useRef<HTMLInputElement>(null)
	const selectedSubjectRef = useRef<HTMLInputElement>(null)

	function checkGradeExists(grade: string) {
		return selectedGrade?.includes(grade)
	}

	function checkSubjectExists(subject: string) {
		return selectedSubject?.includes(subject)
	}

	useEffect(() => {
		if (selectedGradeRef.current && selectedSubjectRef.current) {
			selectedGradeRef.current.value = JSON.stringify(selectedGrade)
			selectedSubjectRef.current.value = JSON.stringify(selectedSubject)
		}
	}, [selectedGrade, selectedSubject])

	function handleGradeSelected(grade: string) {
		if (checkGradeExists(grade))
			setSelectedGrades(selectedGrade?.filter((item) => item !== grade))
		else
			setSelectedGrades([...(selectedGrade || []), grade])
	}

	function handleSubjectSelected(subject: string) {
		if (checkSubjectExists(subject))
			setSelectedSubject(selectedSubject?.filter((item) => item !== subject))
		else
			setSelectedSubject([...(selectedSubject || []), subject])
	}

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
						<p className="py-5 font-bold text-blue text-2xl">Add new Competiton</p>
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
						<input type="hidden" name="gradeReq" ref={selectedGradeRef} />
						<input type="hidden" name="subjects" ref={selectedSubjectRef} />

						<h3 className="text-blue py-4 font-bold">General</h3>

						<section className="grid grid-cols-2 gap-8">
							<div className="flex flex-col gap-4">
								<div className="flex justify-between">
									<label>Name</label>
									<input
										type="text"
										name="name"
										className="w-3/5"
									/>
								</div>
								<div className="flex justify-between">
									<label>Application deadline</label>
									<input
										type="text"
										name="deadline"
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label>Link</label>
									<input
										type="text"
										name="link"
										className="w-3/5"
									/>
								</div>

								<div>
									<p className="py-2">Grade Requirements</p>
									{gradeMap.map(({ label, value }) => (
										<div className="flex space-x-3" key={value}>
											<input
												type="checkbox"
												id={value}
												checked={checkGradeExists(value)}
												onChange={() => handleGradeSelected(value)}
												placeholder={value}
											/>
											<label htmlFor={value}>{label}</label>
										</div>
									))}
								</div>
							</div>
							<div>
								<p className="py-2">Subjects</p>

								{subjectOptions.map(({ label, value }) => (
									<div className="flex space-x-3" key={value}>
										<input
											type="checkbox"
											id={value}
											checked={checkSubjectExists(value)}
											onChange={() => handleSubjectSelected(value)}
											placeholder={value}
										/>
										<label htmlFor={value}>{label}</label>
									</div>
								))}
							</div>
						</section>

						<h3 className="text-blue py-4 font-bold">Notes</h3>

						<div className="flex justify-between py-3 gap-8">
							<label htmlFor="desc">Notes</label>
							<TextArea
								name="description"
								id="desc"
								className="w-full"
							/>
						</div>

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
