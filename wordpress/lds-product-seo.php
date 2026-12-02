<?php
/**
 * Plugin Name: LDS – Product SEO fields
 * Description: Adds a dedicated "SEO description" field (ACF) to products, exposed in the REST API
 *              (acf.seo_description) and read by the Nuxt front end for the meta description.
 *              If the field is empty, the front end generates the description from the start of the
 *              product content.
 * Version:     1.0.0
 *
 * Installation: drop this file into wp-content/mu-plugins/ (create the folder if it doesn't exist).
 * Requires ACF (Advanced Custom Fields) 5.11+ or 6.x.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('acf/init', function () {
    if (!function_exists('acf_add_local_field_group')) {
        return;
    }

    acf_add_local_field_group(array(
        'key'                   => 'group_lds_product_seo',
        'title'                 => 'SEO',
        'fields'                => array(
            array(
                'key'          => 'field_lds_product_seo_description',
                'label'        => 'Meta description',
                'name'         => 'seo_description',
                'type'         => 'textarea',
                'instructions' => 'Short description shown in search results (ideally 150–160 characters, plain text). Leave empty to generate it automatically from the start of the product description.',
                'required'     => 0,
                'maxlength'    => 160,
                'rows'         => 3,
                'new_lines'    => '',
            ),
        ),
        'location'              => array(
            array(
                array(
                    'param'    => 'post_type',
                    'operator' => '==',
                    'value'    => 'product',
                ),
            ),
        ),
        'position'              => 'side',
        'style'                 => 'default',
        'active'                => true,
        'show_in_rest'          => 1,
    ));
});
