import Page from 'wdio-mediawiki/Page.js';
import { waitForModuleState } from 'wdio-mediawiki/Util.js';

class PreferencesPage extends Page {
	get saveButton() {
		return $( '#prefcontrol button' );
	}

	get successMessage() {
		return $( '.mw-notification-type-info' );
	}

	get languageField() {
		return $( '.oo-ui-fieldLayout-field:has(#mw-input-wplanguage)' );
	}

	get languageInput() {
		return this.languageField.$( '.cdx-lookup input' );
	}

	get languageSelect() {
		return $( '#mw-input-wplanguage' );
	}

	get timezoneDropdown() {
		return $( '#wpTimeCorrection .oo-ui-dropdownWidget-handle' );
	}

	get localTime() {
		return $( '#wpLocalTime' );
	}

	get bodyElement() {
		return $( 'body' );
	}

	get htmlElement() {
		return $( 'html' );
	}

	skinRadio( skin ) {
		return $( `#mw-prefsection-rendering input[type="radio"][value="${ skin }"]` );
	}

	dateFormatRadio( format ) {
		return $( `#mw-prefsection-rendering input[type="radio"][value="${ format }"]` );
	}

	get languageLookupPending() {
		return this.languageField.$( '.cdx-lookup--pending' );
	}

	languageOption( label ) {
		return this.languageField.$( `.cdx-menu-item=${ label }` );
	}

	timezoneOption( zone ) {
		return $( `.oo-ui-menuOptionWidget=${ zone }` );
	}

	async open( section ) {
		await super.openTitle( 'Special:Preferences', {}, `mw-prefsection-${ section }` );
		await waitForModuleState( 'mediawiki.special.preferences.ooui' );
	}

	async clickCentered( element ) {
		await browser.execute( ( el ) => el.scrollIntoView( { block: 'center' } ), await element );
		await element.click();
	}

	async chooseDateFormat( format ) {
		await this.clickCentered( this.dateFormatRadio( format ) );
	}

	async save() {
		await this.saveButton.waitForClickable();
		await this.saveButton.click();
		await this.successMessage.waitForDisplayed();
	}

	async setSkin( skin ) {
		await this.open( 'rendering' );
		await this.clickCentered( this.skinRadio( skin ) );
		await this.save();
	}

	async setLanguage( code, name ) {
		const label = `${ code } · ${ name }`;
		await this.open( 'personal' );
		await this.languageInput.waitForDisplayed();
		await browser.waitUntil( async () => {
			await this.languageInput.click();
			const typed = await this.languageInput.getValue();
			await browser.keys( [ 'End', ...Array( typed.length ).fill( 'Backspace' ) ] );
			await browser.waitUntil( async () => await this.languageInput.getValue() === '' );
			await this.languageInput.addValue( name );
			return await this.languageInput.getValue() === name;
		}, { timeoutMsg: `could not type ${ name } into the language lookup` } );
		await browser.waitUntil( async () => {
			if ( await this.languageSelect.getValue() === code ) {
				return true;
			}
			if ( await this.languageLookupPending.isExisting() ) {
				return false;
			}
			const option = this.languageOption( label );
			if ( !await option.isDisplayed() ) {
				return false;
			}
			try {
				await option.scrollIntoView( { block: 'nearest' } );
				await option.click();
			} catch ( err ) {
				return false;
			}
			return await this.languageSelect.getValue() === code;
		}, { timeout: 20000, timeoutMsg: `could not choose ${ label } in the language lookup` } );
		await browser.keys( 'Tab' );
		await this.languageOption( label ).waitForDisplayed( { reverse: true } );
		await this.save();
	}

	async setDateFormatAndTimezone( format, zone ) {
		await this.open( 'rendering' );
		await this.chooseDateFormat( format );
		await this.clickCentered( this.timezoneDropdown );
		await this.timezoneOption( zone ).waitForDisplayed();
		await this.timezoneOption( zone ).click();
		await this.save();
	}

	async getUserOption( name ) {
		return browser.execute( ( optionName ) => mw.user.options.get( optionName ), name );
	}
}

export default new PreferencesPage();
