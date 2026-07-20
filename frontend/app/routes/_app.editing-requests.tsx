import { V2_MetaFunction } from '@remix-run/node'
import { Form, isRouteErrorResponse, useLoaderData, useRouteError } from '@remix-run/react'
import { ActionFunction, LoaderFunction, json } from '@remix-run/server-runtime'
import { useState } from 'react'
import PreviewBoardLink from '~/components/molecules/PreviewBoadLink'
import { EditingRequest } from '~/types/EditingRequest'
import { API_URL } from '~/utils'

export const meta: V2_MetaFunction = () => ([
	{
		title: 'Editing Requests'
	},
	{
		property: 'og:title',
		content: 'Editing Requests'
	}
])

export const action: ActionFunction = async ({ request }) => {
	const formData = await request.formData()
	const values = Object.fromEntries(formData)

	await fetch(`${API_URL}/editingRequests/62d4433819de4f28bd333449`, {
		method: 'PUT',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(values)
	})

	return null
}

export const loader: LoaderFunction = async () => {
	const editingReq = await fetch(`${API_URL}/editingRequests`)

	if (!editingReq.ok)
		return null

	const data = (await editingReq.json())?.data

	return json(data.at(0) ?? {})
}

export default function EditingRequests() {
	const data = useLoaderData<EditingRequest>()

	const [summerProgramsEssayEditingLink, setSummerProgramsEssayEditingLink] = useState<string>(data?.summerProgramsEssayEditingLink)
	const [collegeEssayEditingLink, setCollegeEssayEditingLink] = useState<string>(data?.collegeEssayEditingLink)
	const [collegeAppCheckEmbedLink, setCollegeAppCheckEmbedLink] = useState<string>(data?.collegeAppCheckEmbedLink)
	const [activeLink, setActiveLink] = useState<string>('')
	const [previewOpen, setPreviewOpen] = useState<boolean>(false)

	return (
		<section className="px-32 my-12">
			<h2 className="font-bold text-2xl">Editing Requests</h2>

			<Form method="post">
				<fieldset>
					<section className="flex flex-col py-[2rem]">
						<div className="flex justify-between items-center py-1">
							<label htmlFor="summerProgramsEssayEditingLink">Summer Programs Essay Editing Request Link</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={Boolean(summerProgramsEssayEditingLink && summerProgramsEssayEditingLink.length < 10)}
								onClick={() => {
									setActiveLink(summerProgramsEssayEditingLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="summerProgramsEssayEditingLink"
							id="summerProgramsEssayEditingLink"
							className="w-full"
							value={summerProgramsEssayEditingLink}
							onChange={(e) => {
								setSummerProgramsEssayEditingLink(e.target.value)
							}}
						></textarea>
					</section>

					<section className="flex flex-col py-[2rem]">
						<div className="flex justify-between py-1">
							<label htmlFor="collegeEssayEditingLink">College Essays Editing Request Link</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={Boolean(collegeEssayEditingLink && collegeEssayEditingLink.length < 10)}
								onClick={() => {
									setActiveLink(collegeEssayEditingLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="collegeEssayEditingLink"
							id="collegeEssayEditingLink"
							className="w-full"
							value={collegeEssayEditingLink}
							onChange={(e) => {
								setCollegeEssayEditingLink(e.target.value)
							}}
						></textarea>
					</section>

					<section className="flex flex-col py-[2rem]">
						<div className="flex justify-between py-1">
							<label htmlFor="collegeAppCheckEmbedLink">College App Check Request Link</label>
							<button
								type="button"
								className="bg-blue text-white py-2 px-4 rounded-sm"
								disabled={Boolean(collegeAppCheckEmbedLink && collegeAppCheckEmbedLink.length < 10)}
								onClick={() => {
									setActiveLink(collegeAppCheckEmbedLink)
									setPreviewOpen(true)
								}}
							>
								Preview
							</button>
						</div>

						<textarea
							name="collegeAppCheckEmbedLink"
							id="collegeAppCheckEmbedLink"
							className="w-full"
							value={collegeAppCheckEmbedLink}
							// defaultValue={collegeAppCheckEmbedLink}
							onChange={(e) => {
								setCollegeAppCheckEmbedLink(e.target.value)
							}}
						></textarea>
					</section>

					<button type="submit" className="bg-blue text-white py-2 px-4 rounded-sm">Submit</button>
				</fieldset>

			</Form>

			<PreviewBoardLink
				open={previewOpen}
				setClose={setPreviewOpen}
				value={activeLink}
			/>
		</section>
	)
}

export function ErrorBoundary() {
	const error = useRouteError()

	if (isRouteErrorResponse(error)) {
		return (
			<div>
				<h1>
					{error.status} {error.statusText}
				</h1>
				<p>{error.data}</p>
			</div>
		)
	} else if (error instanceof Error) {
		return (
			<div>
				<h1>Error</h1>
				<p>{error.message}</p>
				<p>The stack trace is:</p>
				<pre>{error.stack}</pre>
			</div>
		)
	} else {
		return <h1>Unknown Error</h1>
	}
}
