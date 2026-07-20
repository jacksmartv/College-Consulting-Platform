import { Link } from '@remix-run/react'
import DropDown from '../HeadingDropDown'
import { useUser } from '~/utils/useRootData'
import { classNames } from '~/utils/others'
import { getPortfolio } from '~/utils'

export default function Nav() {
	const user = useUser()

	if (!user) return null

	const studentLinks = [
		{ label: 'My Homepage', url: '' },
		{ label: 'Videos', url: `/videos/${getPortfolio(user)}` },
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: '/colleges' },
				{ label: 'Summer Program Search', url: '/summerprograms' },
				{ label: 'Competitions', url: '/competitions' }
			]
		},
		{ label: 'Practice Tests', url: '/tests' },
		{ label: 'FAQs', url: '/faqs' },
		{ label: 'My Password', url: '/password' }
	]

	const adminLinks = [
		{
			label: 'Users',
			links: [
				{ label: 'Users', url: '/users' },
				{ label: 'Global User Links', url: '/user-links' }
			]
		},
		{
			label: 'Requests',
			links: [
				{ label: 'Editing Requests', url: '/editing-requests' }
				// { label: 'Booking Meetings', url: '/book-meetings' }
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: '/colleges' },
				{ label: 'College Info Doc', url: '/collegeinfo' },
				{ label: 'Summer Program Search', url: '/summerprograms' },
				{ label: 'Summer Program Info Doc', url: '/summerprograminfo' },
				{ label: 'Competitions', url: '/competitions' },
				{ label: 'High Schools', url: '/highschools' }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: '/calendar' },
				{ label: 'Files', url: '/files' },
				{ label: 'Videos', url: '/videos/1100811' },
				{ label: 'Practice Tests', url: '/tests' },
				{ label: 'Frequently Asked Questions (FAQs)', url: '/faqs' },
				{ label: 'College App Guides', url: '/apps-guide' },
				{ label: 'Password', url: '/password' }
			]
		}
	]

	// new students academic
	const studentsAcademic = [
		{
			label: 'My Info',
			links: [
				{
					label: 'My Meetings & Workshops',
					url: '/meetings'
				},
				{
					label: 'My Counseling Plan',
					url: '/counseling'
				},
				{
					label: 'My Summer Programs Apps',
					url: '/summer-programs-apps'
				},
				{
					label: 'My To Do List',
					url: '/todo-list'
				},
				{
					label: 'My Drive',
					url: '/mydrive'
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: '/student-editing-requests'
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: '/colleges' },
				// { label: 'College Info Doc', url: '/collegeinfo' },
				{ label: 'Summer Program Search', url: '/summerprograms' },
				{ label: 'Summer Program Info Doc', url: '/summerprograminfo' },
				{ label: 'Competitions', url: '/competitions' }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: '/calendar' },
				{ label: 'Practice Tests', url: '/tests' },
				{ label: 'Videos', url: `/videos/${getPortfolio(user)}` },
				{ label: 'FAQs', url: '/faqs' },
				{ label: 'Password', url: '/password' }
			]
		}
	]

	// new students senior
	const studentsSenior = [
		{
			label: 'My Info',
			links: [
				{
					label: 'My Meetings & Workshops',
					url: '/meetings'
				},
				{
					label: 'My To Do List',
					url: '/todo-list'
				},
				{
					label: 'My Summer Programs Apps',
					url: '/summer-programs-apps'
				},
				{
					label: 'My College Essays',
					url: '/college-apps-essays'
				},
				// {
				// 	label: 'My College Journey',
				// 	url: '/college-journey'
				// },
				{
					label: 'My College App Checks',
					url: '/college-journey'
				},
				{
					label: 'My Drive',
					url: '/mydrive'
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: '/student-editing-requests'
				},
				{
					label: 'Request College App Essay Editing',
					url: '/student-college-essay-editing-requests'
				},
				{
					label: 'Request College App Check',
					url: '/student-college-app-check-requests'
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: '/colleges' },
				{ label: 'College Info Doc', url: '/collegeinfo' },
				{ label: 'Summer Program Search', url: '/summerprograms' },
				{ label: 'Summer Program Info Doc', url: '/summerprograminfo' },
				{ label: 'Competitions', url: '/competitions' }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: '/calendar' },
				{ label: 'Practice Tests', url: '/tests' },
				{ label: 'Videos', url: `/videos/${getPortfolio(user)}` },
				{ label: 'FAQs', url: '/faqs' },
				{ label: 'College App Guides', url: '/apps-guide' },
				{ label: 'Password', url: '/password' }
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
					url: '/meetings'
				},
				{
					label: 'My Counseling Plan',
					url: '/counseling'
				},
				{
					label: 'My Summer Programs Apps',
					url: '/summer-programs-apps'
				},
				{
					label: 'My College Apps & Essays',
					url: '/college-apps-essays'
				},
				{
					label: 'My Seminars & Workshops',
					url: '/seminars-workshops'
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: '/student-editing-requests'
				},
				{
					label: 'Request College App Essay Editing',
					url: '/student-college-essay-editing-requests'
				},
				{
					label: 'Request College App Check',
					url: '/student-college-app-check-requests'
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: '/colleges' },
				{ label: 'Summer Program Search', url: '/summerprograms' },
				{ label: 'Competitions', url: '/competitions' }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: '/calendar' },
				{ label: 'Practice Tests', url: '/tests' },
				{ label: 'Videos', url: `/videos/${getPortfolio(user)}` },
				{ label: 'FAQs', url: '/faqs' },
				{ label: 'College App Guides', url: '/apps-guide' },
				{ label: 'Password', url: '/password' }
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
					url: '/meetings'
				},
				{
					label: 'My Counseling Plan',
					url: '/counseling'
				},
				{
					label: 'My Summer Programs Apps',
					url: '/summer-programs-apps'
				},
				{
					label: 'My College Apps & Essays',
					url: '/college-apps-essays'
				},
				{
					label: 'My Seminars & Workshops',
					url: '/seminars-workshops'
				}
			]
		},
		{
			label: 'Requests',
			links: [
				{
					label: 'Request Summer App Essay Editing',
					url: '/student-editing-requests'
				},
				{
					label: 'Request College App Essay Editing',
					url: '/student-college-essay-editing-requests'
				},
				{
					label: 'Request College App Check',
					url: '/student-college-app-check-requests'
				}
			]
		},
		{
			label: 'Databases',
			links: [
				{ label: 'College Search', url: '/colleges' },
				{ label: 'Summer Program Search', url: '/summerprograms' },
				{ label: 'Competitions', url: '/competitions' }
			]
		},
		{
			label: 'Resources',
			links: [
				{ label: 'Calendars', url: '/calendar' },
				{ label: 'Practice Tests', url: '/tests' },
				{ label: 'Videos', url: `/videos/${getPortfolio(user)}` },
				{ label: 'FAQs', url: '/faqs' },
				{ label: 'College App Guides', url: '/apps-guide' },
				{ label: 'Password', url: '/password' }
			]
		}
	]

	let navigationLinks = studentLinks

	if (user.program === 'New Academic Counseling Program' && !user.isAdmin)
		navigationLinks = studentsAcademic
	else if (user.program === 'New Standard Application Program' && !user.isAdmin)
		navigationLinks = studentGold
	else if (user.program === 'New Premium Application Program' && !user.isAdmin)
		navigationLinks = studentPlatinum
	else if (user.program === 'Senior Cohort' && !user.isAdmin)
		navigationLinks = studentsSenior
	else if (user.isAdmin)
		navigationLinks = adminLinks

	return (
		<nav className="flex justify-between items-center py-2 space-x-2  font-primary border-b-[1px] border-card px-[10px]">
			<Link to={`${user.isAdmin ? '/users' : '/'}`} className="block">
				<img
					src="/images/banner.png"
					className="w-[200px] pointer-events-none aspect-auto"
					alt="Summit Consulting Logo"
				/>
			</Link>

			{<section className="flex space-x-7">
				{navigationLinks.map((item, index) => {
					if ('url' in item) {
						return (
							<section key={index}>
								<Link
									to={item.url as string}
									className="text-blue text-[1.2rem] font-bold"
								>
									{item.label}
								</Link>
							</section>
						)
					}
					return <DropDown name={item.label} options={item.links} key={index} />
				})}
			</section>
			}

			<section className="flex space-x-2 items-center">
				<p>
					Welcome back,{' '}
					<span className={classNames(user.isAdmin ? 'text-[#bb0a1e]' : '', 'font-bold')}>{user.name.split(' ').at(0)}</span>
				</p>

				{/* {user.isAdmin && <Link to={`/students-view/${getShortHandKeyByValue('New Academic counselling Program')}`} className="bg-primary  px-6 py-2 rounded-md">Switch to students view</Link>} */}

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
	)
}
