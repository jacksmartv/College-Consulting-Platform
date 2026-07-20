export async function parseFormData(request: Request) {
	const formData = await request.formData()

	const values = Object.fromEntries(formData)

	return {
		...values,
		year: parseInt(values.year as string) ?? 0,
		isFormer: values.isFormer === 'true',
		isAdmin: values.isAdmin === 'true'
	}
}
