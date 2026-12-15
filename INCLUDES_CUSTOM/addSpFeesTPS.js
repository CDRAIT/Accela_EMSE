/**
 * @description Adds special fees for the given land use based on SDL lookup tables  
 * @author TDUNN 
 * @param {String} landUse from the scope of work SDL in the calling branch
 * @returns {String} addedFees containing the list of added special fees
 * @updated 12/15/2026 by Abe: Changed the return value to include the list of added special fees
 * @updated 12/15/2026 by Abe: Commented out the section that was not doing anything
 * 
 */
function addSpFeesTPS(landUse) {

	var slFlags = "";
	var slFlagCodes = new Array();
	var slLookupTable = "sdl:Land Use Codes";
	var pvspFeeType = AInfo["PVSP Impact Fee Type"]; //
	var foundFees = false;
	var addedFees = "";
	if (AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"] != null) {
		slFlags = AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"];

		slFlagCodes = slFlags.split(";");
		// PVLDRAAC
		for (thisFlag in slFlagCodes) {
			luCode = slFlagCodes[thisFlag];
			newCode = luCode.trim();
			// newCode = "PVCMU";
			if (lookup(slLookupTable, newCode) != null) {
				logDebug("This is a land use code");
				if (newCode == landUse) {
					logDebug("Land use from fee list lookup matches this land use");
					var slFeeList = "";
					var slFeeArray = new Array();
					var spDev = newCode.substring(0, 2);
					if (newCode == "RVMPLD") { spDev = newCode; }  //NOTE: This SPECIFIC_PLANS schdl is expired.
					var slFeeSched = lookup("sdl:SP Fee Schedules", spDev);
					logDebug("This is the fee schedule " + slFeeSched);
					slFeeList = lookup(slLookupTable, newCode);
					slFeeArray = slFeeList.split(",");
					for (thisSlFee in slFeeArray) {
						slFeeCode = slFeeArray[thisSlFee];
						updateFee(slFeeCode, slFeeSched, "FINAL", 1, "N");
						addedFees += slFeeCode + ";";
					}
					foundFees = true;
				}
			}
			//Abe 12/15/2026: this section doesn't do anything - updateFee was commented out below
			//Abe 12/15/2026: commented out the whole section below			
			/* 			
			var foundCode = true;
			if (lookup(slLookupTable, newCode) != null) {
				logDebug("This is a land use code");
				if (newCode == landUse && foundCode) {
					logDebug("Land use from fee list lookup matches this land use");
					if (matches(landUse, "PVCMU", "PVO", "PVCOM")) {
						spDev = newCode.substring(0, 2);
						if (pvspFeeType == "Commercial") {
							spCode = spDev + "SPC";
						}
						if (pvspFeeType == "Industrial") {
							spCode = spDev + "SPI";
						}
						slFeeSched = lookup("sdl:SP Fee Schedules", spDev);
						logDebug("This is the fee schedule " + slFeeSched);
						slFeeList = lookup(slLookupTable, spCode);
						slFeeArray = slFeeList.split(",");
						for (thisSlFee in slFeeArray) {
							slFeeCode = slFeeArray[thisSlFee];
							logDebug("Fee code is " + slFeeCode);
							// updateFee(slFeeCode,slFeeSched,"FINAL",1,"N");
						}
						// foundCode = false;
						foundFees = true;
					}
				}

			} 
			*/

		}

	}
	return addedFees;
}
