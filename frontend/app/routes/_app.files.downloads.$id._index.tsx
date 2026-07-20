import { LoaderFunction } from '@remix-run/node'
import { API_URL } from '~/utils/constants'

export const loader: LoaderFunction = async ({ params }) => {
	const data = await fetch(`${API_URL}/files/download/${params.id}`)
	return data
}
