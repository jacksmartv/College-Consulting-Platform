interface ButtonProps {
    label: string
    type: string
    disabled?: boolean
    className?: string
}

export default function Button(buttonProps: ButtonProps) {
	return (
		<input
			type={buttonProps.type}
			value={buttonProps.label}
			disabled={buttonProps.disabled}
			className={`bg-blue text-white my-4 px-14 py-2 rounded-md cursor-pointer ${buttonProps.className}`}
		/>
	)
}
