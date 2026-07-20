import { useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { Form, Link, useActionData, useLoaderData, useNavigation, useRouteError, useSubmit } from '@remix-run/react'
import { ActionFunction, LoaderArgs, V2_MetaFunction, redirect } from '@remix-run/node'
import TextArea from '~/components/molecules/form/TextArea'
import { API_URL } from '~/utils'
import { formatDate } from '~/utils/date'
import { getFaq } from '~/utils/faq.server'
import { getDefaultOptions } from '~/utils/http.server'
import { useUser } from '~/utils/useRootData'
import { requireUserToken } from '~/utils/session.server'
import ErrorBoundaryMap from '~/components/organisms/ErrorBoundaryMap'
import { NotFound } from '~/components/molecules/Error'

export const meta: V2_MetaFunction = ({ data }) => ([
	{
		title: data?.topic
	}
])

export async function loader({ params, request }: LoaderArgs) {
	await requireUserToken(request)

	const faq = await getFaq({
		id: params.id as string
	})

	return faq
}

type actionDataType = {
	formErrors?: string
	formSuccess?: boolean
}

export const action: ActionFunction = async ({ request, params }) => {
	const formData = await request.formData()
	const action = formData.get('_action')

	if (action === 'delete') {
		const delete_request = await fetch(`${API_URL}/faqs/${params.id}`, {
			method: 'DELETE'
		})

		if (delete_request.status !== 200) {
			return {
				formErrors: 'Failed to delete faq'
			}
		}

		throw redirect('/faqs')
	} else if (action === 'update') {
		const topic = formData.get('topic')
		const question = formData.get('question')
		const answer = formData.get('answer')

		const options = await getDefaultOptions(request)

		const response = await fetch(`${API_URL}/faqs/${params.id}`, {
			method: 'PUT',
			headers: options.headers,
			body: JSON.stringify({
				topic,
				question,
				answer
			})
		})

		if (response.status !== 200) {
			return {
				formErrors: 'Failed to update faq'
			}
		}

		return {
			formSuccess: true
		}
	}
}

export default function FaqDetail() {
	const faq = useLoaderData<typeof loader>()
	const actionData = useActionData<actionDataType | undefined>()
	const transition = useNavigation()
	const submit = useSubmit()

	useEffect(() => {
		if (actionData?.formSuccess) {
			console.log(transition.state)
			toast.success('Faq updated successfully')
		} else if (actionData?.formErrors && transition.state === 'submitting') { toast.error('Failed to update faq') }
	}, [actionData])

	const user = useUser()

	const textAreaRef = useRef<HTMLTextAreaElement>(null)

	useEffect(() => {
		if (textAreaRef.current) {
			const target = textAreaRef.current
			target.style.height = `${target.scrollHeight}px`
		}
	}, [textAreaRef])

	if (!faq) return <NotFound />

	return user?.isAdmin
		? <section>
			<Form method="POST" className="font-primary py-10 w-full px-28">
				<Link to="/faqs" className="py-3 font-bold text-white bg-blue px-4">
					Back
				</Link>

				<div className="py-4">
					<label htmlFor="topic" className="block font-bold py-2">
						Topic
					</label>
					<input
						type="text"
						name="topic"
						id="topic"
						defaultValue={faq.topic}
						className="w-full"
					/>
				</div>

				<div className="py-4">
					<label htmlFor="question" className="block font-bold py-2">
						Question
					</label>
					<TextArea
						name="question"
						id="question"
						placeholder="question here"
						defaultValue={faq.question}
						className="w-full"
					/>
				</div>

				<div className="py-4">
					<label htmlFor="answer" className="block font-bold py-2">
						Answer
					</label>
					<TextArea
						name="answer"
						id="answer"
						placeholder="answer here"
						defaultValue={faq.answer}
						className="w-full"
					/>
				</div>

				<input type="submit" value="update" name="_action" className="bg-blue text-white py-3 rounded-sm px-5 cursor-pointer" />
			</Form>
			<Form method="POST" className="px-28 pb-10" onSubmit={(e) => {
				e.preventDefault()

				if (
					confirm('Are you sure you want to delete this topic?\n\nThis action cannot be undone.')
				)
					submit(e.currentTarget, { replace: true })
			}}>
				<input name="id" value={faq._id.$oid} type="hidden" />
				<input type="hidden" name="_action" value="delete" />
				<button type="submit" className="bg-blue text-white py-3 rounded-sm px-5 cursor-pointer">delete</button>
				<p className="italic text-right pb-10">last updated: {formatDate(faq.lastUpdated)}</p>
			</Form>
		</section>
		: (
			<div className="font-primary px-28 py-10">
				<Link to="/faqs" className="py-5 font-bold text-xl text-blue">
					Back
				</Link>

				<h2 className="py-6">{faq.question}</h2>
				<p className="text-sm">{faq.topic}</p>
				<TextArea
					disabled={true}
					defaultValue={faq.answer}
					className="w-[70rem] py-2 resize-none overflow-hidden focus:border-none focus:outline-none border-none"
				/>

				<p className="text-sm py-5 italic">last updated: {formatDate(faq.lastUpdated)}</p>
			</div>
		)
}

export function ErrorBoundary() {
	const error = useRouteError()

	return <ErrorBoundaryMap error={error} />
}
