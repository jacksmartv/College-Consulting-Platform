import React from 'react'

// type TypeProps = {className?: string, id: string}

export const H1 = ({ children }: { children: React.ReactChild }) => {
	return <h1>{children}</h1>
}

export const H2 = ({ children }: { children: React.ReactChild }) => {
	return <h2>{children}</h2>
}

export const P = ({ children }: { children: React.ReactChild }) => {
	return <p>{children}</p>
}
