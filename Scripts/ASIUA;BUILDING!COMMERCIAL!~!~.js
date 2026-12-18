/*=============================================================================================
| Program : ASIUA;Building!Commercial!~!~
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : Application Submit After for all Residential Full records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 10/28/2021 created script.   Manages adding special fees based on land use and scope
|         : Abe   11/07/2025 added IT REQUEST 2694 - Pool Letter ASI
|         : TDunn 11/17/2025 added filter for SVC_AGENT
|         : Abe   12/04/2026 converted from Full Review to Commercial!~!~
|         : Abe   12/04/2026 Added Fee study logic
|         : Abe   12/05/2026 added $5M Project Valuation condition
|
/==============================================================================================*/
if(currentUserID == "EAFTAHI") {
	showDebug = 1;
}

// Initilize variables and lookups

logDebug("Inside ASIUA Building Commercial ...");

var varAutoInvoiceFees = "N";
var feeQty = 1;
var feePeriod = "FINAL";
var varLookupTable = "SDL: BLD COMM FULL REVIEW SoW";
if (appTypeArray[2] == "Limited") {
	varLookupTable = "SDL: BLD COMM LMTD SoW";
}


if (currentUserID != "SVC_AGENT" && !publicUser) {
	//Adding records' fees from ASI-T 
	updateFeesFromAsit_Building();

	// IT REQUEST 2694 - Pool Letter ASI
	if (getAppSpecific("Pool Letter Mailed") == "CHECKED") {
		createCapComment("Pool Safety Regulation letter mailed.");
	}
}


// Check for $5M project valuation and add condition if necessary
if (!publicUser && calcValue >= 5000000) {
	if (!appHasCondition("Building - Notification", "Applied", "Project Valuation Exceeds $5M", "Notice")) {
		addStdCondition("Building - Notification", "Project Valuation Exceeds $5M", "", "");
	}
}