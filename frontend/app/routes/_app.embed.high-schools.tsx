import Fuse from 'fuse.js'
import { useEffect, useMemo, useState } from 'react'
import { useLoaderData } from '@remix-run/react'
import { V2_MetaFunction } from '@remix-run/node'
import type { ColumnDef, SortingState } from '@tanstack/react-table'
// eslint-disable-next-line import/named
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { HighSchool } from '~/types/highschool'
import { getHighschools } from '~/utils/highschools.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Highschools'
		},
		{
			property: 'og:title',
			content: 'Highschools'
		},
		{
			property: 'description',
			content: 'Highschools'
		}
	]
}

export const loader = async () => {
	return await getHighschools()
}

export default function HighSchools() {
	const data = useLoaderData<HighSchool[]>()
	const [query, setQuery] = useState('')
	const [filtered, setFiltered] = useState(data)
	const [sorting, setSorting] = useState<SortingState>([])
	const [privateHs, setPrivateHs] = useState('')

	const fuse = new Fuse(data, {
		keys: ['name', 'grades'],
		includeScore: true
	})

	const result = fuse.search(query)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : data)
	}, [query])

	const columns = useMemo<ColumnDef<HighSchool>[]>(
		() => [
			{
				accessorKey: 'name',
				cell: (info) => info.getValue(),
				header: 'Name'
			},
			{
				accessorKey: 'grades',
				header: 'Grades'
			},
			{
				accessorKey: 'isPrivate',
				cell: (info) => info.getValue() ? 'Yes' : 'No'
			},
			{
				accessorKey: 'tier',
				header: 'Tier'
			}
		], []
	)

	const table = useReactTable({
		data: filtered as unknown as HighSchool[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getCoreRowModel()
	})

	function handleFilter() {
		setFiltered(data)
		if (privateHs.length > 1)
			setFiltered(data.filter((hs) => hs.isPrivate === (privateHs === 'true')))
	}

	function handleReset() {
		setFiltered(data)
		setPrivateHs('')
	}

	return (
		<section className="flex gap-4">
			<section className="w-[25rem]">
				<h2 className="text-blue font-bold text-4xl">Filter</h2>
				<label className="relative block">
					<span className="sr-only">Search</span>
					<span className="absolute inset-y-0 left-0 flex items-center pl-2">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							className="h-5 w-5 stroke-blue"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							/>
						</svg>
					</span>
					<input
						className="placeholder:italic placeholder:text-gray-400 block bg-white w-full border border-gray-300 rounded-md py-2 pl-9 pr-3 shadow-sm focus:outline-none focus:border-sky-500 focus:ring-sky-500 focus:ring-1 sm:text-sm"
						placeholder="Search for highschool..."
						type="text"
						name="search"
						onChange={(e) => setQuery(e.target.value)}
					/>
				</label>

				<div className="py-4">
					<select
						className="w-full"
						value={privateHs}
						onChange={(event) => {
							setPrivateHs(event.target.value)
						}}
					>
						<option value="">is Private</option>
						<option value="true">True</option>
						<option value="false">False</option>
					</select>
				</div>

				<div className="flex flex-col w-full py-4 gap-2">
					<button
						className="bg-blue text-white py-2 px-2 rounded-sm"
						onClick={handleFilter}
					>
						Filter
					</button>
					<button
						className="bg-blue text-white py-2 px-2 rounded-sm"
						onClick={handleReset}
					>
						Reset
					</button>
				</div>
			</section>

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
									{flexRender(cell.column.columnDef.cell, cell.getContext())}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>

		</section>
	)
}
