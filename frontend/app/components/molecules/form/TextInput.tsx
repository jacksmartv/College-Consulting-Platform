import React from 'react'

type TextInputProps = {
	name: string
	placeholder: string
	onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
	error?: string
	type?: string
	required?: boolean
	defaultValue?: string
	className?: string
}

export default function TextInput({
	name,
	placeholder,
	defaultValue,
	type,
	required,
	className
}: TextInputProps) {
	return (
		<input
			id={name}
			name={name}
			type={type ?? 'text'}
			required={required ?? false}
			placeholder={placeholder}
			defaultValue={defaultValue ?? ''}
			autoComplete="on"
			className={`w-full px-4 py-3 border rounded-md focus:ring-2 focus:outline-none focus:ring-blue-400 ${className}`}
		/>
	)
}
