import { useMatchLoaderData } from './provider'
import type { LoaderData } from '~/root'
import { handle } from '~/root'
import { User } from '~/types/user'

export const useRootData = () => useMatchLoaderData<LoaderData>(handle.id)

export function useUser(): User | null {
	const { user } = useRootData()

	if (!user)
		return null

	return user
}
