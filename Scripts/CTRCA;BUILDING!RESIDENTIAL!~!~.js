/*=============================================================================================
| Program : CTRCA;Building!Residential!Full Review!~
| Event   : ConvertToRealCapAfter
|
| Client  : Placer County, CA
| Usage   : Convert to real cap after for all Residential Full records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn  11/09/2021 Created script
|         : TDunn  01/09/2022 Added fees scripting for publicUser submittals
|         : Abe    10/18/2023 modified the ADU/JADU section to cover the latest Custom Fields update
|         : Abe    12/07/2023 added "Addressing" Ad Hoc task req# 1865
|         : Abe    01/16/2025 IT Req# 2221 Fee deferral - SB937
|         : TDunn  11/17/2025 changed TECH fee to assess as updateFee instead of addFee
|         : Abe    02/27/2026 Added IT Request# 2698
|         : Abe    12/03/2026 Added Fee Study
|         : Abe    12/03/2026 Removed IT Request# 1865 & 1998 - logic for "BLD_20181201_MAIN"
|                             See Old version of CTRCA!Building!Residential!Full Review!~ script for details
|         : Abe     12/18/2026 updated Solar App fee calculation
|         : Abe     12/25/2026 added TECH fee to the solar app 
/==========================================================================================================*/
// Before Fee Study Stuation:
//NOTE: There is no Fee Calc in the CTRCA;BLD!Res!Pv Solar!~
//NOTE: There is no Fee Calc in the CTRCA:Bld!Res!PV Solar!SolarApp Revision
//NOTE: All Fee Calcs for Residential  Solar App and Limited were in ASA;BLD!Res!~!~ branch
// 


logDebug("Running CTRCA:Building Residential");



//#region =================================================
//        CONDITIONS AND FLAGS ----
//#region =================================================

//IT Request# 2221 - SB937 - Fee Deferral
//Abe 12/03/2026 updated checks regarding Fee Study logic
if (publicUser && getAppSpecific("YesToFeeDeferral") == "CHECKED") {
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

var feePeriod = "FINAL";
var feeQty = 1;
var varAutoInvoiceFees = "N";
var doLimited = false;
var doSolarApp = false;


var varLookupTable = "SDL: BLD RES FULL REVIEW SoW";  //for Residential Full Review Other

if (appTypeArray[3] == "Residential>3000") {
	varLookupTable = "SDL: BLD RES FAMILY DWELLINGS SoW";
}

if (appTypeArray[2] == "Master") {
	varLookupTable = "SDL: BLD MASTER PC SoW";
}

if (appTypeArray[2] == "Limited") {
	varLookupTable = "SDL: BLD RES LMTD SoW"; 
	varAutoInvoiceFees = "Y";
	if (matches(AInfo["Scope of Work"], "Demolition", "Electrical", "Plumbing", "Repair", "Temporary Electric/Power Pole", "Swimming Pool/Spa")) {
		varAutoInvoiceFees = "N";
	}
	doLimited = true;
}

if (appTypeArray[3] == "Solar App") {
	varLookupTable = "SDL: BLD SolarApp SoW";
	varAutoInvoiceFees = "Y";
	doSolarApp = true;
	addTechFee = true;
}

logDebug("Fee lookup table is " + varLookupTable);

if (publicUser) {
	logDebug("Adding Residential fees for public users... ");
	logDebug("Adding Energy and Accessibility Compliance fees by Type of Work to Guest House... ");
	if (appTypeArray[3] == "Other") {
		if (matches(getAppSpecific("Scope of Work"), "Guest House")) {
			if (getAppSpecific("Type of Work") == "New")
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration"))
				updateFee("B-0117", "BLD_MISC", "FINAL", 1, "N");
		}
	}

	var feeStr = lookup(varLookupTable, AInfo["Scope of Work"]);

	if (!isEmpty(feeStr)) {
		addedFees = addFees2Record4Building(feeStr, feePeriod, feeQty, varAutoInvoiceFees);
		logDebug("Added fees: " + addedFees);
	}
	//NOTE: updating 0751 & 0752 (IMPACT FEES) based on ADU and JADU ASI fields
	//Commented this section since it's not in the fee study documents
	/* 
	if (appTypeArray[3] == "Residential>3000") {
		isADU = getAppSpecific("ADU Required");
		isJADU = getAppSpecific("JADU Required");
		logDebug("Updating 0751 & 0752 fee quantities based on ASI fields...");
		if (matches(isADU, "Yes", "Y") && matches(isJADU, "No", "N", "", null)) { feeQty = getAppSpecific("ADU SqFt") / getAppSpecific("Primary Residence sqft"); }
		if (matches(isADU, "No", "N", "", null) && matches(isJADU, "Yes", "Y")) { feeQty = getAppSpecific("JADU SqFt") / getAppSpecific("Primary Residence sqft"); }
		if (matches(isADU, "Yes", "Y") && matches(isJADU, "Yes", "Y")) { feeQty = (getAppSpecific("JADU SqFt") * 1 + getAppSpecific("ADU SqFt") * 1) / getAppSpecific("Primary Residence sqft"); }
		feeQty = feeQty.toFixed(4);
		logDebug("Quantity = " + feeQty);
		updateFee("0751", "BLD_IMPACT_FEES", feePeriod, feeQty, varAutoInvoiceFees);
		updateFee("0752", "BLD_IMPACT_FEES", feePeriod, feeQty, varAutoInvoiceFees);
	} */

	if (doLimited) {
		// Add limited fees here
		logDebug("Adding fees for residential limited...");

		var feeInfo = null;

		if (AInfo["Scope of Work"] == "Electrical Service") {
			if (getAppSpecific("ELECTRICAL- Panel Amperage") == "400 Amps or Less") {
				updateFee("E-0001PC", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
				updateFee("E-0001IN", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
				//adding associated row to corresponding ASI-T
				feeInfo = getFeeCodeInfo4Building("E-0001PC");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
			}
			if (getAppSpecific("ELECTRICAL- Panel Amperage") == "401 Amps or Greater") {
				updateFee("E-0002PC", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
				updateFee("E-0002IN", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
				//adding associated row to corresponding ASI-T
				feeInfo = getFeeCodeInfo4Building("E-0002PC");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
			}
		}

		if (AInfo["Scope of Work"] == "Solar Roof Mount") { 
			vQty = getAppSpecific("SOLAR - System Output") * 1;
			updateFee("E-0006PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("E-0006IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("E-0006PC");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");

			if (matches(getAppSpecific("SOLAR - Include ESS"), "Yes", "Y")) {
				vQty = getAppSpecific("SOLAR - Number ESS") * 1;
				updateFee("E-0012PC", "BLD_MEP", "FINAL", vQty, varAutoInvoiceFees);
				updateFee("E-0012IN", "BLD_MEP", "FINAL", vQty, varAutoInvoiceFees);
				feeInfo = getFeeCodeInfo4Building("E-0012PC");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");

			}

			if (matches(getAppSpecific("SOLAR - Panel Changeout"), "Yes", "Y")) {  // If main panel change out, check proposed main panel amps
				if ((getAppSpecific("SOLAR - Proposed Panel Amperage") * 1) > 400) {
					updateFee("E-0002PC", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					updateFee("E-0002IN", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					//adding associated row to corresponding ASI-T
					feeInfo = getFeeCodeInfo4Building("E-0002PC");
					addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
				}
				if ((getAppSpecific("SOLAR - Proposed Panel Amperage") * 1) <= 400) {
					updateFee("E-0001PC", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					updateFee("E-0001IN", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					feeInfo = getFeeCodeInfo4Building("E-0001PC");
					addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
				}
			}
		}

		if (AInfo["Scope of Work"] == "HVAC") {
			vQty = getAppSpecific("MECHANICAL - Number of Systems") * 1;
			vBTU = getAppSpecific("MECHANICAL - System Capacity");  
			if(vBTU == "< 100k BTU"){
			updateFee("M-0001PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("M-0001IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("M-0001PC");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}
			if(vBTU == ">= 100k BTU"){
			updateFee("M-0002PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("M-0002IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("M-0002PC");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}


		}

		if (AInfo["Scope of Work"] == "Siding") {
			vQty = getAppSpecific("SIDING - Square Feet") * 1;
			updateFee("R-0128PC", "BLD_MISC", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("R-0128IN", "BLD_MISC", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("R-0128IN");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}

		if (AInfo["Scope of Work"] == "Reroof") {
			vQty = getAppSpecific("REROOF - Number of Squares") * 1;
			updateFee("R-0126PC", "BLD_MISC", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("R-0126IN", "BLD_MISC", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("R-0126IN");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}

		if (AInfo["Scope of Work"] == "Water Heater") {
			vQty = getAppSpecific("WATERHEATER - Number of Systems") * 1;
			updateFee("P-0010PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("P-0010IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("P-0010IN");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}

		if (AInfo["Scope of Work"] == "Window/Door Change Out") {
			vQty = 1;
			updateFee("R-0137PC", "BLD_MISC", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("R-0137IN", "BLD_MISC", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("R-0137IN");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}

		if (AInfo["Scope of Work"] == "Electric Vehicle Charging Station (EVCS)") {
			vQty = getAppSpecific("EVCS Units Qty") * 1;
			updateFee("E-0022PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("E-0022IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("E-0022IN");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");

			if (matches(getAppSpecific("EVCS Subpanel Being Installed"), "Y", "Yes")) {  //REVIEW: TBD Later: Amps of the subpanel required for Fee code. Assumed all are <=400 Amps
				vQty = 1;
				updateFee("E-0001PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
				updateFee("E-0001IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
				//adding associated row to corresponding ASI-T
				feeInfo = getFeeCodeInfo4Building("E-0001IN");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
			}
		}

		if (AInfo["Scope of Work"] == "Generator") {
			vQty = getAppSpecific("GENERATOR - Number of Generators") * 1;   
			updateFee("E-0010PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("E-0010IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("E-0010IN");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}

		if (matches(AInfo["Scope of Work"] == "Solar Ground Mount")) { 
			vQty = getAppSpecific("SOLAR GROUND- System Output") * 1;
			updateFee("E-0007PC", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			updateFee("E-0007IN", "BLD_MEP", feePeriod, vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("E-0007PC");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");

			if (matches(getAppSpecific("SOLAR GROUND- Include ESS"), "Yes", "Y")) {
				vQty = getAppSpecific("SOLAR GROUND- Number ESS") * 1;
				updateFee("E-0012PC", "BLD_MEP", "FINAL", vQty, varAutoInvoiceFees);
				updateFee("E-0012IN", "BLD_MEP", "FINAL", vQty, varAutoInvoiceFees);
				feeInfo = getFeeCodeInfo4Building("E-0012PC");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
			}

			
			if (matches(getAppSpecific("SOLAR GROUND- Panel Changeout"), "Yes", "Y")) {  // If main panel change out, check proposed main panel amps
				if ((getAppSpecific("SOLAR GROUND- Proposed Panel Amperage") * 1) > 400) {
					updateFee("E-0002PC", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					updateFee("E-0002IN", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					//adding associated row to corresponding ASI-T
					feeInfo = getFeeCodeInfo4Building("E-0002PC");
					addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
				}
				if ((getAppSpecific("SOLAR GROUND- Proposed Panel Amperage") * 1) <= 400) {
					updateFee("E-0001PC", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					updateFee("E-0001IN", "BLD_MEP", feePeriod, 1, varAutoInvoiceFees);
					feeInfo = getFeeCodeInfo4Building("E-0001PC");
					addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
				}
			}
		}
	}

	if (doSolarApp) {
		if (matches(AInfo["Panel Upgrade"], "Y", "Yes")) {
			if (getAppSpecific("Main Panel Amperage") <= 400) {
				updateFee("E-0001PC", "BLD_MEP", "FINAL", 1, varAutoInvoiceFees);
				updateFee("E-0001IN", "BLD_MEP", "FINAL", 1, varAutoInvoiceFees);
				//adding associated row to corresponding ASI-T
				feeInfo = getFeeCodeInfo4Building("E-0001PC");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
			}
			if (getAppSpecific("Main Panel Amperage") > 400) {
				updateFee("E-0002PC", "BLD_MEP", "FINAL", 1, varAutoInvoiceFees);
				updateFee("E-0002IN", "BLD_MEP", "FINAL", 1, varAutoInvoiceFees);
				//adding associated row to corresponding ASI-T
				feeInfo = getFeeCodeInfo4Building("E-0002PC");
				addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
			}
		}
		if (AInfo["Project Type"] == "PV Solar and Storage" || AInfo["Project Type"] == "Standalone Storage") {
			vQty = getAppSpecific("Number of ESS") * 1;
			updateFee("E-0012PC", "BLD_MEP", "FINAL", vQty, varAutoInvoiceFees);
			updateFee("E-0012IN", "BLD_MEP", "FINAL", vQty, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("E-0012PC");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, vQty, "Added by Script on submittal");
		}
		if (!matches(AInfo["Project Type"], "Standalone Storage")) {
			updateFee("E-0006PC", "BLD_MEP", "FINAL", 1, varAutoInvoiceFees);
			updateFee("E-0006IN", "BLD_MEP", "FINAL", 1, varAutoInvoiceFees);
			//adding associated row to corresponding ASI-T
			feeInfo = getFeeCodeInfo4Building("E-0006PC");
			addRowToFeeTable4Building(feeInfo.asitName, feeInfo.rowDesc, 1, "Added by Script on submittal");
		}

	}

	//updating TECH-FEE to Invoiced for Limited and Solar Applications
	if (doLimited || doSolarApp) {
		updateFee("TECH-FEE", "ADMIN", "FINAL", 1, "Y");
	}
}

//#endregion Fee CALCULATIONS

sendResult = aa.sendMail("noreply@placer.ca.gov", "tdunn@truepointsolutions.com", "", "Testing Residential Full Review submittal ", debug);





/*================================================
**
** Internal Functions
**
================================================*/

/**
 * 
 * @param {capId} capIdItem 
 * @returns String: Main process code
 */
function getAppProcessCode(capIdItem) {
	var workflowResult = aa.workflow.getMasterProcess(capIdItem);
	if (workflowResult.getSuccess()) {
		var wfObj = workflowResult.getOutput();

		var fTask = wfObj[0];
		return fTask.getProcessCode();
	}
	else {
		logDebug("**ERROR: Failed to get workflow object: " + workflowResult.getErrorMessage());
		return false;
	}
}