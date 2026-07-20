// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable no-trailing-spaces */
import { useParams, useNavigate, Link } from '@remix-run/react'
import { useState } from 'react'
import DropDown from '../HeadingDropDown'
import { classNames } from '~/utils/others'
import { useUser } from '~/utils/useRootData'
// import { programsShortHand } from '~/utils/filedMapping'

export default function StudentsViewNav() {
	const { userType } = useParams()
	// const userTypeValue = programsShortHand[userType as string]
	const userTypeValue = useState(userType as string)
	const navigate = useNavigate()
	const [userTypeState, setUserTypeState] = useState(userType)

	const studentLinks = [
		{ label: 'My Homepage', url: `/students-view/${userType}` },
		{ label: 'Videos', url: `/students-view/${userType}/videos` },
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: `/students-view/${userType}/colleges` },
				{ label: 'Summer Program Search', url: `/students-view/${userType}/summerprograms` },
				{ label: 'Competitions', url: `/students-view/${userType}/competitions` }
			]
		},
		{ label: 'Practice Tests', url: `/students-view/${userType}/tests` },
		{ label: 'FAQs', url: `/students-view/${userType}/faqs` }

	]

	// new students academic
	const studentsAcademic = [
		{
			label: 'My Info',
			links: [
				{
					label: 'My Meetings & Workshops',
					url: `/students-view/${userType}/meetings`
				},
				{
					label: 'My Counseling Plan',
					url: `/students-view/${userType}/counselling`
				},
				{
					label: 'My Summer Programs Apps',
					url: `/students-view/${userType}/summer-programs-apps`
				},
				// {
				// 	label: 'My Seminars & Workshops',
				// 	url: `/students-view/${userType}/seminars-workshops`
				// },
				{
					label: 'My To Do List',
					url: `/students-view/${userType}/todo-list`
				},
				{
					label: 'My Drive',
					url: `/students-view/${userType}/mydrive`
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: `/students-view/${userType}/student-editing-requests`
				},
				{
					label: 'Book Meetings',
					url: `/students-view/${userType}/student-book-meetings`
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: `/students-view/${userType}/colleges` },
				{ label: 'Summer Program Search', url: `/students-view/${userType}/summerprograms` },
				{ label: 'Summer Program Info Doc', url: '/summerprograminfo' },
				{ label: 'Competitions', url: `/students-view/${userType}/competitions` }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: `/students-view/${userType}/calendar` },
				{ label: 'Practice Tests', url: `/students-view/${userType}/tests` },
				{ label: 'Videos', url: `/students-view/${userType}/videos` },
				{ label: 'FAQs', url: `/students-view/${userType}/faqs` },
				{ label: 'Password', url: `/students-view/${userType}/password` }
			]
		}
	]
	// new students gold
	const studentsSenior = [
		{
			label: 'My Info',
			links: [
				{
					label: 'My Meetings & Workshops',
					url: `/students-view/${userType}/meetings`
				},
				{
					label: 'My To Do List',
					url: `/students-view/${userType}/todo-list`
				},
				{
					label: 'My Drive',
					url: `/students-view/${userType}/mydrive`
				},
				{
					label: 'My Summer Programs Apps',
					url: `/students-view/${userType}/summer-programs-apps`
				},
				{
					label: 'My College Essays',
					url: `/students-view/${userType}/college-apps-essays`
				},
				// {
				// 	label: 'My Seminars & Workshops',
				// 	url: `/students-view/${userType}/seminars-workshops`
				// },
				{
					label: 'My College App Checks',
					url: `/students-view/${userType}/college-journey`
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: `/students-view/${userType}/student-editing-requests`
				},
				{
					label: 'Request College App Essay Editing',
					url: `/students-view/${userType}/student-college-essay-editing-requests`
				},
				{
					label: 'Request College App Check',
					url: `/students-view/${userType}/student-college-app-check-requests`
				},
				{
					label: 'Booking Meetings',
					url: `/students-view/${userType}/student-book-meetings`
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: `/students-view/${userType}/colleges` },
				{ label: 'College Info Doc', url: '/collegeinfo' },
				{ label: 'Summer Program Search', url: `/students-view/${userType}/summerprograms` },
				{ label: 'Summer Program Info Doc', url: '/summerprograminfo' },
				{ label: 'Competitions', url: `/students-view/${userType}/competitions` }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: `/students-view/${userType}/calendar` },
				{ label: 'Practice Tests', url: `/students-view/${userType}/tests` },
				{ label: 'Videos', url: `/students-view/${userType}/videos` },
				{ label: 'FAQs', url: `/students-view/${userType}/faqs` },
				{ label: 'College App Guides', url: `/students-view/${userType}/apps-guide` },			
				{ label: 'Password', url: `/students-view/${userType}/password` }
			]
		}
	]
	// new students gold
	const studentGold = [
		{
			label: 'My Info',
			links: [
				{
					label: 'My Meetings & Workshops',
					url: `/students-view/${userType}/meetings`
				},
				{
					label: 'My Counseling Plan',
					url: `/students-view/${userType}/counselling`
				},
				{
					label: 'My Summer Programs Apps',
					url: `/students-view/${userType}/summer-programs-apps`
				},
				{
					label: 'My College Apps & Essays',
					url: `/students-view/${userType}/college-apps-essays`
				},
				{
					label: 'My Seminars & Workshops',
					url: `/students-view/${userType}/seminars-workshops`
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: `/students-view/${userType}/student-editing-requests`
				},
				{
					label: 'Request College App Essay Editing',
					url: `/students-view/${userType}/student-college-essay-editing-requests`
				},
				{
					label: 'Request College App Check',
					url: `/students-view/${userType}/student-college-app-check-requests`
				},
				{
					label: 'Booking Meetings',
					url: `/students-view/${userType}/student-book-meetings`
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: `/students-view/${userType}/colleges` },
				{ label: 'Summer Program Search', url: `/students-view/${userType}/summerprograms` },
				{ label: 'Competitions', url: `/students-view/${userType}/competitions` }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: `/students-view/${userType}/calendar` },
				{ label: 'Practice Tests', url: `/students-view/${userType}/tests` },
				{ label: 'Videos', url: `/students-view/${userType}/videos` },
				{ label: 'FAQs', url: `/students-view/${userType}/faqs` },
				{ label: 'College App Guides', url: '/apps-guide' },
				{ label: 'Password', url: `/students-view/${userType}/password` }
			]
		}
	]
	// new students platinum
	const studentPlatinum = [
		{
			label: 'My Info',
			links: [
				{
					label: 'My Meetings & Workshops',
					url: `/students-view/${userType}/meetings`
				},
				{
					label: 'My Counseling Plan',
					url: `/students-view/${userType}/counselling`
				},
				{
					label: 'My Summer Programs Apps',
					url: `/students-view/${userType}/summer-programs-apps`
				},
				{
					label: 'My College Apps & Essays',
					url: `/students-view/${userType}/college-apps-essays`
				},
				{
					label: 'My Seminars & Workshops',
					url: `/students-view/${userType}/seminars-workshops`
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: `/students-view/${userType}/student-editing-requests`
				},
				{
					label: 'Request College App Essay Editing',
					url: `/students-view/${userType}/student-college-essay-editing-requests`
				},
				{
					label: 'Request College App Check',
					url: `/students-view/${userType}/student-college-app-check-requests`
				},
				{
					label: 'Booking Meetings',
					url: `/students-view/${userType}/student-book-meetings`
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: `/students-view/${userType}/colleges` },
				{ label: 'Summer Program Search', url: `/students-view/${userType}/summerprograms` },
				{ label: 'Competitions', url: `/students-view/${userType}/competitions` }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: `/students-view/${userType}/calendar` },
				{ label: 'Practice Tests', url: `/students-view/${userType}/tests` },
				{ label: 'Videos', url: `/students-view/${userType}/videos` },
				{ label: 'FAQs', url: `/students-view/${userType}/faqs` },
				{ label: 'College App Guides', url: '/apps-guide' },
				{ label: 'Password', url: `/students-view/${userType}/password` }
			]
		}
	]

	const user = useUser()

	if (!user) return null

	let navigationLinks = studentLinks

	if (userTypeState === 'New Standard Application Program')
		navigationLinks = studentGold
	else if (userTypeState === 'New Premium Application Program')
		navigationLinks = studentPlatinum
	else if (userTypeState === 'New Academic Counseling Program')
		navigationLinks = studentsAcademic
	else if (userTypeState === 'Senior Cohort')
		navigationLinks = studentsSenior

	return <nav className="flex justify-between items-center py-2 space-x-2  font-primary border-b-[1px] border-card px-[10px]">
		<Link to={`/students-view/${userType}`} className="block">
			<img
				src="/images/banner.png"
				className="h-[75px] pointer-events-none"
				alt="Summit Consulting Logo"
			/>
		</Link>

		{<section className="flex space-x-7">
			{navigationLinks.map((item, index) => {
				if ('url' in item) {
					return (
						<section key={index}>
							<Link
								to={item?.url as string}
								className="text-blue text-[1.2rem] font-bold"
							>
								{item.label}
							</Link>
						</section>
					)
				}
				return <DropDown name={item.label} options={item.links} key={index} />
			})}
			<select value={userTypeState} onChange={(e) => {
				const { value } = e.target

				if (!value) return

				if (value === 'Gold' || value === 'Platinum' || value === 'Academic' || value === 'Senior') {
					setUserTypeState(value)
					navigate(`/students-view/${value}`)
				}
			}}>
				<option value="">student type</option>
				<option value="Gold">gold</option>
				<option value="Platinum">platinum</option>
				<option value="Academic">academic</option>
				<option value="Senior">academic</option>
			</select>
		</section>
		}

		<section className="flex space-x-2 items-center">
			<p>
				Welcome back,{' '}
				<span className={classNames(user.isAdmin ? 'text-[#bb0a1e]' : '', 'font-bold')}>{user.name.split(' ').at(0)}</span>
			</p>

			{user.isAdmin && <Link to={'/users'} className="bg-primary  px-6 py-2 rounded-md">Switch to admin view</Link>}

			<form action="/logout" method="post">
				<button
					className="bg-blue text-white px-6 py-2 rounded-md"
					type="submit"
				>
					Logout
				</button>
			</form>
		</section>
	</nav >
}
