import Fuse from 'fuse.js'
import { Fragment, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
	Link,
	useActionData,
	useLoaderData
} from '@remix-run/react'
import {
	ActionFunction,
	json,
	LoaderArgs,
	V2_MetaFunction
} from '@remix-run/node'
import { ColumnDef, SortingState, getSortedRowModel, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import DownloadCsv from '~/components/atoms/DownloadCsv'
import NewHighSchool from '~/components/NewHighSchool'
import { HighSchool } from '~/types/highschool'
import { API_URL } from '~/utils'
import { getHighschools } from '~/utils/highschools.server'
import { getDefaultOptions } from '~/utils/http.server'
import { copyEmbedLink } from '~/utils/others'
import { requireUserToken } from '~/utils/session.server'
import { useUser } from '~/utils/useRootData'
import useLocalStorage from '~/hooks/useLocalStorage'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'High Schools'
		},
		{
			property: 'og:title',
			content: 'High Schools'
		},
		{
			name: 'description',
			content: 'High Schools'
		}
	]
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)
	return json<{
		highschools: HighSchool[]
	}>({ highschools: await getHighschools() })
}

type ActionData = {
	formError?: string
	formEditError?: string
	formNewError?: string
	formDeleteSuccess?: string
	formDeleteError?: string
	formEditSuccess?: string
	formNewSuccess?: string
}

export const action: ActionFunction = async ({ request }): Promise<ActionData | Response> => {
	const body = await request.formData()

	const defaultOptions = await getDefaultOptions(request)

	const formValues = Object.fromEntries(body)

	if (formValues.type === 'delete') {
		const resp = await fetch(`${API_URL}/high_schools/${formValues.id}`, {
			...defaultOptions,
			method: 'DELETE'
		})

		if (resp.ok) {
			return {
				formDeleteSuccess: 'High school deleted'
			}
		} else {
			return {
				formDeleteError: 'Error deleting high school'
			}
		}
	}

	switch (formValues.type) {
	case 'new':

		delete formValues.type

		const req = await fetch(`${API_URL}/high_schools`, {
			method: 'POST',
			headers: defaultOptions.headers,
			body: JSON.stringify({
				...formValues,
				isPrivate: formValues.isPrivate === 'true'
			})
		})

		if (req.ok) {
			return {
				formNewSuccess: 'High school created successfully'
			}
		} else {
			return {
				formNewError: 'Error creating high school'
			}
		}
	case 'edit':
		const id = formValues.id
		delete formValues.id
		const req2 = await fetch(`${API_URL}/high_schools/${id}`, {
			method: 'PUT',
			headers: defaultOptions.headers,
			body: JSON.stringify({
				...formValues,
				isPrivate: formValues.isPrivate === 'true'
			})
		})

		if (req2.ok) {
			return {
				formEditSuccess: 'High school updated successfully'
			}
		} else {
			return {
				formEditError: 'There was an error updating the high school'
			}
		}
	}

	return {
		formError: 'There was an error with your request'
	}
}

export default function Highschools() {
	const { highschools } = useLoaderData<typeof loader>()
	const actionData = useActionData<ActionData>()
	const [newModalOpen, setNewModalOpen] = useState(false)
	const [localStorageFilter, setLocalStorageFilter] = useLocalStorage('highschools-filter', '')
	const [query, setQuery] = useState(localStorageFilter)
	const [filtered, setFiltered] = useState(highschools)
	const [privateHs, setPrivateHs] = useLocalStorage('private-hs', '')
	const [sorting, setSorting] = useState<SortingState>([])
	const user = useUser()

	const fuse = new Fuse(highschools, {
		keys: ['name', 'grades'],
		includeScore: true
	})

	const result = fuse.search(query)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : highschools)
		setLocalStorageFilter(query)
	}, [query])

	function handleFilter() {
		setFiltered(highschools)
		if (privateHs.length > 1)
			setFiltered(highschools.filter((hs) => hs.isPrivate === (privateHs === 'true')))
	}

	function handleReset() {
		setFiltered(highschools)
		setPrivateHs('')
		setQuery('')
	}

	useEffect(() => {
		if (actionData?.formNewSuccess)
			toast.success(actionData.formNewSuccess)
		else if (actionData?.formEditSuccess)
			toast.success(actionData.formEditSuccess)
		else if (actionData?.formDeleteSuccess)
			toast.success(actionData.formDeleteSuccess)
		else if (actionData?.formError)
			toast.error(actionData.formError)
		else if (actionData?.formNewError)
			toast.error(actionData.formNewError)
		else if (actionData?.formEditError)
			toast.error(actionData.formEditError)
	}, [actionData])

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
				header: 'Private',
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
		getSortedRowModel: getSortedRowModel()
	})

	// filter on initial page load
	useEffect(() => {
		if (privateHs.length > 1)
			handleFilter()
	}, [])

	return (
		<Fragment>
			<section className="px-20 flex gap-4 py-4 font-primary w-full">
				<section className="w-[20rem]">
					<div className="flex gap-4 items-center mb-2">
						<h2 className="text-blue font-bold text-2xl">Filter</h2>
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
							placeholder="Search for highschool..."
							type="text"
							name="search"
							value={query}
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
				<section className="w-full">
					<h2 className="flex items-center space-x-4 mb-4 py-3">
						<span className="text-blue font-bold text-2xl">High schools</span>{' '}
						<span>({filtered.length} {filtered.length < 1 ? 'match' : 'matches'})</span>
						{user?.isAdmin && (
							<button
								className="bg-blue text-white px-4 py-2 rounded-sm"
								onClick={() => {
									setNewModalOpen(true)
								}}
							>
								Add
							</button>
						)}
						{user?.isAdmin && (
							<button
								className="bg-blue text-white px-4 py-2 rounded-sm"
								onClick={() => {
									copyEmbedLink('highschools')
								}}
							>
								Copy embed link
							</button>
						)}
						{user?.isAdmin && (
							<DownloadCsv
								data={filtered.map((item) => {
									return {
										name: item.name,
										grades: item.grades,
										isPrivate: item.isPrivate,
										tier: item.tier,
										notes: item.notes,
										lastUpdated: item.lastUpdated,
										tierNotes: item.tierNotes,
										scheduleNotes: item.scheduleNotes
									}
								})}
								value="High Schools"
								columns={[
									'name',
									'notes',
									'lastUpdated',
									'scheduleNotes',
									'tierNotes',
									'grades',
									'tier',
									'isPrivate'
								]}
							/>
						)}
					</h2>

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
											<Link to={`/highschools/${cell.row.original._id.$oid} `}>
												{flexRender(cell.column.columnDef.cell, cell.getContext())}
											</Link>
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</section>
			</section>

			<NewHighSchool open={newModalOpen} setClose={setNewModalOpen} />
		</Fragment>
	)
}
