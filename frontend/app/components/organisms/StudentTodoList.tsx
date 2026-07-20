import Iframe from '../Iframe'
import { useUser } from '~/utils/useRootData'

export default function TodoList() {
	const user = useUser()

	if (!user) return null

	return <section>
		{user?.todoListLink
			? <div>
				<div style={{ maxWidth: '90%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
					<h1 className="flex items-center space-x-4">
						<span className="text-blue font-bold text-4xl">My To Do List</span>
					</h1>

					{(user.program === 'Senior Cohort'
						?						<div><p>This is your master document outlining all of the major work to finalize your essays and college applications</p><br /><p>This document will contain all of your brainstorming, ideas, drafts, revisions, and finalized essays throughout the year</p><br /><p>This will also contain your activities and awards that you will build out through the year ahead of entering them into your applications.</p></div>
						: <p className="text-center text-xl"> </p>)}
				</div>
				<Iframe iframe={user.todoListLink} />
			</div>
			: <><div style={{ maxWidth: '90%', textAlign: 'center', margin: '0 auto', padding: '5px' }}>
				<h1 className="flex items-center space-x-4">
					<span className="text-blue font-bold text-4xl">My To Do List</span>
				</h1>
			</div><div className="flex justify-center items-center h-full w-full py-40 font-primary">
				<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder">
					<h3 className="text-2xl font-bold py-4">
							Hello {user?.name.split(' ').at(0)}!
					</h3>
					<p className="text-2xl font-bold py-4">
							Your todo list link will be available shortly.
					</p>
					<p className="text-xl py-4">Ann and Dave Consulting Staff</p>
				</div>
			</div></>}
	</section>
}
