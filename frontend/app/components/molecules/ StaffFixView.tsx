export default function StaffFixView({ name }: { name: string }) {
	return <section className="flex justify-center items-center h-full w-full py-40 font-primary">
		<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
			<h3 className="text-2xl font-bold py-4">
				Hello {name}!
			</h3 >
			<p className="text-2xl font-bold py-4">
				Your meeting links will be available shortly.
			</p>
			<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
		</div>
	</section>
}
