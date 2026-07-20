import Fuse from 'fuse.js'
import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link, useLoaderData } from '@remix-run/react'
import { ActionFunction, json, LoaderArgs, V2_MetaFunction } from '@remix-run/node'
import { ColumnDef, SortingState, getSortedRowModel, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import DownloadCsv from '~/components/atoms/DownloadCsv'
import NewCompetitionModel from '~/components/NewCompetitonModel'
import { Competition } from '~/types/competition'
import { Subject } from '~/types/summerPrograms'
import { API_URL } from '~/utils'
import { getCompetitons } from '~/utils/competitions.server'
import { gradeMap, subjectMap, subjectOptions } from '~/utils/filedMapping'
import { getDefaultOptions } from '~/utils/http.server'
import { copyEmbedLink, stringToArray } from '~/utils/others'
import { requireUserToken } from '~/utils/session.server'
import { useUser } from '~/utils/useRootData'
import useLocalStorage from '~/hooks/useLocalStorage'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Competitions'
		},
		{
			property: 'og:title',
			content: 'competitions'
		},
		{
			property: 'description',
			content: 'Summit Consulting portal'
		}
	]
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)
	return json<{
		competitions: Competition[]
	}>({ competitions: await getCompetitons(request) })
}

export const action: ActionFunction = async ({ request }) => {
	const defaultOPtions = await getDefaultOptions(request)
	const formData = await request.formData()

	const values = Object.fromEntries(formData)

	switch (values.type) {
	case 'new':
		delete values.type
		const resp = await fetch(`${API_URL}/competitions`, {
			method: 'POST',
			headers: defaultOPtions.headers,
			body: JSON.stringify({
				...values,
				subjects: stringToArray(values.subjects as string),
				gradeReq: stringToArray(values.gradeReq as string)
			})
		})

		if (resp.status !== 200) {
			return json(
				{ ok: false },
				{
					status: resp.status
				}
			)
		}
		return json({ ok: true })
	}
}

export default function Competitions() {
	const { competitions } = useLoaderData<typeof loader>()
	const [searchLocalStorage, setSearchLocalStorage] = useLocalStorage('competitions_search', '')
	const [query, setQuery] = useState(searchLocalStorage)
	const [newCompetiton, setNewCompetiton] = useState(false)
	// const [editCompetiton, setEditCompetiton] = useState(false)
	// const [selectedCompetition, setSelectedCompetiton] = useState<Competition>(competitions[0] as unknown as Competition)
	const [selectedSubjects, setSelectedSubjects] = useLocalStorage<string[]>('selectedSubjected', [])
	const [selectedGrades, setSelectedGrades] = useLocalStorage<string[]>('selectedGrades', [])
	const [sorting, setSorting] = useState<SortingState>([])
	const user = useUser()

	const fuse = new Fuse(competitions, {
		keys: ['name', 'subjects', 'gradeReq'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFiltered] = useState(competitions)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : competitions)
		setSearchLocalStorage(query)
	}, [query])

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

	function handleFilter() {
		setFiltered(competitions)

		if (selectedGrades.length && selectedSubjects.length) {
			setFiltered(
				competitions.filter((item) => {
					return (
						item.subjects.some((subj) => selectedSubjects?.includes(subj)) &&
						item.gradeReq.some((grade) => selectedGrades?.includes(grade))
					)
				})
			)
		} else if (selectedGrades.length) {
			setFiltered(
				competitions.filter((item) => {
					return item.gradeReq.some((grade) => selectedGrades?.includes(grade))
				})
			)
		} else if (selectedSubjects.length) {
			setFiltered(
				competitions.filter((item) => {
					return item.subjects.some((subj) => selectedSubjects?.includes(subj))
				})
			)
		}
	}

	function handleReset() {
		setSelectedGrades([])
		setSelectedSubjects([])
		setFiltered(competitions)
		setQuery('')
	}

	const columns = useMemo<ColumnDef<Competition>[]>(
		() => [
			{
				accessorKey: 'name',
				cell: (info) => info.getValue(),
				header: 'Name'
			},
			{
				accessorKey: 'deadline',
				header: 'Deadline'
			},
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
		data: filtered as unknown as Competition[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel()
	})

	// filter on initial load
	useEffect(() => {
		if (selectedGrades.length || selectedSubjects.length)
			handleFilter()
	}, [])

	return (
		<Fragment>
			<section className="px-20 py-2 flex gap-4 font-primary">
				<div className="w-[40rem]">
					<div className="flex gap-4 items-center mb-2">
						<h1 className="text-blue font-bold text-4xl">Filter</h1>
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

					<div>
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
					<h2 className="flex items-center space-x-4">
						<span className="text-blue font-bold text-4xl">Competitions</span>{' '}
						<span>
							({filtered.length} {filtered.length > 1 ? 'matches' : 'match'})
						</span>
						{user?.isAdmin && (
							<button
								className="bg-blue text-white px-4 py-2 rounded-sm"
								onClick={() => setNewCompetiton(true)}
							>
								Add
							</button>
						)}
						{user?.isAdmin && (
							<button
								className="bg-blue py-2 px-4 text-white rounded-sm"
								onClick={() => {
									copyEmbedLink('competitions')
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
										deadline: item.deadline,
										link: item.link,
										gradeRequirements: item.gradeReq
											.map(
												(grade) =>
													gradeMap.find((item) => item.value === grade)
														?.label
											)
											.join(', '),
										subjects: item.subjects
											.map((subj) => subjectMap[subj])
											.join(', '),
										description: item.description
									}
								})}
								value="Competitions"
								columns={[
									'name',
									'deadline',
									'description',
									'link',
									'gradeRequirements',
									'subjects'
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
											<Link to={`/competitions/${cell.row.original._id.$oid} `}>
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

			<NewCompetitionModel open={newCompetiton} setClose={setNewCompetiton} />
		</Fragment>
	)
}
