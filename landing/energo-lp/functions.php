<?php
/**
 * Energo LP — theme setup.
 *
 * Deliberately minimal. In a block theme the design system lives in theme.json;
 * PHP is only here to enqueue assets and register the pattern category.
 *
 * @package energo-lp
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ENERGO_LP_VERSION = '0.1.0';

/**
 * Theme supports.
 */
function energo_lp_setup() {
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'editor-styles' );
	add_editor_style( 'assets/css/custom.css' );
	load_theme_textdomain( 'energo-lp', get_template_directory() . '/languages' );
}
add_action( 'after_setup_theme', 'energo_lp_setup' );

/**
 * Front-end assets.
 *
 * The signup script loads only on the front page — it is the only page with a form.
 */
function energo_lp_enqueue_assets() {
	wp_enqueue_style(
		'energo-lp-style',
		get_stylesheet_uri(),
		array(),
		ENERGO_LP_VERSION
	);

	wp_enqueue_style(
		'energo-lp-custom',
		get_template_directory_uri() . '/assets/css/custom.css',
		array( 'energo-lp-style' ),
		ENERGO_LP_VERSION
	);

	if ( ! is_front_page() ) {
		return;
	}

	wp_enqueue_script(
		'energo-lp-signup',
		get_template_directory_uri() . '/assets/js/signup.js',
		array(),
		ENERGO_LP_VERSION,
		true
	);

	/*
	 * Supabase credentials come from wp-config.php, not from this repository.
	 *
	 * The anon key is publishable by design and is expected to be readable in the
	 * page source. What protects the data is the row-level security policy —
	 * INSERT is granted to the anon role, SELECT is not. See supabase/waitlist.sql.
	 */
	wp_add_inline_script(
		'energo-lp-signup',
		'window.ENERGO_LP = ' . wp_json_encode(
			array(
				'supabaseUrl'     => defined( 'ENERGO_SUPABASE_URL' ) ? ENERGO_SUPABASE_URL : '',
				'supabaseAnonKey' => defined( 'ENERGO_SUPABASE_ANON_KEY' ) ? ENERGO_SUPABASE_ANON_KEY : '',
				'consentVersion'  => defined( 'ENERGO_CONSENT_VERSION' ) ? ENERGO_CONSENT_VERSION : '2026-07-v1',
				'strings'         => array(
					'sending' => __( 'Šalje se…', 'energo-lp' ),
					'success' => __( 'Hvala. Javit ćemo se u listopadu.', 'energo-lp' ),
					'error'   => __( 'Nešto je pošlo po zlu. Pokušaj ponovno.', 'energo-lp' ),
					'invalid' => __( 'Provjeri adresu e-pošte i privolu.', 'energo-lp' ),
				),
			)
		) . ';',
		'before'
	);
}
add_action( 'wp_enqueue_scripts', 'energo_lp_enqueue_assets' );

/**
 * Pattern category so the theme's sections group together in the inserter.
 */
function energo_lp_register_pattern_category() {
	register_block_pattern_category(
		'energo-lp',
		array( 'label' => __( 'Energo LP sections', 'energo-lp' ) )
	);
}
add_action( 'init', 'energo_lp_register_pattern_category' );
