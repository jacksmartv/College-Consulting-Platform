import toast from 'react-hot-toast'

export function classNames(...classes: string[]) {
	return classes.filter(Boolean).join(' ')
}

const EMBED_SLUGS: Record<string, string> = {
	highschools: 'high-schools',
	colleges: 'colleges',
	faqs: 'faqs',
	summerprograms: 'summer-programs',
	tests: 'practice-tests',
	competitions: 'competitions'
}

export function copyEmbedLink(resource: string) {
	const copyLink = EMBED_SLUGS[resource] ?? ''
	const origin = typeof window !== 'undefined' ? window.location.origin : ''

	const link = `<iframe src="${origin}/embed/${copyLink}" width=100% height=900 style="border: 0; box-shadow: 5px 5px 56px 0px rgba(0,0,0,0.25);"></iframe>`

	navigator.clipboard.writeText(link).then(
		function () {
			toast.success('link copied to clipboard!')
		},
		function () {
			toast.error('failed to copy to clipboard!')
		}
	)
}

export const stringToArray = (str: string) => {
	if (str.length < 1) return []
	return JSON.parse(str)
}
