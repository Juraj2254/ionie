/**
 * Waitlist signup → Supabase.
 *
 * Posts straight to the PostgREST endpoint. No plugin, no WordPress round trip,
 * nothing stored in the WP database.
 *
 * Two things here are load-bearing and should not be "simplified" later:
 *
 *   1. `Prefer: return=minimal` — asks PostgREST not to return the inserted row.
 *      Returning it would require SELECT on the table, and SELECT is exactly
 *      what the RLS policy withholds from the anon role. Switch this to
 *      `return=representation` and every insert starts failing.
 *
 *   2. HTTP 409 is treated as success. The unique index on lower(email) means a
 *      repeat signup conflicts. The person did what we asked; telling them it
 *      failed would be wrong, and confirming "you are already on the list"
 *      would leak list membership to anyone who guesses an address.
 */
( function () {
	'use strict';

	var config = window.ENERGO_LP || {};
	// The section carries id="prijava" for the hero's anchor link; the form has
	// its own id so the two never collide.
	var form = document.getElementById( 'energo-signup-form' );

	if ( ! form ) {
		return;
	}

	var status = form.querySelector( '.energo-form__status' );
	var submit = form.querySelector( 'button[type="submit"]' );
	var loadedAt = Date.now();

	function say( message, isError ) {
		if ( ! status ) {
			return;
		}
		status.textContent = message;
		status.classList.toggle( 'is-error', !! isError );
	}

	form.addEventListener( 'submit', function ( event ) {
		event.preventDefault();

		if ( ! config.supabaseUrl || ! config.supabaseAnonKey ) {
			say( 'Obrazac nije konfiguriran.', true );
			return;
		}

		var data = new FormData( form );

		// Honeypot: a real person leaves this empty. Fail silently so bots
		// cannot tell the difference between success and rejection.
		if ( data.get( 'website' ) ) {
			say( config.strings.success );
			form.reset();
			return;
		}

		// Nobody reads a consent notice and fills a form in under three seconds.
		if ( Date.now() - loadedAt < 3000 ) {
			say( config.strings.success );
			form.reset();
			return;
		}

		var email = ( data.get( 'email' ) || '' ).trim();

		if ( ! email || ! data.get( 'consent' ) ) {
			say( config.strings.invalid, true );
			return;
		}

		submit.disabled = true;
		say( config.strings.sending );

		fetch( config.supabaseUrl.replace( /\/$/, '' ) + '/rest/v1/waitlist', {
			method: 'POST',
			headers: {
				'apikey': config.supabaseAnonKey,
				'Authorization': 'Bearer ' + config.supabaseAnonKey,
				'Content-Type': 'application/json',
				'Prefer': 'return=minimal'
			},
			body: JSON.stringify( {
				email: email,
				would_try_october: data.get( 'would_try_october' ) === 'yes',
				consent: true,
				consent_text_version: config.consentVersion,
				source: 'landing'
			} )
		} )
			.then( function ( response ) {
				if ( response.ok || 409 === response.status ) {
					say( config.strings.success );
					form.reset();
					return;
				}
				say( config.strings.error, true );
				submit.disabled = false;
			} )
			.catch( function () {
				say( config.strings.error, true );
				submit.disabled = false;
			} );
	} );
} )();
