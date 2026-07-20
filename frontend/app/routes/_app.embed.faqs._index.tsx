import Fuse from 'fuse.js'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLoaderData } from '@remix-run/react'
import { LoaderFunction, V2_MetaFunction } from '@remix-run/node'
import type { ColumnDef, SortingState } from '@tanstack/react-table'
// eslint-disable-next-line import/named
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { Faq } from '~/types/faqs'
import { getFaqs } from '~/utils/faq.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'FAQs'
		},
		{
			property: 'og:title',
			content: 'FAQs'
		},
		{
			property: 'description',
			content: 'FAQs'
		}
	]
}

export const loader: LoaderFunction = async () => {
	return await getFaqs()
}

export default function Faqs() {
	const faqs = useLoaderData<Faq[]>()
	const [query, setQuery] = useState('')
	const [sorting, setSorting] = useState<SortingState>([])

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
		<section className="flex gap-4">
			<div className="py-5">
				<input
					type="text"
					className="border-2 border-blue-500 p-2 rounded-sm focus:border-blue focus:outline-none"
					placeholder="Search"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
				/>
			</div>

			<table className="text-center">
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

		</section>
	)
}
