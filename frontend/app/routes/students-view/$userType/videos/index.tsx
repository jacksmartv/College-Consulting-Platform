import type { LoaderArgs } from '@remix-run/server-runtime'
import type { V2_MetaFunction } from '@remix-run/node'
import { requireUserToken } from '~/utils/session.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Videos'
		},
		{
			property: 'og:title',
			content: 'Videos'
		},
		{
			name: 'description',
			content: 'Videos'
		}
	]
}

export async function loader({ request }: LoaderArgs) {
	await requireUserToken(request)

	// const portfolio = await getPortfolioByProgram(programsShortHand[params?.userType as string])

	// const { videos } = await getVideos({
	//	portfolio,
	//	request
	// })

	// return json<{ videos: VideoPage }>({ videos: [] })
	return []
}

export default function Videos() {
	// const { videos: vidItems } = useLoaderData<typeof loader>()
	// const userType = programsShortHand[useParams().userType as string]
	// const rawUserType = useParams().userType as string
	// const user = useUser()

	// if (!user?.isAdmin && user?.program !== userType)
	//	return <Error code={403} message={'You are not authorized to view this page'} />

	// if (!vidItems.videos)
	//	return <Error code={500} message={'Failed to load videos'} />

	// const [items, setItems] = useState(vidItems)
	// const fetcher = useFetcher()
	// const [currentProgram, setCurrentProgram] = useState(userType)

	// const { videos, portfolio } = items

	// const [scrollPosition, setScrollPosition] = useState(0)
	// const [clientHeight, setClientHeight] = useState(0)
	// const [height, setHeight] = useState(0)

	// const [shouldFetch, setShouldFetch] = useState(true)
	// const [page, setPage] = useState(2)
	// const [maxPages, _setMaxPages] = useState(Number(videos.paging.last.split('=')[1][0]))

	// const divHeight = useCallback(
	//	// eslint-disable-next-line  @typescript-eslint/no-explicit-any
	//	(node: any) => {
	//		if (node !== null)
	//			setHeight(node.getBoundingClientRect().height)
	//	},
	//	[videos?.total]
	// )

	/// / add scroll listeners
	// useEffect(() => {
	//	const scrollListener = () => {
	//		setClientHeight(window.innerHeight)
	//		setScrollPosition(window.scrollY)
	//	}

	//	// Avoid running during SSR
	//	if (typeof window !== 'undefined')
	//		window.addEventListener('scroll', scrollListener)

	//	// Clean up
	//	return () => {
	//		if (typeof window !== 'undefined')
	//			window.removeEventListener('scroll', scrollListener)
	//	}
	// }, [])

	/// / Listen on scrolls. Fire on some self-described breakpoint
	// useEffect(() => {
	//	if (!shouldFetch || !height || maxPages < page || fetcher.state === 'loading') return
	//	if (clientHeight + scrollPosition + 100 < height) return

	//	if (items.videos.paging.next || fetcher.state !== 'submitting')
	//		fetcher.load(`/${rawUserType}/videos?page=${page}`)

	//	setShouldFetch(false)
	// }, [clientHeight, scrollPosition, fetcher])

	// const fmtTime = (t: string) => formatDate(new Date(t.split('T')[0]).toString())

	// function msToTime(s: number) {
	//	const h = Math.floor(s / 3600)
	//	const m = Math.floor(s / 60 - h * 60)
	//	s = Math.floor(s % 60)
	//	const pad = (n: number) => {
	//		if (n === 0)
	//			return '00'

	//		return n < 10 ? `0${n}` : `${n}`
	//	}
	//	const minsec = `${pad(m)}:${pad(s)}`
	//	return h === 0 ? minsec : `${h}:${minsec}`
	// }

	// useEffect(() => {
	//	if (!fetcher.data || fetcher.state === 'loading')
	//		return

	//	if (fetcher.data?.videos) {
	//		const concat = items?.videos?.data.concat(fetcher?.data.videos.videos.data)
	//		const data = concat.filter((v) => concat.find((v2) => v2.name !== v.name))

	//		setItems((prev) => {
	//			return {
	//				...prev,
	//				videos: {
	//					page: prev.videos.page,
	//					paging: prev.videos.paging,
	//					total: prev.videos.total,
	//					data
	//				}
	//			}
	//		})

	//		if (!fetcher.data?.videos.videos.paging.next) return
	//		setPage((page) => page + 1)
	//		setShouldFetch(true)
	//	}
	// }, [fetcher.data])

	// return (
	//	<section className="pb-10 font-primary">

	//		{user?.isAdmin && <div className="flex gap-3 items-center px-20 py-12">
	//			<label>Select user type: </label>
	//			<select value={currentProgram} onChange={
	//				(e) => {
	//					const value = getShortHandKeyByValue(e.target.value)
	//					window.location.replace(`/${value}/videos`)
	//					setCurrentProgram(value)
	//				}
	//			}>
	//				{['New Premium Application Program', 'New Standard Application Program', 'New Academic Counseling Program'].map((program) => (
	//					<option key={program}>{program}</option>
	//				))}
	//			</select>
	//		</div>}

	//		<div className="px-20 pb-8">
	//			<h1 className="font-bold py-2">
	//				{portfolio.name} videos ({items?.videos?.total} videos)
	//			</h1>

	//			<div dangerouslySetInnerHTML={{ __html: `${portfolio.description}` }} />
	//		</div>
	//		<div className="flex justify-center item-center h-full w-full">
	//			<div
	//				className="grid grid-cols-3 gap-10 h-full w-3/4 justify-center"
	//				ref={divHeight}
	//			>
	//				{!items?.videos && (
	//					<NotFound />
	//				)}
	//				{items?.videos?.data.map((item, index) => {
	//					return (
	//						<Fragment key={index}>
	//							<Link
	//								to={`/videos/${item.uri.split('/')[2]}`}
	//								className="bg-card shadow-md rounded-sm"
	//							>
	//								<img
	//									className="cursor-pointer w-full"
	//									src={item.pictures.sizes[2].link_with_play_button}
	//									alt={`${index}-video`}
	//								/>

	//								<div className="p-2">
	//									<p className="py-2">{msToTime(item.duration)}</p>
	//									<h2 className="text-blue font-bold">{item.name}</h2>
	//									<p className="pt-1 italic">
	//										last updated: {fmtTime(item.modified_time)}
	//									</p>
	//								</div>
	//							</Link>
	//						</Fragment>
	//					)
	//				})}
	//			</div>
	//		</div>
	//		<p className="text-center font-bold italic font-primary py-10 text-blue">
	//			{fetcher.state === 'loading' && 'loading more...'}
	//		</p>
	//	</section>
	// )
	return <p>work in progres</p>
}
