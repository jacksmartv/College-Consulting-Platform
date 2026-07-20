import { ActionFunction, json, LoaderFunction, redirect, V2_MetaFunction } from '@remix-run/node'
import { Form, useLoaderData } from '@remix-run/react'
import { useState, useRef, useEffect } from 'react'
import BackButton from '~/components/atoms/BackButton'
import TextArea from '~/components/molecules/form/TextArea'
import { Competition } from '~/types/competition'
import { API_URL } from '~/utils'
import { getCompetition } from '~/utils/competitions.server'
import { formatDate } from '~/utils/date'
import { gradeMap, subjectOptions } from '~/utils/filedMapping'
import { getDefaultOptions } from '~/utils/http.server'
import { stringToArray } from '~/utils/others'
import { useUser } from '~/utils/useRootData'

type LoaderData = {
	competition: Competition
}

export const meta: V2_MetaFunction = ({ data }: { data: LoaderData }) => {
	return [
		{ title: data.competition?.name },
		{
			content: 'og:title',
			property: data.competition?.name
		},
		{
			content: 'og:description',
			property: data.competition?.description
		}]
}

export const loader: LoaderFunction = async ({ params }) => {
	const competition = await getCompetition(params?.id + '')
	return json<LoaderData>({ competition })
}

export const action: ActionFunction = async ({ request, params }) => {
	const defaultOPtions = await getDefaultOptions(request)
	const formData = await request.formData()

	const values = Object.fromEntries(formData)

	if (values.type === 'delete') {
		const resp = await fetch(`${API_URL}/competitions/${params.id}`, {
			method: 'DELETE',
			headers: defaultOPtions.headers
		})

		if (resp.status !== 200) {
			return json(
				{ ok: false },
				{
					status: resp.status
				}
			)
		}
		return redirect('/competitions')
	}

	switch (values.type) {
	case 'update':

		delete values.id
		delete values.type

		const respUpdate = await fetch(`${API_URL}/competitions/${params.id}`, {
			method: 'PUT',
			headers: defaultOPtions.headers,
			body: JSON.stringify({
				...values,
				subjects: stringToArray(values?.subjects as string),
				gradeReq: stringToArray(values?.gradeReq as string)
			})
		})

		if (respUpdate.status !== 200) {
			return json(
				{ ok: false },
				{
					status: respUpdate.status
				}
			)
		}
		return json({ ok: true })
	}
}

export default function Competiton() {
	const { competition } = useLoaderData<LoaderData>()

	const [selectedGrade] = useState(competition?.gradeReq)
	const [selectedSubject, setSelectedSubject] = useState(competition?.subjects)

	const selectedGradeRef = useRef<HTMLInputElement>(null)
	const selectedSubjectRef = useRef<HTMLInputElement>(null)

	function checkSubjectExists(subject: string) {
		return competition?.subjects.includes(subject)
	}

	useEffect(() => {
		if (selectedGradeRef.current && selectedSubjectRef.current) {
			selectedGradeRef.current.value = JSON.stringify(selectedGrade)
			selectedSubjectRef.current.value = JSON.stringify(selectedSubject)
		}
	}, [selectedGrade, selectedSubject])

	function handleSubjectSelected(subject: string) {
		if (selectedSubject.includes(subject))
			setSelectedSubject(selectedSubject?.filter((item) => item !== subject))
		else
			setSelectedSubject([...selectedSubject, subject])
	}

	const user = useUser()

	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="relative bg-white rounded w-full h-full px-7 pt-4 font-primary">
				<div className="flex gap-4 items-center">
					<BackButton />
					<p className="font-bold text-blue text-2xl">{user?.isAdmin && 'Edit'} {competition.name}</p>
				</div>

				<Form method="post">
					<fieldset disabled={!user?.isAdmin}>
						<input type="hidden" name="type" value="update" />
						<input type="hidden" name="id" value={competition._id.$oid} />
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
										placeholder="Competiton name"
										defaultValue={competition.name}
										className="w-3/5"
									/>
								</div>
								<div className="flex justify-between">
									<label>Application deadline</label>
									<input
										type="text"
										name="deadline"
										placeholder="Application deadline"
										defaultValue={competition.deadline}
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label>Link</label>
									<input
										type="text"
										name="link"
										placeholder="Link"
										defaultValue={competition.link}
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
											// defaultChecked={checkGradeExists(value)}
											// onChange={() => handleGradeSelected(value)}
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
											defaultChecked={checkSubjectExists(value)}
											onChange={() => handleSubjectSelected(value)}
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
								placeholder="Description"
								className="w-full"
								defaultValue={competition.description}
							/>
						</div>
					</fieldset>

					{user?.isAdmin && (
						<input
							type="submit"
							value="Submit"
							className="bg-blue py-2 px-5 text-white rounded-sm"
						/>
					)}
				</Form>

				{
					user?.isAdmin && (
						<Form method="post" reloadDocument className="py-4">
							<input type="hidden" name="type" value="delete" />
							<input type="hidden" name="id" value={competition._id.$oid} />
							<input
								type="submit"
								value="Delete"
								className="bg-red py-2 px-5 text-white bg-blue  rounded-sm"
							/>
						</Form>
					)
				}

				<p className=" text-right italic">
					last updated: {formatDate(competition.lastUpdated)}
				</p>
			</div >
		</div >
	)
}
