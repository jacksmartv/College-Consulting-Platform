import { flexRender } from '@tanstack/react-table'
import type { Table } from '@tanstack/react-table'

const classNames = (...args: string[]) => args.filter(Boolean).join(' ')

export default function TableComponent<T>({ table }: { table: Table<T> }) {
	return <table className="min-w-full">
		<thead>
			{table.getHeaderGroups().map((headerGroup, index) =>
				<tr key={index} className="uppercase text-[#ABADC6] text-[12px] leading-[20px]">
					{headerGroup.headers.map((column, index) => (
						<th key={index} className="py-[13px] px-[16px] text-left" colSpan={column.colSpan} onClick={() => column.column.getToggleSortingHandler()}>
							{column.isPlaceholder
								? null
								: <section {...{
									className: classNames(column.column.getCanSort()
										? 'cursor-pointer select-none'
										: 'flex items-center gap-[10px]'),
									onClick: column.column.getToggleSortingHandler()
								}}>
									<span>
										{flexRender(
											column.column.columnDef.header,
											column.getContext()
										)}
									</span>

									<span>
										{{
											asc: '↑',
											desc: '↓'
										}[column.column.getIsSorted() as string] ?? null}
									</span>
								</section>}
						</th>
					))}
				</tr>
			)}
		</thead>
		<tbody>
			{table.getRowModel().rows.map((row, index) => (
				<tr key={row.id} className={index % 2 === 0 ? 'bg-[#F7F7F7]' : ''}>
					{row.getVisibleCells().map((cell, index) => (
						<td key={index} className="text-[#222222] py-[13px] px-[16px]">
							{flexRender(cell.column.columnDef.cell, cell.getContext())}
						</td>
					))}
				</tr>
			))}
		</tbody>
	</table>
}
