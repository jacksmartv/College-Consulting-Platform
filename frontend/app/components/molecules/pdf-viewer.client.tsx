import { Worker, Viewer } from '@react-pdf-viewer/core'
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout'
import type { ToolbarProps, ToolbarSlot } from '@react-pdf-viewer/default-layout'

import React from 'react'

export default function PdfViewer({ path, typecontent }: { path: string, typecontent: string}) {
	const renderToolbar = (
		Toolbar: (props: ToolbarProps) => React.ReactElement
	) => (
		<Toolbar>
			{(slots: ToolbarSlot) => {
				const {
					CurrentPageInput,
					Download,
					EnterFullScreen,
					GoToNextPage,
					GoToPreviousPage,
					NumberOfPages,
					Print,
					ShowSearchPopover,
					Zoom,
					ZoomIn,
					ZoomOut
				} = slots
				return (
					<div
						style={{
							alignItems: 'center',
							display: 'flex',
							width: '100%',
							borderTop: '1px solid rgba(0, 0, 0, 0.1)',
							marginTop: '1px',
							padding: '4px'
						}}
					>
						<div style={{ padding: '0px 2px' }}>
							<ShowSearchPopover />
						</div>
										 <div style={{ padding: '0px 2px' }}>
							<GoToPreviousPage />
						</div>
						<div style={{ padding: '0px 2px', display: 'flex' }}>
							<CurrentPageInput /> / <NumberOfPages />
						</div>
						<div style={{ padding: '0px 2px' }}>
							<GoToNextPage />
						</div>
						<div style={{ padding: '0px 2px', marginLeft: 'auto' }}>
							<ZoomOut />
						</div>
						<div style={{ padding: '0px 2px' }}>
							<Zoom />
						</div>
						<div style={{ padding: '0px 2px' }}>
							<ZoomIn />
						</div>

						<div style={{ padding: '0px 2px', marginLeft: 'auto' }}>
							<EnterFullScreen />
						</div>
						{typecontent == 'calendar'
							? <div style={{ padding: '0px 2px' }}>
								<Download />
							</div>
							: null}
						{typecontent == 'calendar'
							? <div style={{ padding: '0px 2px' }}>
								<Print />
							</div>
							: null}
					</div>
				)
			}}
		</Toolbar>
	)
	// 	<>
	// 		<Toolbar />
	// 		<div
	// 			style={{
	// 				borderTop: '1px solid rgba(0, 0, 0, 0.1)',
	// 				marginTop: '4px',
	// 				padding: '4px'
	// 			}}
	// 		>
	// 		</div>
	// 	</>
	// )

	const defaultLayoutPluginInstance = defaultLayoutPlugin({
		renderToolbar
	})

	return (
		<Worker workerUrl="https://unpkg.com/pdfjs-dist@3.5.141/build/pdf.worker.min.js">
			<Viewer fileUrl={path} plugins={[defaultLayoutPluginInstance]} />
		</Worker>
	)
}
