import { Dialog } from '@headlessui/react'
import { useState } from 'react'
import { Score } from '~/types/user'

export default function ScoreModal({
	open,
	setClose,
	setScore,
	type
}: {
	open: boolean
	setClose: (opt: boolean) => void
	setScore: (opt: Score) => void
	type: 'AP' | 'SAT II'
}) {
	const [score, setScoreState] = useState<Score>({
		name: '',
		score: 0
	})

	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

				<div className="relative bg-white rounded mx-auto py-5 px-7 font-primary">
					<Dialog.Title className="flex justify-between items-center gap-20">
						<span className="py-5 block font-bold text-blue text-4xl">
							Add new {type === 'AP' ? 'AP score' : 'SAT II score'}
						</span>
						<button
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
					<section>
						<div className="flex flex-col py-3">
							<label className="text-blue font-bold py-2">Subject</label>
							<input
								className="bg-lightSubHeader rounded-md px-4 py-2"
								type="text"
								placeholder="Subject"
								value={score.name}
								onChange={(e) => {
									setScoreState({
										...score,
										name: e.target.value
									})
								}}
							/>
						</div>

						<div className="flex flex-col py-3">
							<label className="text-blue font-bold py-2">Score</label>
							<input
								className="bg-lightSubHeader rounded-md px-4 py-2"
								type="number"
								placeholder="score"
								value={score.score}
								onChange={(e) => {
									setScoreState({
										...score,
										score: parseInt(e.target.value)
									})
								}}
							/>
						</div>

						<button
							type="button"
							className="bg-blue py-3 w-full my-3 px-10 text-white rounded-sm"
							onClick={() => {
								setScore(score)
								setScoreState({
									name: '',
									score: 0
								})
							}}
						>
							Submit
						</button>
					</section>
				</div>
			</div>
		</Dialog>
	)
}
