export default function Iframe({ iframe }: { iframe: string }) {
	const link = iframe.split(' ')[1].split('"')[1]
	const substring = 'google.com'
	const isGoogle = link.includes(substring)
	let output = ''

	if (link.length < 5)
		return <div>Invalid Board Link</div>
	if (isGoogle) {
		output = `<div className="flex justify-center items-center h-full w-full py-40 font-primary">
		<div className="bg-lightBg border-4 flex justify-center items-center flex-col text-center w-[70rem] py-8 px-4 h-[20rem] border-dotted border-lightBorder"><iframe src="${link}" id="googleDoc"  frameborder="0" style="position:absolute;bottom:0;left:calc(60% - 55%);top:300px;width:90%;height:calc(100% - 92px);border: 0;z-index:-1;text-align: center;border: 0px #CCCCCC solid">Loading...</iframe></div>
		</div>`
	} else {
		output = `<iframe src="${link}" frameborder="0" style="position:absolute;top:130px;bottom:0;left:calc(60% - 55%);width:100%;height:calc(100% - 92px);border: 0;z-index:-1;"></iframe>`
	}
	return <div dangerouslySetInnerHTML={{ __html: output }} />
}
