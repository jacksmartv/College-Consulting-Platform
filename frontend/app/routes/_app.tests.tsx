import { Fragment, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
	Form,
	isRouteErrorResponse,
	useActionData,
	useLoaderData,
	useRouteError,
	useSubmit
} from '@remix-run/react'

import {
	ActionFunction,
	json,
	LoaderFunction,
	unstable_composeUploadHandlers as unstableComposeUploadHandlers,
	unstable_createFileUploadHandler as unstableCreateFileUploadHandler,
	unstable_createMemoryUploadHandler as unstableCreateMemoryUploadHandler,
	unstable_parseMultipartFormData as unstableParseMultipartFormData,
	V2_MetaFunction
} from '@remix-run/node'
import NewFolder from '~/components/NewFolder'
import NewTest from '~/components/NewTest'
import { PracticeTest } from '~/types/practiceTest'
import { API_URL } from '~/utils/constants'
import { formatDate } from '~/utils/date'
import { copyEmbedLink } from '~/utils/others'
import { requireUserToken } from '~/utils/session.server'
import { useUser } from '~/utils/useRootData'
import RenameTest from '~/components/RenameTest'
import { Id } from '~/types'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Practice Tests'
		}
	]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const resp = await fetch(`${API_URL}/practiceTests`)
	const respResult = (await resp.json())?.data

	return json<{
		tests: PracticeTest[]
	}>({ tests: respResult })
}

type ActionData = {
	formDeleteSuccess?: boolean
	formError?: string
	fileSuccess?: boolean
	folderSuccess?: boolean
	renameSuccess?: boolean
}

export const action: ActionFunction = async ({ request }): Promise<ActionData | Response> => {
	const uploadHandler = unstableComposeUploadHandlers(
		// our custom upload handler
		unstableCreateFileUploadHandler({
			avoidFileConflicts: true,
			directory: 'public/uploads',
			file: ({ filename }) => filename,
			maxPartSize: 50000000
		}),
		// use to memory for other fields
		unstableCreateMemoryUploadHandler()
	)

	const formData = await unstableParseMultipartFormData(request, uploadHandler)

	if (formData.get('_action') === 'newTest') {
		formData.delete('_action')

		const resp = await fetch(`${API_URL}/practiceTests/new`, {
			method: 'POST',
			body: formData
		})
		console.log(resp)
		if (resp.ok)
			return { fileSuccess: true }
	} else if (formData.get('_action') === 'rename') {
		formData.delete('_action')

		const resp = await fetch(`${API_URL}/practiceTests/${formData.get('id')}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ name: formData.get('name') })
		})

		if (resp.ok)
			return { renameSuccess: true }
	}

	return {
		formError: 'Something went wrong TESTS'
	}
}

export default function Tests() {
	const { tests } = useLoaderData() as { tests: PracticeTest[] }
	const user = useUser()
	const actionData = useActionData<ActionData>()
	const [navStack, setNavStack] = useState<PracticeTest[]>([])
	const [currentPeek, setCurrentPeek] = useState<PracticeTest>(
		tests.find((test) => test.fullPath === '') as PracticeTest
	)

	useEffect(() => {
		if (actionData?.formDeleteSuccess)
			toast.success('Test deleted')
		else if (actionData?.formError)
			toast.error(actionData.formError)
		else if (actionData?.folderSuccess)
			toast.success('Folder created')
		else if (actionData?.fileSuccess)
			toast.success('File uploaded')
	}, [actionData])

	useEffect(() => {
		if (navStack.length > 0)
			setCurrentPeek(navStack[navStack.length - 1])
	}, [navStack])

	useEffect(() => {
		const practiceTestsCopy = tests.slice().map(test => Object.assign({}, test))

		const recursiveResolve = (node: PracticeTest) => {
			if (node?.children) {
				node.children = node.children
					// eslint-disable-next-line @typescript-eslint/ban-ts-comment
					// @ts-ignore
					.map((c: Id) => practiceTestsCopy.find((t) => t._id.$oid === c.$oid))
					// eslint-disable-next-line @typescript-eslint/ban-ts-comment
					// @ts-ignore
					.filter((c: Id | undefined) => c !== undefined)

				node?.children.forEach(recursiveResolve)
			}
		}

		const root = practiceTestsCopy.find((test) => test.fullPath === '')

		if (root) {
			recursiveResolve(root)
			push(root)
		}
	}, [tests])

	const push = (test: PracticeTest) => {
		setNavStack([...navStack, test])
	}

	const pop = () => {
		setNavStack(navStack.slice(0, navStack.length - 1))
	}

	const navigate = (test: PracticeTest) => {
		if (test?.isFolder)
			push(test)
	}

	const [newFolderOpen, setNewFolderOpen] = useState(false)
	const [newFileOpen, setNewFileOpen] = useState(false)

	const [actionItem, setActionItem] = useState<PracticeTest | undefined>(undefined)
	const [renameOpen, setRenameOpen] = useState(false)
	const submit = useSubmit()

	return (
		<Fragment>
			<section className="py-10 px-56 font-primary">
				<h1 className="text-blue font-bold py-5 flex items-center space-x-2">
					<span className="text-4xl"> Practice Tests </span>{' '}

					{navStack?.length > 1 && (
						<button
							onClick={(e) => {
								e.preventDefault()
								pop()
							}}
							className="bg-blue py-2 px-4 text-white rounded-sm"
						>
							Go back
						</button>
					)}
					{user?.isAdmin && (
						<button
							className="bg-blue py-2 px-4 text-white rounded-sm"
							onClick={() => {
								copyEmbedLink('tests')
							}}
						>
							Copy embed link
						</button>
					)}
					{user?.isAdmin && (
						<div className="flex space-x-4 text-white">
							<button
								className="bg-blue py-2 px-4 rounded-sm"
								onClick={() => {
									setNewFileOpen(true)
								}}
							>
								Add test
							</button>
							<button
								className="bg-blue py-2 px-4 rounded-sm"
								onClick={() => {
									setNewFolderOpen(true)
								}}
							>
								Add folder
							</button>
						</div>
					)}
				</h1>
				<div className="flex justify-center flex-col font-primary  items-center">
					<div className="bg-card font-light rounded-md border-2 border-primary w-[95%] py-0 px-4">
						<h2 className="py-1 px-0 text-center">There are limited resources for the new Digital SAT. Traditional paper tests don’t reflect new question styles.</h2>
						<h2 className="py-1 px-2 text-center">Here are the best online resources that we recommend:</h2>
						<ul className="py-2 px-3 list-disc"	>
							<li className="py-0 px-2"><a href="https://satsuite.collegeboard.org/digital/digital-practice-preparation" className="text-blue underline pr-4" target='_blank' rel="noreferrer">College Board:</a>Free, 6 adaptive and 6 non-adaptive tests</li>
							<li className="py-0 px-2"><a href="https://www.compassprep.com/practice-tests/digital-adaptive/" className="text-blue underline pr-4" target='_blank' rel="noreferrer">Compass:</a>$50 per test</li>
							<li className="py-0 px-2"><a href="https://www.khanacademy.org/test-prep/digital-sat" className="text-blue underline pr-4" target='_blank' rel="noreferrer">Khan Academy:</a>Free, but tests are limited and easier than actual test</li>
							<li className="py-0 px-2"><a href="https://testinnovators.com/sat/digital-sat-practice/" className="text-blue underline pr-4" target='_blank' rel="noreferrer">Test Innovators:</a>$199 for 10 full-length adaptive tests and 1400+ practice questions</li>
							<li className="py-0 px-2"><a href="https://www.arborbridge.com/sat-programs" className="text-blue underline pr-4" target='_blank' rel="noreferrer">Arbor Bridge:</a>Packages of 15, 30, or 45 hours</li>
							<li className="py-0 px-2"><a href="http://www.prepscholar.com/" className="text-blue underline pr-4" target='_blank' rel="noreferrer">PrepScholar:</a> 5-day free trial</li>
						</ul>
					</div>
				</div>
				<h2 className="text-blue font-bold py-3">
					Directory: {decodeURI(currentPeek.fullPath)}
				</h2>

				<table className="text-center w-full">
					<thead>
						<tr className="bg-primary text-blue font-light">
							<th className="py-4 px-5">Type</th>
							<th className="py-4 px-5">Name</th>
							<th className="py-4 px-5">Last updated</th>
							<th className="py-4 px-5">Items</th>
							{user?.isAdmin && <th className="py-4 px-5">Delete</th>}
							{user?.isAdmin && <th className="py-4 px-5">Rename</th>}
						</tr>
					</thead>
					<tbody>
						{currentPeek?.children?.map((test, index) => (
							<tr key={index} className="hover:bg-primary cursor-pointer">
								<td className="py-4" onClick={() => navigate(test)}>
									{test?.isFolder ? '📁' : '📄'}
								</td>
								<td className="py-4" onClick={() => navigate(test)}>
									{test?.name}
								</td>
								<td className="py-4" onClick={() => navigate(test)}>
									{test.lastUpdated ? formatDate(test.lastUpdated) : 'never'}
								</td>
								{test?.isFolder
									? (
										<td className="py-4">{test?.children?.length}</td>
									)
									: test?.gridID?.$oid && (
										<td>
											<a
												href={`/files/downloads/${test.gridID.$oid}`}
												download={true}
												className="text-link"
											>
												↓
											</a>{' '}
										</td>
									)}
								{user?.isAdmin && (
									<td className="py-4">
										<Form method="POST" action="/files/tests" onSubmit={(e) => {
											e.preventDefault()
											if (confirm('Are you sure you want to delete this?'))
												submit(e.currentTarget, { replace: true })
										}}>
											<input
												type="hidden"
												name="id"
												defaultValue={test?._id?.$oid}
											/>
											<input type="hidden" name="_action" value="delete" />
											<button type="submit">
												✖
											</button>
										</Form>
									</td>
								)}
								{user?.isAdmin && (
									<td className="py-4">
										<button type="button" onClick={() => {
											setRenameOpen(true)
											setActionItem(test)
										}}>
											✎
										</button>
									</td>
								)}
							</tr>
						)).reverse()}
					</tbody>
				</table>
			</section>

			<NewFolder
				open={newFolderOpen}
				setClose={setNewFolderOpen}
				fullPath={currentPeek?.fullPath}
			/>

			<NewTest open={newFileOpen} setClose={setNewFileOpen} fullPath={currentPeek?.fullPath} />

			<RenameTest open={renameOpen} setClose={setRenameOpen} file={actionItem} />
			{/* </section> */}
		</Fragment>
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
