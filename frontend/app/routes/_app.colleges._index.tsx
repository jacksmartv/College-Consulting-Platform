import type { ActionFunction, LoaderArgs } from '@remix-run/node'
import { json } from '@remix-run/node'
import { Link, useActionData, useLoaderData } from '@remix-run/react'
import { Fragment, useEffect, useState } from 'react'
import Fuse from 'fuse.js'
import toast from 'react-hot-toast'
import { SortingState, getSortedRowModel, flexRender, createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { getColleges } from '~/utils/colleges.server'
import { requireUserToken } from '~/utils/session.server'
import { College } from '~/types/college'
import { useUser } from '~/utils/useRootData'
import DownloadCsv from '~/components/atoms/DownloadCsv'
import { copyEmbedLink, stringToArray } from '~/utils/others'
import NewCollegeModal from '~/components/NewCollegeModal'
import { API_URL } from '~/utils'
import { getDefaultOptions } from '~/utils/http.server'
import useLocalStorage from '~/hooks/useLocalStorage'

const columnsHelper = createColumnHelper<College>()

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)
	return json({ colleges: await getColleges(request) })
}

// TODO(@veritem): use a custom zod validator
export const action: ActionFunction = async ({ request }) => {
	const form = await request.formData()
	const defaultOPtions = await getDefaultOptions(request)

	const type = form.get('type')
	const name = form.get('name')
	const phoneNumber = form.get('phoneNumber')
	const email = form.get('email')
	const avgSAT = form.get('avgSAT')
	const avgACT = form.get('avgACT')
	const avgGPA = form.get('avgGPA')
	const admissionsNotes = form.get('admissionsNotes')
	const portfolioInfo = form.get('portfolioInfo')
	const intlStudentInfo = form.get('intlStudentInfo')
	const updateLetterInstructions = form.get('updateLetterInstructions')
	const country = form.get('country')
	const state = form.get('state')
	const city = form.get('city')
	const address = form.get('address')
	const notes = form.get('notes')
	const portalLink = form.get('portalLink')
	const unParsedLAC = form.get('isLAC')
	const isLAC = unParsedLAC === 'true'
	const ranking = form.get('ranking')
	const unParsedearlyTypes = form.get('earlyTypes')
	const earlyDate = form.get('earlyDate')
	const regularDate = form.get('regularDate')
	const typeOfApp = form.get('typeOfApp')
	const scoreChoicePolicy = form.get('scoreChoicePolicy')
	const selfReportPolicy = form.get('selfReportPolicy')
	const lastACTForEarly = form.get('lastACTForEarly')
	const lastACTForRegular = form.get('lastACTForRegular')
	const lastSATForEarly = form.get('lastSATForEarly')
	const lastSATForRegular = form.get('lastSATForRegular')
	const unParsednumTeacherRecsRequired = form.get('numTeacherRecsRequired')
	const unParsedmaxExtraTeacherRecs = form.get('maxExtraTeacherRecs')
	const extraRecLetterInfo = form.get('extraRecLetterInfo')
	const majorTransferDifficulty = form.get('majorTransferDifficulty')
	const worthVisiting = form.get('worthVisiting')
	const offCampusInterviewInfo = form.get('offCampusInterviewInfo')
	const onCampusInterviewInfo = form.get('onCampusInterviewInfo')
	const majorsOffered = form.get('majorsOffered')

	if (typeof name !== 'string' || name.length < 3) {
		return {
			fieldErrors: {
				name: 'Type is required'
			}
		}
	}

	const requestData = JSON.stringify(
		{
			name,
			phoneNumber,
			email,
			avgSAT,
			avgACT,
			avgGPA,
			admissionsNotes,
			portfolioInfo,
			intlStudentInfo,
			updateLetterInstructions,
			location: {
				country,
				state,
				city,
				address
			},
			notes,
			portalLink,
			isLAC,
			ranking,
			earlyTypes: stringToArray(unParsedearlyTypes as string),
			earlyDate,
			regularDate,
			typeOfApp,
			scoreChoicePolicy,
			selfReportPolicy,
			lastACTForEarly,
			lastACTForRegular,
			lastSATForEarly,
			lastSATForRegular,
			numTeacherRecsRequired: Number(unParsednumTeacherRecsRequired),
			maxExtraTeacherRecs: Number(unParsedmaxExtraTeacherRecs),
			extraRecLetterInfo,
			majorTransferDifficulty,
			worthVisiting,
			offCampusInterviewInfo,
			onCampusInterviewInfo,
			majorsOffered
		},
		(_key: unknown, value: unknown) => {
			if (value !== null) return value
		}

	)

	switch (type) {
	case 'new':
		const response = await fetch(`${API_URL}/colleges`, {
			method: 'POST',
			headers: defaultOPtions.headers,
			body: requestData
		})

		if (response.status !== 201) {
			return {
				formError: 'There was an error creating the college'
			}
		}

		// return {
		// 	formError: 'There was an error creating the college 2'
		// }
	}

	return {
		createSuccess: true
	}
}

export default function Index() {
	const { colleges } = useLoaderData<{ colleges: College[] }>()
	const [searchQuery, setSearchQuery] = useLocalStorage('searchCollegeQuery', '')
	const [query, setQuery] = useState(searchQuery)
	const [addCollegeModel, setAddCollegeModel] = useState(false)
	const [filtered, setFiltered] = useState(colleges)
	const user = useUser()

	const fuse = new Fuse(colleges, {
		keys: ['name', 'city', 'state', 'location.country'],
		includeScore: true
	})

	const actionData = useActionData()

	useEffect(() => {
		if (actionData?.createSuccess)
			toast.success('College created')
		else if (actionData?.deleteSuccess)
			toast.success('College deleted')
		else if (actionData?.formError)
			toast.error(actionData.formError)
	}, [actionData])

	const result = fuse.search(query)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : colleges)
		setSearchQuery(query)
	}, [query])

	const [isLAC, setIsLAC] = useLocalStorage<boolean | undefined>('isLAC', undefined)
	const [applicationType, setApplicationType] = useLocalStorage('collegeApplicationType', '')
	const [earlyType, setEarlyType] = useLocalStorage<string[]>('collegeEarlyType', [])
	const [sorting, setSorting] = useState<SortingState>([])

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

	const columns = [
		columnsHelper.accessor('name', {
			cell: (name) => name.getValue(),
			header: 'Name'
		}),
		columnsHelper.accessor('ranking', {
			cell: (ranking) => ranking.getValue(),
			header: 'Ranking'
		}),
		columnsHelper.accessor('earlyDate', {
			cell: (earlyDate) => earlyDate.getValue(),
			header: 'Early Date'
		}),
		columnsHelper.accessor('regularDate', {
			cell: (regularDate) => regularDate.getValue(),
			header: 'Regular Date'
		}),
		columnsHelper.accessor('avgSAT', {
			cell: (avgSAT) => avgSAT.getValue(),
			header: 'Avg SAT'
		}),
		columnsHelper.accessor('avgACT', {
			cell: (avgACT) => <pre className="font-primary text-sm px-7">{avgACT.getValue()}</pre>,
			header: 'Avg ACT'
		})
	]

	const table = useReactTable({
		data: filtered as unknown as College[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel()
	})

	return (
		<Fragment>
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
						{user?.isAdmin && (
							<button
								className="bg-blue text-white px-4 py-2 rounded-sm"
								onClick={() => setAddCollegeModel(true)}
							>
								Add
							</button>
						)}

						{user?.isAdmin && (
							<button
								className="bg-blue py-2 px-4 text-white rounded-sm"
								onClick={() => {
									copyEmbedLink('colleges')
								}}
							>
								Copy embed link
							</button>
						)}

						{user?.isAdmin && (
							<DownloadCsv
								data={filtered.map((college) => {
									return {
										name: college.name,
										ranking: college.ranking,
										earlyDate: college.earlyDate,
										regularDate: college.regularDate,
										avgSAT: college.avgSAT,
										avgACT: college.avgACT,
										portalLink: college.portalLink,
										avgGPA: college.avgGPA,
										phoneNumber: college.phoneNumber,
										worthVisiting: college.worthVisiting,
										isLAC: college.isLAC,
										majors: college.majorsOffered,
										country: college.location.country,
										state: college.location.state,
										city: college.location.city,
										address: college.location.address,
										applicationType: college.typeOfApp,
										earlyType: college.earlyTypes
											.map((type) => type)
											.join(', '),
										generalNotes: college.notes,
										majorsOffered: college.majorsOffered,
										admissionNotes: college.admissionsNotes,
										intStudentsNotes: college.intlStudentInfo,
										offCampusInterviewInfo: college.offCampusInterviewInfo,
										onCampusInterviewInfo: college.onCampusInterviewInfo,
										portfolioInfo: college.portfolioInfo,
										recLetterInfo: college.extraRecLetterInfo,
										updateLetterInfo: college.updateLetterInstructions
									}
								})}
								value="Colleges"
								columns={[
									'name',
									'ranking',
									'earlyDate',
									'regularDate',
									'avgSAT',
									'avgACT',
									'portalLink',
									'avgGPA',
									'phoneNumber',
									'worthVisiting',
									'isLAC',
									'majors',
									'country',
									'state',
									'city',
									'address',
									'applicationType',
									'earlyType',
									'generalNotes',
									'majorsOffered',
									'admissionNotes',
									'intStudentsNotes',
									'offCampusInterviewInfo',
									'onCampusInterviewInfo',
									'portfolioInfo',
									'recLetterInfo',
									'updateLetterInfo'
								]}
							/>
						)}
					</h1>
					<table className="text-center w-full">
						<thead>
							{table.getHeaderGroups().map((headerGroup) => (
								<tr key={headerGroup.id}
									className="bg-primary text-blue text-sm py-4 px-5"
								>
									{headerGroup.headers.map((header) => (
										<th key={header.id} className="py-4 px-2">
											<div {...{
												className: header.column.getCanSort()
													? 'cursor-pointer select-none'
													: '',
												onClick: header.column.getToggleSortingHandler()
											}}>
												{flexRender(
													header.column.columnDef.header,
													header.getContext()
												)}
												{{
													asc: '↑',
													desc: '↓'
												}[header.column.getIsSorted() as string] ?? null}
											</div>
										</th>
									))}
								</tr>
							))}
						</thead>

						<tbody>
							{table.getRowModel().rows.map((row, index) => (
								<tr key={row.id} className={`cursor-pointer py-4 hover:bg-hover ${index % 2 !== 0 ? 'bg-alternateTable' : 'bg-white'}`}>
									{row.getVisibleCells().map(cell => (
										<td key={cell.id} className="px-7 py-2">
											<Link to={`/colleges/${cell.row.original._id.$oid} `}>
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
			<NewCollegeModal open={addCollegeModel} setClose={setAddCollegeModel} />
		</Fragment>
	)
}
