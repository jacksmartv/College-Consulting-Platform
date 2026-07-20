import papa from 'papaparse'
import { useCallback } from 'react'

export default function DownloadCsv({
	data,
	value,
	columns
}: {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	data: any[]
	value: string
	columns: string[]
}) {
	const computeFileName = useCallback(() => `${value}_${Date.now()}`, [value])

	return (
		<button
			onClick={(e) => {
				e.preventDefault()
				const csv = papa.unparse(data, { skipEmptyLines: true, columns })
				const blob = new Blob([csv], { type: 'text/csv' })
				const url = URL.createObjectURL(blob)
				const a = document.createElement('a')
				a.href = url
				a.download = computeFileName()
				a.click()
				URL.revokeObjectURL(url)
			}}
			className="bg-blue text-white py-2 px-5 rounded-sm"
		>
			Export {value}
		</button>
	)
}
