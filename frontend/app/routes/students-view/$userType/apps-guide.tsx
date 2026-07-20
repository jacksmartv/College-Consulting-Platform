import { useLoaderData } from '@remix-run/react'
import type {
	ActionFunction,
	LinksFunction, LoaderFunction, MetaFunction, UploadHandler
} from '@remix-run/server-runtime'
import { Fragment, useState } from 'react'
import reactPDFDefaultStyles from '@react-pdf-viewer/core/lib/styles/index.css'
import libPDFStyles from '@react-pdf-viewer/default-layout/lib/styles/index.css'
import { composeUploadHandlers, parseMultipartFormData } from '@remix-run/server-runtime/dist/formData'
import { createMemoryUploadHandler } from '@remix-run/server-runtime/dist/upload/memoryUploadHandler'
import NewAppsGuide from '~/components/NewAppsGuide'
import { API_URL } from '~/utils'
import type { AppsGuide } from '~/types/appsGuide'
import { s3UploadHandler } from '~/utils/s3.server'
import PdfViewer, { links as viewerLinks } from '~/components/molecules/pdf-viewer'
import { useUser } from '~/utils/useRootData'
import Error from '~/components/molecules/Error'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import { Tabs, Tab } from '~/components/Tabs'
import DeleteAppsGuide from '~/components/DeleteAppsGuide'

export const meta: MetaFunction = () => ({
	title: 'Apps Guide'
})

type LoaderData = {
	apps_guide: AppsGuide[]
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
	const appsGuideReq = await fetch(`${API_URL}/appsguide`)

	const appsGuideResp = await appsGuideReq.json()

	return {
		apps_guide: appsGuideResp.data
	}
}

export const action: ActionFunction = async ({ request }) => {
	const uploadHandler: UploadHandler = composeUploadHandlers(
		s3UploadHandler,
		createMemoryUploadHandler()
	)
	const formData = await parseMultipartFormData(request, uploadHandler)

	const id = formData.get('id')
	const delGuide = formData.get('delguide')
	let meth = ''
	if (!id)
		meth = 'POST'
	else if (delGuide === 'true')
		meth = 'DELETE'
	else
		meth = 'PUT'

	const appsGuideReq = await fetch(`${API_URL}/appsguide/${id}`, {
		method: meth,
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			appsguideUrl: formData.get('appsGuideUrl'),
			appsguideType: formData.get('appsGuideType'),
			lastUpdated: formData.get('lastUpdated')
		})
	})

	const appsGuideResp = await appsGuideReq.json()

	return appsGuideResp
}

export default function AppsGuide() {
	const { apps_guide } = useLoaderData<LoaderData>()
	const guides: { appsguideUrl: string, appsguideType: string, lastUpdated: string }[] = []
	const guideTypes = ['Common App', 'UC App', 'Cal State App', 'MIT App', 'Scoir App', 'ApplyTexas App', 'Georgetown App', 'Other Apps']

	guideTypes.map((guideType) => {
		const querylist = useState(apps_guide.find(apps_guide => apps_guide.appsguideType === guideType))
		// console.log(typeof querylist[0])
		if (typeof querylist[0] !== 'undefined')
			guides.push(querylist[0])
	})
	// console.log(guides.length)
	// const [academic] = useState(apps_guide.find(apps_guide => apps_guide.appsGuideType === 'academic'))

	// const [college] = useState(apps_guide.find(apps_guide => apps_guide.appsGuideType === 'college'))

	// const [senior] = useState(apps_guide.find(apps_guide => apps_guide.appsGuideType === 'senior'))
	// const [guides] = useState(apps_guide.find(apps_guide => apps_guide))

	const [openGuide, setOpenGuide] = useState(false)
	const [openDelGuide, setOpenDelGuide] = useState(false)

	const [activeGuide, setActiveGuide] = useState<AppsGuide>()
	const [deleteGuide, setDeleteGuide] = useState<AppsGuide>()
	const user = useUser()

	if (!user) return

	return (
		<Fragment>
			<StudentsViewNav />
			{user.isAdmin
				? <section className="px-16 py-12">
					<h3 className="font-bold text-3xl">Apps Guide</h3>
					<section className="grid grid-cols-1 gap-16">
						<div>
							<Tabs>

								{guideTypes.map((guideType, index) => (
									<Tab label={guideType} key={guideType}>
										<div className="py-4">
											<h2 className="text-lg font-medium mb-2">{guideType} Guide</h2>
											{guides?.find(o => o.appsguideType === guideType)
												? <Fragment>
													<div className="h-[60vh]">
														<PdfViewer path={guides[index].appsguideUrl + ''} typecontent='guide'>
															<div>Loading...</div>
														</PdfViewer>
													</div>
													<div className="flex gap-4 justify-center mt-4">
														<button onClick={() => {
															setActiveGuide(guides[index])
															setOpenGuide(true)
														}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
														<a href={guides[index].appsguideUrl + ''} target="__blank" download className="bg-blue px-4 py-3 text-white rounded-sm">Download</a>
														<button onClick={() => {
															setDeleteGuide(guides[index])
															setOpenDelGuide(true)
														}} className="bg-blue px-4 py-3 text-white rounded-sm">Delete</button>
													</div>
												</Fragment>
												:												<Fragment>
													<p className="text-center text-xl">No {guideType} Guide</p>
													<div className="flex gap-4 justify-center mt-4">
														<button onClick={() => {
															const guides = ({
																_id: {
																	$oid: ''
																},
																appsguideUrl: '',
																appsguideType: guideType,
																lastUpdated: Date().toString()
															})
															setActiveGuide(guides)
															setOpenGuide(true)
														}} className="bg-blue px-4 py-3 text-white rounded-sm">Update</button>
													</div>
												</Fragment>
											}
										</div>
									</Tab>
								))}

							</Tabs>
						</div>
					</section>
				</section>
				: !user.isAdmin // && guides?.appsguideUrl
					?					<section className="px-16 py-12">
						<h3 className="font-bold text-3xl">Apps Guide</h3>
						<section className="grid grid-cols-1 gap-16">
							<div>
								<Tabs>
									{guideTypes.map((guideType, index) => (
										<Tab label={guideType} key={guideType}>
											<div className="py-4">
												<h2 className="text-lg font-medium mb-2">{guideType} Guide</h2>
												{guides?.find(o => o.appsguideType === guideType)
													? <Fragment>
														<div className="h-[60vh]">
															<PdfViewer path={guides[index].appsguideUrl + ''} typecontent='guide'>
																<div>Loading...</div>
															</PdfViewer>
														</div>

													</Fragment>
													:													<Fragment>
														<div className="flex justify-center items-center h-full w-full py-4 font-primary">
															<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[90%] py-8 px-4 h-[25rem] border-dotted border-lightBorder">
																<p className="text-2xl font-bold py-4">
                            This {guideType} is not available yet.
																</p>
															</div>
														</div>
													</Fragment>
												}
											</div>
										</Tab>
									))}
								</Tabs>
							</div>
						</section>
					</section>

					: <p className="text-center text-xl">No Apps Guide</p>}

			<NewAppsGuide open={openGuide} activeGuide={activeGuide} setClose={setOpenGuide} />
			<DeleteAppsGuide open={openDelGuide} deleteGuide={deleteGuide} setClose={setOpenDelGuide} />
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
