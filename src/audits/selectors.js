/**
 * External dependencies
 */
const csstree = require( 'css-tree' );
const { parse } = require( 'postcss' );

const { getSpecificityArray } = require( '../utils/get-specificity' );
const getRankedResults = require( '../utils/ranked-results' );

module.exports = function ( files = [], { all = false } = {} ) {
	// let longest = 0;
	const selectors = [];

	files.forEach( ( { name, content } ) => {
		const root = parse( content, { from: name } );
		root.walkRules( function ( { selector } ) {
			const selectorList = csstree.parse( selector, {
				context: 'selectorList',
			} );
			selectorList.children.forEach( ( _selector ) => {
				const selectorName = csstree.generate( _selector );
				const [ a, b, c ] = getSpecificityArray( selectorName );
				const sum = 100 * a + 10 * b + c; // eslint-disable-line no-mixed-operators
				selectors.push( {
					file: name,
					selector: selectorName,
					a,
					b,
					c,
					sum,
				} );
			} );
		} );
	} );

	// Reverse sort to be highest -> lowest.
	selectors.sort( ( a, b ) => b.sum - a.sum );

	const selectorsWithIds = selectors.filter( ( { a } ) => a > 0 );

	return {
		audit: 'selectors',
		name: 'Selectors',
		results: [
			{
				id: 'count',
				label: 'Total number of selectors',
				value: selectors.length,
			},
			{
				id: 'count-with-ids',
				label: 'Number of selectors with IDs',
				value: selectorsWithIds.length,
			},
			...getRankedResults( selectors, {
				all,
				allEntry: {
					id: 'all-selectors',
					label: 'All selectors sorted by specificity',
				},
				topEntry: {
					id: 'top-10-selectors',
					label: 'Top 10 selectors with the highest specificity',
				},
			} ),
			...( all
				? []
				: [
						{
							id: 'bottom-10-selectors',
							label: 'Top 10 selectors by length',
							value: [ ...selectors ]
								.sort(
									( a, b ) =>
										b.selector.length - a.selector.length
								)
								.slice( 0, 10 ),
						},
				  ] ),
		],
	};
};
