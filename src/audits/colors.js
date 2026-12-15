/**
 * External dependencies
 */
const { parse } = require( 'postcss' );
const { parse: parseValue } = require( 'postcss-values-parser' );
const tinycolor2 = require( 'tinycolor2' );

/**
 * Internal dependencies
 */
const getValuesCount = require( '../utils/get-values-count' );
const getRankedResults = require( '../utils/ranked-results' );

module.exports = function ( files = [], { all = false } = {} ) {
	const colors = [];

	files.forEach( ( { content, name } ) => {
		const root = parse( content, { from: name } );
		root.walkDecls( function ( { value } ) {
			try {
				const valueRoot = parseValue( value, {
					ignoreUnknownWords: true,
				} );

				valueRoot.walkWords( ( node ) => {
					if ( node.isColor ) {
						colors.push( node.value );
					}
				} );

				valueRoot.walkFuncs( ( node ) => {
					if ( node.isColor ) {
						colors.push( node.toString() );
					}
				} );
			} catch ( error ) {}
		} );
	} );

	const uniqColors = [ ...new Set( colors ) ];
	const colorsByCount = getValuesCount( colors );

	const uniqOpaqueColors = [
		...new Set(
			uniqColors.map( ( colorStr ) => {
				const color = tinycolor2( colorStr );
				return color.toHexString();
			} )
		),
	];

	return {
		audit: 'colors',
		name: 'Colors',
		template: 'colors',
		results: [
			{
				id: 'unique',
				label: 'Number of unique colors',
				value: uniqColors.length,
			},
			{
				id: 'unique-opaque',
				label: 'Number of unique colors (ignoring opacity)',
				value: uniqOpaqueColors.length,
			},
			{
				id: 'all-colors',
				label: 'List of all colors',
				value: uniqColors,
			},
			...getRankedResults( colorsByCount, {
				all,
				allEntry: {
					id: 'all-color-counts',
					label: 'All colors by usage',
				},
				topEntry: {
					id: 'top-10-colors',
					label: 'Top 10 most-used colors',
				},
				bottomEntry: {
					id: 'bottom-10-colors',
					label: 'Top 10 least-used colors',
				},
			} ),
		],
	};
};
