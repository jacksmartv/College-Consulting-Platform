export default function Iframe({ iframe }: { iframe: string }) {
	const link = iframe.split(' ')[1].split('"')[1]

	if (link.length < 5)
		return <div>Invalid Board Link</div>

	const output = `<iframe src="${link}"   frameborder="0" style="position:relative;bottom:0;left:0;width:100%;height:100%;"></iframe>`
	return <div dangerouslySetInnerHTML={{ __html: output }} className="h-[60rem]" />
}
