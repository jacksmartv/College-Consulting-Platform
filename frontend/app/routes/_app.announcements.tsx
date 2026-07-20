import { ActionFunction, json, LoaderFunction, redirect, V2_MetaFunction } from '@remix-run/node'
import { Announcement } from '~/types/announcement'
import { API_URL } from '~/utils'
import { getDefaultOptions } from '~/utils/http.server'
import { getUser, requireUserToken } from '~/utils/session.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Announcements'
		}
	]
}

type LoaderData = {
	announcements: Announcement[]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	const options = await getDefaultOptions(request)

	const user = await getUser(request)

	if (!user.isAdmin)
		throw redirect('/')

	const announcReq = await fetch(`${API_URL}/announcements`, options)

	const announcements = (await announcReq.json()).data

	announcements.forEach((announcement: Announcement) => {
		const msDiff = new Date(announcement.dateEnd).getTime() - new Date().getTime()
		return {
			...announcement,
			isActive: msDiff > 0,
			daysLeft: (msDiff / (60 * 60 * 24 * 1000)).toFixed(2)
		}
	})

	return json<LoaderData>({ announcements })
}

export const action: ActionFunction = async ({ request }) => {
	const formData = await request.formData()
	const { _action, ...values } = Object.fromEntries(formData)

	const options = await getDefaultOptions(request)

	if (_action === 'create') {
		await fetch(`${API_URL}/announcements`, {
			...options,
			method: 'POST',
			body: JSON.stringify(values)
		})
		return json({ ok: true })
	}

	if (_action === 'delete') {
		await fetch(`${API_URL}/announcements/${values.id}`, {
			...options,
			method: 'DELETE'
		})

		return json({ ok: true })
	}

	if (_action === 'update') {
		await fetch(`${API_URL}/announcements/${values.id}`, {
			...options,
			method: 'PUT',
			body: JSON.stringify(values)
		})

		return json({ ok: true })
	}

	return json({ ok: false })
}

export default function Announcements() {
	// const { announcements } = useLoaderData<LoaderData>()
	// const [query, setQuery] = useState('')

	// const fuse = new Fuse(announcements, {
	//	keys: ['title'],
	//	includeScore: true
	// })

	// const result = fuse.search(query)

	// const [filtered, setFiltered] = useState(announcements)

	// useEffect(() => {
	//	setFiltered(query ? result.map((r) => r.item) : announcements)
	// }, [query])

	// const [userTypeFilter, setUserTypeFilter] = useState('')

	// function handleFilter() {
	//	setFiltered(announcements)

	//	if (userTypeFilter.length > 1) {
	//		setFiltered((filtered) =>
	//			filtered.filter(
	//				(announcement) => announcement.isActive === (userTypeFilter == 'true')
	//			)
	//		)
	//	} else {
	//		setFiltered(announcements)
	//	}
	// }

	// function handleResest() {
	//	setUserTypeFilter('')
	//	setFiltered(announcements)
	// }

	// const [addAnnouncement, setAddAnnouncement] = useState(false)

	// const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement>(announcements[0])
	// const [editAnnouncement, setEditAnnouncement] = useState(false)

	// type HeaderType = {
	//	title: string
	//	dateStart: string
	//	dateEnd: string
	//	isActive: boolean
	// }

	// interface ColumnDetails {
	//	[key: string]: string
	// }

	// const columns = useMemo(
	//	() => [
	//		{
	//			Header: 'title',
	//			accessor: 'title'
	//		},
	//		{
	//			Header: 'Date Start',
	//			accessor: 'dateStart',
	//			Cell: (props: { value: Date }) => <span>{formatDate(props.value)}</span>
	//		},
	//		{
	//			Header: 'Date End',
	//			accessor: 'dateEnd',
	//			Cell: (props: { value: Date }) => <span>{formatDate(props.value)}</span>
	//		},
	//		{
	//			Header: 'Showing',
	//			accessor: 'isActive',
	//			Cell: (props: { value: boolean }) => (props.value ? 'Active' : 'Inactive')
	//		}
	//	],
	//	[]
	// ) as any

	// const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } = useTable(
	//	{ columns, data: filtered },
	//	useSortBy
	// )

	// TODO: Fix announcement

	return (
	// <Fragment>
	//	<section className="px-20 flex gap-4 py-28 font-primary">
	//		<section>
	//			<h2 className="text-blue font-bold text-4xl">Filter</h2>
	//			<label className="relative block">
	//				<span className="sr-only">Search</span>
	//				<span className="absolute inset-y-0 left-0 flex items-center pl-2">
	//					<svg
	//						xmlns="http://www.w3.org/2000/svg"
	//						className="h-5 w-5 stroke-blue"
	//						fill="none"
	//						viewBox="0 0 24 24"
	//						stroke="currentColor"
	//					>
	//						<path
	//							strokeLinecap="round"
	//							strokeLinejoin="round"
	//							strokeWidth={2}
	//							d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
	//						/>
	//					</svg>
	//				</span>
	//				<input
	//					className="placeholder:italic placeholder:text-gray-400 block bg-white w-full border border-gray-300 rounded-md py-2 pl-9 pr-3 shadow-sm focus:outline-none focus:border-sky-500 focus:ring-sky-500 focus:ring-1 sm:text-sm"
	//					placeholder="Search for announcement..."
	//					type="text"
	//					name="search"
	//					onChange={(e) => setQuery(e.target.value)}
	//				/>
	//			</label>
	//			<div className="py-4">
	//				<select
	//					className="w-full"
	//					value={userTypeFilter}
	//					onChange={(event) => {
	//						setUserTypeFilter(event.target.value)
	//					}}
	//				>
	//					<option value="">All</option>
	//					<option value="true">Active</option>
	//					<option value="false">Inactive</option>
	//				</select>
	//			</div>

	//			<div className="flex flex-col w-full py-4 gap-2">
	//				<button
	//					className="bg-blue text-white py-2 px-2 rounded-sm"
	//					onClick={handleFilter}
	//				>
	//					Filter
	//				</button>
	//				<button
	//					className="bg-blue text-white py-2 px-2 rounded-sm"
	//					onClick={handleResest}
	//				>
	//					Reset
	//				</button>
	//			</div>
	//		</section>

	//		<section>
	//			<h1 className="flex items-center space-x-4">
	//				<span className="text-blue font-bold text-4xl">Announcements</span>
	//				<span>{filtered.length} announcements matched</span>
	//				<button
	//					className="bg-blue text-white px-4 py-2 rounded-sm"
	//					onClick={() => {
	//						setAddAnnouncement(true)
	//					}}
	//				>
	//					add
	//				</button>
	//				<DownloadCsv
	//					data={filtered}
	//					value="announcements"
	//					columns={['title', 'body', 'dateStart', 'dateEnd', 'lastUpdated']}
	//				/>
	//			</h1>
	//			<table className="text-center" {...getTableProps()}>
	//				<thead>
	//					{headerGroups.map((headerGroup) => (
	//						<tr {...headerGroup.getHeaderGroupProps()}>
	//							{headerGroup.headers.map((column) => (
	//								<th
	//									className="bg-primary text-blue text-sm py-4 px-5"
	//									{...column.getHeaderProps(
	//										column.getSortByToggleProps()
	//									)}
	//								>
	//									{column.canGroupBy && column.id === 'category'
	//										? (
	//											<span {...column.getGroupByToggleProps()}>
	//												{' '}
	//												{column.isGrouped ? '+ ' : '- '}
	//											</span>
	//										)
	//										: null}

	//									{column.render('Header')}
	//									<span>
	//										{column.isSorted
	//											? column.isSortedDesc
	//												? '↓'
	//												: '↑'
	//											: ''}
	//									</span>
	//								</th>
	//							))}
	//						</tr>
	//					))}
	//				</thead>

	//				<tbody {...getTableBodyProps()}>
	//					{rows.map((row, index) => {
	//						prepareRow(row)
	//						return (
	//							<tr
	//								{...row.getRowProps()}
	//								className={`cursor-pointer py-4 hover:bg-hover ${index % 2 !== 0 ? 'bg-alternateTable' : 'bg-white'
	//									}`}
	//							>
	//								{row.cells.map((cell) => {
	//									return (
	//										<td {...cell.getCellProps()} className="px-7 py-4">
	//											{cell.isGrouped ? (
	//												// If it's a grouped cell, add an expander and row count
	//												<>
	//													<span
	//														{...row.getToggleRowExpandedProps()}
	//													>
	//														{row.isExpanded ? '-' : '+'}
	//													</span>{' '}
	//													{cell.render('Cell')} (
	//													{row.subRows.length})
	//												</>
	//											) : cell.isAggregated
	//												? (
	//													cell.render('Aggregated')
	//												)
	//												: cell.isPlaceholder
	//													? null
	//													: (
	//														cell.render('Cell')
	//													)}
	//										</td>
	//									)
	//								})}
	//							</tr>
	//						)
	//					})}
	//				</tbody>
	//			</table>
	//		</section>
	//	</section>

		//	<NewAnnouncement open={addAnnouncement} setClose={setAddAnnouncement} />
		//	<EditAnnouncement
		//		open={editAnnouncement}
		//		setClose={setEditAnnouncement}
		//		announcement={selectedAnnouncement}
		//	/>
		// </Fragment>
		<p>Announcenments</p>
	)
}
