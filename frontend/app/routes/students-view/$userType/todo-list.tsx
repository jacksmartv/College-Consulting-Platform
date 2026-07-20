import type { LoaderFunction } from '@remix-run/server-runtime'
import { Fragment } from 'react'
import type { MetaFunction } from '@remix-run/node'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'
import { requireUserToken } from '~/utils/session.server'
import TodoList from '~/components/organisms/StudentTodoList'

export const meta: MetaFunction = () => {
	return {
		title: 'Student Todo List',
		description: 'Student Todo List'
	}
}

export const loader: LoaderFunction = async ({ request }) => {
	await requireUserToken(request)
	return null
}

export default function Page() {
	return <Fragment>
		<StudentsViewNav />
		<TodoList />
	</Fragment>
}
