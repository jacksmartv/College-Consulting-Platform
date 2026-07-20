/**
 * @type {import('@remix-run/dev/config').AppConfig}
 */
module.exports = {
	ignoredRouteFiles: ['**/.*'],
	serverDependenciesToBundle: [
		'@headlessui/react'
	],
	future: {
		v2_errorBoundary: true,
		v2_routeConvention: true,
		v2_meta: true,
		v2_normalizeFormMethod: true
	},
	serverModuleFormat: 'cjs',
	tailwind: true
}
