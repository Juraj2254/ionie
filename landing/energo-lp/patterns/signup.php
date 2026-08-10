<?php
/**
 * Title: Signup
 * Slug: energo-lp/signup
 * Categories: energo-lp
 * Description: Email capture, October qualifying question, explicit consent.
 *
 * The form is a core/html block on purpose. Raw markup avoids the block
 * validation failures that hand-authored complex block trees are prone to,
 * and keeps the form free of any plugin dependency.
 *
 * CONSENT TEXT IS A PLACEHOLDER. It must be finalised before the first
 * address is collected, and the ENERGO_CONSENT_VERSION constant in
 * wp-config.php must be bumped whenever the wording changes — that is the
 * only way to know later which participants agreed to which text.
 *
 * @package energo-lp
 */

?>
<!-- wp:group {"tagName":"section","metadata":{"name":"Signup"},"anchor":"prijava","style":{"spacing":{"padding":{"top":"var:preset|spacing|xl","bottom":"var:preset|spacing|xl"}}},"layout":{"type":"constrained"}} -->
<section class="wp-block-group" id="prijava" style="padding-top:var(--wp--preset--spacing--xl);padding-bottom:var(--wp--preset--spacing--xl)"><!-- wp:heading -->
<h2 class="wp-block-heading">Prijava za ispitivanje</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>[Kratko objašnjenje: ispitivanje počinje u listopadu, traje tri tjedna, sudjelovanje je dobrovoljno.]</p>
<!-- /wp:paragraph -->

<!-- wp:html -->
<form id="energo-signup-form" class="energo-form" novalidate>
	<div class="energo-form__field">
		<label for="energo-email">Adresa e-pošte</label>
		<input type="email" id="energo-email" name="email" autocomplete="email" required>
	</div>

	<fieldset class="energo-form__field">
		<legend>Bi li ovo probao/la u listopadu?</legend>
		<label class="energo-form__choice">
			<input type="radio" name="would_try_october" value="yes" required>
			<span>Da</span>
		</label>
		<label class="energo-form__choice">
			<input type="radio" name="would_try_october" value="no">
			<span>Nisam siguran/na</span>
		</label>
	</fieldset>

	<div class="energo-form__field">
		<label class="energo-form__choice">
			<input type="checkbox" name="consent" value="1" required>
			<span>[PLACEHOLDER PRIVOLE — Suglasan/na sam da se moja adresa e-pošte koristi isključivo za kontakt u vezi sa sudjelovanjem u istraživanju u sklopu završnog rada. Podatke ne dijelimo s trećim stranama. Privolu mogu povući u bilo kojem trenutku.]</span>
		</label>
	</div>

	<div class="energo-form__hp" aria-hidden="true">
		<label for="energo-website">Ne popunjavaj ovo polje</label>
		<input type="text" id="energo-website" name="website" tabindex="-1" autocomplete="off">
	</div>

	<button type="submit" class="wp-element-button">Prijavi se</button>

	<p class="energo-form__status" role="status" aria-live="polite"></p>
</form>
<!-- /wp:html --></section>
<!-- /wp:group -->
