/**
 * 
 * @description Displays a message listing the geographic parcel attributes for the property
 * @author Abe 12/08/2026
 * @returns {void}
 * 
 */
function geoMessage()
{
	// Converted from branch("ES_GEO_MESSAGE")
	varCount= 0;
	mBody = "<font size = 3 color=ff000><b>This property is in: </b></font><br> ";
	if (AInfo['ParcelAttribute.FLOODPLAIN'] != null) {
		mBody = mBody + "the 100 Year Flood Plain<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.OVERFLIGHT'] != null) {
		mBody = mBody + "the Airport Overflight Zone District<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.TRPA'] != null) {
		mBody = mBody + "the Tahoe Regional Planning District<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.TAHOEBEACHES'] != null) {
		mBody = mBody + "a Tahoe Beach Property zone<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.JURISDICTION'] != null) {
		mBody = mBody + AInfo['ParcelAttribute.JURISDICTION'] + " Jurisdiction<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.BLUEOAKS'] != null) {
		mBody = mBody + "the Blue Oaks Ranch Conservancy Easement<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.CLCA'] != null) {
		mBody = mBody + "The Williamson Act<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.FIRE'] != null) {
		mBody = mBody + AInfo['ParcelAttribute.FIRE'] + " fire district<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.PAHA'] != null) {
		mBody = mBody + "a Potential Avalanche Hazard Area<br>";
		varCount = varCount + 1;
		}

	if (AInfo['ParcelAttribute.CEMETARY'] != null) {
		mBody = mBody + AInfo['ParcelAttribute.CEMETARY'] + " cemetery district<br>";
		varCount = varCount + 1;
		}

	if (varCount > 0) {
		mBody = mBody + "!";
		showMessage = true;
		comment(mBody);
		}
}