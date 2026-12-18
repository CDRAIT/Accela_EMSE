/*=========================================================================================================
| Program : ASIUA;Building!Residential!~!~
| Event   : ApplicationSpecificInfoUpdateAfter
|
| Client  : Placer County, CA
| Usage   : Application Specific Info Update After for all Residential records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 09/15/2020 created script
|         : TDunn 11/18/2020 added new logic to auto calc impact fees for Res <3000 when new and ADU
|         : TDunn 02/24/2021 added new logic to include Res > 3000 for ADU and JADU fee rules
|         : GWL   07/06/2021 add initialization of varLookupTable to default as "Residential Scope of Work"
|         : TDunn 10/11/2021 added scripting for SP fees
|         : TDunn 10/21/2021 updated SP fee scripts to manage new SP schedule
|         : TDunn 01/17/2022 updated how Building Res Limited fees are added on ACA submittals.
|         : TDunn 07/07/2022 added Tract > 3000 and < 3000 to ADU/JADU rules
|         : EAftahi 10/18/2023 modified the ADU/JADU section to meet the latest Custom Fields changes 
|         : EAftahi 03/07/2024 IT Request # 1978 - do not Auto Invoice 'Solar Roof Mount' fees
|         : EAftahi 04/29/2024 IT Request# 1998 & 1865 Adding Ad-Hoc tasks, ADU Review & Addressing, to the ADU/JADU Apps
|         : TDunn 09/19/2024 Removed update to Plan check expiration date.
|         : TDunn 10/01/2024 Remarked out 'addAllFees' function due to fee assessment errors
|         : TDunn 10/10/2024 changed all 'addFee' to updateFee unless associated with a 'removeAllFees' call.
|         : TDunn 10/10/2024 added master flag and 'Tract' flag to control reassessing fees.
|         : TDunn 01/08/2025 remarked out adhoc task additions for ADU and Addressing
|         : TDunn 04/09/2025 added 'notTract' flag to new Master record type to skip assessing fees.
|         : TDunn 08/29/2025 copied to Non-prod1
|         : TDunn 08/31/2025 deployed to GitHub
|         : Abe   11/07/2025 added IT Req 2694 - Pool Letter ASI
|         : TDunn 11/17/2025 added test for SVC_AGENT user to halt executing ASIUA actions
|         : Abe   12/07/2026 Added $5M Project Valuation condition
|         : Abe   12/05/2026 added Fee Study logic
|         : Abe   12/18/2026 Commented the IMPACT FEE Section since it's not in the fee study - perhaps be added back later if needed.
/==========================================================================================================*/
if (matches(currentUserID, "EAFTAHI")) {
	showDebug = 1;
}
logDebug("Running ASIUA:Building Residential...");


//IT Req 2694 - Pool Letter ASI
if (getAppSpecific("Pool Letter Mailed") == "CHECKED") {
	createCapComment("Pool Safety Regulation letter mailed.");
}
//End of IT Req 2694


//#region =================================================
//        CONDITIONS AND FLAGS ----
//#region =================================================
// Check for $5M project valuation and add condition if necessary
if (!publicUser && calcValue >= 5000000) {
	if (!appHasCondition("Building - Notification", "Applied", "Project Valuation Exceeds $5M", "Notice")) {
		addStdCondition("Building - Notification", "Project Valuation Exceeds $5M", "", "");
	}
}
//#endregion CONDITIONS AND FLAGS


//#region =================================================
//        FEE CALCULATIONS ----
//#region =================================================

if (currentUserID != "SVC_AGENT" && !publicUser) {
	var feeQty = 1;
	var addFeeFlag = false;

	// Update fees from ASIT for Building
	updateFeesFromAsit_Building();

	//REVIEW: IMPACT FEES
	// Abe 12/18/2026 Commented Impact Fees
	/* 
	if (matches(appTypeArray[3], "Residential>3000", "Other")) {
		if (matches(getAppSpecific("ADU Required"), "Yes") && getAppSpecific("ADU SqFt") > 750) {
			feeQty = ((getAppSpecific("ADU SqFt") * 1) / (getAppSpecific("Primary Residence sqft") * 1).toFixed(4));
			addFeeFlag = true;
		}

		if (matches(getAppSpecific("JADU Required"), "Yes") && getAppSpecific("JADU SqFt") > 750) {
			feeQty = (((getAppSpecific("ADU SqFt") * 1) + (getAppSpecific("JADU SqFt") * 1)) / (getAppSpecific("Primary Residence sqft") * 1).toFixed(4));
			addFeeFlag = true;
		}
		updateFee("0750", "BLD_IMPACT_FEES", "FINAL", feeQty, "N");
		updateFee("0756", "BLD_IMPACT_FEES", "FINAL", feeQty, "N");
	} */

}
//#endregion FEE CALCULATIONS

