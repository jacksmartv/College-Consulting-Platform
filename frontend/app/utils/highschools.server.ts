import { API_URL } from '.'
import { HighSchool } from '~/types/highschool'

export async function getHighschools(): Promise<HighSchool[]> {
	const hsRq = await fetch(`${API_URL}/high_schools`)
	return (await hsRq.json()).data
}

export async function getHighschool(id: string): Promise<HighSchool> {
	const hsReq = await fetch(`${API_URL}/high_schools/${id}`)
	return (await hsReq.json()).data
}
