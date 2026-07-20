interface SelectProps {
    name: string
    options: string[]
}

export default function Select({ name, options }: SelectProps) {
	return (
		<select
			name={name}
			className="block
                    w-full
                    mt-0
                    px-0.5
                    border-0 border-b-2 border-gray-200
                    focus:ring-0 focus:border-black"
		>
			<option value="">Select</option>
			{options.map((option, index) => (
				<option key={index} value={option}>
					{option}
				</option>
			))}
		</select>
	)
}
