import http from 'node:http'
import https from 'node:https'
import { Fragment, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
	Form,
	useActionData,
	useLocation,
	useNavigation
} from '@remix-run/react'
import { ActionFunction, LoaderFunction, V2_MetaFunction } from '@remix-run/node'
import { API_URL } from '~/utils'
import { getUser, requireUserToken } from '~/utils/session.server'
import { useUser } from '~/utils/useRootData'

const httpAgent = new http.Agent({ keepAlive: true })
const httpsAgent = new https.Agent({ keepAlive: true })
const agentSelector = function (_parsedURL: any) {
	if (_parsedURL.protocol == 'http:')
		return httpAgent
	else
		return httpsAgent
}
export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'Change Password'
		},
		{
			property: 'og:title',
			content: 'Change Password'
		},
		{
			name: 'description',
			content: 'Summit Consulting portal'
		}
	]
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return {}
}

type ActionData = {
	formError?: string
	fields?: {
		cpassword?: string
		password?: string
	}
	fieldErrors?: {
		cpassword?: string
		password?: string
	}
	success?: boolean
}

export const action: ActionFunction = async ({ request }): Promise<ActionData> => {
	const user = await getUser(request)

	const formData = await request.formData()

	const password = formData.get('password')
	const cPassword = formData.get('cpassword')

	if (!password || !cPassword) {
		return {
			formError: 'Please fill in all fields'
		}
	}

	if (password !== cPassword) {
		return {
			formError: 'Passwords do not match'
		}
	}

	// eslint-disable-next-line no-useless-escape
	const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{6,})/

	if (!regex.test(password.toString())) {
		return {
			formError:
				'Password must contain at least one letter, one number and one special character(@,#,*,^,&,etc)'
		}
	}

	const resp = await fetch(`${API_URL}/users/${user?._id.$oid}`, {
		agent: agentSelector,
		method: 'PUT',
		body: JSON.stringify({
			...user,
			password
		}),
		headers: {
			'Content-Type': 'application/json'
		}
	})

	if (resp.status !== 200) {
		return {
			formError: 'There was an error updating your password'
		}
	}

	return {
		success: true
	}
}

export default function Password() {
	const user = useUser()
	const actionData = useActionData<ActionData | undefined>()
	const transition = useNavigation()

	const location = useLocation()

	useEffect(() => {
		if (actionData?.formError)
			toast.error(actionData.formError)

		if (actionData?.success)
			toast.success('Password updated!')
	}, [actionData])

	return (
		<Fragment>
			<section className="flex justify-center flex-col font-primary  items-center mt-28">
				<h1 className="font-bold py-4 text-blue text-3xl">Change Password</h1>
				<Form replace className="w-[20rem]" method="POST" key={location.key}>
					<div>
						<p className="py-2 text-center text-blue">Rules</p>
						<ul className="list-decimal py-4">
							<li>Password should be at least 6 characters</li>
							<li>
								Password must contain at least one letter, one number and one
								special character
							</li>
						</ul>
					</div>

					<div>
						<label htmlFor="userEmail" className="block">
							Email
						</label>
						<input
							id="userEmail"
							type="email"
							name="email"
							className="w-full rounded-sm"
							defaultValue={user?.email}
							disabled={true}
						/>
					</div>

					<div className="my-4">
						<label htmlFor="password" className="block">
							Password
						</label>
						<input
							id="password"
							type="password"
							name="password"
							required
							className="w-full rounded-sm"
						/>
					</div>
					<div>
						<label htmlFor="cPassword" className="block">
							Confirm Password
						</label>
						<input
							id="cPassword"
							type="password"
							name="cpassword"
							required
							className="w-full rounded-sm"
						/>
					</div>

					<input
						type="submit"
						value={
							transition.state === 'submitting'
								? 'Changing Password'
								: 'Change Password'
						}
						className="bg-blue w-full cursor-pointer rounded text-white py-4 my-5"
					/>
				</Form>
			</section>
		</Fragment>
	)
}
