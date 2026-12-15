/**
 * Internal dependencies
 */
const propertyValues = require( './property-values' );

/**
 * Run the property values audit with specific properties
 * as a single audit.
 *
 * @param {Array}   files               List of CSS file objects.
 * @param {Object}  [options]           Audit options.
 * @param {boolean} [options.all=false] Whether to return all counts instead of top/bottom 10.
 * @return {Object} Object containing audit data.
 */
module.exports = function ( files = [], options = {} ) {
	const properties = [
		'font-family',
		'font-size',
		'font-style',
		'font-weight',
		'line-height',
		'letter-spacing',
		'text-align',
		'text-decoration',
		'text-indent',
		'text-overflow',
		'text-shadow',
		'text-transform',
		'white-space',
		'word-break',
	];

	const results = properties.map( ( property ) => {
		return propertyValues( files, property, options ).results;
	} );

	return {
		audit: 'typography',
		name: `Typography`,
		results: results.flat(),
	};
};
