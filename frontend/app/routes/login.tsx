import { useEffect } from 'react'
import toast from 'react-hot-toast'
import {
	Form,
	useActionData,
	useLocation,
	useNavigation,
	useSearchParams
} from '@remix-run/react'
import { ActionFunction, V2_MetaFunction } from '@remix-run/node'
import Button from '~/components/molecules/form/Button'
import TextInput from '~/components/molecules/form/TextInput'
import { API_URL } from '~/utils'
import { getDefaultOptions } from '~/utils/http.server'
import { createUserSession } from '~/utils/session.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'login'
		},
		{
			property: 'description',
			content: 'login page '
		}
	]
}

type ActionData = {
	formError?: string
	fieldErrors?: {
		email: string | undefined
		password: string | undefined
	}
	fields?: {
		email: string
		password: string
	}
	loginSuccess?: boolean
}

export const action: ActionFunction = async ({ request }): Promise<Response | ActionData> => {
	const form = await request.formData()

	const { email, password, redirectTo } = Object.fromEntries(form)

	if (
		typeof email !== 'string' ||
		typeof password !== 'string' ||
		typeof redirectTo !== 'string'
	)
		return { formError: 'Form submitted incorrectly' }

	const fields = { email, password }

	const headers = await getDefaultOptions(request)

	const response = await fetch(`${API_URL}/users/login`, {
		method: 'POST',
		body: JSON.stringify({ email, password }),
		headers: headers.headers
	})

	if (response.status === 200) {
		// eslint-disable-next-line camelcase
		const { token, is_admin } = (await response.json()).data
		return createUserSession(token, redirectTo, is_admin)
	}

	const resp = await response.json()

	return { fields, formError: resp.message }
}

export default function Login() {
	const actionData = useActionData<ActionData | undefined>()
	const [searchParams] = useSearchParams()
	const transition = useNavigation()
	const location = useLocation()

	useEffect(() => {
		if (actionData?.loginSuccess)
			toast.success('Login Successful')

		if (actionData?.formError)
			toast.error(actionData.formError)

		if (actionData?.fieldErrors?.email)
			toast.error(actionData.fieldErrors.email)

		if (actionData?.fieldErrors?.password)
			toast.error(actionData.fieldErrors.password)
	}, [actionData])

	return (
		<section
			className="flex flex-col justify-center items-center
        font-primary h-screen w-screen bg-white"
		>
			<img src="/images/banner.png" alt="logo" className="h-[100px] pointer-events-none" />
			<Form
				method="post"
				aria-describedby={actionData?.formError ? 'text-primary' : undefined}
				key={location.key}
			>
				<h1 className="text-blue font-[900] py-6 text-[2rem] text-center">Login</h1>

				<fieldset
					disabled={transition.state === 'submitting'}
					className="flex flex-col justify-center items-center w-[25rem]"
				>
					<input
						type="hidden"
						name="redirectTo"
						value={searchParams.get('redirectTo') ?? '/'}
					/>

					<div className="flex flex-col gap-4 w-full">
						<TextInput name="email" placeholder="email" required={true} />

						<TextInput
							name="password"
							placeholder="password"
							required={true}
							type="password"
						/>
					</div>

					<Button
						label={transition.state === 'submitting' ? 'Logging in' : 'Login'}
						type="submit"
						className="w-full px-2 py-3"
					/>
				</fieldset>
			</Form>
		</section>
	)
}
