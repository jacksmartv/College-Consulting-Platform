import { V2_MetaFunction } from '@remix-run/node'
import { useLoaderData } from '@remix-run/react'
import { json } from '@remix-run/server-runtime'
import type { LoaderArgs } from '@remix-run/server-runtime'
import BackButton from '~/components/atoms/BackButton'
import { NotFound } from '~/components/molecules/Error'
import { Video } from '~/types/video'
import { requireUserToken } from '~/utils/session.server'
import { getVideo } from '~/utils/videos.server'

export async function loader({ params, request }: LoaderArgs) {
	await requireUserToken(request)

	const { id } = params

	if (!id) return json({ video: null }, { status: 404 })

	const video = await getVideo({ id })

	return json<{ video: Video }>({ video })
}

export const meta: V2_MetaFunction = ({ data }) => {
	return [
		{
			title: data.video?.name || 'Video'
		},
		{
			property: 'og:title',
			content: data.video?.name || 'Video'
		},
		{
			name: 'description',
			content: data.video?.description || 'Video'
		}
	]
}

export default function VideoPage() {
	const { video } = useLoaderData<typeof loader>()

	if (!video?.name)
		return <NotFound />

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
			</div>
		</section>
	)
}
