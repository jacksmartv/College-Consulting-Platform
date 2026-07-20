import { Fragment, useEffect, useRef } from 'react'
import { Link, useCatch, useLoaderData } from '@remix-run/react'
import { LoaderFunction } from '@remix-run/node'
import { NotFound } from '~/components/molecules/Error'
import TextArea from '~/components/molecules/form/TextArea'
import { Faq } from '~/types/faqs'
import { formatDate } from '~/utils/date'
import { getFaq } from '~/utils/faq.server'
import StudentsViewNav from '~/components/molecules/StudentsViewNav'

export const loader: LoaderFunction = async ({ params }) => {
	return await getFaq({
		id: params?.id as string
	})
}

export default function FaqDetails() {
	const faq = useLoaderData<Faq>()
	const textAreaRef = useRef<HTMLTextAreaElement>(null)

	useEffect(() => {
		if (textAreaRef.current) {
			const target = textAreaRef.current
			target.style.height = `${target.scrollHeight}px`
		}
	}, [textAreaRef])

	return (
		<Fragment>
			<StudentsViewNav />
			<div className="font-primary px-20 py-8">
				<Link to="/faqs" className="py-5 font-bold text-xl text-blue">
					Back
				</Link>

				<h2 className="py-6">{faq.question}</h2>
				<p className="text-sm">{faq.topic}</p>
				<TextArea
					disabled={true}
					defaultValue={faq.answer}
					className="w-[70rem] py-2 resize-none overflow-hidden focus:border-none  focus:outline-none border-none"
				/>

				<p className="text-sm py-5 italic">last updated: {formatDate(faq.lastUpdated)}</p>
			</div>
		</Fragment>

	)
}

export function CatchBoundary() {
	const caught = useCatch()

	if (caught.status === 404)
		return <NotFound />

	throw new Error('Unexpected error')
}
