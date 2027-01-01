/**
 * 
 * @description Copies geographic parcel attributes to ASI fields
 * @author Abe 12/08/2026
 * @returns {void}
 * 
 */
function copyGeoToASI()
{
	// Converted from branch("ES_COPY_GEO_TO_ASI")
	if (AInfo['ParcelAttribute.FLOODPLAIN'] != null) 
	{
		editAppSpecific("100 Year Flood Plain",AInfo['ParcelAttribute.FLOODPLAIN']);
	} else {
		editAppSpecific("100 Year Flood Plain","No");
	}

	if (AInfo['ParcelAttribute.OVERFLIGHT'] != null) 
	{
		editAppSpecific("Airport Overflight Zone District",AInfo['ParcelAttribute.OVERFLIGHT']);
	} else {
		editAppSpecific("Airport Overflight Zone District","No");
	}

	if (AInfo['ParcelAttribute.TRPA'] != null) {
		editAppSpecific("TRPA",AInfo['ParcelAttribute.TRPA']);
		} else {
		editAppSpecific("TRPA","No");
		}

	if (AInfo['ParcelAttribute.TAHOEBEACHES'] != null) {
		editAppSpecific("Tahoe Beach Property",AInfo['ParcelAttribute.TAHOEBEACHES']);
		} else {
		editAppSpecific("Tahoe Beach Property","No");
		}

	if (AInfo['ParcelAttribute.JURISDICTION'] != null) {
		editAppSpecific("City Jurisdiction",AInfo['ParcelAttribute.JURISDICTION']);
		} else {
		editAppSpecific("City Jurisdiction","NA");
		}

	if (AInfo['ParcelAttribute.BLUEOAKS'] != null) {
		editAppSpecific("Blue Oaks Ranch Consv Easement",AInfo['ParcelAttribute.BLUEOAKS']);
		} else {
		editAppSpecific("Blue Oaks Ranch Consv Easement","No");
		}

	if (AInfo['ParcelAttribute.CLCA'] != null) {
		editAppSpecific("Williamson Act",AInfo['ParcelAttribute.CLCA']);
		} else {
		editAppSpecific("Williamson Act","No");
		}

	if (AInfo['ParcelAttribute.FIRE'] != null) {
		editAppSpecific("Fire District",AInfo['ParcelAttribute.FIRE']);
		} else {
		editAppSpecific("Fire District","NA");
		}

	if (AInfo['ParcelAttribute.PAHA'] != null) {
		editAppSpecific("Potential Avalanche Hazard Area",AInfo['ParcelAttribute.PAHA']);
		} else {
		editAppSpecific("Potential Avalanche Hazard Area","No");
		}

	if (AInfo['ParcelAttribute.CEMETARY'] != null) {
		editAppSpecific("Cemetery District",AInfo['ParcelAttribute.CEMETARY']);
		} else {
		editAppSpecific("Cemetery District","NA");
		}

	if (AInfo['ParcelAttribute.ZONING'] != null) {
		editAppSpecific("Zoning",AInfo['ParcelAttribute.ZONING']);
		} else {
		editAppSpecific("Zoning","NA");
		}

	if (AInfo['ParcelAttribute.SCHOOL'] != null) {
		editAppSpecific("Elementary School District",AInfo['ParcelAttribute.SCHOOL']);
		} else {
		editAppSpecific("Elementary School District","NA");
	}

	if(AInfo['ParcelAttribute.FIREINSP'] != null)
		{
			editAppSpecific("Fire Plancheck Inspection",AInfo['ParcelAttribute.FIREINSP']);
		} else {
			editAppSpecific("Fire Plancheck Inspection","NA");
		}
}
