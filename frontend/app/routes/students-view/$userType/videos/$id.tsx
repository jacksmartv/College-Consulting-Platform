import { useLoaderData, useParams } from '@remix-run/react'
import { json } from '@remix-run/server-runtime'
import type { LoaderArgs } from '@remix-run/node'
import BackButton from '~/components/atoms/BackButton'
import Error, { NotFound } from '~/components/molecules/Error'
import { Video } from '~/types/video'
// import { programsShortHand } from '~/utils/filedMapping'
import { useUser } from '~/utils/useRootData'
import { getVideo } from '~/utils/videos.server'

export async function loader({ params }: LoaderArgs) {
	const { id } = params

	const video = await getVideo({ id: id as string })

	return json<{
		video: Video
	}>({ video })
}

export default function VideoPage() {
	const { video } = useLoaderData<typeof loader>()
	const user = useUser()
	const { userType } = useParams()

	// userType = programsShortHand[userType as string]

	if (!user?.isAdmin && user?.program !== userType) return <Error code={403} message={'You are not authorized to view this page'} />

	if (!video) return <NotFound />

	const link = video?.embed?.html.split(' ')[1].split('"')[1]

	const output = `<iframe src="${link}" width="1000" height="700" allowfullscreen allow="autoplay; encrypted-media" frameborder="0" style="border: 0;"></iframe>`

	return (
		<section className="py-6 px-5 pb-[3rem] flex flex-row items-start gap-[15rem]">
			<div>
				<BackButton />
			</div>
			<div className="flex items-center justify-center flex-col">
				<div className="bg-white rounded">
					<div dangerouslySetInnerHTML={{ __html: output }} />
				</div>

				<div>
					<label className="block text-sm text-gray-700 py-2 font-bold" htmlFor="Title">Title</label>
					<p className="w-[63rem]">{video.name}</p>
				</div>

				<div>
					<label className="block text-sm text-gray-700 py-2 font-bold" htmlFor="Description">Description</label>
					<p className="w-[63rem]">{video.description}</p>
				</div>

				{/* <div>
                    <label className="block text-sm font-medium text-gray-700 py-2" htmlFor="Thumbnails">Thumbnails</label>
                    <div className="grid grid-cols-4 gap-10" id="Thumbnails">
                        {video.pictures.sizes.map((thumbnail, index) => (
                            <img src={thumbnail.link} key={index} alt={video.name} className="w-[13rem] h-full" />
                        ))}
                    </div>
                </div> */}
			</div>
		</section>
	)
}
