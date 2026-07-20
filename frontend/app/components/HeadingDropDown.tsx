import { Menu, Transition } from '@headlessui/react'
import { Fragment } from 'react'
import { Link } from '@remix-run/react'
import { classNames } from '~/utils/others'

type Links = {
    label: string
    url: string
}
interface DropDownProps {
    name: string
    options: Links[]
}

export default function DropDown({ name, options }: DropDownProps) {
	return (
		<Menu as="section" className="relative inline-block text-left z-50">
			<div>
				<Menu.Button className="text-blue text-[1.2rem] font-bold">{name}</Menu.Button>
			</div>
			<Transition
				as={Fragment}
				enter="transition ease-out duration-100"
				enterFrom="transform opacity-0 scale-95"
				enterTo="transform opacity-100 scale-100"
				leave="transition ease-in duration-75"
				leaveFrom="transform opacity-100 scale-100"
				leaveTo="transform opacity-0 scale-95"
			>
				<Menu.Items className="origin-top-right absolute right-0 mt-2 w-[18rem] rounded-md bg-white ring-1 ring-shadow  focus:outline-none">
					<div className="py-1">
						{options.map((item, index) => (
							<Menu.Item key={index}>
								{({ active }) => (
									<Link
										to={item.url}
										className={classNames(
											active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
											'w-full block py-2 px-[10px]  font-600 text-[1em] text-blue hover:text-primary'
										)}
									>
										{item.label}
									</Link>
								)}
							</Menu.Item>
						))}
					</div>
				</Menu.Items>
			</Transition>
		</Menu>
	)
}
