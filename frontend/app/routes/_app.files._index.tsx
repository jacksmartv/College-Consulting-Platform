import { Fragment, useEffect, useState } from 'react'
import {
	useActionData,
	useLoaderData
	,
	isRouteErrorResponse,
	useRouteError
} from '@remix-run/react'
import {
	ActionFunction,
	json,
	LoaderFunction,
	redirect,
	unstable_composeUploadHandlers as composeUploadHandlers,
	unstable_createFileUploadHandler as createFileUploadHandler,
	unstable_createMemoryUploadHandler as createMemoryUploadHandler,
	unstable_parseMultipartFormData as parseMultipartFormData,
	V2_MetaFunction
} from '@remix-run/node'
import toast from 'react-hot-toast'
import { SortingState, createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import NewFile from '~/components/NewFile'
import { FileDoc } from '~/types/filedoc'
import { API_URL } from '~/utils/constants'
import { getUserToken } from '~/utils/session.server'
import EditFile from '~/components/EditFile'
import { formatDate } from '~/utils/date'
import { useUser } from '~/utils/useRootData'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Files'
		},
		{
			property: 'og:title',
			content: 'Files'
		},
		{
			name: 'description',
			content: 'Summit Consulting portal'
		}
	]
}

type ActionDataType = {
	success?: string
	error?: string
}

type LoaderData = {
	files: FileDoc[]
}

export const loader: LoaderFunction = async ({ request }) => {
	const token = await getUserToken(request)

	if (!token)
		throw redirect('/login')

	const data = await fetch(`${API_URL}/files`, {
		headers: {
			'Content-Type': 'application/json'
		}
	})

	if (data.status !== 200)
		return json({ files: [] })

	const files = (await data.json()).data

	return json<LoaderData>({ files })
}

export const action: ActionFunction = async ({ request }): Promise<ActionDataType | Response> => {
	const uploadHandler = composeUploadHandlers(
		createFileUploadHandler({
			maxPartSize: 50000000,
			file: ({ filename }) => filename
		}),
		// parse everything else into memory
		createMemoryUploadHandler()
	)

	const formData = await parseMultipartFormData(request, uploadHandler)

	if (formData.get('_action') === 'upload') {
		formData.delete('_action')
		const response = await fetch(`${API_URL}/files/upload`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${await getUserToken(request)}`
			},
			body: formData
		})

		if (!response.ok) {
			return json({
				error: 'Failed to upload file'
			})
		} else {
			return json<ActionDataType>({ success: 'File uploaded' })
		}
	} else if (formData.get('_action') === 'update') {
		formData.delete('_action')

		const response = await fetch(`${API_URL}/files/${formData.get('id')}`, {
			method: 'PUT',
			headers: {
				Authorization: `Bearer ${await getUserToken(request)}`
			},
			body: formData
		})

		if (!response.ok) {
			return json({
				error: 'Failed to updated a file'
			})
		} else {
			return json<ActionDataType>({ success: 'File updated' })
		}
	} else if (formData.get('_action') === 'delete') {
		formData.delete('_action')

		const response = await fetch(`${API_URL}/files/${formData.get('id')}`, {
			method: 'DELETE',
			headers: {
				Authorization: `Bearer ${await getUserToken(request)}`
			}
		})

		if (!response.ok) {
			return json({
				error: 'Failed to delete file'
			})
		} else {
			return json<ActionDataType>({ success: 'File deleted' })
		}
	}

	return json<ActionDataType>({ error: 'Something went wrong' })
}

export default function Files() {
	const { files } = useLoaderData<LoaderData>()

	const actionData = useActionData<ActionDataType>()
	const [currentFile, setCurrentFile] = useState<FileDoc>()
	const [editFile, setEditFile] = useState(false)
	const [sorting, setSorting] = useState<SortingState>([])
	const user = useUser()

	useEffect(() => {
		if (actionData?.success) {
			setEditFile(false)
			toast.success(actionData.success)
		} else if (actionData?.error) {
			toast.error(actionData.error)
		}
	}, [actionData])

	const [openAddNew, setOpenAddNew] = useState(false)

	const columnsHelper = createColumnHelper<FileDoc>()

	const columns = [
		columnsHelper.accessor('name', {
			cell: info => info.getValue(),
			header: 'Name'
		}),
		columnsHelper.accessor('lastUpdated', {
			cell: info => formatDate(info.getValue()),
			header: 'Last update'
		}),
		columnsHelper.accessor('gridID.$oid', {
			header: 'Download',
			cell: (info) => (
				<a href={`/files/downloads/${info.getValue()}`} download={true}>
					{' '}
					↓
				</a>
			)
		})
	]

	if (user?.isAdmin) {
		columns.push(columnsHelper.accessor('description', {
			cell: (info) => (
				<button
					className="text-blue"
					onClick={() => {
						setEditFile(true)
						setCurrentFile(info.row.original)
					}}>
					Edit
				</button>
			),
			header: 'Edit'
		}))
	}

	const table = useReactTable({
		data: files as unknown as FileDoc[],
		columns,
		state: {
			sorting
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getCoreRowModel()
	})

	return (
		<Fragment>
			<section className="px-32 py-16 font-primary">
				<h1 className="flex items-center space-x-4 py-5">
					<span className="text-blue font-bold text-3xl">Files</span>
					<span>{files.length} files uploaded</span>
					<button
						className="bg-blue px-5 py-2 rounded-sm text-white"
						onClick={() => {
							setOpenAddNew(true)
						}}
					>
						Add
					</button>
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
			</section>
			<EditFile file={currentFile} open={editFile} setClose={setEditFile} />
			<NewFile open={openAddNew} setClose={setOpenAddNew} />
		</Fragment>
	)
}

export function ErrorBoundary() {
	const error = useRouteError()

	if (isRouteErrorResponse(error)) {
		return (
			<div>
				<h1>
					{error.status} {error.statusText}
				</h1>
				<p>{error.data}</p>
			</div>
		)
	} else if (error instanceof Error) {
		return (
			<div>
				<h1>Error</h1>
				<p>{error.message}</p>
				<p>The stack trace is:</p>
				<pre>{error.stack}</pre>
			</div>
		)
	} else {
		return <h1>Unknown Error</h1>
	}
}
