import { useLoaderData, useParams } from '@remix-run/react'
import type {
	ActionFunction,
	LinksFunction, LoaderFunction, MetaFunction, UploadHandler
} from '@remix-run/server-runtime'
import { Fragment, useState } from 'react'
import reactPDFDefaultStyles from '@react-pdf-viewer/core/lib/styles/index.css'
import libPDFStyles from '@react-pdf-viewer/default-layout/lib/styles/index.css'
import { composeUploadHandlers, parseMultipartFormData } from '@remix-run/server-runtime/dist/formData'
import { createMemoryUploadHandler } from '@remix-run/server-runtime/dist/upload/memoryUploadHandler'
import NewCalendar from '~/components/NewCalendar'
import { API_URL } from '~/utils'
import type { CalendarEvent } from '~/types/calendarEvents'
import { s3UploadHandler } from '~/utils/s3.server'
import PdfViewer, { links as viewerLinks } from '~/components/molecules/pdf-viewer'
import { useUser } from '~/utils/useRootData'
import Error from '~/components/molecules/Error'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'

export const meta: MetaFunction = () => ({
	title: 'Calendar'
})

type LoaderData = {
	calendars: CalendarEvent[]
}

export const links: LinksFunction = () => {
	return [
		{
			rel: 'stylesheet',
			href: reactPDFDefaultStyles
		},
		{
			rel: 'stylesheet',
			href: libPDFStyles
		},
		...viewerLinks()
	]
}

export const loader: LoaderFunction = async () => {
	const calendarEventsReq = await fetch(`${API_URL}/calendarevents`)

	const calendarEventsResp = await calendarEventsReq.json()

	return {
		calendars: calendarEventsResp.data
	}
}

export const action: ActionFunction = async ({ request }) => {
	const uploadHandler: UploadHandler = composeUploadHandlers(
		s3UploadHandler,
		createMemoryUploadHandler()
	)
	const formData = await parseMultipartFormData(request, uploadHandler)

	const id = formData.get('id')

	const calendarEventReq = await fetch(`${API_URL}/calendarevents/${id}`, {
		method: 'PUT',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			calendarUrl: formData.get('calendarUrl'),
			calendarType: formData.get('calendarType'),
			lastUpdated: formData.get('lastUpdated')
		})
	})

	const calendarEventsResp = await calendarEventReq.json()

	return calendarEventsResp
}

export default function Calendar() {
	const { calendars } = useLoaderData<LoaderData>()
	const { userType } = useParams()

	const [academic] = useState(calendars.find(calendar => calendar.calendarType === 'academic'))

	const [college] = useState(calendars.find(calendar => calendar.calendarType === 'college'))

	const [senior] = useState(calendars.find(calendar => calendar.calendarType === 'senior'))

	const [openCalendar, setOpenCalendar] = useState(false)

	const [activeCalendar] = useState<CalendarEvent>()

	const user = useUser()

	if (!user) return

	return (
		<Fragment>
			<StudentsViewNav />
			{(userType === 'gold' || userType === 'platinum'
				? <section className="mx-[20rem]">
					<h3 className="font-bold text-3xl py-4">My Calendar</h3>
					<div className="h-[60vh]">
						<PdfViewer path={college?.calendarUrl + ''} typecontent='calendar'>
							<div>Loading..</div>
						</PdfViewer>
					</div>
					<div className="flex gap-4 justify-center mt-4">
						<a href={college?.calendarUrl + ''} target="__blank" download className="bg-blue text-white rounded-sm px-4 py-3">Download</a>
					</div>
				</section>
				: userType === 'academic'
					? <section className="mx-[20rem]">
						<h3 className="font-bold text-3xl py-4">My Academic Calendar</h3>
						<div className="h-[60vh]">
							<PdfViewer path={academic?.calendarUrl + ''} typecontent='calendar'>
								<div>Loading..</div>
							</PdfViewer>
						</div>
						<div className="flex gap-4 justify-center mt-4">
							<a href={academic?.calendarUrl + ''} target="__blank" download className="bg-blue text-white rounded-sm px-4 py-3">Download</a>
						</div>
					</section>
					// : null) //}
					: (userType === 'senior' && senior?.calendarUrl)
						? <section className="mx-[20rem]">
							<h3 className="font-bold text-3xl py-4">My Senior Calendar</h3>
							<div className="h-[60vh]">
								<PdfViewer path={senior?.calendarUrl + ''} typecontent='calendar'>
									<div>Loading..</div>
								</PdfViewer>
							</div>
							<div className="flex gap-4 justify-center mt-4">
								<a href={senior?.calendarUrl + ''} target="__blank" download className="bg-blue text-white rounded-sm px-4 py-3">Download</a>
							</div>
						</section>
						: <p className="text-center text-xl">No {userType} calendar</p>)}

			<NewCalendar open={openCalendar} activeCalendar={activeCalendar} setClose={setOpenCalendar} />
		</Fragment>
	)
}

export function ErrorBoundary({ error }: { error: Error }) {
	return (
		<Error message={error.message} code={500}>
			<h1>There was an error</h1>
			<p>{error.message}</p>
			<hr />
			<p className="font-primary">
				Hey, please contact{' '}
				<a href="mailto:support@example.com" className="text-link">
					developer
				</a>{' '}
				to fix this{' '}
			</p>
		</Error>
	)
}
