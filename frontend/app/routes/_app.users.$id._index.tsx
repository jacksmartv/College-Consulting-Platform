import { Fragment, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
	Form,
	useActionData,
	useLoaderData,
	useNavigation
} from '@remix-run/react'
import type {
	ActionFunction,
	LoaderArgs,
	V2_MetaFunction
} from '@remix-run/node'
import { json } from '@remix-run/node'
import * as Z from 'zod'
import { API_URL, programs } from '~/utils/constants'
import { formatDate } from '~/utils/date'
import { useUser } from '~/utils/useRootData'
import { validateAction } from '~/utils/validation'
import type { User } from '~/types/user'
import type { HighSchool } from '~/types/highschool'
import { getDefaultOptions } from '~/utils/http.server'
import BackButton from '~/components/atoms/BackButton'
import PreviewBoardLink from '~/components/molecules/PreviewBoadLink'
import Error from '~/components/molecules/Error'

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
	myBoardLink: Z.string().optional(),
	_action: Z.string().optional()
})

type ActionInput = Z.TypeOf<typeof schema>

type ActionData = {
	formError?: string
	errors?: ActionInput
	success?: boolean
}

export const meta: V2_MetaFunction = ({ data }: { data: { user: User } }) => {
	return [
		{
			title: data.user.name ?? 'User'
		},
		{
			property: 'og:title',
			content: 'og:title'
		},
		{
			property: 'description',
			content: 'Program'
		}
	]
}

export async function loader({ params }: LoaderArgs) {
	const [userData, hsData] = await Promise.allSettled([
		fetch(`${API_URL}/users/${params.id}`).then((res) => res.json()),
		fetch(`${API_URL}/high_schools`).then((res) => res.json())
	])

	if (userData.status === 'rejected' || hsData.status === 'rejected')
		return json({ user: null, highschools: [] }, { status: 404 })

	const highschool = hsData.value.data.find((h: HighSchool) => h._id.$oid === userData?.value.data?.highschool?.$oid)

	const user = {
		...userData?.value.data,
		highschool
	}

	return json<{ user: User, highschools: HighSchool[] }>({ user, highschools: hsData?.value.data })
}

export const action: ActionFunction = async ({
	request,
	params
}): Promise<ActionData | Response> => {
	const defaultHeaders = await getDefaultOptions(request)

	const { formData, errors } = await validateAction<ActionInput>({ request, schema })

	if (errors)
		return json({ errors })

	delete formData._action

	const response = await fetch(`${API_URL}/users/${params.id}`, {
		method: 'PUT',
		headers: defaultHeaders.headers,
		body: JSON.stringify({
			...formData,
			former: formData.former === 'true',
			isAdmin: formData.isAdmin === 'true',
			year: Number(formData.year)
		}, (_key, value) => {
			if (value) return value
		})
	})

	if (response.status !== 200) {
		return {
			formError: 'Something went wrong, please try again later'
		}
	}

	return {
		success: true
	}
}

export default function UserDetailsPage() {
	const { user, highschools } = useLoaderData<typeof loader>()
	const actionData = useActionData<ActionData>()
	const transition = useNavigation()
	const authUser = useUser()

	if (!user)
		return <Error code={404} message={'Failed to fetch user'} />

	useEffect(() => {
		if (actionData?.success)
			toast.success('user updated')
		else if (actionData?.formError)
			toast.error(actionData.formError)
		else if (actionData?.errors?.email)
			toast.error(actionData.errors.email)
		else if (actionData?.errors?.name)
			toast.error(actionData.errors.name)
		else if (actionData?.errors?.password)
			toast.error(actionData.errors.password)
		else if (actionData?.errors?.studentID)
			toast.error(actionData.errors.studentID)
		else if (actionData?.errors?.highschool)
			toast.error(actionData.errors.highschool)
		else if (actionData?.errors?.program)
			toast.error(actionData.errors.program)
		else if (actionData?.errors?.year)
			toast.error(actionData.errors.year)
		else if (actionData?.errors?.parentEmail)
			toast.error(actionData.errors.parentEmail)
		else if (actionData?.errors?.isAdmin)
			toast.error(actionData.errors.isAdmin)
		else if (actionData?.errors?.former)
			toast.error(actionData.errors.former)
		else if (actionData?.errors?.meetingsLink)
			toast.error(actionData.errors.meetingsLink)
		else if (actionData?.errors?.todoListLink)
			toast.error(actionData.errors.todoListLink)
		else if (actionData?.errors?.googleDriveLink)
			toast.error(actionData.errors.googleDriveLink)
		else if (actionData?.errors?.collegeJourneyLink)
			toast.error(actionData.errors.collegeJourneyLink)
		else if (actionData?.errors?.counselingPlanLink)
			toast.error(actionData.errors.counselingPlanLink)
		else if (actionData?.errors?.summerProgramsLink)
			toast.error(actionData.errors.summerProgramsLink)
		else if (actionData?.errors?.collegeAppsEssays)
			toast.error(actionData.errors.collegeAppsEssays)
	}, [actionData])

	const [activeLink, setLinkActive] = useState('')
	const [isPreviewOpen, setPreviewOpen] = useState(false)
	const [counselingPlanLink, setCounselingPlanLink] = useState(user?.counselingPlanLink || '')
	const [summerProgramsLink, setSummerProgramsLink] = useState(user?.summerProgramsLink || '')
	const [meetingsLink, setMeetingsLink] = useState(user?.meetingsLink || '')
	const [todoListLink, settodoListLink] = useState(user?.todoListLink || '')
	const [googleDriveLink, setgoogleDriveLink] = useState(user?.googleDriveLink || '')

	const [collegeJourneyLink, setcollegeJourneyLink] = useState(user?.collegeJourneyLink || '')

	const [selectedProgram, setselectedProgram] = useState(user?.program || '')

	const [collegeAppsLink, setCollegeAppsLink] = useState(user?.collegeAppsEssays || '')
	const [myBoardLink, setMyBoardLink] = useState(user?.myBoardLink || '')

	return (
		<Fragment>
			<section className="px-20 py-10 font-primary">
				<div>
					<fieldset disabled={transition.state === 'submitting' || !authUser?.isAdmin}>

						<section>
							<BackButton link="/users" />

							<Form method="POST" >
								<section className="grid grid-cols-2 gap-4 justify-between">
									<div>
										<div className="flex items-center justify-between py-4">
											<label htmlFor="name">Name</label>
											<input
												type="text"
												id="name"
												name="name"
												placeholder="Name"
												defaultValue={user?.name}
												className="w-3/5"
											/>
										</div>

										<div className="flex items-center justify-between py-4">
											<label htmlFor="email"> Email </label>
											<input
												type="email"
												id="email"
												name="email"
												placeholder="Email"
												defaultValue={user?.email}
												className="w-3/5"
											/>
										</div>

										<div className="flex items-center justify-between py-4">
											<label htmlFor="password">Password</label>
											<input
												type="password"
												name="password"
												id="password"
												placeholder="Password"
												className="w-3/5"
											/>
										</div>

										<div className="flex items-center justify-between py-4">
											<label htmlFor="studentID">Student ID</label>

											<input
												type="text"
												name="studentID"
												id="studentID"
												placeholder="Student ID"
												defaultValue={user?.studentID}
												className="w-3/5"
											/>
										</div>

										<div className="flex items-center justify-between py-4 space-x-4">
											<label htmlFor="hs">High school</label>
											<select
												name="highschool"
												defaultValue={user.highschool?._id.$oid}
												id="hs"
												className="w-3/5"
											>
												<option value="">Select a high school</option>
												{highschools.map((hs) => (
													<option value={hs._id.$oid} key={hs._id.$oid}>
														{hs.name}
													</option>
												))}
											</select>
										</div>
									</div>

									<div>
										<div className="flex items-center justify-between py-4">
											<label htmlFor="program">Program</label>
											<select
												name="program"
												id="program"
												defaultValue={user.program}
												className="w-3/5"
												onChange={(e) => {
													setselectedProgram(e.target.value as any)
												}}
											>
												<option value="">Select a Program</option>
												{programs.map((program, index) => (
													<option key={index}>{program}</option>
												))}
											</select>
										</div>

										<div className="flex items-center justify-between py-4">
											<label htmlFor="class">Class of</label>
											<input
												type="number"
												name="year"
												id="class"
												min={1900}
												max={9999}
												placeholder="Class"
												defaultValue={user?.year}
												className="w-3/5"
											/>
										</div>

										<div className="flex items-center justify-between py-4">
											<label htmlFor="parentEmail">
												Family Email Address
											</label>
											<input type="email"
												className="w-3/5"
												name="parentEmail"
												id="parentEmail"
												defaultValue={user?.parentEmail}
											/>
										</div>

										{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program') && (
											<div className="flex items-center justify-between py-4">
												<label htmlFor="lastlogin">
													Last login
												</label>
												<input type="text"
													className="w-3/5"
													id="lastlogin"
													disabled={true}
													defaultValue={parseInt(user.lastLogin) ? new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Los_Angeles' }).format(new Date(+user.lastLogin)) : 'never logged in'}
												/>
											</div>
										)}

										<div className="flex flex-col py-4">
											<label htmlFor="active">
												<input
													type="checkbox"
													name="isFormer"
													id="isActive"
													className="mr-2"
													value="true"
													defaultChecked={user?.isFormer}
												/>
												Former Student
											</label>

											<label htmlFor="isAdmin">
												<input
													type="checkbox"
													name="isAdmin"
													id="isAdmin"
													value="true"
													className="mr-2"
													defaultChecked={user?.isAdmin}
												/>
												Is Admin?
											</label>

										</div>
									</div>

								</section>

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
									<section className="py-4 flex flex-col gap-4">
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
								}

								{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program' || selectedProgram === 'Senior Cohort') &&
									<section className="py-4 flex flex-col gap-8">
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
											<label htmlFor="myBoardLink">My College Apps & Essays</label>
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

								{(selectedProgram === 'Premium Application Program' || selectedProgram === 'Standard Application Program' || selectedProgram === 'Academic Counseling Program' || user.program === 'Essay Editing Program') && <section className="mt-[10px] py-4 flex flex-col gap-4">
									<div className="flex justify-between">
										<label htmlFor="myBoardLink">My board link</label>
										<button
											type="button"
											className="bg-blue text-white py-2 px-4 rounded-sm"
											disabled={myBoardLink.length < 10}
											onClick={() => {
												setLinkActive(myBoardLink)
												setPreviewOpen(true)
											}}
										>
											Preview
										</button>
									</div>

									<textarea
										name="myBoardLink"
										id="myBoardLink"
										className="w-full"
										value={myBoardLink}
										onChange={(e) => {
											setMyBoardLink(e.target.value)
										}}
									></textarea>
								</section>}

								{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'Senior Cohort') &&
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
									</section>
								}

								{(selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'Senior Cohort') &&
									<section className="py-4 flex flex-col gap-4">
										<div className="flex justify-between">
											<label htmlFor="meetingsLink">My Meetings & Workshops</label>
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
									</section>}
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
								{(selectedProgram === 'Senior Cohort' || selectedProgram === 'New Academic Counseling Program' || selectedProgram === 'New Standard Application Program' || selectedProgram === 'New Premium Application Program') &&
									<section className="py-4 flex flex-col gap-4">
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
								}

								<PreviewBoardLink
									open={isPreviewOpen}
									setClose={setPreviewOpen}
									value={activeLink}
								/>

								{authUser?.isAdmin && (
									<button
										className="bg-blue cursor-pointer py-4 px-10 text-white rounded-md"
										name="_action"
										type="submit"
										value="edit"
									>
										{transition.state === 'submitting' ? 'Saving' : 'save'}
									</button>
								)}

							</Form>
						</section>

					</fieldset>
				</div>

				<div>
					<p className="italic text-right">last updated: {formatDate(user.lastUpdated)}</p>
				</div>
			</section>

		</Fragment>
	)
}
