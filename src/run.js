/**
 * Internal dependencies
 */
const { formatReport } = require( './utils/format-report' );
const { getArg } = require( './utils/cli' );

const runAudits = ( cssFiles ) => {
	const audits = [];
	const runAll = getArg( '--all' );
	const runRecommended = getArg( '--recommended' );
	const format = getArg( '--format' );
	const auditOptions = { all: 'json' === format };

	if ( runAll || runRecommended || getArg( '--colors' ) ) {
		audits.push( require( './audits/colors' )( cssFiles, auditOptions ) );
	}
	if ( runAll || runRecommended || getArg( '--important' ) ) {
		audits.push(
			require( './audits/important' )( cssFiles, auditOptions )
		);
	}
	if ( runAll || getArg( '--display-none' ) ) {
		audits.push( require( './audits/display-none' )( cssFiles ) );
	}
	if ( runAll || runRecommended || getArg( '--selectors' ) ) {
		audits.push(
			require( './audits/selectors' )( cssFiles, auditOptions )
		);
	}
	if ( runAll || runRecommended || getArg( '--media-queries' ) ) {
		audits.push(
			require( './audits/media-queries' )( cssFiles, auditOptions )
		);
	}
	if ( getArg( '--typography' ) ) {
		audits.push(
			require( './audits/typography' )( cssFiles, auditOptions )
		);
	}
	if ( getArg( '--alphas' ) ) {
		audits.push( require( './audits/alphas' )( cssFiles ) );
	}

	const propertyValues = getArg( '--property-values' );
	const isPropertyValuesArray =
		Array.isArray( propertyValues ) && propertyValues.length;

	// Multiple property value arguments are only supported in config.
	if ( isPropertyValuesArray ) {
		propertyValues.forEach( ( values ) => {
			audits.push(
				require( './audits/property-values' )(
					cssFiles,
					values.split( ',' ),
					auditOptions
				)
			);
		} );
	} else if ( ! isPropertyValuesArray ) {
		// Single property-value audit handling for CLI
		if ( !! propertyValues ) {
			audits.push(
				require( './audits/property-values' )(
					cssFiles,
					propertyValues.split( ',' ),
					auditOptions
				)
			);
		}
	}

	const reports = audits.flat().filter( Boolean );

	if ( 'html' === format && ! getArg( '--filename' ) ) {
		console.error(
			'Could not run audits. \nAn argument for filename must be provided for the HTML format.'
		);
		return;
	}

	return formatReport( reports, format );
};

module.exports = {
	runAudits,
};
