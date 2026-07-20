import type { V2_MetaFunction } from '@remix-run/node'
import { Outlet } from '@remix-run/react'
import { SummerProgram } from '~/types/summerPrograms'

export const meta: V2_MetaFunction = () => {
	return [
		{ title: 'Summer Program Search' },
		{

			property: 'og:title',
			content: 'Summer Program Search'
		},
		{
			property: 'description',
			content: 'Summit Consulting'
		}
	]
}

export type LoaderData = {
	summerProgramms: SummerProgram[]
}

export type ActionData = {
	updated?: boolean
	created?: boolean
	deleted?: boolean
	error?: string
}

export default function Summerprograms() {
	return (
		<section>
			<Outlet />
		</section>
	)
}
