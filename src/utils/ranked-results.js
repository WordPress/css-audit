/**
 * Return either the full ranked list or top/bottom 10 slices for an audit metric.
 *
 * @param {Array}   items                 Full sorted list of metric entries.
 * @param {Object}  options               Formatting options.
 * @param {boolean} [options.all=false]   Whether to return the full list instead of top/bottom 10.
 * @param {Object}  options.allEntry      Metadata (`id`, `label`) used when `all` is true.
 * @param {Object}  options.topEntry      Metadata (`id`, `label`) for the top-10 slice.
 * @param {Object}  [options.bottomEntry] Optional metadata (`id`, `label`) for the bottom-10 slice.
 * @return {Array<Object>} Audit result entries.
 */
function getRankedResults(
	items,
	{ all = false, allEntry, topEntry, bottomEntry }
) {
	if ( all ) {
		return [
			{
				...allEntry,
				value: items,
			},
		];
	}

	const results = [
		{
			...topEntry,
			value: items.slice( 0, 10 ),
		},
	];

	if ( bottomEntry ) {
		results.push( {
			...bottomEntry,
			value: items.slice( -10 ).reverse(),
		} );
	}

	return results;
}

module.exports = getRankedResults;
