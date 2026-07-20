import { ChangeEvent } from 'react'

export function handleAutogrowTextArea(e: ChangeEvent<HTMLTextAreaElement>) {
	const textarea = e.target
	textarea.style.height = 'auto'
	textarea.style.height = `${textarea.scrollHeight}px`
}
