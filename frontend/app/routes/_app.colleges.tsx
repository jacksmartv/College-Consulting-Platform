import { useEffect } from 'react'
import toast from 'react-hot-toast'
import {
	Outlet,
	useActionData
} from '@remix-run/react'
import { V2_MetaFunction } from '@remix-run/node'
import { College } from '~/types/college'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'College Search'
		}
	]
}

export type LoaderData = {
	colleges: College[]
}

export type ActionData = {
	formError?: string
	fieldErrors?: {
		name?: string
	}
	deleteSuccess?: boolean
	createSuccess?: boolean
	updateSuccess?: boolean
}

export default function colleges() {
	const actionData = useActionData<ActionData>()

	useEffect(() => {
		if (actionData?.createSuccess)
			toast.success('College created successfully')
		else if (actionData?.updateSuccess)
			toast.success('College updated successfully')
		else if (actionData?.deleteSuccess)
			toast.success('College deleted successfully')
		else if (actionData?.formError)
			toast.error(actionData.formError)
		else if (actionData?.fieldErrors)
			toast.error('Please check the form for errors')
	}, [actionData])

	return (
		<section>
			<Outlet />
		</section>
	)
}
