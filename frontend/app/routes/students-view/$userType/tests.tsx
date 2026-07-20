import { Fragment, useEffect, useState } from 'react'
import {
	useLoaderData
} from '@remix-run/react'

import {
	json,
	LoaderFunction,
	V2_MetaFunction
} from '@remix-run/node'
import { GRIDFS_URL } from '~/utils/constants'
import { formatDate } from '~/utils/date'
import { requireUserToken } from '~/utils/session.server'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import { PracticeTest } from '~/types/practiceTest'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Practice Tests'
		},
		{
			property: 'og:title',
			content: 'Practice Tests'
		},
		{
			name: 'description',
			content: 'Summit Consulting portal'
		}
	]
}

type LoaderData = {
	tests: PracticeTest[]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)

	const resp = await fetch(`${GRIDFS_URL}/tests/`)
	const respResult = await resp.json()

	return json<LoaderData>({ tests: respResult })
}

export default function Tests() {
	const { tests } = useLoaderData<LoaderData>()

	const [navStack, setNavStack] = useState<PracticeTest[]>([])
	const [currentPeek, setCurrentPeek] = useState<PracticeTest>(
		tests.filter((test) => test?.fullPath === '')[0] as unknown as PracticeTest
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
			if (node?.gridID == null && node?.children) {
				node.children = node?.children.map((c: string) => tests.find((t) => t._id.$oid === c))
				node?.children.forEach(recursiveResolve)
			}
		}

		const root = tests.filter((test) => test?.fullPath === '')[0]

		if (root) {
			recursiveResolve(root)
			push(root as unknown as PracticeTest)
		}
	}, [tests])

	const navigate = (test: PracticeTest) => {
		if (test?.isFolder)
			push(test)
	}

	return (
		<Fragment>
			<StudentsViewNav />
			<section className="py-20 px-56 font-primary">
				<h1 className="text-blue font-bold py-5 flex items-center  space-x-2">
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

				</h1>

				<h2 className="text-blue font-bold py-3">
					Directory: {navStack?.map((n) => n.name).join('/') || '/'}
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
						{currentPeek?.children?.map((test, index) => (
							<tr key={index} className="hover:bg-primary cursor-pointer">
								<td className="py-4" onClick={() => navigate(test)}>
									{test?.isFolder ? '📁' : '📄'}
								</td>
								<td className="py-4" onClick={() => navigate(test)}>
									{test?.name}
								</td>
								<td className="py-4" onClick={() => navigate(test)}>
									{formatDate(test?.lastUpdated)}
								</td>
								{test?.isFolder
									? (
										<td className="py-4">{test?.children?.length}</td>
									)
									: (
										<td>
											{' '}
											<a
												href={`/files/tests/${test?.gridID.$oid}`}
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
			</section>
		</Fragment>
	)
}
