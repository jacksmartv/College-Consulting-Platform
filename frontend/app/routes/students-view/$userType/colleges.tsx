import { json, LoaderArgs, MetaFunction } from '@remix-run/node'
import { useLoaderData } from '@remix-run/react'
import { useEffect, useMemo, useState } from 'react'
import Fuse from 'fuse.js'
import type { ColumnDef, SortingState } from '@tanstack/react-table'
// eslint-disable-next-line import/named
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { College } from '~/types/college'
import { getColleges } from '~/utils/colleges.server'
import { requireUserToken } from '~/utils/session.server'
import StudentViewNav from '~/components/molecules/StudentsViewNav'
import useLocalStorage from '~/hooks/useLocalStorage'

export const meta: MetaFunction = () => {
	return {
		title: 'Admin students view colleges',
		description: ''
	}
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)
	return json<{ colleges: College[] }>({ colleges: await getColleges(request) })
}

export default function Page() {
	const { colleges } = useLoaderData<typeof loader>()
	const [searchQuery, setSearchQuery] = useLocalStorage('searchCollegeQuery', '')
	const [query, setQuery] = useState(searchQuery)
	const [sorting, setSorting] = useState<SortingState>([])

	const fuse = new Fuse(colleges, {
		keys: ['name', 'city', 'state', 'location.country'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFiltered] = useState(colleges)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : colleges)
		setSearchQuery(query)
	}, [query])

	const [isLAC, setIsLAC] = useLocalStorage<boolean | undefined>('isLAC', undefined)
	const [applicationType, setApplicationType] = useLocalStorage('collegeApplicationType', '')
	const [earlyType, setEarlyType] = useLocalStorage<string[]>('collegeEarlyType', [])

	function checkIfItemExists(early: string) {
		return earlyType.includes(early)
	}

	function handleCheckItem(item: string) {
		if (checkIfItemExists(item))
			setEarlyType(earlyType?.filter((i) => i !== item))
		else
			setEarlyType([...(earlyType || []), item])
	}

	function handleFilter() {
		setFiltered(colleges)

		if (isLAC && applicationType.length && earlyType.length) {
			setFiltered(
				colleges.filter(
					(college) =>
						college.isLAC === isLAC &&
						college.typeOfApp === applicationType &&
						college.earlyTypes.some((item) => earlyType.includes(item))
				)
			)
		} else if (isLAC && applicationType.length) {
			setFiltered(
				colleges.filter(
					(college) =>
						college.isLAC === isLAC && college.typeOfApp === applicationType
				)
			)
		} else if (isLAC && earlyType.length) {
			setFiltered(
				colleges?.filter(
					(college) =>
						college.isLAC === isLAC &&
						college.earlyTypes.some((item) => earlyType.includes(item))
				)
			)
		} else if (applicationType.length && earlyType.length) {
			setFiltered(
				colleges?.filter(
					(college) =>
						college.typeOfApp === applicationType &&
						college.earlyTypes.some((item) => earlyType.includes(item))
				)
			)
		} else if (isLAC) {
			setFiltered(colleges?.filter((college) => college.isLAC === isLAC))
		} else if (applicationType.length > 1) {
			setFiltered(colleges.filter((college) => college.typeOfApp === applicationType))
		} else if (earlyType.length) {
			setFiltered(
				colleges?.filter((college) =>
					college.earlyTypes.some((item) => earlyType.includes(item))
				)
			)
		}
	}
	function handleReset() {
		setIsLAC(undefined)
		setApplicationType('')
		setEarlyType([])
		setQuery('')
		setFiltered(colleges)
	}

	// When a page load handle filters that might be in local storage
	useEffect(() => {
		if (isLAC !== undefined || applicationType.length || earlyType.length)
			handleFilter()
	}, [])

	const columns = useMemo<ColumnDef<College>[]>(() => [
		{
			header: 'Name',
			accessorKey: 'name'
		},
		{
			header: 'Ranking',
			accessorKey: 'ranking'
		},
		{
			header: 'Early',
			accessorKey: 'earlyDate'
		},
		{
			header: 'Regular',
			accessorKey: 'regularDate'
		},
		{
			header: 'Avg SAT',
			accessorKey: 'avgSAT'
		},
		{
			header: 'Avg ACT',
			accessorKey: 'avgACT',
			cell: (info) => (
				<pre className="font-primary text-sm px-7">{info.getValue() as string}</pre>
			)
		},
		{
			header: 'Portal',
			accessorKey: 'portalLink',
			cell: (info) => (
				<a href={info.getValue() as string}
					target="_blank"
					rel="noopener noreferrer"
					className="font-primary text-sm px-7 underline">
					Portal
				</a>
			)
		}
	], [])

	const table = useReactTable({
		data: filtered as unknown as College[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getCoreRowModel()
	})

	return <section>
		<StudentViewNav />
		<section className="px-20 flex gap-4 py-2 font-primary">
			<div className="w-[30rem]">

				<div className="flex gap-4 items-center mb-2">
					<h1 className="text-blue font-bold text-4xl py-4">Filter</h1>
				</div>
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
						placeholder="Search"
						type="text"
						name="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
					/>
				</label>

				<div className="py-4">
					<select
						id="isLAC"
						className="w-full"
						value={isLAC + ''}
						onChange={(e) => setIsLAC(Boolean(e.target.value))}
					>
						<option value="">Is Liberal Arts College?</option>
						<option value="true">LAC</option>
						<option value="false">Non-LAC</option>
					</select>
				</div>

				<div className="py-4">
					<select
						id="isLAC"
						className="w-full"
						value={applicationType}
						onChange={(e) => setApplicationType(e.target.value)}
					>
						<option value="">Application type</option>
						<option value="Coalition Application">Coalition Application</option>
						<option value="Common Application">Common Application</option>
						<option value="UC App">UC App</option>
					</select>
				</div>

				<div className="py-4">
					<h3 className="text-blue py-4">Action</h3>

					<div className="flex gap-2">
						<input
							type="checkbox"
							id="priority"
							checked={checkIfItemExists('early_priority')}
							onChange={() => handleCheckItem('early_priority')}
						/>
						<label htmlFor="priority">Priority</label>
					</div>

					<div className="flex gap-2">
						<input
							type="checkbox"
							id="rea"
							onChange={() => handleCheckItem('early_rea')}
							checked={checkIfItemExists('early_rea')}
						/>
						<label htmlFor="rea">Restricted Early Action (REA)</label>
					</div>

					<div className="flex gap-2">
						<input
							type="checkbox"
							id="ea"
							name="Early Action (EA)"
							checked={checkIfItemExists('early_ea')}
							onChange={() => handleCheckItem('early_ea')}
						/>
						<label htmlFor="ea">Early Action (EA)</label>
					</div>

					<div className="flex gap-2">
						<input
							type="checkbox"
							id="ed"
							checked={checkIfItemExists('early_ed')}
							onChange={() => handleCheckItem('early_ed')}
						/>
						<label htmlFor="ed">Early Decision (ED)</label>
					</div>

					<div className="flex gap-2">
						<input
							type="checkbox"
							id="ed2"
							checked={checkIfItemExists('early_ed2')}
							onChange={() => handleCheckItem('early_ed2')}
						/>
						<label htmlFor="ed2">Early Decision II (EDII)</label>
					</div>

					<div className="flex gap-2">
						<input
							type="checkbox"
							id="N/A"
							value="N/A"
							checked={checkIfItemExists('early_na')}
							onChange={() => handleCheckItem('early_na')}
						/>
						<label htmlFor="N/A">N/A</label>
					</div>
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
			</div>

			<div>
				<h1 className="flex items-center space-x-4">
					<span className="text-blue font-bold text-4xl">College Search</span>
					<span>
						({filtered.length} {filtered.length > 1 ? 'matches' : 'match'})
					</span>

				</h1>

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
			</div>
		</section>
	</section>
}
