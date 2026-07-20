import { Form, useActionData, useLoaderData } from '@remix-run/react'
import type { ActionFunction, LoaderFunction } from '@remix-run/server-runtime'
import { json } from '@remix-run/server-runtime'
import { Fragment, useEffect, useState } from 'react'
import * as Z from 'zod'
import toast from 'react-hot-toast'
import { V2_MetaFunction } from '@remix-run/node'
import PreviewBoardLink from '~/components/molecules/PreviewBoadLink'
import { API_URL } from '~/utils'
import { getUserToken, requireUserToken } from '~/utils/session.server'
import { validateAction } from '~/utils/validation'

const schema = Z.object({
	seminarsAndWorkshopsAcademic: Z.string({ required_error: 'Please enter seminar and workshop link for academic students' }),
	seminarsAndWorkshopsGoldPlat: Z.string({ required_error: 'Please enter seminar and workshop link for platnium and gold students' }),
	collegeInfoDocLink: Z.string({ required_error: 'Please enter College Info Doc link for all students' }),
	summerProgramInfoDocLink: Z.string({ required_error: 'Please enter Summer Program Doc link for all students' })
})

type ActionInput = Z.TypeOf<typeof schema>

export const action: ActionFunction = async ({ request }) => {
	const { formData, errors } = await validateAction<ActionInput>({ request, schema })

	if (errors)
		return json({ errors })

	const updateSeminarLink = await fetch(`${API_URL}/editingRequests/6302012c85c1b35902ee1fce`, {
		method: 'PUT',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${await getUserToken(request)}`
		},
		body: JSON.stringify({
			seminarsAndWorkshopsAcademic: formData.seminarsAndWorkshopsAcademic,
			seminarsAndWorkshopsGoldPlat: formData.seminarsAndWorkshopsGoldPlat,
			collegeInfoDocLink: formData.collegeInfoDocLink,
			summerProgramInfoDocLink: formData.summerProgramInfoDocLink
		})
	})

	if (updateSeminarLink.ok)
		return json({ success: true })

	return null
}

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'User Links'
		},
		{
			property: 'og:title',
			content: 'User Links'
		},
		{
			name: 'description',
			content: 'User Links'
		}
	]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const userLinks = await fetch(`${API_URL}/editingRequests/6302012c85c1b35902ee1fce`)
	const usersData = (await userLinks.json())?.data

	if (!usersData) return null

	return usersData
}

export default function UserLinks() {
	const loaderData = useLoaderData()
	const [isPreviewOpen, setPreviewOpen] = useState(false)
	const [activeLink, setActiveLink] = useState('')
	const [seminarsAndWorkshopsAcademic, setSeminarsAndWorkshopsAcademic] = useState(loaderData?.seminarsAndWorkshopsAcademic)
	const [seminarsAndWorkshopsGoldPlat, setSeminarsAndWorkshopsGoldPlat] = useState(loaderData?.seminarsAndWorkshopsGoldPlat)

	const [collegeInfoDocLink, setCollegeInfoDocLink] = useState(loaderData?.collegeInfoDocLink)
	const [summerProgramInfoDocLink, setSummerProgramInfoDocLink] = useState(loaderData?.summerProgramInfoDocLink)
	// collegeInfoDocLink: formData.collegeInfoDocLink,
	//	summerProgramInfoDocLink: formData.summerProgramInfoDocLink
	const actionData = useActionData()

	useEffect(() => {
		if (actionData?.errors?.seminarsAndWorkShopsLink)
			toast.success(actionData.errors.seminarsAndWorkShopsLink)
		else if (actionData?.success)
			toast.success('Successfully updated seminars and workshops links')
	}, [actionData])

	return (
		<Fragment>
			<section className="p-[5rem]">
				<h3 className="text-xl font-bold py-6">Global User Links</h3>

				<Form method="post">
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="counselingPlanLink">Seminars and Workshops Link - Academic</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={seminarsAndWorkshopsAcademic && seminarsAndWorkshopsAcademic.length < 10}
								onClick={() => {
									setActiveLink(seminarsAndWorkshopsAcademic)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="seminarsAndWorkshopsAcademic"
							id="seminarsAndWorkshopsAcademic"
							className="w-full"
							value={seminarsAndWorkshopsAcademic}
							onChange={(e) => {
								setSeminarsAndWorkshopsAcademic(e.target.value)
							}}
						></textarea>
					</section>

					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="counselingPlanLink">Seminars and Workshops Link - Gold/Platinum</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={seminarsAndWorkshopsGoldPlat && seminarsAndWorkshopsGoldPlat.length < 10}
								onClick={() => {
									setActiveLink(seminarsAndWorkshopsGoldPlat)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="seminarsAndWorkshopsGoldPlat"
							id="seminarsAndWorkshopsGoldPlat"
							className="w-full"
							value={seminarsAndWorkshopsGoldPlat}
							onChange={(e) => {
								setSeminarsAndWorkshopsGoldPlat(e.target.value)
							}}
						></textarea>
					</section>

					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="collegeInfoDocLink">College Info Doc Link</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={collegeInfoDocLink && collegeInfoDocLink.length < 10}
								onClick={() => {
									setActiveLink(collegeInfoDocLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="collegeInfoDocLink"
							id="collegeInfoDocLink"
							className="w-full"
							value={collegeInfoDocLink}
							onChange={(e) => {
								setCollegeInfoDocLink(e.target.value)
							}}
						></textarea>
					</section>
					<section className="py-4 flex flex-col gap-4">
						<div className="flex justify-between">
							<label htmlFor="summerProgramInfoDocLink">Summer Program Info Doc Link</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={summerProgramInfoDocLink && summerProgramInfoDocLink.length < 10}
								onClick={() => {
									setActiveLink(summerProgramInfoDocLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="summerProgramInfoDocLink"
							id="summerProgramInfoDocLink"
							className="w-full"
							value={summerProgramInfoDocLink}
							onChange={(e) => {
								setSummerProgramInfoDocLink(e.target.value)
							}}
						></textarea>
					</section>
					<input type="submit" value="Save" className="bg-blue cursor-pointer text-white py-2 px-8 rounded-sm" />
				</Form>
			</section>

			<PreviewBoardLink
				open={isPreviewOpen}
				setClose={setPreviewOpen}
				value={activeLink}
			/>

		</Fragment>

	)
}
