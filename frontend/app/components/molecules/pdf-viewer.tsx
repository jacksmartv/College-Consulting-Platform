import * as React from 'react'
import { ClientOnly } from 'remix-utils'

import coreCss from '@react-pdf-viewer/core/lib/styles/index.css'
import layoutCss from '@react-pdf-viewer/default-layout/lib/styles/index.css'
import PdfViewer from './pdf-viewer.client'

export const links = () => [
	{ rel: 'stylesheet', href: coreCss },
	{ rel: 'stylesheet', href: layoutCss }
]

export default function PdfViewerClient({
	path,
	children,
	typecontent
}: {
    path: string
    children: React.ReactNode
		typecontent : string
}) {
	return (
		<ClientOnly fallback={children}>
			{() => <PdfViewer typecontent={typecontent} path={path} />}
		</ClientOnly>
	)
}
