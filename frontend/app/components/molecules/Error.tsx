import React, { Fragment } from 'react'
import { Link } from '@remix-run/react'
import { Document } from '../../root'

export default function Error({
	code,
	message,
	children
}: {
	code?: number
	message: string
	children?: React.ReactNode
}) {
	return (
		<Document title={`${code}`}>
			<section className="flex justify-center items-center flex-col text-center h-screen w-screen font-primary">
				<img
					src="/images/banner.png"
					alt="logo"
					className="h-[150px] pointer-events-none"
				/>
				{children || (
					<Fragment>
						{code && <h1 className="text-blue text-[2em] font-[700]">{code}.</h1>}
						{code ? <p className="text-[2em] text-blue py-4">{message}</p> : <p>{message}</p>}
						<Link to={'/'} className="text-blue font-bold text-xl py-5">
							Back home
						</Link>
					</Fragment>
				)}
			</section>
		</Document>
	)
}

export const NotFound = () => {
	return <Error code={404} message="We couldn't find the page you were looking for." />
}

export const UnAuthorized = ({ message }: { message?: string }) => {
	return (
		<Error
			message={message ?? 'Unauthorized. If you think this is a mistake, contact an administrator.'}
		/>
	)
}
