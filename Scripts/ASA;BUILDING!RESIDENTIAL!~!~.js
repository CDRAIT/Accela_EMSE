/*=============================================================================================================================
| Program : ASA;Building!Residential!~!~
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : Application Submit After for all Residential Full records.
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
|         : TDunn 07/07/2022 added Tract > 3000 and < 3000 to ADU/JADU scripting rules
|         : EAftahi 10/18/2023 modified rules to meet the latest Custom Fields updates
|         : TDunn 11/06/2023 added SolarApp+ fee rules
|         : TDunn 11/14/2023 added additional logic to include SolarApp+ as an 'exception' for adding and collecting fees online.
|         : EAftahi 12/07/2023 IT Request# 1865 - added "Addressing" Ad Hoc task 
|         : EAftahi 11/18/2023 IT Request# 1590 - Tracking ADUs - changed the code based on new ASI fields		
|         : EAftahi 03/07/2024 IT Request# 1978 - do not Auto Invoice 'Solar Roof Mount' fees
|         : EAftahi 04/29/2024 IT Request# 1998 - ADU Ad-Hoc Task - adds Ad-Hoc task for ADU/JADU permits(ADU Review & Addressing)
|         : TDunn   08/14/2024 during restore process kept production version and added new editDueDate rule for new workflow.
|         : Abe     10/17/2024 IT Request# 2059 Auto Create Flag for SPMUD (Utility Geocode)
|         : TDunn   03/22/2025 Disabled dolimited flag for limited scope records to eliminate add fees at ACA for testing.
|         : TDunn   08/28/2025 Added Abe IT request# 2221 code to 'test' script version
|         : TDunn   08/28/2025 added Abe IT request# 2493
|         : TDunn   08/29/2025 copied to Non-prod1
|         : TDunn   08/29/2025 deployed to GitHub
|         : Abe     09/02/2025 IT Request# 2504 - Added Fee code 0515 to the SolarApp Fee Calculations
|         : TDunn   09/23/2025 added try clause on IT requests 1978 and 2221
|         : Abe     04/07/2026 Added IT Request# 2698
|         : MHelvick 10/05/2026 Updates to SolarApp Fee Rules
|         : Abe      12/02/2026 Updated IT Request# 2221 to the New scopes
|         : Abe      12/03/2026 Removed IT Request# 2698 - Permanent Membrane Structure
|         : Abe      12/08/2026 Added fee study
/================================================================================================================================*/
if (matches(currentUserID,"MHELVICK","EAFTAHI")) {
    showDebug = 1;
}
logDebug("Running ASA:Building Residential");

var varAutoInvoiceFees = "N";

//#region =================================================
//        VARIABLES INITIALIZATION & ASI MODIFICATION ----
//#region =================================================
if (!publicUser) { editAppSpecific("Plan Check Expiration", dateAdd(null, 365)); }

//Abe 12/03/2026 - updated checks based on new record types
if ((appTypeArray[2] == "Full Review" && matches(appTypeArray[3], "Other", "Residential>3000")) || matches(appTypeArray[2], "Limited")) {
	editTaskDueDate("Submittal Review", dateAdd(null, 2), "BLD_20230501_MAIN");
}

//IT Request# 1911 - EV Charging Station
if (!publicUser && appTypeArray[2] == "Limited") {
	if (getAppSpecific("Type of Work") == "MEP" && getAppSpecific("Scope of Work") == "Electric Vehicle Charging Station (EVCS)") {
		if (getAppSpecific("EVCS Units Qty") == "1-25 units") { editAppSpecific("EVCS Processing Deadline", dateAdd(fileDate, 5, " ")); }
		if (getAppSpecific("EVCS Units Qty") == "26+ units") { editAppSpecific("EVCS Processing Deadline", dateAdd(fileDate, 10, " ")); }
	}
}


//#endregion VARIABLES INITIALIZATION & ASI MODIFICATION

//#region =================================================
//        CONDITIONS AND FLAGS ----
//#region =================================================

//IT Request# 2221 - SB937 - Fee Deferral
if (!publicUser && getAppSpecific("YesToFeeDeferral") == "CHECKED") {
	if (appTypeArray[2] == "Full Review" && (matches(appTypeArray[3], "Other", "Residential>3000")))
		if (matches(getAppSpecific("Type of Work"), "New", "Addition", "Alteration"))
			addStdCondition("Building - Prevent Final / Completion", "SB-937 Mitigation Fee Act");
}

//#endregion CONDITIONS AND FLAGS

//#region =================================================
//        FEE CALCULATIONS ----
//#region =================================================

// SDL's to handle Scope fees
// SDL: BLD MASTER PC SoW 			 => Building/Residential/Master/NA
// SDL: BLD RES FAMILY DWELLINGS SoW => Building/Residential/Full Review/Residential>3000
// SDL: BLD RES FULL REVIEW SoW      => Building/Residential/Full Review/Other
// SDL: BLD RES LMTD SoW             => Building/Residential/Limited/NA


//var spTypeFlag = true;
//var doSolarApp = false;
//var doLimited = false;
var feePeriod = "FINAL";
var feeQty= 1;
var varAutoInvoiceFees = "N";

var varLookupTable = "SDL: BLD RES FULL REVIEW SoW";

if (appTypeArray[3] == "Residential>3000") {
	varLookupTable = "SDL: BLD RES FAMILY DWELLINGS SoW";
}
if (appTypeArray[2] == "Master") {
	varLookupTable = "SDL: BLD MASTER PC SoW";
}
if (appTypeArray[2] == "Limited") {
	varLookupTable = "SDL: BLD RES LMTD SoW";	
}

logDebug("Fee lookup table is " + varLookupTable);

if(!publicUser){
	logDebug("Adding Energy and Accessibility Compliance fees by Type of Work to Guest House... ");
	if (appTypeArray[3] == "Other") {
		if (matches(getAppSpecific("Scope of Work"), "Guest House")) {
			if (getAppSpecific("Type of Work") == "New")
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration"))
				updateFee("B-0117", "BLD_MISC", "FINAL", 1, "N");
		}
	}


	logDebug("Adding Residential fees for non-public users... ");
	var feeStr = lookup(varLookupTable, AInfo["Scope of Work"]);
	if (!isEmpty(feeStr)) {
		addedFees = addFees2Record4Building(feeStr, feePeriod, feeQty, varAutoInvoiceFees);
		logDebug("Added fees: " + addedFees);
	}



	
    //REVIEW: ADDING BLD IMPACT FEES (followings)
	//TODO: 0754(Park Fee-Secondary/Multi/Mobile) was also in the fees - I didnt find it in the new fee schedules
	//TODO: 0751, 0752, 0754, 0750, 0756: these codes were added based on old Scopes - discuss for new scopes 
	//NOTE: Commented since these fees are not in the new fee schedules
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
	}
 */



    //NOTE: take Solar App fees to CTRCA:BLD!RES



	//REVIEW: Check if FIREINSP fees are still applicable
	//TODO: Couldn't find the equivalent fee codes, Replace or remove FIREINSP in the SDL
	/* 
	if (AInfo["ParcelAttribute.FIREINSP"] == "Placer" && specFeeCodes[thisCode] == "FIREINSP") {
		updateFee("0916", "B_RES", "FINAL", 1, "N");
		updateFee("0917", "B_RES", "FINAL", 1, "N");
	}
   */	
    
	//NOTE: moved this to CTRCA:BLD!RES
    /* 	
	if (publicUser && AInfo["Scope of Work ACA"] == "Solar Roof Mount" && matches(AInfo["SOLAR - Panel Changeout"], "Y", "Yes")) {

		//Abe 03/07/2024 IT Request # 1978 - changed updateFee("0711","B_RES","FINAL",1,"Y") --> updateFee("0711","B_RES","FINAL",1,"N");
		updateFee("0711", "B_RES", "FINAL", 1, "N");
	}
	*/

}

//endregion FEE CALCULATIONS


aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", "ASA:Building!Residential!~!~ Post Fee Study - DEBUG ", debug);
