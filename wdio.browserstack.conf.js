import { config as baseConfig } from './wdio.conf.js';

const base = baseConfig.capabilities[ 0 ];
const useLocalTunnel = [ 'localhost', '127.0.0.1' ].includes( new URL( process.env.MW_SERVER ).hostname );

export const config = {
	...baseConfig,
	user: process.env.BROWSERSTACK_USERNAME,
	key: process.env.BROWSERSTACK_ACCESS_KEY,
	hostname: 'hub.browserstack.com',
	services: [
		[ 'browserstack', {
			browserstackLocal: useLocalTunnel,
			...( useLocalTunnel && {
				opts: {
					localIdentifier: 'mediawiki-testing-2'
				}
			} ),
			testObservability: true,
			testObservabilityOptions: {
				projectName: 'mediawiki-testing-2',
				buildName: 'mediawiki-testing-2'
			}
		} ]
	],
	maxInstances: 1,
	useBrowserHeadless: false,
	capabilities: [ {
		'mw:user': base[ 'mw:user' ],
		'mw:pwd': base[ 'mw:pwd' ],
		'mw:screenshotPath': base[ 'mw:screenshotPath' ],
		'mw:width': base[ 'mw:width' ],
		'mw:height': base[ 'mw:height' ],
		browserName: 'chrome',
		'wdio:enforceWebDriverClassic': true,
		'bstack:options': {
			os: 'Windows',
			osVersion: '11',
			browserVersion: 'latest',
			projectName: 'mediawiki-testing-2',
			buildName: 'mediawiki-testing-2',
			local: useLocalTunnel,
			...( useLocalTunnel && { localIdentifier: 'mediawiki-testing-2' } )
		}
	} ]
};
