import Fuse from 'fuse.js'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Link, V2_MetaFunction, useActionData, useLoaderData, useRouteError } from '@remix-run/react'
import { ActionFunction, LoaderArgs } from '@remix-run/node'
import type { ColumnDef, SortingState } from '@tanstack/react-table'
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import DownloadCsv from '~/components/atoms/DownloadCsv'
import NewFaq from '~/components/NewFaq'
import { formatDate } from '~/utils/date'
import { getFaqs } from '~/utils/faq.server'
import { copyEmbedLink } from '~/utils/others'
import { useUser } from '~/utils/useRootData'
import { Faq } from '~/types/faqs'
import { getDefaultOptions } from '~/utils/http.server'
import { API_URL } from '~/utils'
import { requireUserToken } from '~/utils/session.server'
import ErrorBoundaryMap from '~/components/organisms/ErrorBoundaryMap'

export const meta: V2_MetaFunction = () => {
	return [
		{ title: 'FAQs' },
		{
			property: 'og:title',
			content: 'FAQs'
		},
		{
			name: 'description',
			content: 'Frequently asked questions'
		}
	]
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)
	return await getFaqs()
}

export type ActionDataType = {
	formError?: string
	fieldErrors?: {
		topic?: string
		question?: string
		answer?: string
	}
	formSucess?: boolean
}

export const action: ActionFunction = async ({ request }): Promise<Response | ActionDataType> => {
	const formData = await request.formData()

	const options = await getDefaultOptions(request)

	const topic = formData.get('topic')
	const question = formData.get('question')
	const answer = formData.get('answer')

	const response = await fetch(`${API_URL}/faqs`, {
		method: 'POST',
		headers: options.headers,
		body: JSON.stringify({
			topic,
			question,
			answer
		})
	})

	if (!response.ok) {
		return {
			formError: 'Failed to add faq'
		}
	}

	return {
		formSucess: true
	}
}

export default function FaqPage() {
	const actionData = useActionData()
	// const transition = useNavigation()
	const faqs = useLoaderData<Faq[]>()
	const [openNewQuestion, setOpenNewQuestion] = useState(false)
	const user = useUser()
	const [sorting, setSorting] = useState<SortingState>([])

	const [query, setQuery] = useState('')

	const fuse = new Fuse(faqs, {
		keys: ['question', 'topic'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFilted] = useState(faqs)

	useEffect(() => {
		setFilted(query ? result.map((r) => r.item) : faqs)
	}, [faqs, query])

	useEffect(() => {
		if (actionData?.formError)
			toast.error(actionData.formError ?? 'Something went wrong')
	}, [actionData])

	const columns = useMemo<ColumnDef<Faq>[]>(
		() => [
			{
				accessorKey: 'topic',
				cell: (info) => info.getValue(),
				header: 'Topic'
			},
			{
				accessorKey: 'question',
				cell: (info) => info.getValue(),
				header: 'Question'
			}
		], []
	)

	const table = useReactTable({
		data: filtered as unknown as Faq[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getCoreRowModel()
	})

	return (
		<section className="pt-10  flex justify-center items-center flex-col">
			<div className="font-primary w-[70%]">
				<h1 className="text-left py-4 flex items-center space-x-4">
					<span className="text-blue font-extrabold text-4xl">FAQs</span>
					{user?.isAdmin && (
						<button
							className="bg-blue text-white px-4 py-2 rounded-sm"
							onClick={() => {
								setOpenNewQuestion(true)
							}}
						>
							Add
						</button>
					)}

					{user?.isAdmin && (
						<button
							className="bg-blue py-2 px-4 text-white rounded-sm"
							onClick={() => {
								copyEmbedLink('faqs')
							}}
						>
							Copy embed link
						</button>
					)}

					{user?.isAdmin && (
						<DownloadCsv
							data={filtered.map((faq) => {
								return {
									topic: faq.topic,
									question: faq.question,
									answer: faq.answer,
									lastUpdated: formatDate(faq.lastUpdated)
								}
							})}
							value="FAQs"
							columns={['topic', 'question', 'answer', 'lastUpdated']}
						/>
					)}
				</h1>

				<div className="py-5">
					<input
						type="text"
						className="border-2 border-blue-500 p-2 rounded-sm focus:border-blue focus:outline-none"
						placeholder="Search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
					/>
				</div>

				<table className="text-center w-full">
					<thead>
						{table.getHeaderGroups().map(headerGroup => (
							<tr key={headerGroup.id} className="bg-primary text-blue text-sm py-4 px-5">
								{headerGroup.headers.map(header => {
									return (
										<th key={header.id} colSpan={header.colSpan} className="py-4 px-2">
											{header.isPlaceholder
												? null
												: (
													<div
														{...{
															className: header.column.getCanSort()
																? 'cursor-pointer select-none'
																: '',
															onClick: header.column.getToggleSortingHandler()
														}}
													>
														{flexRender(
															header.column.columnDef.header,
															header.getContext()
														)}
														{{
															asc: '↑',
															desc: '↓'
														}[header.column.getIsSorted() as string] ?? null}
													</div>
												)}
										</th>
									)
								})}
							</tr>
						))}
					</thead>

					<tbody>
						{table.getRowModel().rows.map((row, index) => (
							<tr key={row.id} className={`cursor-pointer py-4 hover:bg-hover ${index % 2 !== 0 ? 'bg-alternateTable' : 'bg-white'}`}>
								{row.getVisibleCells().map(cell => (
									<td key={cell.id} className="px-7 py-2">
										<Link to={`/faqs/${cell.row.original._id.$oid} `}>
											{flexRender(cell.column.columnDef.cell, cell.getContext())}
										</Link>
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<NewFaq open={openNewQuestion} setOpen={setOpenNewQuestion} />
		</section>
	)
}

export function ErrorBoundary() {
	const error = useRouteError()

	return <ErrorBoundaryMap error={error} />
}
