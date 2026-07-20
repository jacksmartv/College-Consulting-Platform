import { API_URL } from '.'
import { Competition } from '~/types/competition'

export async function getCompetitons(_request: Request): Promise<Competition[]> {
	const resp = await fetch(`${API_URL}/competitions`)

	const respResult = await resp.json()
	return respResult.data
}

export async function getCompetition(competitionId: string): Promise<Competition> {
	const resp = await fetch(`${API_URL}/competitions/${competitionId}`)
	const respResult = await resp.json()
	return respResult.data
}
