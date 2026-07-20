import { useEffect, useRef } from 'react'
import { handleAutogrowTextArea } from '~/utils/autogrow'

interface TextAreaProps {
    placeholder?: string
    name?: string
    defaultValue?: string
    id?: string
    className?: string
    disabled?: boolean
}

export default function TextArea({
	name,
	className,
	id,
	defaultValue,
	placeholder,
	disabled
}: TextAreaProps) {
	const textAreaRef = useRef<HTMLTextAreaElement>(null)

	useEffect(() => {
		if (textAreaRef.current) {
			const target = textAreaRef.current
			target.style.height = `${target.scrollHeight}px`
		}
	}, [textAreaRef])
	const dis = { disabled }

	if (typeof dis === 'undefined') {
		// console.log(dis)
		return (
			<textarea
				name={name}
				// ref={textAreaRef}
				defaultValue={defaultValue}
				id={id}
				placeholder={placeholder}
				style={{
					height: 300
				}}
				// onChange={(e) => handleAutogrowTextArea(e)}
				className={`${className} h-[300px]`}
				// rows={3}
				disabled={disabled}
			/>
		)
	} else {
		console.log(dis)
		return (
			<textarea
				name={name}
				ref={textAreaRef}
				defaultValue={defaultValue}
				id={id}
				placeholder={placeholder}
				style={{
					height: 300
				}}
				onChange={(e) => handleAutogrowTextArea(e)}
				className={`${className} h-[300px]`}
				rows={3}
				disabled={disabled}
			/>
		)
	}
}
