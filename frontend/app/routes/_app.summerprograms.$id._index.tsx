import { LoaderFunction, json, ActionFunction, redirect, V2_MetaFunction } from '@remix-run/node'
import { Form, useActionData, useLoaderData } from '@remix-run/react'
import { useState, useRef, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import BackButton from '~/components/atoms/BackButton'
import TextArea from '~/components/molecules/form/TextArea'
import { SummerProgram } from '~/types/summerPrograms'
import { API_URL } from '~/utils'
import { formatDate } from '~/utils/date'
import { gradeMap, subjectOptions } from '~/utils/filedMapping'
import { getDefaultOptions } from '~/utils/http.server'
import { stringToArray } from '~/utils/others'
import { useUser } from '~/utils/useRootData'

type LoaderData = {
	summerProgram: SummerProgram
}

export const meta: V2_MetaFunction = ({ data }: { data: LoaderData }) => {
	return [
		{ title: `update ${data.summerProgram?.name}` },
		{ property: 'og:title', content: `update ${data.summerProgram?.name}` },
		{ property: 'description', content: data.summerProgram?.description }
	]
}

export const loader: LoaderFunction = async ({ params }) => {
	const resp = await fetch(`${API_URL}/summerPrograms/${params.id}`)

	const { data } = await resp.json()

	return json<LoaderData>({ summerProgram: data })
}

export const action: ActionFunction = async ({ request }) => {
	const formData = await request.formData()
	const values = Object.fromEntries(formData)

	const options = await getDefaultOptions(request)

	switch (values.type) {
	case 'delete':
		const programId = formData.get('id')

		const deleteReq = await fetch(`${API_URL}/summerPrograms/${programId}`, {
			method: 'DELETE',
			headers: options.headers
		})

		if (deleteReq.status !== 200) {
			return {
				error: 'Error while deleting summer program'
			}
		}

		return redirect('/summerprograms')

	case 'edit':
		delete values.type
		const id = values.id
		delete values.id

		const reqUpdate = await fetch(`${API_URL}/summerPrograms/${id}`, {
			method: 'PUT',
			headers: options.headers,
			body: JSON.stringify({
				...values,
				numRecsRequired: Number(values.numRecsRequired as string),
				subjects: stringToArray(values.subjects as string),
				gradeReq: stringToArray(values.gradeReq as string)
			})
		})

		await reqUpdate.json()

		return {
			updated: true
		}
	}

	return {
		error: 'Something went wrong'
	}
}

export default function SummerProgramPage() {
	const { summerProgram } = useLoaderData<LoaderData>()

	const actionData = useActionData()

	useEffect(() => {
		if (actionData?.error)
			toast.error(actionData.error)
		else if (actionData?.created)
			toast.success('Summer Program created')
		else if (actionData?.updated)
			toast.success('Summer Program updated')
		else if (actionData?.deleted)
			toast.error('Summer Program deleted')
	}, [actionData])

	const user = useUser()

	const [selectedSubjects, setSelectedSubjects] = useState(summerProgram.subjects)

	const seletedSubjRef = useRef<HTMLInputElement>(null)

	const [selectedGrades, setSelectedGrades] = useState(summerProgram.gradeReq)

	const gradesSubjRef = useRef<HTMLInputElement>(null)

	function checkIfSubjExists(subj: string) {
		return summerProgram.subjects.includes(subj)
	}

	function checkIfGradeExists(subj: string) {
		return summerProgram.gradeReq.includes(subj)
	}

	function handleCheckSubject(subj: string) {
		if (selectedSubjects.includes(subj))
			setSelectedSubjects(selectedSubjects?.filter((item) => item !== subj))
		else
			setSelectedSubjects([...selectedSubjects, subj])
	}

	// FIXME: hande use refs
	function handleCheckGrade(grade: string) {
		if (selectedGrades.includes(grade))
			setSelectedGrades(selectedGrades?.filter((item) => item !== grade))
		else
			setSelectedGrades([...selectedGrades, grade])
	}

	useEffect(() => {
		if (seletedSubjRef.current && gradesSubjRef.current) {
			seletedSubjRef.current.value = JSON.stringify(selectedSubjects)
			gradesSubjRef.current.value = JSON.stringify(selectedGrades)
		} else {
			setSelectedGrades([])
			setSelectedSubjects([])
		}
	})

	return (
		<section className="flex items-center justify-center min-w-screen">
			<div className="relative bg-white rounded w-full h-full  py-5 px-7 font-primary">
				<div className="flex gap-4 items-center">
					<BackButton />
					<p className="text-2xl text-blue py-3 font-bold">
						{user?.isAdmin && <span>Edit</span>} {summerProgram.name}
					</p>
				</div>

				<Form method="post">
					<fieldset disabled={!user?.isAdmin}>
						<input type="hidden" name="type" value="edit" />
						<input type="hidden" name="subjects" ref={seletedSubjRef} />
						<input type="hidden" name="gradeReq" ref={gradesSubjRef} />
						<input type="hidden" name="id" defaultValue={summerProgram._id.$oid} />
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
											defaultValue={summerProgram.name}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="link">Link</label>
										<input
											type="text"
											name="link"
											id="link"
											defaultValue={summerProgram.link}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="phoneNumber">Phone Number</label>
										<input
											type="text"
											name="phone"
											id="phoneNumber"
											defaultValue={summerProgram.phone}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="email">Email</label>
										<input
											type="text"
											name="email"
											id="email"
											defaultValue={summerProgram.email}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="location">Location</label>
										<input
											type="text"
											name="location"
											id="location"
											defaultValue={summerProgram.location}
											className="w-3/5"
										/>
									</div>
									{user?.isAdmin &&
									<div className="flex justify-between">
										<label htmlFor="location">Program dates <span className='text-[#bb0a1e] text-xs'>(this field is hidden from end users)</span></label>
										<input
											type="text"
											name="programDates"
											id="programDates"
											defaultValue={summerProgram.programDates}
											className="w-3/5"
										/>
									</div>
									}
									<div>
										<p className="py-2">Grade Requirement</p>
										{gradeMap.map(({ label, value }) => (
											<div key={value} className="flex space-x-3">
												<input
													type="checkbox"
													id={value}
													defaultChecked={checkIfGradeExists(value)}
													onChange={() => handleCheckGrade(value)}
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
												defaultChecked={checkIfSubjExists(value)}
												onChange={() => handleCheckSubject(value)}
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
										defaultValue={summerProgram.admissionsDifficulty}
										className="w-3/5"
									/>
								</div>
								{user?.isAdmin &&
								<><div className="flex justify-between">
									<label htmlFor="earlyDate">Early Date <span className='text-[#bb0a1e] text-xs'>(this field is hidden from end users)</span></label>
									<input
										type="text"
										name="earlyDate"
										id="earlyDate"
										defaultValue={summerProgram.earlyDate}
										className="w-3/5" />
								</div><div className="flex justify-between">
									<label htmlFor="regularDate">Regular Date <span className='text-[#bb0a1e] text-xs'>(this field is hidden from end users)</span></label>
									<input
										type="text"
										name="regularDate"
										id="regularDate"
										defaultValue={summerProgram.regularDate}
										className="w-3/5" />
								</div></>
								}
								<div className="flex justify-between">
									<label htmlFor="numRecsRequired">
										Number of Recs required
									</label>
									<input
										type="text"
										name="numRecsRequired"
										id="numRecsRequired"
										defaultValue={summerProgram.numRecsRequired}
										className="w-3/5"
									/>
								</div>
							</div>
						</section>
						<section>
							<h3 className="font-bold text-blue py-4">Details</h3>
							<div className="py-4 flex flex-col gap-4">
								<div className="flex justify-between">
									<label htmlFor="description">Description</label>
									<TextArea
										id="description"
										name="description"
										className="w-3/5"
										defaultValue={summerProgram.description}
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="gradeNotes">Grade notes</label>

									<TextArea
										id="gradeNotes"
										name="gradeReqNotes"
										className="w-3/5"
										defaultValue={summerProgram.gradeReqNotes}
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="subjectNotes">Subject notes</label>

									<TextArea
										id="subjectNotes"
										name="subjectNotes"
										defaultValue={summerProgram.subjectNotes}
										className="w-3/5"
									/>
								</div>
							</div>
						</section>

						{user?.isAdmin && (
							<input
								type="submit"
								value="Submit"
								className="bg-blue py-2 px-5 cursor-pointer text-white rounded-sm"
							/>
						)}
					</fieldset>
				</Form>

				{user?.isAdmin && (
					<Form method="post" className="py-10" reloadDocument>
						<input type="hidden" name="id" defaultValue={summerProgram._id.$oid} />
						<input type="hidden" name="type" defaultValue="delete" />
						<input
							type="submit"
							value="Delete"
							className="bg-blue py-2 px-5 text-white rounded-sm"
						/>
					</Form>
				)}

				<p className="text-right py-3 italic">
					last updated: {formatDate(summerProgram.lastUpdated)}
				</p>
			</div>
		</section>
	)
}
