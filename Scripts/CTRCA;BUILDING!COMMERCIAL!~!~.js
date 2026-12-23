/*=============================================================================================
| Program : CTRCA:Building/Commercial/~/~
|
| Event   : ConvertToRealCapAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all Building/Commercial records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 01/11/2022 created 3.0 version
|         : TDunn 07/18/2024 remarked out section that calls addSPFees to eliminate error.
|         : Abe   02/27/2026 Added IT Request# 2698
|         : Abe   03/18/2026 Removed the IT Req 2698 - Fees handled with StdChoice 
|         : Abe   12/03/2026 Added Fee Study changes  
|
/=============================================================================================*/
if(currentUserID == "EAFTAHI") {
	showDebug = 1;
}
logDebug("Running CTRCA:Building!Commercial!~!~!~ ...");


//#region =================================================
//        FEE CALCULATION ----
//#region =================================================

/* 
 * SDL's to handle the fees based on Scope of Work (SoW)
 * SDL: BLD COMM FULL REVIEW SoW
 * SDL: BLD COMM LMTD SoW
*/


var varAutoInvoiceFees = "N";
var feeQty = 1;
var feePeriod = "FINAL";
var	varLookupTable = "SDL: BLD COMM FULL REVIEW SoW";

if(appTypeArray[2] == "Limited") {
	varLookupTable = "SDL: BLD COMM LMTD SoW"; 
}


if (publicUser) {
	logDebug("Adding Commercial fees for Public users ...");

	if (appTypeArray[2] == "Full Review") {
		if (matches(getAppSpecific("Scope of Work"), "Accessory Structure")) {
			if (getAppSpecific("Type of Work") == "New") {
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0113", "BLD_MISC", "FINAL", 1, "N");
			}
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration")) {
				updateFee("B-0118", "BLD_MISC", "FINAL", 1, "N");
			}
		}
		if (matches(getAppSpecific("Scope of Work"), "Multi-Family")) {
			if (getAppSpecific("Type of Work") == "New") {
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
