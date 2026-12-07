import Page from 'wdio-mediawiki/Page.js';

class AccountsPage extends Page {
	get formError() {
		return $( '#mw-content-text .cdx-message--error' );
	}

	get retypeValidationMessage() {
		return $( '.cdx-field:has(#wpRetype) .cdx-field__validation-message .cdx-message__content' );
	}

	get usernameValidationMessage() {
		return $( '.cdx-field:has(#wpName2) .cdx-field__validation-message .cdx-message__content' );
	}

	get passwordValidationMessage() {
		return $( '.cdx-field:has(#wpPassword2) .cdx-field__validation-message .cdx-message__content' );
	}

	get heading() {
		return $( '#firstHeading' );
	}

	get editTab() {
		return $( '#ca-edit' );
	}

	get missingPageNotice() {
		return $( '.noarticletext' );
	}

	get displayedContent() {
		return $( '#mw-content-text .mw-parser-output' );
	}

	get displayedHistory() {
		return $( '#pagehistory' );
	}

	get loginLink() {
		return $( '#pt-login-2 a' );
	}

	async openUserPage( username ) {
		await super.openTitle( `User:${ username }` );
	}

	async openUserTalkPage( username ) {
		await super.openTitle( `User_talk:${ username }` );
	}

	async openHistory( title ) {
		await super.openTitle( title, { action: 'history' } );
	}

	async getLoggedInUserName() {
		return browser.execute( () => mw.config.get( 'wgUserName' ) );
	}
}

export default new AccountsPage();
