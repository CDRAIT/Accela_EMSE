/*=============================================================================================
| Program : ASA:Building/Commercial/~/~
|
| Event   : ApplicationSpecificUpdateAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all Building/Commercial records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 01/11/2022 created 3.0 version
|         : TDunn  ?         Note disable the corresponding standard choice script.
|         : Abe   11/17/2026 Synced to PROD
|         : Abe   12/02/2026 added fee study logics
|         : Abe   12/02/2027 //NOTE: see the "NOTE" tags in old script for reference
|         : Abe   12/02/2027  Updated IT Request# 1911 for new scopes
|
/=============================================================================================*/
if (currentUserID == "EAFTAHI") {
	showDebug = 1;
}
logDebug("Running ASA:Building/Commercial ...");


//#region =================================================
//        VARIABLES INITIALIZATION & ASI MODIFICATION ----
//#region =================================================

/* 
 * SDL's to handle the fees based on Scope of Work (SoW)
 * SDL: BLD COMM FULL REVIEW SoW
 * SDL: BLD COMM LMTD SoW
*/

var varAutoInvoiceFees = "N";
var feeQty = 1;
var feePeriod = "FINAL";
var varLookupTable = "SDL: BLD COMM FULL REVIEW SoW";
if (appTypeArray[2] == "Limited") {
	varLookupTable = "SDL: BLD COMM LMTD SoW";
}

//IT Request# 1911 - EV Charging Station
if (appTypeArray[2] == "Limited" && !publicUser) {
	if (getAppSpecific("Type of Work") == "MEP" && getAppSpecific("Scope of Work") == "Electric Vehicle Charging Station (EVCS)") {
		if (getAppSpecific("EVCS Units Qty") == "1-25 units") { editAppSpecific("EVCS Processing Deadline", dateAdd(fileDate, 5, " ")); }
		if (getAppSpecific("EVCS Units Qty") == "26+ units") { editAppSpecific("EVCS Processing Deadline", dateAdd(fileDate, 10, " ")); }
	}
}
//End of IT Request# 1911


editAppSpecific("Plan Check Expiration", dateAdd(null, 365));

//#endregion VARIABLES INITIALIZATION & ASI MODIFICATION


//#region =================================================
//        FEE CALCULATION ----
//#region =================================================

if (!publicUser) {
	logDebug("Adding Commercial fees for non-public users ...");
	if(appTypeArray[2] == "Full Review") {
		if (matches(getAppSpecific("Scope of Work"), "Accessory Structure")) {
			if (getAppSpecific("Type of Work") == "New"){
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0113", "BLD_MISC", "FINAL", 1, "N");
			}
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration")) {
				updateFee("B-0118", "BLD_MISC", "FINAL", 1, "N");
			}
		}
		if (matches(getAppSpecific("Scope of Work"), "Multi-Family")) {
			if (getAppSpecific("Type of Work") == "New"){
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0113", "BLD_MISC", "FINAL", 1, "N");
				updateFee("0130", "BLD_IMPACT_FEES", "FINAL", 1, "N");
				updateFee("0756", "BLD_IMPACT_FEES", "FINAL", 1, "N");
			}
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration")) {
				updateFee("B-0117", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0118", "BLD_MISC", "FINAL", 1, "N");
			}
		}
	}

	var feeStr = lookup(varLookupTable, AInfo["Scope of Work"]);
	if (!isEmpty(feeStr)) {
		addedFees = addFees2Record4Building(feeStr, feePeriod, feeQty, varAutoInvoiceFees);
		logDebug("Added fees: " + addedFees);
	}
}

//#endregion FEE CALCULATION


//#region =================================================
//        INTERNAL FUNCTIONS FOR THIS SCRIPT ----
//#region =================================================

/* 
following functions sent to INCLUDES_CUSTOM to reuse
|                        - getFeeScheduleItems()
|                        - getFeeCodeScheduleBuilding()
|                        - addFees2Record4Building()
|                        - addRowToFeeTable4Building()
|                        - getSdlAndAsitNameByFeeCode_Building()
|                        - lookup_Reverse()
|                        - updateFeesFromAsit_Building()
*/

//#endregion of INTERNAL FUNCTIONS FOR THIS SCRIPT