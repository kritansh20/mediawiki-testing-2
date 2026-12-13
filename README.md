# mediawiki-testing-2

WebdriverIO end-to-end suite (84 tests, 12 specs) for a MediaWiki testbed: core with the Vector skin and the Popups, TextExtracts, PageImages, EventLogging and CentralNotice extensions. It runs against a local wiki, either in local Chrome or on BrowserStack Automate.

Specs live in `tests/specs`, page objects (all selectors) in `tests/pageobjects`, generated upload files in `tests/fixtures`.

## Requirements

- Node.js 20+
- A running wiki, by default the Render one at `https://mediawiki-testing-2.onrender.com/` (open its root or `/wiki/Main_Page`; a bare `/w` redirects to the container's internal port and never loads) with an admin account
- Chrome, for local runs

## Environment

| Variable | Example | Purpose |
| --- | --- | --- |
| `MW_SERVER` | `https://mediawiki-testing-2.onrender.com` | Wiki origin |
| `MW_SCRIPT_PATH` | `/w` | Script path of the wiki |
| `MEDIAWIKI_USER` | `Admin` | Admin user the tests log in as |
| `MEDIAWIKI_PASSWORD` | | Password of that user |
| `BROWSERSTACK_USERNAME` | | BrowserStack runs only |
| `BROWSERSTACK_ACCESS_KEY` | | BrowserStack runs only |

`MW_SERVER` must be the exact origin the wiki itself uses (its `$wgServer`: `https://mediawiki-testing-2.onrender.com` for the Render wiki, `http://localhost:8090` for the local container). With another host for the same wiki, such as `127.0.0.1` for the local one, the login cookie is set for that host and lost on the wiki's redirect, and every test that logs in fails with "Cannot submit login form".

The tests read these values from your untracked `.env` (loaded by `load-env.js`), or from your shell. Run the suite with the commands below as they are: never source another env file over them.

## Run locally

```sh
npm install
MW_SERVER=https://mediawiki-testing-2.onrender.com MW_SCRIPT_PATH=/w MEDIAWIKI_USER=Admin MEDIAWIKI_PASSWORD=... npx wdio wdio.conf.js
```

One spec: `npx wdio wdio.conf.js --spec tests/specs/pageediting.js`.

## Run on BrowserStack Automate

```sh
export BROWSERSTACK_USERNAME=... BROWSERSTACK_ACCESS_KEY=...
MW_SERVER=https://mediawiki-testing-2.onrender.com MW_SCRIPT_PATH=/w MEDIAWIKI_USER=Admin MEDIAWIKI_PASSWORD=... npx wdio wdio.browserstack.conf.js
```

`wdio.browserstack.conf.js` runs Chrome latest on Windows 11. When `MW_SERVER` points at `localhost` or `127.0.0.1` it starts BrowserStack Local (identifier `mediawiki-testing-2`) so the remote browser can reach the wiki; when it is a public URL (for example a tunnel to the wiki) it connects directly. Set `MW_API_SERVER` (for example `http://localhost:8090`) to send the suite's own API setup calls straight to the wiki instead of through that public URL. It reports to Test Observability under project and build `mediawiki-testing-2`. Uploads go through `browser.uploadFile`, so the file tests work on remote browsers too.
