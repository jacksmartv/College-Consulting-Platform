import { Dialog } from '@headlessui/react'
import { useEffect, useRef, useState } from 'react'
import { Form, useLocation, useNavigation } from '@remix-run/react'
import TextArea from './molecules/form/TextArea'
import { useUser } from '~/utils/useRootData'

export default function NewCollegeModal({
	open,
	setClose
}: {
	open: boolean
	setClose: (opt: boolean) => void
}) {
	const transition = useNavigation()

	const [checkItems, setCheckItems] = useState<string[]>()
	const earlyTypesRef = useRef<HTMLInputElement>(null)

	function checkIfItemExists(item: string) {
		if (checkItems && checkItems.includes(item))
			return true

		return false
	}

	function handleCheckItem(item: string) {
		if (checkIfItemExists(item))
			setCheckItems(checkItems?.filter((i) => i !== item))
		else
			setCheckItems([...(checkItems || []), item])
	}

	useEffect(() => {
		if (earlyTypesRef.current)
			earlyTypesRef.current.value = JSON.stringify(checkItems)
	}, [checkItems])

	const user = useUser()

	const location = useLocation()

	return (
		<Dialog
			open={open}
			onClose={() => setClose(false)}
			className="fixed z-10 inset-0 overflow-y-auto shadow-md font-primary"
		>
			<div className="flex items-center justify-center min-h-screen">
				<Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />
				<div className="relative bg-white rounded w-[90rem] max-h-[40rem] overflow-y-auto mx-auto py-6 px-5">
					<Dialog.Title className="flex justify-between">
						<p className="text-2xl text-blue py-3 font-bold">Add new college</p>
						<button
							className="text-3xl outline-none text-blue focus:outline-none"
							onClick={() => {
								setClose(false)
							}}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								className="h-10 w-10"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
						</button>
					</Dialog.Title>

					<Form
						method="post"
						key={location.key}
						onSubmit={() => {
							setClose(false)
						}}
					>
						<fieldset disabled={!user?.isAdmin} className="grid grid-cols-3 gap-4">
							<input type="hidden" name="type" value="new" />
							<div className="flex flex-col gap-5">
								<div className="flex justify-between gap-16">
									<label htmlFor="name">Name</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="name"
										name="name"
										required
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="email">Contact Email</label>
									<input
										type="email"
										className="w-3/5 rounded-sm"
										id="email"
										name="email"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="phoneNumber">Phone Number</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="phoneNumber"
										name="phoneNumber"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="avgACT">Average ACT</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="avgACT"
										name="avgACT"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="avgSAT">Average SAT</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="avgSAT"
										name="avgSAT"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="avgGPA">Average GPA</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="avgGPA"
										name="avgGPA"
									/>
								</div>
							</div>
							<div className="flex flex-col gap-5">
								<div className="flex justify-between gap-16">
									<label htmlFor="ranking">School Ranking</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="ranking"
										name="ranking"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="portalLink">Website link</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="portalLink"
										name="portalLink"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="worthVisiting">Worth Visting</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="worthVisiting"
										name="worthVisiting"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="isLAC">Is Liberal Arts College?</label>
									<select name="isLAC" id="isLAC" className="w-3/5">
										<option value="">Select option</option>
										<option value="true">LAC</option>
										<option value="false">non-LAC</option>
									</select>
								</div>

								<div className="flex justify-between gap-16">
									<label htmlFor="majorTransferDifficulty">
										Major Transfer Difficulty
									</label>
									<TextArea
										id="majorTransferDifficulty"
										name="majorTransferDifficulty"
										className="w-3/5"
									/>
								</div>
							</div>
							<div className="flex flex-col gap-5">
								<div className="flex justify-between gap-16">
									<label htmlFor="country">Country</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="country"
										name="country"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="state">State</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="state"
										name="state"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="city">City</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="city"
										name="city"
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="address">Address</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="address"
										name="address"
									/>
								</div>
							</div>
						</fieldset>
						<section>
							<h3 className="font-bold text-blue text-2xl py-8">Application</h3>
							<section className="grid grid-cols-2 gap-12">
								<div className="flex flex-col space-y-5">
									<div className="flex justify-between gap-8">
										<label htmlFor="appType">Application Type</label>
										{/* <select name="typeOfApp" id="appType">
                                            <option value="">Application type</option>
                                            <option value="Coalition Application">
                                                Coalition Application
                                            </option>
                                            <option value="UC App">UC App</option>
                                        </select> */}
										<input
											type="text"
											name="typeOfApp"
											className="w-3/5 rounded-sm"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="earlyDate">Early date</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="earlyDate"
											name="earlyDate"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="regularDate">Regular date</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="regularDate"
											name="regularDate"
										/>
									</div>

									<div>
										<label className="py-5">Early type</label>
										<input
											type="hidden"
											name="earlyTypes"
											ref={earlyTypesRef}
										/>
										<div className="flex gap-2">
											<input
												type="checkbox"
												id="priority"
												checked={checkIfItemExists('early_priority')}
												onChange={() => handleCheckItem('early_priority')}
											/>
											<label htmlFor="priority">Priority</label>
										</div>

										<div className="flex gap-2">
											<input
												type="checkbox"
												id="rea"
												onChange={() => handleCheckItem('early_rea')}
												checked={checkIfItemExists('early_rea')}
											/>
											<label htmlFor="rea">
												Restricted Early Action(REA)
											</label>
										</div>

										<div className="flex gap-2">
											<input
												type="checkbox"
												id="ea"
												checked={checkIfItemExists('early_ea')}
												onChange={() => handleCheckItem('early_ea')}
											/>
											<label htmlFor="ea">Early Action(EA)</label>
										</div>

										<div className="flex gap-2">
											<input
												type="checkbox"
												id="ed"
												checked={checkIfItemExists('early_ed')}
												onChange={() => handleCheckItem('early_ed')}
											/>
											<label htmlFor="ed">Early Dicision (ED)</label>
										</div>

										<div className="flex gap-2">
											<input
												type="checkbox"
												id="ed2"
												checked={checkIfItemExists('early_ed2')}
												onChange={() => handleCheckItem('early_ed2')}
											/>
											<label htmlFor="ed2">Early Dicision II (EDII)</label>
										</div>

										<div className="flex gap-2">
											<input
												type="checkbox"
												id="N/A"
												value="N/A"
												checked={checkIfItemExists('early_na')}
												onChange={() => handleCheckItem('early_na')}
											/>
											<label htmlFor="N/A">N/A</label>
										</div>
									</div>
								</div>

								<div className="flex flex-col space-y-5">
									<div className="flex justify-between gap-8">
										<label htmlFor="lastACTForEarly">Last ACT for Early</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="lastACTForEarly"
											name="lastACTForEarly"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="lastACTForRegular">
											Last ACT for Regular
										</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="lastACTForRegular"
											name="lastACTForRegular"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="lastSATForEarly">Last SAT for Early</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="lastSATForEarly"
											name="lastSATForEarly"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="lastSATForRegular">
											Last SAT for Regular
										</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="lastSATForRegular"
											name="lastSATForRegular"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="numTeacherRecsRequired">
											# Teachers Rec required
										</label>
										<input
											type="number"
											className="w-3/5 rounded-sm"
											id="numTeacherRecsRequired"
											name="numTeacherRecsRequired"
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="maxExtraTeacherRecsRequired">
											Max # Teacher Recs
										</label>
										<input
											type="number"
											className="w-3/5 rounded-sm"
											id="maxExtraTeacherRecsRequired"
											name="maxExtraTeacherRecsRequired"
										/>
									</div>
								</div>
							</section>
						</section>
						<section>
							<h2 className="text-blue text-2xl font-bold">Notes</h2>
							<div className="grid grid-cols-2 gap-4 py-5">
								<div className="flex flex-col gap-5">
									<div className="flex justify-between">
										<label htmlFor="notes">General Notes</label>
										<TextArea
											name="notes"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="majorsOffered">Major Offered</label>
										<TextArea
											name="majorsOffered"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="admissionsNotes">Admission Notes</label>
										<TextArea
											name="admissionsNotes"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="intlStudentInfo">
											International Student Info
										</label>
										<TextArea
											id="intlStudentInfo"
											name="intlStudentInfo"
											className="w-3/5"
										/>
									</div>
								</div>
								<div className="flex flex-col gap-5">
									<div className="flex justify-between">
										<label htmlFor="offCampusInterviewInfo">
											Off Campus Interview Info
										</label>
										<TextArea
											name="offCampusInterviewInfo"
											id="offCampusInterviewInfo"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="onCampusInterviewInfo">
											On Campus Interview Info
										</label>
										<TextArea
											name="onCampusInterviewInfo"
											id="onCampusInterviewInfo"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="portfolioInfo">Portfolio Info</label>
										<TextArea
											name="portfolioInfo"
											id="portfolioInfo"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="extraRecLetterInfo">Rec Letter Info</label>
										<TextArea
											name="extraRecLetterInfo"
											id="extraRecLetterInfo"
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="updateLetterInstructions">
											Update Letter Instructions
										</label>
										<TextArea
											name="updateLetterInstructions"
											id="updateLetterInstructions"
											className="w-3/5"
										/>
									</div>
								</div>
							</div>
						</section>

						{/* TODO: <section>
    <h3>MISC</h3>
    <p>Upload files here</p>
</section> */}

						<input
							type="submit"
							value={transition.state === 'submitting' ? 'Saving...' : 'Save'}
							className="bg-blue py-2 px-5 rounded-md text-white cursor-pointer"
						/>
					</Form>
				</div>
			</div>
		</Dialog>
	)
}
