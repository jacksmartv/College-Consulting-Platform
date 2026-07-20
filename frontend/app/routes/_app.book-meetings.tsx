import { V2_MetaFunction } from '@remix-run/node'
import { Form, useActionData, useLoaderData } from '@remix-run/react'
import { ActionFunction, LoaderFunction, json } from '@remix-run/server-runtime'
import { Fragment, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import PreviewMeetingLink from '~/components/PreviewMeetingLink'
import { Meeting } from '~/types/meeting'
import { API_URL } from '~/utils'
import { newGold, newPlat, newRegular } from '~/utils/filedMapping'
import { getDefaultOptions } from '~/utils/http.server'
import { getUserToken } from '~/utils/session.server'

export const meta: V2_MetaFunction = () => ([
	{
		title: 'Booking Meetings'
	},
	{
		property: 'og:title',
		content: 'Booking Meetings'
	}
])

export type LoaderData = {
	meetings: Meeting[]
}

export type ActionData = {
	success?: boolean,
	error?: string
}

export const loader: LoaderFunction = async ({ request }) => {
	const meetings = await fetch(`${API_URL}/meetings`, await getDefaultOptions(request))
	const meetingsJson = await meetings.json()

	return json({ meetings: meetingsJson?.data })
}

export const action: ActionFunction = async ({ request }) => {
	const formData = await request.formData()
	const values = Object.fromEntries(formData)

	const updateReq = await fetch(`${API_URL}/meetings/${values.id}`, {
		method: 'PUT',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `${await getUserToken(request)}`
		},
		body: JSON.stringify(values)
	})

	if (updateReq.ok) {
		return {
			success: true
		}
	}

	return null
}

export default function BookMeetings() {
	const { meetings } = useLoaderData<LoaderData>()
	const actionData = useActionData<ActionData>()

	useEffect(() => {
		if (actionData?.success)
			toast.success('Meeting updated')
	}, [actionData])

	const [activeMeeting] = useState<string>('')
	const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false)

	return (
		<Fragment>
			<section className="grid grid-cols-3 gap-[7rem] px-10 py-16">
				<section>
					<h3 className="text-xl font-bold py-3">Academic Counseling Meetings</h3>
					{meetings.filter(item => item.program === newRegular).map((item, i) => (
						<Form method="post" className="py-4 flex flex-col gap-4" key={i}>
							<input type="hidden" name="id" value={item._id.$oid} />
							<input type="hidden" name="program" value={item.program} />
							<input type="hidden" name="meetingDate" value={item.meetingDate} />

							<div className="flex justify-between">
								<label htmlFor="collegeAppCheckEmbedLink">Meeting #{i + 1} ({item.meetingDate})</label>
								<div className="flex gap-4">
									<a href={item.meetingLink}
										target="_blank"
										className="bg-blue text-white py-2 px-4 rounded-sm" rel="noreferrer"
									>
										open link
									</a>
									<button type="submit" className="bg-blue text-white py-2 px-4 rounded-sm">update</button>
								</div>
							</div>

							<textarea
								name="meetingLink"
								id={`meetingLink-ac-${i}`}
								defaultValue={item.meetingLink}
								className="w-full"
							></textarea>
						</Form>
					))}
				</section>
				<section>
					<h3 className="font-bold py-3  text-xl">College Counseling Meetings: Gold</h3>
					{meetings.filter(item => item.program === newGold).map((item, i) => (
						<Form method="post" className="py-4 flex flex-col gap-4" key={i}>
							<input type="hidden" name="id" value={item._id.$oid} />
							<input type="hidden" name="program" value={item.program} />
							<input type="hidden" name="meetingDate" value={item.meetingDate} />
							<div className="flex justify-between">
								<label htmlFor="meetingLink">Meeting #{i + 1}</label>
								<div className="flex gap-4">
									<a href={item.meetingLink}
										target="_blank"
										className="bg-blue text-white py-2 px-4 rounded-sm" rel="noreferrer"
									>
										open link
									</a>
									<button type="submit" className="bg-blue text-white py-2 px-4 rounded-sm">update</button>
								</div>

							</div>

							<textarea
								name="meetingLink"
								id={`meetingLink-go-${i}`}
								className="w-full"
								defaultValue={item.meetingLink}
							></textarea>
						</Form>
					))}
				</section>
				<section>
					<h3 className="text-xl font-bold py-3">College Counseling Meetings: Platinum</h3>
					{meetings.filter(item => item.program === newPlat).map((item, i) => (
						<Form method="post" className="py-4 flex flex-col gap-4" key={i}>
							<input type="hidden" name="id" value={item._id.$oid} />
							<input type="hidden" name="program" value={item.program} />
							<input type="hidden" name="meetingDate" value={item.meetingDate} />
							<div className="flex justify-between">
								<label htmlFor="meetingLink">Meeting #{i + 1}</label>
								<div className="flex gap-4">
									<a href={item.meetingLink}
										target="_blank"
										className="bg-blue text-white py-2 px-4 rounded-sm" rel="noreferrer"
									>
										open link
									</a>
									<button type="submit" className="bg-blue text-white py-2 px-4 rounded-sm">update</button>
								</div>
							</div>

							<textarea
								name="meetingLink"
								id={`meetingLink-pt-${i}`}
								className="w-full"
								defaultValue={item.meetingLink}
							></textarea>
						</Form>
					))}
				</section>
			</section>
			<PreviewMeetingLink open={isPreviewOpen} setClose={setIsPreviewOpen} value={activeMeeting} />
		</Fragment>
	)
}
