// import { Dialog } from '@headlessui/react'
// import { useEffect, useRef, useState } from 'react'
// import { Form, useTransition } from '@remix-run/react'
// import { College } from '~/types'
// import { formatDate } from '~/utils/date'
// import { useUser } from '~/utils/useRootData'
// import TextArea from './form/TextArea'

// export default function EditCollegeModal({
//     open,
//     setClose,
//     college
// }: {
//     open: boolean
//     setClose: (opt: boolean) => void
//     college: College
// }) {
//     const transition = useTransition()

//     const user = useUser()

//     return (
//         <Dialog
//             open={open}
//             onClose={() => setClose(false)}
//             className="fixed z-10 inset-0 overflow-y-auto shadow-md font-primary"
//         >
//             <div className="flex items-center justify-center min-h-screen">
//                 <Dialog.Overlay className="fixed inset-0 bg-overlay opacity-30" />

//                 <div className="relative bg-white rounded w-[90rem] max-h-[40rem] overflow-y-auto mx-auto py-6 px-5">
//                     <Dialog.Title className="flex justify-between">
//                         <p className="text-2xl text-blue py-3 font-bold">
//                             {user.isAdmin && <span>Edit</span>} {college.name}
//                         </p>
//                         <button
//                             className="text-3xl outline-none text-blue focus:outline-none"
//                             onClick={() => {
//                                 setClose(false)
//                             }}
//                         >
//                             <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className="h-10 w-10"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                             >
//                                 <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     strokeWidth={2}
//                                     d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
//                                 />
//                             </svg>
//                         </button>
//                     </Dialog.Title>

//                     <Form
//                         method="post"
//                         onSubmit={() => {
//                             setClose(false)
//                         }}
//                     >
//                         <fieldset disabled={!user.isAdmin}>
//                             <div className="grid grid-cols-3 gap-4">
//                                 <input type="hidden" name="type" value="edit" />
//                                 <input type="hidden" name="college_id" value={college._id.$oid} />
//                                 <div className="flex flex-col gap-5">
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="name">Name</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="name"
//                                             name="name"
//                                             placeholder="name"
//                                             defaultValue={college.name}
//                                             required
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="email">Contact Email</label>
//                                         <input
//                                             type="email"
//                                             className="w-3/5 rounded-sm"
//                                             id="email"
//                                             name="email"
//                                             placeholder="contact email"
//                                             defaultValue={college.email}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="phoneNumber">Phone Number</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="phoneNumber"
//                                             name="phoneNumber"
//                                             placeholder="phone number"
//                                             defaultValue={college.phoneNumber}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="avgACT">Average ACT</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="avgACT"
//                                             name="avgACT"
//                                             placeholder="avgACT"
//                                             defaultValue={college.avgACT}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="avgSAT">Average SAT</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="avgSAT"
//                                             name="avgSAT"
//                                             placeholder="avgSAT"
//                                             defaultValue={college.avgSAT}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="avgGPA">Average GPA</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="avgGPA"
//                                             name="avgGPA"
//                                             placeholder="avgGPA"
//                                             defaultValue={college.avgGPA}
//                                         />
//                                     </div>
//                                 </div>
//                                 <div className="flex flex-col gap-5">
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="ranking">School Ranking</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="ranking"
//                                             name="ranking"
//                                             placeholder="school ranking"
//                                             defaultValue={college.ranking}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="portalLink">Website link</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="portalLink"
//                                             name="portalLink"
//                                             placeholder="Portal link"
//                                             defaultValue={college.portalLink}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="worthVisiting">Worth Visting</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="worthVisiting"
//                                             name="worthVisiting"
//                                             placeholder="worth visiting"
//                                             defaultValue={college.worthVisiting}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="isLAC">Is Liberal Arts College?</label>
//                                         <select
//                                             name="isLAC"
//                                             id="isLAC"
//                                             defaultValue={`${college.isLAC}`}
//                                             className="w-3/5 rounded-sm"
//                                         >
//                                             <option value="">Select option</option>
//                                             <option value="true">LAC</option>
//                                             <option value="false">non-LAC</option>
//                                         </select>
//                                     </div>

//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="majorTransferDifficulty">
//                                             Major Transfer Difficulty
//                                         </label>
//                                         <TextArea
//                                             placeholder="Major transfer info"
//                                             id="majorTransferDifficulty"
//                                             name="majorTransferDifficulty"
//                                             defaultValue={college.majorTransferDifficulty}
//                                             className="w-3/5"
//                                         />
//                                     </div>
//                                 </div>
//                                 <div className="flex flex-col gap-5">
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="country">Country</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="country"
//                                             name="country"
//                                             placeholder="country"
//                                             defaultValue={college.location.country}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="state">State</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="state"
//                                             name="state"
//                                             placeholder="state"
//                                             defaultValue={college.location.state}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="city">City</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="city"
//                                             name="city"
//                                             placeholder="city"
//                                             defaultValue={college.location.city}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between gap-16">
//                                         <label htmlFor="address">Address</label>
//                                         <input
//                                             type="text"
//                                             className="w-3/5 rounded-sm"
//                                             id="address"
//                                             name="address"
//                                             placeholder="address"
//                                             defaultValue={college.location.address}
//                                         />
//                                     </div>
//                                 </div>
//                             </div>
//                             <section>
//                                 <h3 className="font-bold text-blue text-2xl py-8">Application</h3>
//                                 <section className="grid grid-cols-2 gap-12">
//                                     <div className="flex flex-col space-y-5">
//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="appType">Application Type</label>
//                                             {/* <select
//                                             name="typeOfApp"
//                                             id="appType"
//                                             defaultValue={college.typeOfApp}
//                                         >
//                                             {/* <option value="">Application type</option>
//                                             <option value="Coalition Application">
//                                                 Coalition Application
//                                             </option>
//                                             <option value="UC App">UC App</option>
//                                             <option value="Common Application">Common Application</option>
//                                         </select> */}

//                                             <input
//                                                 type="text"
//                                                 id="appType"
//                                                 name="typeOfApp"
//                                                 defaultValue={college.typeOfApp}
//                                                 className="w-3/5 rounded-sm"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="earlyDate">Early date</label>
//                                             <input
//                                                 type="text"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="earlyDate"
//                                                 name="earlyDate"
//                                                 placeholder="early date"
//                                                 defaultValue={college.earlyDate}
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="regularDate">Regular date</label>
//                                             <input
//                                                 type="text"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="regularDate"
//                                                 name="regularDate"
//                                                 placeholder="regular date"
//                                                 defaultValue={college.regularDate}
//                                             />
//                                         </div>

//                                         <div>
//                                             <label className="py-5">Early type</label>
//                                             <input
//                                                 type="hidden"
//                                                 name="earlyTypes"
//                                                 ref={earlyTypesRef}
//                                             />
//                                             <div className="flex gap-2">
//                                                 <input
//                                                     type="checkbox"
//                                                     id="priority"
//                                                     checked={checkIfItemExists('early_priority')}
//                                                     onChange={() =>
//                                                         handleCheckItem('early_priority')
//                                                     }
//                                                 />
//                                                 <label htmlFor="priority">Priority</label>
//                                             </div>

//                                             <div className="flex gap-2">
//                                                 <input
//                                                     type="checkbox"
//                                                     id="rea"
//                                                     onChange={() => handleCheckItem('early_rea')}
//                                                     checked={checkIfItemExists('early_rea')}
//                                                 />
//                                                 <label htmlFor="rea">
//                                                     Restricted Early Action(REA)
//                                                 </label>
//                                             </div>

//                                             <div className="flex gap-2">
//                                                 <input
//                                                     type="checkbox"
//                                                     id="ea"
//                                                     name="Early Action (EA)"
//                                                     checked={checkIfItemExists('early_ea')}
//                                                     onChange={() => handleCheckItem('early_ea')}
//                                                 />
//                                                 <label htmlFor="ea">Early Action(EA)</label>
//                                             </div>

//                                             <div className="flex gap-2">
//                                                 <input
//                                                     type="checkbox"
//                                                     id="ed"
//                                                     checked={checkIfItemExists('early_ed')}
//                                                     onChange={() => handleCheckItem('early_ed')}
//                                                 />
//                                                 <label htmlFor="ed">Early Dicision (ED)</label>
//                                             </div>

//                                             <div className="flex gap-2">
//                                                 <input
//                                                     type="checkbox"
//                                                     id="ed2"
//                                                     checked={checkIfItemExists('early_ed2')}
//                                                     onChange={() => handleCheckItem('early_ed2')}
//                                                 />
//                                                 <label htmlFor="ed2">
//                                                     Early Dicision II (EDII)
//                                                 </label>
//                                             </div>

//                                             <div className="flex gap-2">
//                                                 <input
//                                                     type="checkbox"
//                                                     id="N/A"
//                                                     value="N/A"
//                                                     checked={checkIfItemExists('early_na')}
//                                                     onChange={() => handleCheckItem('early_na')}
//                                                 />
//                                                 <label htmlFor="N/A">N/A</label>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     <div className="flex flex-col space-y-5">
//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="lastACTForEarly">
//                                                 Last ACT for Early
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="lastACTForEarly"
//                                                 name="lastACTForEarly"
//                                                 placeholder="last ACT for early"
//                                                 defaultValue={college.lastACTForEarly}
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="lastACTForRegular">
//                                                 Last ACT for Regular
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="lastACTForRegular"
//                                                 name="lastACTForRegular"
//                                                 placeholder="last ACT for regular"
//                                                 defaultValue={college.lastACTForRegular}
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="lastSATForEarly">
//                                                 Last SAT for Early
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="lastSATForEarly"
//                                                 name="lastSATForEarly"
//                                                 placeholder="last SAT for early"
//                                                 defaultValue={college.lastSATForEarly}
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="lastSATForRegular">
//                                                 Last SAT for Regular
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="lastSATForRegular"
//                                                 name="lastSATForRegular"
//                                                 placeholder="last SAT for regular"
//                                                 defaultValue={college.lastSATForRegular}
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="numTeacherRecsRequired">
//                                                 # Teachers Rec required
//                                             </label>
//                                             <input
//                                                 type="number"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="numTeacherRecsRequired"
//                                                 name="numTeacherRecsRequired"
//                                                 placeholder="# Teachers Rec required"
//                                                 defaultValue={college.numTeacherRecsRequired}
//                                             />
//                                         </div>

//                                         <div className="flex justify-between gap-8">
//                                             <label htmlFor="maxExtraTeacherRecs">
//                                                 Max # Teacher Recs
//                                             </label>
//                                             <input
//                                                 type="number"
//                                                 className="w-3/5 rounded-sm"
//                                                 id="maxExtraTeacherRecs"
//                                                 name="maxExtraTeacherRecs"
//                                                 placeholder="max # Teacher Recs"
//                                                 defaultValue={college.maxExtraTeacherRecs}
//                                             />
//                                         </div>
//                                     </div>
//                                 </section>
//                             </section>
//                             <section>
//                                 <h2 className="text-blue text-2xl font-bold">Notes</h2>
//                                 <div className="grid grid-cols-2 gap-4 py-5">
//                                     <div className="flex flex-col gap-5">
//                                         <div className="flex justify-between">
//                                             <label htmlFor="notes">General Notes</label>
//                                             <TextArea
//                                                 placeholder="This school is"
//                                                 name="notes"
//                                                 defaultValue={college.notes}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="majorsOffered">Major Offered</label>
//                                             <TextArea
//                                                 placeholder="Majors offered"
//                                                 name="majorsOffered"
//                                                 defaultValue={college.majorsOffered}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="admissionsNotes">Admission Notes</label>
//                                             <TextArea
//                                                 placeholder="Admission Notes"
//                                                 name="admissionsNotes"
//                                                 defaultValue={college.admissionsNotes}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="intlStudentInfo">
//                                                 International Student Info
//                                             </label>
//                                             <TextArea
//                                                 placeholder="International Student Info"
//                                                 id="intlStudentInfo"
//                                                 name="intlStudentInfo"
//                                                 defaultValue={college.intlStudentInfo}
//                                                 className="w-3/5"
//                                             />
//                                         </div>
//                                     </div>
//                                     <div className="flex flex-col gap-5">
//                                         <div className="flex justify-between">
//                                             <label htmlFor="offCampusInterviewInfo">
//                                                 Off Campus Interview Info
//                                             </label>
//                                             <TextArea
//                                                 placeholder="Off Campus Interview Info"
//                                                 name="offCampusInterviewInfo"
//                                                 id="offCampusInterviewInfo"
//                                                 defaultValue={college.offCampusInterviewInfo}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="onCampusInterviewInfo">
//                                                 On Campus Interview Info
//                                             </label>
//                                             <TextArea
//                                                 placeholder="On Campus Interview Info"
//                                                 name="onCampusInterviewInfo"
//                                                 id="onCampusInterviewInfo"
//                                                 defaultValue={college.onCampusInterviewInfo}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="portfolioInfo">Portfolio Info</label>
//                                             <TextArea
//                                                 placeholder="Portfolio Info"
//                                                 name="portfolioInfo"
//                                                 id="portfolioInfo"
//                                                 defaultValue={college.portfolioInfo}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="address">Rec Letter Info</label>
//                                             <TextArea
//                                                 placeholder="Rec Letter Info"
//                                                 name="extraRecLetterInfo"
//                                                 defaultValue={college.extraRecLetterInfo}
//                                                 className="w-3/5"
//                                             />
//                                         </div>

//                                         <div className="flex justify-between">
//                                             <label htmlFor="updateLetterInstructions">
//                                                 Update Letter Instructions
//                                             </label>
//                                             <TextArea
//                                                 placeholder="Update Letter Instructions"
//                                                 name="updateLetterInstructions"
//                                                 id="updateLetterInstructions"
//                                                 defaultValue={college.updateLetterInstructions}
//                                                 className="w-3/5"
//                                             />
//                                         </div>
//                                     </div>
//                                 </div>
//                             </section>

//                             {/* TODO: <section>
//     <h3>MISC</h3>
//     <p>Upload files here</p>
// </section> */}

//                             {user.isAdmin && (
//                                 <input
//                                     type="submit"
//                                     value={transition.state === 'submitting' ? 'Saving...' : 'Save'}
//                                     className="bg-blue py-2 px-5 rounded-md text-white cursor-pointer"
//                                 />
//                             )}
//                         </fieldset>
//                     </Form>

//                     <Form method="post" reloadDocument className="py-4">
//                         <input name="college_id" type="hidden" defaultValue={college._id.$oid} />

//                         <input type="hidden" name="type" value="delete" />

//                         {user.isAdmin && (
//                             <input
//                                 type="submit"
//                                 value={transition.state === 'submitting' ? 'Deleting...' : 'Delete'}
//                                 className="bg-blue py-2 px-5 rounded-md text-white cursor-pointer"
//                             />
//                         )}
//                     </Form>

//                     <p className="italic text-right">
//                         last updated: {formatDate(college.lastUpdated)}
//                     </p>
//                 </div>
//             </div>
//         </Dialog>
//     )
// }

import React from 'react'

export default function EditCollegeModal() {
	return (
		<div>EditCollegeModal</div>
	)
}
