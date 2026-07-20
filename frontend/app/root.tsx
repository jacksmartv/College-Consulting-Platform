import NProgress from 'nprogress'
import nProgressStyles from 'nprogress/nprogress.css'
import { ReactNode, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import {
	Links,
	LiveReload,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
	isRouteErrorResponse,
	useNavigation,
	useRouteError
} from '@remix-run/react'

import { LoaderFunction, redirect, json } from '@remix-run/node'
import Error, { NotFound, UnAuthorized } from './components/molecules/Error'
import { API_URL } from './utils'
import { getDefaultOptions } from './utils/http.server'
import styles from '~/tailwind.css'
import { User } from '~/types/user'

export function links() {
	return [
		{ rel: 'stylesheet', href: styles },
		{
			rel: 'apple-touch-icon',
			sizes: '180x180',
			href: '/favicons/apple-touch-icon.png'
		},
		{
			rel: 'icon',
			type: 'image/png',
			sizes: '32x32',
			href: '/favicons/favicon-32x32.png'
		},
		{
			rel: 'icon',
			type: 'image/png',
			sizes: '16x16',
			href: '/favicons/favicon-16x16.png'
		},
		{
			as: 'font',
			href: '/fonts/Inter-Black.ttf',
			type: 'font/ttf',
			crossOrigin: 'anonymous'
		},
		{
			as: 'font',
			href: '/fonts/Inter-Bold.ttf',
			type: 'font/ttf',
			crossOrigin: 'anonymous'
		},
		{
			as: 'font',
			href: '/fonts/Inter-ExtraBold.ttf',
			type: 'font/ttf',
			crossOrigin: 'anonymous'
		},
		{
			as: 'font',
			href: '/fonts/Inter-ExtraLight.ttf',
			type: 'font/ttf',
			crossOrigin: 'anonymous'
		},

		{
			as: 'font',
			href: '/fonts/Inter-Light.ttf',
			type: 'font/ttf'
		},
		{
			as: 'font',
			href: '/fonts/Inter-Medium.ttf',
			type: 'font/ttf'
		},

		{
			as: 'font',
			href: '/fonts/Inter-Regular.ttf',
			type: 'font/ttf'
		},
		{
			as: 'font',
			href: '/fonts/Inter-SemiBold.ttf',
			type: 'font/ttf'
		},
		{
			as: 'font',
			href: '/fonts/Inter-Thin.ttf',
			type: 'font/ttf'
		},
		{
			rel: 'stylesheet',
			href: nProgressStyles
		},
		{ rel: 'manifest', href: '/site.webmanifest' }
	]
}

export const handle = {
	id: 'root'
}

export type LoaderData = {
	user: User | null
}

export const loader: LoaderFunction = async ({ request }) => {
	const url = new URL(request.url)

	if (url.pathname.split('/')[1] === 'embed') {
		return json({
			user: null
		})
	}

	if (url.pathname !== '/login') {
		const options = await getDefaultOptions(request)

		const response = await fetch(`${API_URL}/users/me`, options)

		const userResp = await response.json()
		const user: User = userResp?.data

		if (!user)
			return redirect('/login')

		if (url.pathname === '/' && user && user.isAdmin)
			return redirect('/users')
		else
			return json({ user })
	}

	return json({ user: null })
}

export default function App() {
	return (
		<Document>
			<Outlet />
			<Toaster position="top-center" />
		</Document>
	)
}

export function ErrorBoundary() {
	const error = useRouteError()
	let errror_status = 500

	if (isRouteErrorResponse(error)) {
		errror_status = error.status
		return (
			<Error message={error.data.message} code={500}>
				<h1>There was an error</h1>
				<p>{error.error?.message}</p>
				<hr />
				<p className="font-primary">
					Hey, please contact{' '}
					<a href="mailto:support@example.com" className="text-link">
						developer
					</a>{' '}
					to fix this{' '}
				</p>
			</Error>
		)
	}

	const errorMessage = 'Unknown error, it\'s probably our fault, sorry about that.'

	switch (errror_status) {
	case 401:
		return <UnAuthorized />
	case 404:
		return <NotFound />
	default:
		return <Error code={errror_status} message={errorMessage} />
	}
}

export function Document({ children, title }: { children: ReactNode; title?: string }) {
	const transition = useNavigation()

	useEffect(() => {
		if (transition.state === 'idle') NProgress.done()
		else NProgress.configure({ showSpinner: false }).start()
	}, [transition.state])

	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
				<Meta />
				{title ? <title>{title}</title> : null}
				<Links />
			</head>
			<body>
				{children}
				<ScrollRestoration />
				<Scripts />
				{process.env.NODE_ENV === 'development' && <LiveReload />}
			</body>
		</html>
	)
}
