import { API_URL } from '.'
import { Faq } from '~/types'

export async function getFaqs() {
	const data = await fetch(`${API_URL}/faqs`)
	const response = await data.json()
	return response?.data
}

export async function getFaq(params: { id: string }) {
	const data = await fetch(`${API_URL}/faqs/${params.id}`)
	const response = await data.json()
	return response?.data as Faq
}
