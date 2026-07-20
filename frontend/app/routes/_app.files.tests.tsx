import { ActionFunction, json, redirect } from '@remix-run/server-runtime'
import type {
	ActionArgs
} from '@remix-run/node'
import * as Z from 'zod'
import { API_URL } from '~/utils/constants'
import { validateAction } from '~/utils/validation'

const schema = Z.object({
	_action: Z.string(),
	path: Z.string().optional(),
	name: Z.string().optional(),
	id: Z.string().optional()
})

type ActionInput = Z.TypeOf<typeof schema>

export const action: ActionFunction = async ({ request }: ActionArgs) => {
	const { formData, errors } = await validateAction<ActionInput>({ request, schema })

	if (errors)
		return json({ ...errors })

	if (formData._action === 'newFolder') {
		await fetch(`${API_URL}/practiceTests/createFolder`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ name: formData.name, path: formData.path })
		})
		return redirect('/tests')
	} else if (formData._action === 'delete') {
		const resp = await fetch(`${API_URL}/practiceTests/${formData.id}`, {
			method: 'DELETE'
		})

		if (resp.ok)
			return redirect('/tests')

		return redirect('/tests')
	}
}
