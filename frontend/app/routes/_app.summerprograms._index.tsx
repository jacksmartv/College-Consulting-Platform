import { ActionFunction, json, LoaderFunction } from '@remix-run/node'
import { Link, useActionData, useLoaderData } from '@remix-run/react'
import { ColumnDef, getSortedRowModel, SortingState, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import Fuse from 'fuse.js'
import { Fragment, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import DownloadCsv from '~/components/atoms/DownloadCsv'
import { NewSummerProgramModel } from '~/components/NewSummerProgramModel'
import useLocalStorage from '~/hooks/useLocalStorage'
import { Subject, SummerProgram } from '~/types/summerPrograms'
import { API_URL } from '~/utils'
import { gradeMap, subjectMap, subjectOptions } from '~/utils/filedMapping'
import { getDefaultOptions } from '~/utils/http.server'
import { copyEmbedLink, stringToArray } from '~/utils/others'
import { requireUserToken } from '~/utils/session.server'
import { useUser } from '~/utils/useRootData'

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	const resp = await fetch(`${API_URL}/summerPrograms`)

	const { data } = await resp.json()

	return json({ summerProgramms: data })
}

export const action: ActionFunction = async ({ request }) => {
	const formData = await request.formData()
	const values = Object.fromEntries(formData)

	const options = await getDefaultOptions(request)

	switch (values.type) {
	case 'new':
		delete values.type

		const newSp = await fetch(`${API_URL}/summerPrograms`, {
			method: 'POST',
			headers: options.headers,
			body: JSON.stringify({
				...values,
				numRecsRequired: Number(values.numRecsRequired as string),
				subjects: stringToArray(values.subjects as string),
				gradeReq: stringToArray(values.gradeReq as string)
			})
		})

		await newSp.json()

		return {
			created: true
		}
	}
	return {
		error: 'Something went wrong'
	}
}

export default function index() {
	const { summerProgramms } = useLoaderData<{ summerProgramms: SummerProgram[] }>()
	const [sorting, setSorting] = useState<SortingState>([])

	const actionData = useActionData<{ error: string, created: boolean, updated: boolean, deleted: boolean }>()

	useEffect(() => {
		if (actionData?.error)
			toast.error(actionData.error)
		else if (actionData?.created)
			toast.success('Summer Program created')
		else if (actionData?.updated)
			toast.success('Summer Program updated')
		else if (actionData?.deleted)
			toast.error('Summer Program deleted')
	}, [actionData])

	const [searchLocalStorage, setSearchLocalStorage] = useLocalStorage('summerProgramsSearch', '')
	const [query, setQuery] = useState(searchLocalStorage)

	const fuse = new Fuse(summerProgramms, {
		keys: ['name', 'subjects', 'gradeReq'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFiltered] = useState(summerProgramms)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : summerProgramms)
		setSearchLocalStorage(query)
	}, [query])

	const [newSummerProgramModel, setNewSummerProgramModel] = useState(false)

	const user = useUser()

	const [selectedSubjects, setSelectedSubjects] = useLocalStorage<string[]>('summerProgramsSelectedSubjects', [])

	const [selectedGrades, setSelectedGrades] = useLocalStorage<string[]>('summerProgramsSelectedGrades', [])

	function checkIfSubjExists(subj: string) {
		return selectedSubjects?.includes(subj)
	}

	function checkIfGradeExists(subj: string) {
		return selectedGrades?.includes(subj)
	}

	function handleCheckSubject(subj: string) {
		if (checkIfSubjExists(subj))
			setSelectedSubjects(selectedSubjects?.filter((item) => item !== subj))
		else
			setSelectedSubjects([...(selectedSubjects || []), subj])
	}
	function handleCheckGrade(grade: string) {
		if (checkIfGradeExists(grade))
			setSelectedGrades(selectedGrades?.filter((item) => item !== grade))
		else
			setSelectedGrades([...(selectedGrades || []), grade])
	}

	function handleFiter() {
		setFiltered(summerProgramms)

		if (selectedGrades.length && selectedSubjects.length) {
			setFiltered(
				summerProgramms.filter((item) => {
					return (
						item.subjects.some((subj) => selectedSubjects?.includes(subj)) &&
						item.gradeReq.some((grade) => selectedGrades?.includes(grade))
					)
				})
			)
		} else if (selectedGrades.length) {
			setFiltered(
				summerProgramms.filter((item) => {
					return item.gradeReq.some((grade) => selectedGrades?.includes(grade))
				})
			)
		} else if (selectedSubjects.length) {
			setFiltered(
				summerProgramms.filter((item) => {
					return item.subjects.some((subj) => selectedSubjects?.includes(subj))
				})
			)
		}
	}

	function handleReset() {
		setSelectedGrades([])
		setSelectedSubjects([])
		setFiltered(summerProgramms)
		setQuery('')
	}

	const columns = useMemo<ColumnDef<SummerProgram>[]>(
		() => [
			{
				accessorKey: 'name',
				cell: (info) => info.getValue(),
				header: 'Name'
			},
			{
				accessorKey: 'location',
				header: 'Location'
			},
			// {
			// 	accessorKey: 'earlyDate',
			// 	header: 'Early Date'
			// },
			// {
			// 	accessorKey: 'regularDate',
			// 	header: 'Regular Date'
			// },
			{
				accessorKey: 'subjects',
				header: 'Subjects',
				cell: (info) => (info.getValue() as Subject[]).map((sub, index) => (
					<span
						key={index}
						className="bg-blue text-sm rounded inline-block mx-[0.2rem] my-[0.3rem] p-1 text-white"
					>
						{subjectMap[sub]}
					</span>
				))
			}
		], []
	)

	const table = useReactTable({
		data: filtered as unknown as SummerProgram[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel()
	})

	// filter when page loads
	useEffect(() => {
		if (selectedGrades.length || selectedSubjects.length)
			handleFiter()
	}, [])
	return (
		<Fragment>
			<section className="flex px-20 py-2 gap-4 font-primary">
				<div className="w-[20rem]">
					<div className="flex gap-4 items-center mb-2">
						<span className="text-blue font-bold text-4xl py-4 font-primary">
							Filter
						</span>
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

					<div className="py-3">
						<label className="py-5 block text-blue font-bold">Grade Requirement</label>
						{gradeMap.map((grade) => (
							<div className="flex space-x-2 flex-col" key={grade.value}>
								<label className="inline-flex items-center">
									<input
										type="checkbox"
										checked={checkIfGradeExists(grade.value)}
										onChange={() => handleCheckGrade(grade.value)}
									/>
									<span className="ml-2">{grade.label}</span>
								</label>
							</div>
						))}
					</div>
					<div className="py-3">
						<label className="py-5 block text-blue font-bold">Subjects</label>
						{subjectOptions.map((subject) => (
							<div className="flex space-x-2 flex-col" key={subject.value}>
								<label className="inline-flex items-center">
									<input
										type="checkbox"
										checked={checkIfSubjExists(subject.value)}
										onChange={() => handleCheckSubject(subject.value)}
									/>
									<span className="ml-2">{subject.label}</span>
								</label>
							</div>
						))}
					</div>

					<div className="flex flex-col w-full py-4 gap-2">
						<button
							className="bg-blue text-white py-2 px-2 rounded-sm"
							onClick={handleFiter}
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

				<div className="w-full">
					<h2 className="font-primary  flex items-center space-x-4 ">
						<span className="text-blue font-bold text-4xl py-4 px-3">
							Summer Program Search
						</span>
						<span>
							({filtered.length} {filtered.length > 1 ? 'matches' : 'match'})
						</span>

						{user?.isAdmin && (
							<button
								className="bg-blue text-white px-4 py-2 rounded-sm"
								onClick={() => {
									setNewSummerProgramModel(true)
								}}
							>
								Add
							</button>
						)}

						{user?.isAdmin && (
							<button
								className="bg-blue py-2 px-4 text-white rounded-sm"
								onClick={() => {
									copyEmbedLink('summerprograms')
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
										link: item.link,
										phoneNumber: item.phone,
										email: item.email,
										subjects: item.subjects.map((item) => subjectMap[item]),
										regularDate: item.regularDate,
										earlyDate: item.earlyDate,
										gradeReq: item.gradeReq.join(', '),
										location: item.location,
										admissionDifficulty: item.admissionsDifficulty,
										numberOfRecs: item.numRecsRequired,
										description: item.description,
										gradeNotes: item.gradeReqNotes,
										subjectNotes: item.subjectNotes
									}
								})}
								value="Summer Programs"
								columns={[
									'name',
									'earlyDate',
									'description',
									'admissionDifficulty',
									'numberOfRecs',
									'',
									'subjects',
									'email',
									'phoneNumber',
									'location',
									'regularDate',
									'subjectNotes',
									'gradeNotes',
									'link'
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
											<Link to={`/summerprograms/${cell.row.original._id.$oid} `}>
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

			<NewSummerProgramModel
				open={newSummerProgramModel}
				setClose={setNewSummerProgramModel}
			/>
		</Fragment>
	)
}
