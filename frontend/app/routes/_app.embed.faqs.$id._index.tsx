import { useLoaderData } from '@remix-run/react'
import { LoaderFunction, V2_MetaFunction } from '@remix-run/node'
import TextArea from '~/components/molecules/form/TextArea'
import { Faq } from '~/types/faqs'
import { formatDate } from '~/utils/date'
import { getFaq } from '~/utils/faq.server'

export const meta: V2_MetaFunction = () => {
	return [
		{
			title: 'FAQs'
		},
		{
			property: 'og:title',
			content: 'FAQs'
		},
		{
			property: 'description',
			content: 'FAQs'
		}
	]
}

export const loader: LoaderFunction = async ({ params }) => {
	return await getFaq({ id: '' + params?.id })
}

export default function FaqPage() {
	const faq = useLoaderData<Faq>()

	return (
		<section>
			<div className="font-primary px-5">
				<h2 className="py-6">{faq.question}</h2>
				<p className="text-sm">{faq.topic}</p>
				<TextArea
					disabled={true}
					defaultValue={faq.answer}
					className="w-[70rem] py-2 resize-none overflow-hidden focus:border-none  focus:outline-none border-none"
				/>

				<p className="text-sm py-5 italic">last updated: {formatDate(faq.lastUpdated)}</p>
			</div>
		</section>
	)
}
