import { API_URL } from '.'
import { College } from '~/types/college'

export async function getColleges(_request: Request): Promise<College[]> {
	const response = await fetch(`${API_URL}/colleges`)
	const respData = await response.json()
	return respData.data
}

export async function getCollege(collegeId: string): Promise<College> {
	const response = await fetch(`${API_URL}/colleges/${collegeId}`)
	const respData = await response.json()
	return respData.data
}
