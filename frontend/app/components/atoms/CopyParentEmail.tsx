import { useState } from 'react'
import toast from 'react-hot-toast'
import { classNames } from '~/utils/others'

type CopyParentEmailType = {
	email: string
}

export default function CopyParentEmail({ email }: CopyParentEmailType) {
	const [isCopied, setIsCopied] = useState(false)

	return <section className="w-max flex items-center">
		{email.length &&
			<section>
				<section className="relative justify-between">
					<input type="text" defaultValue={email} className="w-[30rem] bg-card border border-card rounded-sm" id="copy" disabled={true} />
					<button className={classNames(isCopied ? 'text-[#059669]' : '', 'absolute -mx-[4.5rem] font-light top-2 right-2 text-sm')} onClick={() => {
						navigator.clipboard.writeText(email).then(() => {
							setIsCopied(!isCopied)
						}).catch(() => {
							toast.error('Failure to copy. Check permissions for clipboard')
						})
					}}>
						<div className="flex items-center">

							{isCopied
								? <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
									<path strokeLinecap="round" strokeLinejoin="round" d="M3 13.5l6.75 6.75L21 4.5" />
								</svg>
								: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
									<path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 00-9-9z" />
								</svg>
							}

							<p>{isCopied ? 'Copied' : 'Copy'}</p>
						</div>

					</button>
				</section>

			</section>
		}
	</section >
}
