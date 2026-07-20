import type { ActionFunction, LoaderFunction, V2_MetaFunction } from '@remix-run/node'
import { json, redirect } from '@remix-run/node'
import { Form, useActionData, useLoaderData } from '@remix-run/react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import BackButton from '~/components/atoms/BackButton'
import { NotFound } from '~/components/molecules/Error'
import TextArea from '~/components/molecules/form/TextArea'
import { College } from '~/types/college'
import { API_URL } from '~/utils'
import { getCollege } from '~/utils/colleges.server'
import { formatDate } from '~/utils/date'
import { getDefaultOptions } from '~/utils/http.server'
import { stringToArray } from '~/utils/others'
import { useUser } from '~/utils/useRootData'

type LoaderData = {
	college: College
}

type ActionData = {
	formError?: string
	deleteSuccess?: boolean
	updateSuccess?: boolean
}

export const meta: V2_MetaFunction = ({ data }: { data: LoaderData }) => {
	return [
		{
			title: data?.college?.name
		},
		{
			property: 'og:title',
			content: data?.college?.name
		},
		{
			property: 'description',
			description: data?.college?.location?.address
		}
	]
}

export const loader: LoaderFunction = async ({ params }) => {
	const college = await getCollege(params?.id + '')

	return json({ college })
}

export const action: ActionFunction = async ({ request, params }) => {
	const form = await request.formData()
	const options = await getDefaultOptions(request)

	const type = form.get('type')

	if (type === 'delete') {
		const responseDelete = await fetch(`${API_URL}/colleges/${params.id}`, {
			method: 'DELETE',
			headers: options.headers
		})

		if (responseDelete.status !== 200) {
			return {
				formError: 'There was an error deleting the college'
			}
		}

		return redirect('/colleges')
	} else if (type === 'edit') {
		const name = form.get('name')
		const phoneNumber = form.get('phoneNumber')
		const email = form.get('email')
		const avgSAT = form.get('avgSAT')
		const avgACT = form.get('avgACT')
		const avgGPA = form.get('avgGPA')
		const admissionsNotes = form.get('admissionsNotes')
		const portfolioInfo = form.get('portfolioInfo')
		const intlStudentInfo = form.get('intlStudentInfo')
		const updateLetterInstructions = form.get('updateLetterInstructions')
		const country = form.get('country')
		const state = form.get('state')
		const city = form.get('city')
		const address = form.get('address')
		const notes = form.get('notes')
		const portalLink = form.get('portalLink')
		const unParsedLAC = form.get('isLAC')
		const isLAC = unParsedLAC === 'true'
		const ranking = form.get('ranking')
		const unParsedearlyTypes = form.get('earlyTypes')
		const earlyDate = form.get('earlyDate')
		const regularDate = form.get('regularDate')
		const typeOfApp = form.get('typeOfApp')
		const scoreChoicePolicy = form.get('scoreChoicePolicy')
		const selfReportPolicy = form.get('selfReportPolicy')
		const lastACTForEarly = form.get('lastACTForEarly')
		const lastACTForRegular = form.get('lastACTForRegular')
		const lastSATForEarly = form.get('lastSATForEarly')
		const lastSATForRegular = form.get('lastSATForRegular')
		const unParsednumTeacherRecsRequired = form.get('numTeacherRecsRequired')
		const unParsedmaxExtraTeacherRecs = form.get('maxExtraTeacherRecs')
		const extraRecLetterInfo = form.get('extraRecLetterInfo')
		const majorTransferDifficulty = form.get('majorTransferDifficulty')
		const worthVisiting = form.get('worthVisiting')
		const offCampusInterviewInfo = form.get('offCampusInterviewInfo')
		const onCampusInterviewInfo = form.get('onCampusInterviewInfo')
		const majorsOffered = form.get('majorsOffered')

		if (typeof name !== 'string' || name.length < 3) {
			return {
				fieldErrors: {
					name: 'Type is required'
				}
			}
		}

		const requestData = JSON.stringify(
			{
				name,
				phoneNumber,
				email,
				avgSAT,
				avgACT,
				avgGPA,
				admissionsNotes,
				portfolioInfo,
				intlStudentInfo,
				updateLetterInstructions,
				location: {
					country,
					state,
					city,
					address
				},
				notes,
				portalLink,
				isLAC,
				ranking,
				earlyTypes: stringToArray(unParsedearlyTypes as string),
				earlyDate,
				regularDate,
				typeOfApp,
				scoreChoicePolicy,
				selfReportPolicy,
				lastACTForEarly,
				lastACTForRegular,
				lastSATForEarly,
				lastSATForRegular,
				numTeacherRecsRequired: Number(unParsednumTeacherRecsRequired),
				maxExtraTeacherRecs: Number(unParsedmaxExtraTeacherRecs),
				extraRecLetterInfo,
				majorTransferDifficulty,
				worthVisiting,
				offCampusInterviewInfo,
				onCampusInterviewInfo,
				majorsOffered
			},
			(_key: unknown, value: unknown) => {
				if (value !== null) return value
			}
		)

		const responseEdit = await fetch(`${API_URL}/colleges/${params.id}`, {
			method: 'PUT',
			headers: options.headers,
			body: requestData
		})

		if (responseEdit.status !== 200) {
			return {
				formError: 'There was an error editing the college'
			}
		}

		return {
			updateSuccess: true
		}
	}
	return null
}

export default function IdColleges() {
	const { college } = useLoaderData<LoaderData>()

	if (!college)
		return <NotFound />

	const user = useUser()

	const [checkItems, setCheckItems] = useState<string[]>(college.earlyTypes)

	const earlyTypesRef = useRef<HTMLInputElement>(null)

	function checkIfItemExists(item: string) {
		if (checkItems && checkItems.includes(item))
			return true

		return false
	}

	function handleCheckItem(item: string) {
		if (checkIfItemExists(item))
			setCheckItems(checkItems?.filter((i) => i !== item))
		else if (!checkIfItemExists(item))
			setCheckItems([...(checkItems || []), item])
	}

	useEffect(() => {
		if (earlyTypesRef.current)
			earlyTypesRef.current.value = JSON.stringify(checkItems)
	}, [checkItems])

	const actionData = useActionData<ActionData>()

	useEffect(() => {
		if (actionData?.updateSuccess)
			toast.success('College updated successfully!')
		else if (actionData?.deleteSuccess)
			toast.error('College deleted successfully!')
		else if (actionData?.formError)
			toast.error(actionData.formError)
	}, [actionData])

	return (
		<section className="flex items-center justify-center">
			<div className="relative bg-white rounded py-6">
				<div className="flex gap-4 items-center">
					<BackButton />
					<p className="text-2xl text-blue py-3 font-bold">
						{user?.isAdmin && <span>Edit</span>} {college.name}
					</p>
				</div>

				<Form
					method="post"
				>
					<fieldset disabled={!user?.isAdmin}>
						<div className="grid grid-cols-3 gap-4">
							<input type="hidden" name="type" value="edit" />
							<input type="hidden" name="college_id" value={college._id.$oid} />
							<div className="flex flex-col gap-5">
								<div className="flex justify-between gap-16">
									<label htmlFor="name">Name</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="name"
										name="name"
										defaultValue={college.name}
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
										defaultValue={college.email}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="phoneNumber">Phone Number</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="phoneNumber"
										name="phoneNumber"
										defaultValue={college.phoneNumber}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="avgACT">Average ACT</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="avgACT"
										name="avgACT"
										defaultValue={college.avgACT}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="avgSAT">Average SAT</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="avgSAT"
										name="avgSAT"
										defaultValue={college.avgSAT}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="avgGPA">Average GPA</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="avgGPA"
										name="avgGPA"
										defaultValue={college.avgGPA}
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
										defaultValue={college.ranking}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="portalLink">Website link</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="portalLink"
										name="portalLink"
										defaultValue={college.portalLink}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="worthVisiting">Worth Visting</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="worthVisiting"
										name="worthVisiting"
										defaultValue={college.worthVisiting}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="isLAC">Is Liberal Arts College?</label>
									<select
										name="isLAC"
										id="isLAC"
										defaultValue={`${college.isLAC}`}
										className="w-3/5 rounded-sm"
									>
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
										defaultValue={college.majorTransferDifficulty}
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
										defaultValue={college.location.country}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="state">State</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="state"
										name="state"
										defaultValue={college.location.state}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="city">City</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="city"
										name="city"
										defaultValue={college.location.city}
									/>
								</div>
								<div className="flex justify-between gap-16">
									<label htmlFor="address">Address</label>
									<input
										type="text"
										className="w-3/5 rounded-sm"
										id="address"
										name="address"
										defaultValue={college.location.address}
									/>
								</div>
							</div>
						</div>
						<section>
							<h3 className="font-bold text-blue text-2xl py-8">Application</h3>
							<section className="grid grid-cols-2 gap-12">
								<div className="flex flex-col space-y-5">
									<div className="flex justify-between gap-8">
										<label htmlFor="appType">Application Type</label>
										{/* <select
                                            name="typeOfApp"
                                            id="appType"
                                            defaultValue={college.typeOfApp}
                                        >
                                            {/* <option value="">Application type</option>
                                            <option value="Coalition Application">
                                                Coalition Application
                                            </option>
                                            <option value="UC App">UC App</option>
                                            <option value="Common Application">Common Application</option>
                                        </select> */}

										<input
											type="text"
											id="appType"
											name="typeOfApp"
											defaultValue={college.typeOfApp}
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
											defaultValue={college.earlyDate}
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="regularDate">Regular date</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="regularDate"
											name="regularDate"
											defaultValue={college.regularDate}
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
												onChange={() =>
													handleCheckItem('early_priority')
												}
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
												name="Early Action (EA)"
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
											<label htmlFor="ed2">
												Early Dicision II (EDII)
											</label>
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
										<label htmlFor="lastACTForEarly">
											Last ACT for Early
										</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="lastACTForEarly"
											name="lastACTForEarly"
											defaultValue={college.lastACTForEarly}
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
											defaultValue={college.lastACTForRegular}
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="lastSATForEarly">
											Last SAT for Early
										</label>
										<input
											type="text"
											className="w-3/5 rounded-sm"
											id="lastSATForEarly"
											name="lastSATForEarly"
											defaultValue={college.lastSATForEarly}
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
											defaultValue={college.lastSATForRegular}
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
											defaultValue={college.numTeacherRecsRequired}
										/>
									</div>

									<div className="flex justify-between gap-8">
										<label htmlFor="maxExtraTeacherRecs">
											Max # Teacher Recs
										</label>
										<input
											type="number"
											className="w-3/5 rounded-sm"
											id="maxExtraTeacherRecs"
											name="maxExtraTeacherRecs"
											defaultValue={college.maxExtraTeacherRecs}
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
											defaultValue={college.notes}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="majorsOffered">Major Offered</label>
										<TextArea
											name="majorsOffered"
											defaultValue={college.majorsOffered}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="admissionsNotes">Admission Notes</label>
										<TextArea
											name="admissionsNotes"
											defaultValue={college.admissionsNotes}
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
											defaultValue={college.intlStudentInfo}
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
											defaultValue={college.offCampusInterviewInfo}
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
											defaultValue={college.onCampusInterviewInfo}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="portfolioInfo">Portfolio Info</label>
										<TextArea
											name="portfolioInfo"
											id="portfolioInfo"
											defaultValue={college.portfolioInfo}
											className="w-3/5"
										/>
									</div>

									<div className="flex justify-between">
										<label htmlFor="address">Rec Letter Info</label>
										<TextArea
											name="extraRecLetterInfo"
											defaultValue={college.extraRecLetterInfo}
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
											defaultValue={college.updateLetterInstructions}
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

						{user?.isAdmin && (
							<input
								type="submit"
								value={'Save'}
								className="bg-blue py-2 px-5 rounded-md text-white cursor-pointer"
							/>
						)}
					</fieldset>
				</Form>

				<Form method="post" reloadDocument className="py-4">
					<input name="college_id" type="hidden" defaultValue={college._id.$oid} />

					<input type="hidden" name="type" value="delete" />

					{user?.isAdmin && (
						<input
							type="submit"
							value={'Delete'}
							className="bg-blue py-2 px-5 rounded-md text-white cursor-pointer"
						/>
					)}
				</Form>

				<p className="italic text-right">
					last updated: {formatDate(college.lastUpdated)}
				</p>
			</div>
		</section>
	)
}
