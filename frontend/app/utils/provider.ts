import { useMatches } from '@remix-run/react'

export function useMatchLoaderData<LoaderData>(handleId: string) {
	const matches = useMatches()
	return matches.find(({ handle }) => handle?.id === handleId)?.data as LoaderData
}
