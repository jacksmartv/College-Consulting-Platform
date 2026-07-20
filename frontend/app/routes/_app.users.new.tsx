import { Fragment, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
	Form,
	useActionData,
	useLoaderData,
	useLocation,
	useNavigation
} from '@remix-run/react'
import type {
	ActionFunction,
	V2_MetaFunction
} from '@remix-run/node'
import { json } from '@remix-run/node'
import * as Z from 'zod'
import { programs, API_URL } from '~/utils/constants'
import { requireUserToken } from '~/utils/session.server'
import { validateAction } from '~/utils/validation'
import type { HighSchool } from '~/types/highschool'
import { getDefaultOptions } from '~/utils/http.server'
import PreviewBoardLink from '~/components/molecules/PreviewBoadLink'

export const meta: V2_MetaFunction = () => {
	return [{
		title: 'create new user'
	}]
}

const schema = Z.object({
	email: Z.string().email('Invalid email address'),
	name: Z.string().min(3, 'Name must be atleast 3 characters long'),
	password: Z.string().optional(),
	former: Z.enum(['true', 'false']).default('false'),
	isAdmin: Z.enum(['true', 'false']).default('false'),
	year: Z.string().optional(),
	studentID: Z.string().optional(),
	highschool: Z.string().optional(),
	program: Z.string().optional(),
	parentEmail: Z.string().optional(),
	counselingPlanLink: Z.string().optional(),
	summerProgramsLink: Z.string().optional(),
	collegeAppsEssays: Z.string().optional(),
	meetingsLink: Z.string().optional(),
	todoListLink: Z.string().optional(),
	googleDriveLink: Z.string().optional(),
	collegeJourneyLink: Z.string().optional(),
	_action: Z.string().optional()
})

type ActionInput = Z.TypeOf<typeof schema>

type ActionData = {
	formError?: string
	errors?: ActionInput
	success?: boolean
}

export async function loader({ request }: { request: Request }) {
	await requireUserToken(request)

	const highschools = await fetch(`${API_URL}/high_schools`, {
		...getDefaultOptions(request),
		method: 'GET'
	}).then((res) => res.json()).then((res) => res.data)

	return json<{
		highschools: HighSchool[]
	}>({
		highschools
	})
}

export const action: ActionFunction = async ({ request }): Promise<ActionData | Response> => {
	const { formData, errors } = await validateAction<ActionInput>({ request, schema })

	if (errors)
		return json({ errors })

	delete formData._action

	const headOptions = await getDefaultOptions(request)

	const resp = await fetch(`${API_URL}/users`, {
		method: 'POST',
		headers: headOptions.headers,
		body: JSON.stringify({
			...formData,
			former: formData.former === 'true',
			isAdmin: formData.isAdmin === 'true',
			year: Number(formData.year)
		}, (_key, value) => {
			if (value) return value
		})
	})

	if (resp.status === 201)
		return { success: true }

	return { formError: 'Failed to create user' }
}

export default function NewPage() {
	const { highschools } = useLoaderData<typeof loader>()
	const actionData = useActionData<ActionData>()
	const location = useLocation()
	const transition = useNavigation()

	const [activeLink, setLinkActive] = useState('')
	const [isPreviewOpen, setPreviewOpen] = useState(false)
	const [counselingPlanLink, setCounselingPlanLink] = useState<string>('')
	const [summerProgramsLink, setSummerProgramsLink] = useState<string>('')
	const [meetingsLink, setMeetingsLink] = useState<string>('')
	const [collegeAppsLink, setCollegeAppsLink] = useState<string>('')
	const [selectedProgram, setselectedProgram] = useState<string>('')
	const [todoListLink, settodoListLink] = useState<string>('')
	const [collegeJourneyLink, setcollegeJourneyLink] = useState<string>('')
	const [googleDriveLink, setgoogleDriveLink] = useState<string>('')

	useEffect(() => {
		if (actionData?.success) {
			toast.success('user created')
			setLinkActive('')
			setCounselingPlanLink('')
			setSummerProgramsLink('')
			setMeetingsLink('')
			setCollegeAppsLink('')
			setcollegeJourneyLink('')
			settodoListLink('')
			setgoogleDriveLink('')
			// setselectedProgram('')
		} else if (actionData?.formError) { toast.error(actionData.formError) } else if (actionData?.errors?.email) { toast.error(actionData.errors.email) } else if (actionData?.errors?.name) { toast.error(actionData.errors.name) } else if (actionData?.errors?.password) { toast.error(actionData.errors.password) } else if (actionData?.errors?.studentID) { toast.error(actionData.errors.studentID) } else if (actionData?.errors?.highschool) { toast.error(actionData.errors.highschool) } else if (actionData?.errors?.program) { toast.error(actionData.errors.program) } else if (actionData?.errors?.year) { toast.error(actionData.errors.year) } else if (actionData?.errors?.parentEmail) { toast.error(actionData.errors.parentEmail) } else if (actionData?.errors?.isAdmin) { toast.error(actionData.errors.isAdmin) } else if (actionData?.errors?.former) { toast.error(actionData.errors.former) } else if (actionData?.errors?.meetingsLink) { toast.error(actionData.errors.meetingsLink) } else if (actionData?.errors?.counselingPlanLink) { toast.error(actionData.errors.counselingPlanLink) } else if (actionData?.errors?.summerProgramsLink) { toast.error(actionData.errors.summerProgramsLink) } else if (actionData?.errors?.collegeAppsEssays) { toast.error(actionData.errors.collegeAppsEssays) } else if (actionData?.errors?.todoListLink) { toast.error(actionData.errors.todoListLink) } else if (actionData?.errors?.googleDriveLink) { toast.error(actionData.errors.googleDriveLink) } else if (actionData?.errors?.collegeJourneyLink) { toast.error(actionData.errors.collegeJourneyLink) }
	}, [actionData])

	return (
		<Fragment>
			<Form method="post" key={location.key} className="px-20">
				<fieldset
					className="font-primary px-10 py-16"
					disabled={transition.state === 'submitting'}
				>
					<section>
						<div className="grid grid-cols-2 gap-4 justify-between">
							<div>
								<div className="flex items-center justify-between py-4">
									<input type="hidden" name="formType" value="new" />
									<label htmlFor="name">Name</label>
									<input
										type="text"
										id="name"
										name="name"
										className="w-3/5"
									/>
								</div>

								<div className="flex items-center justify-between py-4">
									<label htmlFor="email"> Email </label>
									<input
										type="email"
										id="email"
										name="email"
										className="w-3/5"
									/>
								</div>

								<div className="flex items-center justify-between py-4">
									<label htmlFor="password">Password</label>
									<input
										type="password"
										name="password"
										id="password"
										className="w-3/5"
									/>
								</div>

								<div className="flex items-center justify-between py-4 space-x-4">
									<label htmlFor="hs">High school</label>
									<select name="highschool" id="hs" className="w-3/5">
										<option value="">Select High School</option>
										{highschools.map((hs) => (
											<option value={hs._id.$oid} key={hs._id.$oid}>
												{hs.name}
											</option>
										))}
									</select>
								</div>
							</div >

							<div>
								<div className="flex items-center justify-between py-4">
									<label htmlFor="studentID">Student ID</label>

									<input
										type="text"
										name="studentID"
										id="studentID"
										className="w-3/5"
									/>
								</div>

								<div className="flex items-center justify-between py-4">
									<label htmlFor="program">Program</label>

									<select name="program" id="program" className="w-3/5"
										onChange={(e) => {
											setselectedProgram(e.target.value as any)
										}}
									>
										<option value="">Select Program</option>
										{programs.map((program) => (
											<option value={program} key={program}>
												{program}
											</option>
										))}
									</select>
								</div>

								<div className="flex items-center justify-between py-4">
									<label htmlFor="class">Class of</label>
									<input
										type="number"
										name="year"
										id="class"
										className="w-3/5"
									/>
								</div>

								<div className="flex items-center justify-between py-4">
									<label htmlFor="parentEmail1">Parent Email</label>
									<input
										type="text"
										name="parentEmail"
										id="parentEmail"
										className="w-3/5"
									/>
								</div>
								<div className="flex flex-col py-4">
									<label htmlFor="isFormer">
										<input
											type="checkbox"
											name="isFormer"
											id="isFormer"
											value="true"
											className="mr-2"
										/>
										Former Student
									</label>

									<label htmlFor="isAdmin">
										<input
											type="checkbox"
											name="isAdmin"
											value="true"
											id="isAdmin"
											className="mr-2"
										/>
										Is Admin?
									</label>
								</div>
							</div>
						</div >
					</section >
					{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program' || selectedProgram === 'Senior Cohort') &&
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="myBoardLink">My Meetings & Workshops</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={meetingsLink.length < 10}
								onClick={() => {
									setLinkActive(meetingsLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="meetingsLink"
							id="meetingsLink"
							className="w-full"
							value={meetingsLink}
							onChange={(e) => {
								setMeetingsLink(e.target.value)
							}}
						></textarea>
					</section>
					}
					{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program' || selectedProgram === 'Senior Cohort') &&
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="summerProgramsLink">My Summer Program Apps</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={summerProgramsLink.length < 10}
								onClick={() => {
									setLinkActive(summerProgramsLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="summerProgramsLink"
							id="summerProgramsLink"
							className="w-full"
							value={summerProgramsLink}
							onChange={(e) => {
								setSummerProgramsLink(e.target.value)
							}}
						></textarea>
					</section>
					}
					{(selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program') &&
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="collegeAppsEssays">My College Apps & Essays</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={collegeAppsLink.length < 10}
								onClick={() => {
									setLinkActive(collegeAppsLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="collegeAppsEssays"
							id="collegeAppsEssays"
							className="w-full"
							value={collegeAppsLink}
							onChange={(e) => {
								setLinkActive(e.target.value)
								setCollegeAppsLink(e.target.value)
							}}
						></textarea>
					</section>
					}
					{(selectedProgram === 'Senior Cohort') &&
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="collegeJourneyLink">My College App Checks</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={collegeJourneyLink.length < 10}
								onClick={() => {
									setLinkActive(collegeJourneyLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="collegeJourneyLink"
							id="collegeJourneyLink"
							className="w-full"
							value={collegeJourneyLink}
							onChange={(e) => {
								setcollegeJourneyLink(e.target.value)
							}}
						></textarea>
					</section>}
					{(selectedProgram === 'Senior Cohort') &&
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="myBoardLink">My College Essays</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={collegeAppsLink.length < 10}
								onClick={() => {
									setLinkActive(collegeAppsLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="collegeAppsEssays"
							id="collegeAppsEssays"
							className="w-full"
							value={collegeAppsLink}
							onChange={(e) => {
								setLinkActive(e.target.value)
								setCollegeAppsLink(e.target.value)
							}}
						></textarea>
					</section>
					}
					{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program') &&
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="counselingPlanLink">My counseling plan</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={counselingPlanLink.length < 10}
								onClick={() => {
									setLinkActive(counselingPlanLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="counselingPlanLink"
							id="counselingPlanLink"
							className="w-full"
							value={counselingPlanLink}
							onChange={(e) => {
								setCounselingPlanLink(e.target.value)
							}}
						></textarea>
					</section>
					}
					{(selectedProgram === 'Senior Cohort' || selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program') &&
									<><section className="py-4 flex flex-col gap-4">
										<div className="flex justify-between">
											<label htmlFor="todoListLink">My To Do List</label>
											<button
												type="button"
												className="bg-blue text-white py-2 px-4 rounded-sm"
												disabled={todoListLink.length < 10}
												onClick={() => {
													setLinkActive(todoListLink)
													setPreviewOpen(true)
												} }
											>
									Preview
											</button>
										</div>

										<textarea
											name="todoListLink"
											id="todoListLink"
											className="w-full"
											value={todoListLink}
											onChange={(e) => {
												settodoListLink(e.target.value)
											} }
										></textarea>
									</section>
									<section className="py-4 flex flex-col gap-4">
										<div className="flex justify-between">
											<label htmlFor="googleDriveLink">My Drive</label>
											<button
												type="button"
												className="bg-blue text-white py-2 px-4 rounded-sm"
												disabled={googleDriveLink.length < 10}
												onClick={() => {
													setLinkActive(googleDriveLink)
													setPreviewOpen(true)
												} }
											>
										Preview
											</button>
										</div>

										<textarea
											name="googleDriveLink"
											id="googleDriveLink"
											className="w-full"
											value={googleDriveLink}
											onChange={(e) => {
												setgoogleDriveLink(e.target.value)
											} }
										></textarea>
									</section></>
					}

					<PreviewBoardLink
						open={isPreviewOpen}
						setClose={setPreviewOpen}
						value={activeLink}
					/>

					<button className="bg-blue py-4 px-10 text-white rounded-md">
						{transition.state === 'submitting' ? 'saving' : 'save'}
					</button>
				</fieldset>
			</Form >
		</Fragment >
	)
}
