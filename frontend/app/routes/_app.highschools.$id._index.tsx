import { ActionFunction, json, LoaderArgs, V2_MetaFunction } from '@remix-run/node'
import { Form, useActionData, useLoaderData, useNavigation } from '@remix-run/react'
import { useEffect } from 'react'
import toast from 'react-hot-toast'
import BackButton from '~/components/atoms/BackButton'
import { NotFound } from '~/components/molecules/Error'
import TextArea from '~/components/molecules/form/TextArea'
import { HighSchool } from '~/types/highschool'
import { API_URL } from '~/utils'
import { formatDate } from '~/utils/date'
import { getHighschool } from '~/utils/highschools.server'
import { getDefaultOptions } from '~/utils/http.server'
import { useUser } from '~/utils/useRootData'

type LoaderData = {
	highschool: HighSchool
}

type ActionData = {
	formError?: string
	formEditError?: string
	formNewError?: string
	formDeleteSuccess?: string
	formDeleteError?: string
	formEditSuccess?: string
	formNewSuccess?: string
}

export async function loader({ params }: LoaderArgs) {
	return json<{ highschool: HighSchool }>({ highschool: await getHighschool(params?.id + '') })
}

export const action: ActionFunction = async ({ request, params }) => {
	const { id } = params

	const body = await request.formData()

	const defaultOptions = await getDefaultOptions(request)

	const formValues = Object.fromEntries(body)

	const req = await fetch(`${API_URL}/high_schools/${id}`, {
		method: 'PUT',
		headers: defaultOptions.headers,
		body: JSON.stringify({
			...formValues,
			isPrivate: formValues.isPrivate === 'true'
		})
	})

	if (req.ok) {
		return {
			formEditSuccess: 'High school updated successfully'
		}
	} else {
		return {
			formEditError: 'There was an error updating the high school'
		}
	}
}

export const meta: V2_MetaFunction = ({ data }: { data: LoaderData }) => {
	return [
		{ title: data.highschool?.name },
		{
			property: 'og:title',
			content: data.highschool?.name
		},
		{
			name: 'description',
			content: data.highschool?.name
		},
		{
			description: data.highschool?.location
		}
	]
}

export default function HighSchoolPage() {
	const { highschool } = useLoaderData<LoaderData>()

	if (!highschool)
		return <NotFound />

	const actionData = useActionData<ActionData>()

	useEffect(() => {
		if (actionData?.formEditSuccess)
			toast.success('High school updated successfully')
		else if (actionData?.formEditError)
			toast.error('There was an error updating the high school')
	}, [actionData])

	const transition = useNavigation()

	const user = useUser()

	return (
		<div className="flex items-center justify-center min-h-screen w-full -z-50">
			<div className="relative bg-white rounded w-full overflow-y-auto py-5 mx-7 font-primary">
				<div className="flex gap-4 items-center">
					<BackButton />
					<h3 className="py-5 font-bold text-blue text-2xl">
						{user?.isAdmin && <span>Edit</span>} {highschool.name}
					</h3>
				</div>
				<Form
					method="post"
				>
					<fieldset disabled={transition.state === 'submitting' || !user?.isAdmin}>
						<input type="hidden" name="type" value="edit" />
						<input type="hidden" name="id" value={highschool?._id.$oid} />

						<h3 className="text-blue font-bold text-xl py-6">Basic Info</h3>
						<section className="grid grid-cols-2 gap-4">
							<section className="flex flex-col gap-4">
								<div className="flex justify-between">
									<label htmlFor="name">Name</label>
									<input
										type="text"
										id="name"
										name="name"
										defaultValue={highschool?.name}
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="grades">Grades</label>
									<input
										type="text"
										id="grades"
										name="grades"
										defaultValue={highschool?.grades}
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="tier">Tier</label>
									<input
										type="text"
										id="tier"
										name="tier"
										defaultValue={highschool?.tier}
										className="w-3/5"
									/>
								</div>
							</section>

							<section className="flex flex-col gap-4">
								<div className="flex justify-between">
									<label htmlFor="location">Location</label>
									<input
										type="text"
										id="location"
										name="location"
										defaultValue={highschool?.location}
										className="w-3/5"
									/>
								</div>

								<div className="flex justify-between">
									<label htmlFor="address">Private School</label>
									<select
										defaultValue={`${highschool?.isPrivate}`}
										name="isPrivate"
										className="w-3/5"
									>
										<option value="">Select option</option>
										<option value="true">Yes</option>
										<option value="false">No</option>
									</select>
								</div>
							</section>
						</section>

						<div>
							<h3 className="text-blue font-bold text-xl py-6">Notes</h3>
							<section className="flex gap-6 flex-col">
								<div className="flex justify-between gap-28">
									<label htmlFor="notes">Notes</label>
									<TextArea
										name="notes"
										className="w-3/5"
										defaultValue={highschool?.notes}
									/>
								</div>

								<div className="flex justify-between gap-28">
									<label htmlFor="notes">Tier Notes</label>
									<TextArea
										name="tierNotes"
										className="w-3/5"
										defaultValue={highschool?.tierNotes}
									/>
								</div>

								<div className="flex justify-between gap-28">
									<label htmlFor="notes">Schedule</label>
									<TextArea
										name="scheduleNotes"
										className="w-3/5"
										defaultValue={highschool?.scheduleNotes}
									/>
								</div>
							</section>
						</div>

						<div>
							<h1 className="font-bold text-blue text-xl py-5">Classes</h1>
							<p>O in list</p>

							<div className="bg-subheader text-blue rounded-md py-10 px-5 my-5">
								<p className="text-center font-bold">No results</p>
							</div>
						</div>

						{user?.isAdmin && (
							<input
								type="submit"
								value={
									transition.state === 'submitting' ? 'Updating...' : 'Update'
								}
								className="bg-blue text-white font-bold py-2 px-4 rounded-md"
							/>
						)}
					</fieldset>
				</Form>

				{user?.isAdmin && (
					<Form
						method="post"
						className="py-4"
					>
						<input type="hidden" name="id" value={highschool?._id.$oid} />
						<button
							type="submit"
							name="type"
							value="delete"
							className="bg-red text-white bg-blue font-bold py-2 px-4 rounded-md"
						>
							Delete
						</button >
					</Form >
				)
				}

				<p className="italic text-right py-4">
					last updated: {formatDate(highschool?.lastUpdated)}
				</p >
			</div >
		</div >
	)
}
