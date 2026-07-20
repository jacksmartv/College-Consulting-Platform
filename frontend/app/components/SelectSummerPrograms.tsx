import { Dialog } from '@headlessui/react'
import Fuse from 'fuse.js'
import { useState } from 'react'
import { SummerProgram } from '~/types/summerPrograms'
import { subjectMap } from '~/utils/filedMapping'

export default function SelectSummerPrograms({
	open,
	setClose,
	summerProgams,
	summerProgramexists,
	handleSummerProgramChange
}: {
    open: boolean
    summerProgams: SummerProgram[]
    summerProgramexists: (summerProgams: SummerProgram) => boolean
    setClose: (open: boolean) => void
    handleSummerProgramChange: (summerProgams: SummerProgram) => void
}) {
	const [query, setQuery] = useState('')

	const fuse = new Fuse(summerProgams, {
		keys: ['name'],
		includeScore: true
	})

	const result = fuse.search(query)

	const filtered = query ? result.map((r) => r.item) : summerProgams

	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

				<div className="relative bg-white rounded h-[45rem] w-[70rem] overflow-y-auto py-5 px-7 font-primary">
					<Dialog.Title className="flex justify-between items-center gap-20">
						<span className="block py-5 font-bold text-blue text-4xl">
                            Select summer programs
						</span>
						<button
							className="text-3xl outline-none text-blue focus:outline-none"
							onClick={() => {
								setClose(false)
							}}
							type="button"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								className="h-10 w-10"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</button>
					</Dialog.Title>
					<section className="w-full">
						<div className="py-5">
							<input
								type="text"
								className="w-full rounded-md"
								placeholder="Search summer programs"
								onChange={(e) => setQuery(e.target.value)}
							/>
						</div>

						<table className="w-full text-center">
							<thead>
								<tr className="bg-primary w-full rounded-sm text-blue font-bold py-4 px-5">
									<th className="px-4 py-2">Selected</th>
									<th className="px-4 py-2">Name</th>
									<th className="px-4 py-2">Early</th>
									<th className="px-4 py-2">Regular</th>
									<th className="px-4 py-2">Subjects</th>
									<th className="px-4 py-2">Link</th>
								</tr>
							</thead>
							<tbody>
								{filtered.map((summerProgram: SummerProgram) => (
									<tr
										key={summerProgram._id.$oid}
										className="cursor-pointer hover:bg-hover"
										onClick={() => handleSummerProgramChange(summerProgram)}
									>
										<td className="px-4 py-2">
											<input
												type="checkbox"
												checked={summerProgramexists(summerProgram)}
												onChange={() => {
													handleSummerProgramChange(summerProgram)
												}}
											/>
										</td>
										<td className="px-4 py-2">{summerProgram.name}</td>
										<td className="px-4 py-2">{summerProgram.earlyDate}</td>
										<td className="px-4 py-2">{summerProgram.regularDate}</td>
										<td className="px-4 py-2">
											{summerProgram.subjects.map((subject, index) => (
												<span
													key={index}
													className="inline-block bg-blue text-white p-1 rounded-md m-1"
												>
													{subjectMap[subject]}
												</span>
											))}
										</td>
										<td className="px-4 py-2">
											<a
												href={summerProgram.link}
												className="text-link"
												target="_blank"
												rel="noopener noreferrer"
											>
                                                link
											</a>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</section>
				</div>
			</div>
		</Dialog>
	)
}
