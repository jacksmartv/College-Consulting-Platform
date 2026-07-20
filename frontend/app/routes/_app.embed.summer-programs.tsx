import Fuse from 'fuse.js'
import { useEffect, useMemo, useState } from 'react'
import { useLoaderData } from '@remix-run/react'
import { json, LoaderFunction, V2_MetaFunction } from '@remix-run/node'
import type { SortingState, ColumnDef } from '@tanstack/react-table'
// eslint-disable-next-line import/named
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table'
import { Subject, SummerProgram } from '~/types/summerPrograms'
import { API_URL } from '~/utils'
import { gradeMap, subjectMap, subjectOptions } from '~/utils/filedMapping'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Summer Programms'
		},
		{
			property: 'og:title',
			content: 'Summer Programms'
		},
		{
			property: 'description',
			content: 'Summer Programms'
		}
	]
}

type LoaderData = {
	summerprogramms: SummerProgram[]
}

export const loader: LoaderFunction = async () => {
	const resp = await fetch(`${API_URL}/summerPrograms`)
	const result = await resp.json()

	return json<LoaderData>({
		summerprogramms: result.data
	})
}

export default function SummerPrograms() {
	const { summerprogramms } = useLoaderData<LoaderData>()
	const [sorting, setSorting] = useState<SortingState>([])

	const [query, setQuery] = useState('')

	const fuse = new Fuse(summerprogramms, {
		keys: ['name', 'subjects', 'gradeReq'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFiltered] = useState(summerprogramms)

	useEffect(() => {
		setFiltered(query ? result.map((r) => r.item) : summerprogramms)
	}, [query])

	const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])

	const [selectedGrades, setSelectedGrades] = useState<string[]>([])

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
		setFiltered(summerprogramms)

		if (selectedGrades.length && selectedSubjects.length) {
			setFiltered(
				summerprogramms.filter((item) => {
					return (
						item.subjects.some((subj) => selectedSubjects?.includes(subj)) &&
						item.gradeReq.some((grade) => selectedGrades?.includes(grade))
					)
				})
			)
		} else if (selectedGrades.length) {
			setFiltered(
				summerprogramms.filter((item) => {
					return item.gradeReq.some((grade) => selectedGrades?.includes(grade))
				})
			)
		} else if (selectedSubjects.length) {
			setFiltered(
				summerprogramms.filter((item) => {
					return item.subjects.some((subj) => selectedSubjects?.includes(subj))
				})
			)
		}
	}

	function handleReset() {
		setSelectedGrades([])
		setSelectedSubjects([])
		setFiltered(summerprogramms)
	}

	const columns = useMemo<ColumnDef<SummerProgram>[]>(
		() => [
			{
				accessorKey: 'name',
				cell: (info) => info.getValue(),
				header: 'Name'
			},
			{
				accessorKey: 'earlyDate',
				header: 'Early Date'
			},
			{
				accessorKey: 'regularDate',
				header: 'Regular Date'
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
		data: filtered as unknown as SummerProgram[],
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
			<section className="w-[20rem]">
				<h2>
					<span className="text-blue font-bold text-4xl py-4 font-primary">Filter</span>
				</h2>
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
