export const formatDate = (parsedDate: string) => {
	const date = !isNaN(+parsedDate) ? new Date(+parsedDate) : new Date(parsedDate)

	return new Intl.DateTimeFormat('en-US', {
		dateStyle: 'long'
	}).format(date)
}

export const getDate = (parsedDate: string) => {
	const date = !isNaN(+parsedDate) ? new Date(+parsedDate) : new Date(parsedDate)

	return new Intl.DateTimeFormat('en-US', {
		dateStyle: 'short'
	}).format(date)
}
