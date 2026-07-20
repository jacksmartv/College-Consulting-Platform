import Fuse from 'fuse.js'
import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link, useLoaderData, useParams } from '@remix-run/react'
// eslint-disable-next-line import/named
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import type { ColumnDef, SortingState } from '@tanstack/react-table'
import type { LoaderArgs } from '@remix-run/server-runtime'
import { Faq } from '~/types/faqs'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import { requireUserToken } from '~/utils/session.server'
import { getFaqs } from '~/utils/faq.server'

export const meta = {
	title: 'FAQs',
	description: 'Frequently asked questions'
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)
	return await getFaqs()
}

export default function FaqPage() {
	const faqs = useLoaderData<Faq[]>()

	const [query, setQuery] = useState('')
	const [sorting, setSorting] = useState<SortingState>([])
	const { userType } = useParams()

	const fuse = new Fuse(faqs, {
		keys: ['question', 'topic'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFilted] = useState(faqs)

	useEffect(() => {
		setFilted(query ? result.map((r) => r.item) : faqs)
	}, [faqs, query])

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
		<Fragment>
			<StudentsViewNav />
			<section className="px-20">
				<h1 className="text-left py-2 flex items-center space-x-4">
					<span className="text-blue font-extrabold text-4xl">FAQs</span>
				</h1>
				<div className="w-10/12 font-primary">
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
											<Link to={`/students-view/${userType}/faqs/${cell.row.original._id.$oid} `}>
												{flexRender(cell.column.columnDef.cell, cell.getContext())}
											</Link>
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>

				</div>
			</section>
		</Fragment>

	)
}
