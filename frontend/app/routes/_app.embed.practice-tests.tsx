import { Fragment, useEffect, useState } from 'react'
import { useLoaderData } from '@remix-run/react'
import { json, LoaderFunction, V2_MetaFunction } from '@remix-run/node'
import { PracticeTest } from '~/types/practiceTest'
import { GRIDFS_URL } from '~/utils/constants'
import { formatDate } from '~/utils/date'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Practice tests'
		},
		{
			property: 'og:title',
			content: 'Practice tests'
		},
		{
			name: 'description',
			content: 'Practice tests'
		}
	]
}

export const loader: LoaderFunction = async () => {
	const resp = await fetch(`${GRIDFS_URL}/tests/`)
	const respResult = await resp.json()

	return json(respResult)
}

export default function Tests() {
	const tests = useLoaderData()

	const [navStack, setNavStack] = useState<PracticeTest[]>([])
	const [currentPeek, setCurrentPeek] = useState<PracticeTest>(
		tests.filter((test: { fullPath: string }) => test.fullPath === '')[0]
	)

	const push = (test: PracticeTest) => {
		setNavStack([...navStack, test])
	}

	const pop = () => {
		setNavStack(navStack.slice(0, navStack.length - 1))
	}

	useEffect(() => {
		if (navStack.length > 0)
			setCurrentPeek(navStack[navStack.length - 1])
	}, [navStack])

	useEffect(() => {
		// eslint-disable-next-line  @typescript-eslint/no-explicit-any
		const recursiveResolve = (node: any) => {
			if (node.children) {
				node.children = node.children.map((c: string) =>
					tests.find((t: { ID: string }) => t.ID === c)
				)
				node.children.forEach(recursiveResolve)
			}
		}

		const root = tests.filter((test: { fullPath: string }) => test.fullPath === '')[0]

		if (root) {
			recursiveResolve(root)
			push(root)
		}
	}, [tests])

	const navigate = (test: PracticeTest) => {
		if (test.isFolder)
			push(test)
	}

	return (
		<Fragment>
			<h2 className="text-blue font-bold py-3">
				Directory: {navStack?.map((n) => n.name).join('/') || '/'}{' '}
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
			</h2>

			<table className="text-center w-full">
				<thead>
					<tr className="bg-primary text-blue font-light">
						<th className="py-4 px-5">Type</th>
						<th className="py-4 px-5">Name</th>
						<th className="py-4 px-5">Last updated</th>
						<th className="py-4 px-5">Items</th>
					</tr>
				</thead>
				<tbody>
					{currentPeek?.children?.map((test) => (
						<tr key={test._id.$oid} className="hover:bg-primary cursor-pointer">
							<td className="py-4" onClick={() => navigate(test)}>
								{test.isFolder ? '📁' : '📄'}
							</td>
							<td className="py-4" onClick={() => navigate(test)}>
								{test.name}
							</td>
							<td className="py-4" onClick={() => navigate(test)}>
								{formatDate(test.lastUpdated)}
							</td>
							{test.isFolder
								? (
									<td className="py-4">{test?.children?.length}</td>
								)
								: test.gridID.$oid && (
									<td>
										{' '}
										<a
											href={`/files/tests/${test.gridID.$oid}`}
											download={true}
											className="text-link"
										>
											↓
										</a>{' '}
									</td>
								)}
						</tr>
					))}
				</tbody>
			</table>
		</Fragment>
	)
}
