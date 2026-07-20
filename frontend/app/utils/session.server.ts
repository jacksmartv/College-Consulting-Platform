import { createCookieSessionStorage, redirect } from '@remix-run/node'
import { getDefaultOptions } from './http.server'
import { User } from '~/types/user'
import { API_URL } from '~/utils'

const sessionSecret = 'lksadksadlk'

if (!sessionSecret)
	throw new Error('SESSION_SECRET must be set')

const storage = createCookieSessionStorage({
	cookie: {
		name: '__session',
		secure: process.env.NODE_ENV === 'production',
		secrets: [sessionSecret],
		sameSite: 'lax',
		path: '/',
		maxAge: 60 * 60 * 24 * 7,
		httpOnly: true
	}
})

export async function createUserSession(token: string, redirectTo: string, isAdmin: boolean) {
	const session = await storage.getSession()
	session.set('token', token)

	if (redirectTo === '/' && isAdmin)
		redirectTo = '/users'

	return redirect(redirectTo, {
		headers: {
			'Set-Cookie': await storage.commitSession(session)
		}
	})
}

export function getUserSession(request: Request) {
	return storage.getSession(request.headers.get('Cookie'))
}

export async function getUserToken(request: Request) {
	const session = await getUserSession(request)
	const token = session.get('token')
	if (!token || typeof token !== 'string') return null
	return token
}

export async function getUser(request: Request) {
	const options = await getDefaultOptions(request)

	const response = await fetch(`${API_URL}/users/me`, options)

	if (response.status !== 200)
		throw logout(request)

	const user = await response.json()
	return user?.data as User
}

export async function logout(request: Request) {
	const session = await storage.getSession(request.headers.get('Cookie'))

	return redirect('/login', {
		headers: {
			'Set-Cookie': await storage.destroySession(session)
		}
	})
}

export async function requireUserToken(request: Request) {
	const redirectTo = new URL(request.url).pathname
	const session = await getUserSession(request)
	const token = session.get('token')

	if (!token || typeof token !== 'string') {
		const searchParams = new URLSearchParams([['redirectTo', redirectTo]])
		throw redirect(`/login?${searchParams}`)
	}

	return token
}
