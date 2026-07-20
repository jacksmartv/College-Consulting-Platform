import { Dialog } from '@headlessui/react'
import Fuse from 'fuse.js'
import { useState } from 'react'
import { College } from '~/types/college'

export default function SelectColleges({
	open,
	colleges,
	setClose,
	collegeExists,
	handleCollegeSelection
}: {
	open: boolean
	colleges: College[]
	setClose: (open: boolean) => void
	collegeExists: (college: College) => boolean
	handleCollegeSelection: (college: College) => void
}) {
	const [query, setQuery] = useState('')

	const fuse = new Fuse(colleges, {
		keys: ['name', 'early', 'regular'],
		includeScore: true
	})

	const result = fuse.search(query)

	const filtered = query ? result.map((r) => r.item) : colleges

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
							Select colleges
						</span>
						<button
							type="button"
							className="text-3xl outline-none text-blue focus:outline-none"
							onClick={() => {
								setClose(false)
							}}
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
								placeholder="Search colleges"
								onChange={(e) => setQuery(e.target.value)}
							/>
						</div>

						<table className="text-center">
							<thead>
								<tr className="bg-primary w-full rounded-sm text-blue font-bold py-4 px-5">
									<th className="py-4 px-2">Selected</th>
									<th className="py-4 px-2">Name</th>
									<th className="py-4 px-2">Early</th>
									<th className="py-4 px-2">Regular</th>
									<th className="py-4 px-2">Link</th>
								</tr>
							</thead>
							<tbody>
								{filtered.map((college: College) => (
									<tr
										key={college._id.$oid}
										className="hover:bg-hover cursor-pointer"
										onClick={() => handleCollegeSelection(college)}
									>
										<td className="px-7 py-4">
											<input
												type="checkbox"
												checked={collegeExists(college)}
												onChange={() => {
													handleCollegeSelection(college)
												}}
											/>
										</td>
										<td className="px-7 py-4">{college.name}</td>
										<td className="px-7 py-4">{college.earlyDate}</td>
										<td className="px-7 py-4">{college.regularDate}</td>
										<td className="px-7 py-4">
											<a
												href={college.portalLink}
												target="_blank"
												className="text-link" rel="noreferrer"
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
