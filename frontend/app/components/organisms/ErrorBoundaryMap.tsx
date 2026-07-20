import { isRouteErrorResponse } from '@remix-run/react'
import ErrorWrapper from '../molecules/Error'

export default function ErrorBoundaryMap({ error }: { error: unknown }) {
	if (isRouteErrorResponse(error))
		return <ErrorWrapper code={error.status} message={error.data} />
	else if (error instanceof Error)
		return <ErrorWrapper code={401} message={error.message} />
	else
		return <ErrorWrapper code={500} message="Internal server error" />
}
