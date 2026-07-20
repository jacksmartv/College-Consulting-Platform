import { json } from '@remix-run/server-runtime'
import { API_URL } from '.'
import { gold, newGold, newPlat, newRegular, plat, regular, senior, silver } from '~/utils/filedMapping'

export function getPortfolioByProgram(program: string) {
	switch (program) {
	case plat:
	case newPlat:
		return '100000001'
	case gold:
	case newGold:
		return '100000002'
	case silver:
		return '100000005'
	case regular:
	case newRegular:
		return '100000003'
	case senior:
		return '100000004'
	default:
		return '100000003'
	}
}

export function getProgramByPortfolio(portfolio: string) {
	switch (portfolio) {
	case '100000001':
		return newPlat
	case '100000002':
		return newGold
	case '100000003':
		return newRegular
	case '100000004':
		return senior
	default:
		return newRegular
	}
}

export async function getVideos({ portfolio, request }: { portfolio: string, request: Request }) {
	try {
		const page = new URL(request.url).searchParams.get('page') || 1
		const resp = await fetch(`${API_URL}/videos/portfolio/${portfolio}?page=${page}`)
		const videos = await resp.json()

		return { videos: videos?.data }
	} catch (error) {
		if (error instanceof Error) console.error(error.message)

		return { videos: [], user: null }
	}
}

export async function getVideo({ id }: { id: string }) {
	try {
		const resp = await fetch(`${API_URL}/videos/${id}`)

		if (!resp.ok)
			return json({}, { status: 404 })

		const video = await resp.json()

		return video?.data
	} catch (error) {
		if (error instanceof Error) console.error(error.message)

		return null
	}
}
