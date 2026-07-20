import { useNavigate } from '@remix-run/react'

export default function BackButton({ link }: { link?: string }) {
	const navigate = useNavigate()

	if (link) {
		return <button onClick={() => navigate(link)} className="bg-blue py-2 px-4 text-white">
			Back
		</button>
	} else {
		return <button onClick={() => navigate(-1)} className="bg-blue py-2 px-4 text-white">
			Back
		</button>
	}
}
