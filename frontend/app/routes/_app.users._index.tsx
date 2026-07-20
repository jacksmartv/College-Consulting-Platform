import Fuse from 'fuse.js'
import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Form, Link, useActionData, useLoaderData, useSubmit } from '@remix-run/react'
import type { ActionFunction, LoaderArgs, V2_MetaFunction } from '@remix-run/node'
import { json, redirect } from '@remix-run/node'
import { SortingState, createColumnHelper, flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
import { programs, API_URL } from '~/utils/constants'
import { formatDate } from '~/utils/date'
import { requireUserToken } from '~/utils/session.server'
import useLocalStorage from '~/hooks/useLocalStorage'
import type { User } from '~/types/user'
import type { HighSchool } from '~/types/highschool'
import { getDefaultOptions } from '~/utils/http.server'
import DownloadCsv from '~/components/atoms/DownloadCsv'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'users'
		},
		{
			property: 'og:title',
			content: 'users'
		},
		{
			property: 'og:description',
			content: 'users'
		}
	]
}

export type ActionDataType = {
	deleteSuccess?: boolean
	deleteError?: boolean
	formError?: string
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)

	const options = await getDefaultOptions(request)

	const [data, hsReq] = await Promise.all([
		fetch(`${API_URL}/users`, options),
		fetch(`${API_URL}/high_schools`, options)
	])

	if (data.status !== 200 || hsReq.status !== 200)
		throw redirect('/login')

	const userData: User[] = (await data.json())?.data
	const hsData: HighSchool[] = (await hsReq.json())?.data

	const users: User[] = userData.map((u) => {
		u.lastLogin = u.lastLogin ? new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Los_Angeles' }).format(new Date(+u.lastLogin)) : 'never logged in'

		// eslint-disable-next-line @typescript-eslint/ban-ts-comment
		// @ts-ignore - this is a hack to get the highschool id to work
		const hs = hsData.find((h) => h._id.$oid === u?.highschool?.$oid)

		return {
			...u,
			highschoolName: hs?.name ?? '',
			highschool: hs
		}
	})

	return json<{ users: User[], highschools: HighSchool[] }>({
		users,
		highschools: hsData
	})
}

export const action: ActionFunction = async ({ request }): Promise<ActionDataType | Response> => {
	const formData = await request.formData()
	const { id } = Object.fromEntries(formData)

	const headersOpts = await getDefaultOptions(request)

	const deleteReq = await fetch(`${API_URL}/users/${id}`, {
		...headersOpts,
		method: 'DELETE'
	})

	if (!deleteReq.ok) {
		return {
			deleteError: true
		}
	}
	return {
		deleteSuccess: true
	}
}

const columnsHelper = createColumnHelper<User>()

export default function UserPage() {
	const { users } = useLoaderData<typeof loader>()
	const actionData = useActionData<ActionDataType>()
	const [sorting, setSorting] = useState<SortingState>([])

	const submit = useSubmit()

	function handleDelete(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (
			confirm('Are you sure you want to delete this user?\n\nThis action cannot be undone.')
		)
			submit(event.currentTarget, { replace: true })
	}

	useEffect(() => {
		if (actionData?.deleteError)
			toast.error('Error deleting user')
		else if (actionData?.deleteSuccess)
			toast.success('User deleted')
		else if (actionData?.formError)
			toast.error(actionData.formError)
	}, [actionData])

	const [userSearchItem, setUserSearchItem] = useLocalStorage('userSearchItem', '')
	const [userTypeItem, setUserTypeItem] = useLocalStorage('userTypeItem', '')
	const [userProgramItem, setUserProgramItem] = useLocalStorage('userProgramItem', '')

	const [query, setQuery] = useState(userSearchItem || '')

	const fuse = new Fuse(users, {
		keys: ['name', 'email', 'program', 'highschool.name'],
		includeScore: true
	})

	const result = fuse.search(query)

	const [filtered, setFiltered] = useState(users)

	useEffect(() => {
		setUserSearchItem(query)
		setFiltered(query ? result.map((r) => r.item) : users)
	}, [query, users])

	const [userType, setUserType] = useState<string>(userTypeItem)
	const [program, setProgram] = useState(userProgramItem)
	const [isFormer, setIsFormer] = useLocalStorage<'former' | 'current' | null>('isFormer', 'current')

	const handleFilter = () => {
		setFiltered(users)

		setUserProgramItem(program)
		setUserTypeItem(userType)

		const filtered = users.filter((user) => {
			if (userType === 'true')
				return user.isAdmin
			else if (userType === 'false')
				return !user.isAdmin

			return true
		}).filter((user) => {
			if (program)
				return user.program === program

			return true
		}).filter((user) => {
			if (program.length === 0)
				return true
			else
				return user.program === program
		}).filter((user) => {
			if (isFormer === 'former')
				return user.isFormer
			else if (isFormer === 'current')
				return !user.isFormer
			else
				return true
		})
		setFiltered(filtered)
	}

	const handleReset = () => {
		setUserType('')
		setProgram('')
		setFiltered(users)
		setUserProgramItem('')
		setUserTypeItem('')
		setUserSearchItem('')
		setQuery('')
		setIsFormer(null)
	}

	// force re-render filter users list
	useEffect(() => {
		if (userType.length > 1 || program.length > 1)
			handleFilter()
	}, [])

	const columns = [
		columnsHelper.accessor('name', {
			cell: (userName) => <Link to={`/users/${userName.row.original._id.$oid}`} className="cursor-pointer">{userName.getValue()}</Link>,
			header: 'Name'
		}),
		columnsHelper.accessor('year', {
			cell: (year) => <Link to={`/users/${year.row.original._id.$oid}`} className="cursor-pointer">{year.getValue()}</Link>,
			header: 'Year'
		}),
		columnsHelper.accessor('program', {
			cell: (program) => <Link to={`/users/${program.row.original._id.$oid}`} className="cursor-pointer">{program.getValue()}</Link>,
			header: 'Program'
		}),
		columnsHelper.accessor('highschoolName', {
			cell: (highschool) => <Link to={`/users/${highschool.row.original._id.$oid}`} className="cursor-pointer">{highschool.getValue()}</Link>,
			header: 'High School'
		}),
		columnsHelper.accessor('lastLogin', {
			cell: (lastlogin) => <Link to={`/users/${lastlogin.row.original._id.$oid}`} className="cursor-pointer">{lastlogin.getValue()}</Link>,
			header: 'Last Login'
		}),
		columnsHelper.accessor('_id.$oid', {
			header: 'Delete',
			enableSorting: false,
			cell: (user) => <Form
				method="post"
				onSubmit={(e: FormEvent<HTMLFormElement>) => handleDelete(e)}
			>
				<input type="hidden" name="id" value={user.getValue()} />
				<button className="text-blue cursor-pointer" name="_action" value="delete">
					x
				</button>
			</Form>
		})
	]

	const table = useReactTable({
		data: filtered as unknown as User[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel()
	})

	return <section className="px-20 flex gap-4 py-4 font-primary">
		<section className="pt-10">
			<div className="flex gap-4 items-center mb-2">
				<h2 className="text-blue font-bold text-4xl">Filter</h2>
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
					placeholder="Search for user..."
					type="text"
					name="search"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
				/>
			</label>

			<div className="py-4">
				<select
					name="isAdmin"
					className="w-full"
					value={userType}
					onChange={(e) => {
						setUserType(e.target.value)
					}}
				>
					<option value="">select student type</option>
					<option value="true">isAdmin</option>
					<option value="false">Student</option>
				</select>
			</div>

			<div className="pb-4 w-full">
				<select name="isFormer" className="w-full" defaultValue="current" onChange={(e) => {
					setIsFormer(e.target.value as 'former' | 'current' | null)
				}}>
					<option value="">All</option>
					<option value="former">Former</option>
					<option value="current">Current</option>
				</select>
			</div>

			<div>
				<select
					name="program"
					value={program}
					onChange={(e) => {
						setProgram(e.target.value)
					}}
				>
					<option value="">select program</option>
					{programs.map((p) => (
						<option key={p} value={p}>
							{p}
						</option>
					))}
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

		<section>
			<h2 className="flex space-x-8 items-center">
				<span className="text-blue font-bold text-4xl py-4">Users</span>
				<span>
					({filtered.length} {filtered.length > 1 ? 'matches' : 'match'})
				</span>
				<Link to="/users/new" className="bg-blue text-white py-2 px-5 rounded-sm">
					Add User
				</Link >
				<DownloadCsv
					data={users.map((item) => {
						return {
							name: item.name,
							year: item.year,
							program: item.program,
							highschool: item.highschool?.name,
							studentID: item.studentID,
							isFormer: item.isFormer,
							boardLink: item.myBoardLink,
							isAdmin: item.isAdmin,
							email: item.email,
							lastUpdated: formatDate(item.lastUpdated)
						}
					})}
					value="Users"
					columns={[
						'name',
						'email',
						'year',
						'isAdmin',
						'program',
						'lastUpdated',
						'boardLink',
						'studentID',
						'isFormer',
						'highschool'
					]}
				/>
			</h2 >

			<table className="text-center">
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
						<tr key={row.id} className={`py-4 hover:bg-hover ${index % 2 !== 0 ? 'bg-alternateTable' : 'bg-white'}`}>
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
	</section>
}
