module.exports = {
	content: ['./app/**/*.{ts,tsx}'],
	theme: {
		colors: {
			bg: '#fdfcfc',
			card: '#e0e0e0',
			subtext: '#555',
			shadow: '#00000066',
			white: '#fff',
			blue: '#274060',
			primary: '#f8bd7f',
			error: '#f44',
			hover: '#ffead4',
			link: '#2a74eb',
			alternateTable: '#dddddd',
			subheader: '#758293',
			lightSubHeader: '#e0e0e0',
			lightBg: 'RGB(243, 243, 243)',
			lightBorder: 'RGB(207, 207, 207)',
			overlay: 'rgba(0, 0, 0, 0.9)',
			cyan: '#06b6d4'
		},
		fontFamily: {
			primary: ['Inter', 'sans-serif']
		},
		fontSize: {
			xs: '0.75rem',
			sm: '0.875rem',
			base: '1rem',
			lg: '1.125rem',
			xl: '1.25rem',
			'2xl': '1.5rem',
			'3xl': '1.875rem',
			'4xl': '2.25rem',
			subtext: '0.92em',
			label: '0.8em'
		},
		extend: {
			typography: (theme) => ({
				default: {
					css: {
						color: theme('colors.text'),
						fontFamily: theme('fontFamily.primary'),
						fontSize: theme('fontSize.base'),
						lineHeight: '1.5'
					},
					h1: {
						'font-weight': 700,
						'font-size': '2em'
					},
					h2: {
						'font-weight': 600,
						'font-size': '1.4em',
						opacity: 0.9
					},
					h3: {
						'font-weight': 600,
						'font-size': '1em',
						opacity: 0.7
					}
				}
			}),
			gridTemplateColumns: {
				subjects: 'repeat(auto-fit, minmax(max-content, 1fr))'
			},
			gridAutoRows: {
				subjects: 'max-content'
			}
		}
	},
	variants: {},
	plugins: [require('@tailwindcss/typography'), require('@tailwindcss/forms')]
}
