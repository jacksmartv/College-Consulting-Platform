export default function MarksScore({ subject, score }: { subject: string; score: number }) {
	return (
		<div className=" bg-lightSubHeader font-primary items-center  rounded-md py-4 px-2 flex justify-between">
			<span className="text-blue font-bold px-5">
				{subject}: {score}
			</span>
			<button type="button" className="bg-blue px-4 py-2 rounded-md text-white">
                Edit
			</button>
		</div>
	)
}
