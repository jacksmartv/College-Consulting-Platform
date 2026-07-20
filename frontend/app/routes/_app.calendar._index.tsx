import { useLoaderData } from '@remix-run/react'
import type { ActionFunction, LinksFunction, LoaderFunction, UploadHandler } from '@remix-run/server-runtime'
import { Fragment, useState } from 'react'
import reactPDFDefaultStyles from '@react-pdf-viewer/core/lib/styles/index.css'
import libPDFStyles from '@react-pdf-viewer/default-layout/lib/styles/index.css'
import { composeUploadHandlers, parseMultipartFormData } from '@remix-run/server-runtime/dist/formData'
import { createMemoryUploadHandler } from '@remix-run/server-runtime/dist/upload/memoryUploadHandler'
import { V2_MetaFunction } from '@remix-run/node'
import NewCalendar from '~/components/NewCalendar'
import { API_URL } from '~/utils'
import type { CalendarEvent } from '~/types/calendarEvents'
import { s3UploadHandler } from '~/utils/s3.server'
import PdfViewer, { links as viewerLinks } from '~/components/molecules/pdf-viewer'
import { useUser } from '~/utils/useRootData'
import Error from '~/components/molecules/Error'
import DeleteCalendar from '~/components/DeleteCalendar'

export const meta: V2_MetaFunction = () => ([
	{
		title: 'Calendar'
	},
	{
		property: 'og:title',
		content: 'Calendar'
	}
])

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
	const delCal = formData.get('delcal')
	let meth = ''
	if (!id)
		meth = 'POST'

	else if (delCal === 'true')
		meth = 'DELETE'
	else
		meth = 'PUT'

	const calendarEventReq = await fetch(`${API_URL}/calendarevents/${id}`, {
		method: meth,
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

	const [academic] = useState(calendars.find(calendar => calendar.calendarType === 'academic'))
	const [college] = useState(calendars.find(calendar => calendar.calendarType === 'college'))
	const [senior] = useState(calendars.find(calendar => calendar.calendarType === 'senior'))
	const [ed] = useState(calendars.find(calendar => calendar.calendarType === 'ed'))

	const [openCalendar, setOpenCalendar] = useState(false)
	const [openDelCalendar, setOpenDelCalendar] = useState(false)

	const [activeCalendar, setActiveCalendar] = useState<CalendarEvent>()
	const [deleteCalendar, setDeleteCalendar] = useState<CalendarEvent>()

	const user = useUser()

	if (!user) return

	return (
		<Fragment>
			{user.isAdmin && (<section className="px-16 py-12">
				<h3 className="font-bold text-3xl">Calendars</h3>
				<section className="grid grid-cols-2 gap-16">
					<div>
						<h4 className="text-center text-xl py-2">Academic Counseling Calendar</h4>
						{academic?.calendarUrl
							? <Fragment>
								<div className="h-[60vh]">
									<PdfViewer path={academic?.calendarUrl + ''} typecontent='calendar'>
										<div>Loading...</div>
									</PdfViewer>
								</div>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										setActiveCalendar(academic)
										setOpenCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
									<a href={academic?.calendarUrl + ''} target="__blank" download className="bg-blue px-4 py-3 text-white rounded-sm">Download</a>
									<button onClick={() => {
										setDeleteCalendar(academic)
										setOpenDelCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Delete</button>
								</div>
							</Fragment>
							:							<Fragment>
								<p className="text-center text-sm">No academic counselling calendar</p>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										setActiveCalendar(academic)
										setOpenCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
								</div>
							</Fragment>}
					</div>
					<div>
						<h4 className="text-center text-xl py-2">Senior Calendar</h4>
						{senior?.calendarUrl
							? <Fragment>
								<div className="h-[60vh]">
									<PdfViewer path={senior?.calendarUrl + ''} typecontent='calendar'>
										<div>Loading...</div>
									</PdfViewer>
								</div>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										setActiveCalendar(senior)
										setOpenCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
									<a href={senior?.calendarUrl + ''} target="__blank" download className="bg-blue px-4 py-3 text-white rounded-sm">Download</a>
									<button onClick={() => {
										setDeleteCalendar(senior)
										setOpenDelCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Delete</button>
								</div>
							</Fragment>
							:							<Fragment>
								<p className="text-center text-sm">No Senior calendar</p>
								<div className="flex gap-4 justify-center mt-4">

									<button onClick={() => {
										const senior = ({
											_id: {
												$oid: ''
											},
											calendarUrl: '',
											calendarType: 'senior',
											lastUpdated: Date().toString()
										})
										setActiveCalendar(senior)
										setOpenCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
								</div>
							</Fragment>
						}
					</div>
					<div>
						<h4 className="text-center text-xl py-2">College Counseling Calendar</h4>
						{college?.calendarUrl
							? <Fragment>
								<div className="h-[60vh]">
									<PdfViewer path={college?.calendarUrl + ''} typecontent='calendar'>
										<div>Loading..</div>
									</PdfViewer>
								</div>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										setActiveCalendar(college)
										setOpenCalendar(true)
									}} className="bg-blue text-white rounded-sm px-4 py-3">Update</button>
									<a href={college?.calendarUrl + ''} target="__blank" download className="bg-blue text-white rounded-sm px-4 py-3">Download</a>
									<button onClick={() => {
										setDeleteCalendar(college)
										setOpenDelCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Delete</button>
								</div>
							</Fragment>
							:							<Fragment>
								<p className="text-center text-sm">No college counselling calendar</p>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										const college = ({
											_id: {
												$oid: ''
											},
											calendarUrl: '',
											calendarType: 'college',
											lastUpdated: Date().toString()
										})
										setActiveCalendar(college)
										setOpenCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
								</div>
							</Fragment>
						}
					</div>

					<div>
						<h4 className="text-center text-xl py-2">Early Admissions College Counseling Calendar</h4>
						{ed?.calendarUrl
							? <Fragment>
								<div className="h-[60vh]">
									<PdfViewer path={ed?.calendarUrl + ''} typecontent='calendar'>
										<div>Loading..</div>
									</PdfViewer>
								</div>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										setActiveCalendar(ed)
										setOpenCalendar(true)
									}} className="bg-blue text-white rounded-sm px-4 py-3">Update</button>
									<a href={ed?.calendarUrl + ''} target="__blank" download className="bg-blue text-white rounded-sm px-4 py-3">Download</a>
									<button onClick={() => {
										setDeleteCalendar(ed)
										setOpenDelCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Delete</button>
								</div>
							</Fragment>
							:							<Fragment>
								<p className="text-center text-sm">No Admissions college counseling calendar</p>
								<div className="flex gap-4 justify-center mt-4">
									<button onClick={() => {
										const ed = ({
											_id: {
												$oid: ''
											},
											calendarUrl: '',
											calendarType: 'ed',
											lastUpdated: Date().toString()
										})
										setActiveCalendar(ed)
										setOpenCalendar(true)
									}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
								</div>
							</Fragment>
						}
					</div>
				</section>
			</section>
			)}
			{(user.program === 'New Standard Application Program' || user.program === 'New Premium Application Program') && !user.isAdmin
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
				: user.program === 'New Academic Counseling Program' && !user.isAdmin && academic?.calendarUrl
					? <section className="mx-[20rem]">
						<h3 className="font-bold text-3xl py-4">My Calendar</h3>
						<div className="h-[60vh]">
							<PdfViewer path={academic?.calendarUrl + ''} typecontent='calendar'>
								<div>Loading..</div>
							</PdfViewer>
						</div>
						<div className="flex gap-4 justify-center mt-4">
							<a href={academic?.calendarUrl + ''} target="__blank" download className="bg-blue text-white rounded-sm px-4 py-3">Download</a>
						</div>
					</section>
					// : null}
					: user.program === 'Senior Cohort' && !user.isAdmin && senior?.calendarUrl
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
						: <p className="text-center text-xl">No {user.program} calendar</p>}
			<NewCalendar open={openCalendar} activeCalendar={activeCalendar} setClose={setOpenCalendar} />
			<DeleteCalendar open={openDelCalendar} deleteCalendar={deleteCalendar} setClose={setOpenDelCalendar} />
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
