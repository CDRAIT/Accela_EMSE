/*=============================================================================================
| Program : ASA:Planning/~/~/~
|
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : ASA script for all Planning records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 11/19/2021  created production version 
|         : Abe   09/05/2024  added IT Rquest# 2057 - ECS Notifications for PLN
|         : Abe   09/10/2026  added IT Request# 3857 - Project Office evaluation for PREAPPS & non-publicUsers only
|		  : Abe   11/23/2026  disabled ASA:Planning/Project/~/~ stdChoice, there weren't any active line. 
|         : Abe   11/25/2026  removed IT Request # 3857, and set "Project Office" as required on Pre-Applications
|         : Abe   12/01/2026  added fire district check for Placer County
|         : Abe   12/01/2026  loaded to NP1
|         : Abe   12/09/2026  changed the shortNotes to Primary Entitlement only 
|         : Abe   01/01/2027  Synced branch to NP1-Fee Study and uploaded to Accela
|
/=============================================================================================*/
showDebug = false; showMessage = false;

if (matches(currentUserID, "TDUNN", "EAFTAHI")) {
	showDebug = 1;
}

logDebug("Running ASA:Planning ...");

//#region =================================================
//        VARIABLES & INITIALIZATION ----
//#region =================================================
copyGeoToASI();
geoMessage();
updateRefParcelToCap();
createRefContactsFromCapContactsAndLink(capId,null,null,false,true,comparePeopleGeneric);

//#endregion VARIABLES INITIALIZATION


//#region =================================================
//        RECORDS NOTIFICATIONS ----
//#region =================================================

//IT Request # 2057- ECS Notifications for PLN
if (appTypeArray[1] == "Pre-Application" && !publicUser) {
	logDebug("Sending ECS Notifications ...");
	var emailTemplate = "";
	var emailParams = aa.util.newHashtable();
	addParameter(emailParams, "$$altID$$", capIDString);
	addParameter(emailParams, "$$fileDate$$", fileDate);
	addParameter(emailParams, "$$capName$$", capName);

	if (AInfo["Predevelopment Meeting"] == "Yes") {
		emailTemplate = "ECS_NOTICE_PREDEV_MEETING_PREAPP";
		sendResult = sendNotification("", "", "", emailTemplate, emailParams, null);
		if (sendResult) {
			logDebug("'ECS NOTICE for PREDEV MEETING on PREAPP' sent successfully!");
		} else {
			logDebug("Failed to send 'ECS NOTICE for PREDEV MEETING on PREAPP'");
		}
		assignCap('ECS_TECH');
	}
	if (AInfo["Is this a Major Project"] == "Yes" && AInfo["Predevelopment Meeting"] == "No" && AInfo["Extension of Time"] == "No") {
		emailTemplate = "ECS_NOTICE_MAJOR_PROJECT_PREAPP";
		sendResult = sendNotification("", "", "", emailTemplate, emailParams, null);
		if (sendResult) {
			logDebug("'ECS NOTICE for MAJOR PROJECT on PREAPP' sent successfully!");
		} else {
			logDebug("Failed to send 'ECS NOTICE for MAJOR PROJECT on PREAPP'");
		}
		assignCap('ECS_TECH');
	}
}
//End of IT Request # 2057

//#endregion NOTIFICATIONS


//#region =================================================
//        CONDITIONS AND FLAGS ----
//#region =================================================

// Check for Adding 'MARIPOSA SEWER REIMBURSEMENT FLAG'
if (AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"] != null) {
	var slFlags = AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"];
	var slFlagCodes = slFlags.split(";");
	// MARIPOSA SEWER REIMBURSEMENT FLAG; PVLDRAAC	
	for (thisFlag in slFlagCodes) {
		luCode = slFlagCodes[thisFlag];
		newCode = luCode.trim();
		logDebug("This flag is " + newCode);
		logDebug("Checking 'MARIPOSA SEWER REIMBURSEMENT FLAG' ...");
		if (newCode == "MARIPOSA SEWER REIMBURSEMENT FLAG") {
			addStdCondition("Env. Engineering - Notification", "Reimbursement Agreements for Sewer");
			logDebug("Added 'Reimbursement Agreements for Sewer' flag");
		}
	}
} //end of 'MARIPOSA SEWER REIMBURSEMENT FLAG'

//#endregion CONDITIONS AND FLAGS


//#region =================================================
//        CAP ASSIGNMENTS & SHORT NOTES ----
//#region =================================================
var varShortNotes = "";

if (typeof (PROJECT) == "object") {
	logDebug("Updating short notes to entitlements ';' separated list...");
	for (thisRow in PROJECT) {
		var tableRowArr = PROJECT[thisRow];
		var varEntitlement = null;
		if (tableRowArr["Primary"] == "CHECKED")
			varEntitlement = tableRowArr["Entitlement"];
		varShortNotes = varEntitlement;
	}
}
if (!isEmpty(varShortNotes)) {
	updateShortNotes(varShortNotes);
}

if (appTypeArray[1] != "Inquiry") {
	if (AInfo["Project Office"] == "Auburn") { assignCap("PLNTECH_ABN"); }
	if (AInfo["Project Office"] == "Tahoe") { assignCap("PLNTECH_TAH"); }
}
if (appTypeArray[1] == "Pre-Application") { updateTask("Submittal Review", "Submitted", "Online pre-application submitted. Resulted by Script", " "); }
if (appTypeArray[1] == "MBLA") { updateShortNotes("Minor Boundary Line Adjustment"); }


//#endregion ASI FIELDS MODIFICATIONS


//#region =================================================
//        FEE CALCULATIONS ----
//#region =================================================
var feeSchedule = "PLN"; 
var feeQty = 1; // Default fee quantity
var feePeriod = "FINAL";
var varAutoInvoiceFees = "N";

var addFireFees = false;
var varFireDistrict = "";

//Load parcel attribute when ASA trigerred by WTUA
logDebug("Loading FIRE DISTRICT Parcel Attribute...");
varFireDistrict = getAppSpecific("Fire District", capId);
logDebug("Loaded FIRE DISTRICT: " + varFireDistrict);
if (varFireDistrict && varFireDistrict.indexOf("Placer County") != -1) {
	addFireFees = true;
	logDebug("Fees from 'FIRE PLANNER FEES' will be added if there's any!");
}

if (!publicUser && appTypeArray[1] != "Pre-Application") {
	//No fee calculations for Pre-Application submissions
	logDebug("Starting Entitlement fee calculations ...");
	if (typeof (PROJECT) == "object") {
		for (thisRow in PROJECT) {
			var tableRowArr = PROJECT[thisRow];
			var varEntitlement = tableRowArr["Entitlement"];
			var varPrimary = tableRowArr["Primary"];
			var feesString = lookup("SDL: PLN ENTITLEMENT TYPE", varEntitlement);
			var varFeeArr = feesString.split(",");
			for (index in varFeeArr) {
				var thisFee = varFeeArr[index].trim();
				logDebug("Adding fee: " + thisFee);

				if (thisFee.substring(0, 2) == "PL") {
					//updateFee(fcode, fsched, fperiod, fqty, finvoice, pDuplicate, pFeeSeq)
					updateFee(thisFee, feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}else {
					if (addFireFees) {
						fireFeeSchedule = getFeeCodeScheduleBuilding(thisFee, null);  //NOTE: used this function to get the FIRE PLANNER FEES schedule when applicable
						updateFee(thisFee, fireFeeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
					}
				}
			}
			logDebug("Checking 'Primary Entitlement' & updating fees accordingly ...");
			if (!isEmpty(varPrimary) && varPrimary == "CHECKED") {
				if (varEntitlement == "Administrative Review Permit") {
					logDebug("Removing 'PL-ARPADD' fee");
					removeFee("PL-ARPADD", feePeriod);
					logDebug("Adding 'PL-ARP' fee");
					updateFee("PL-ARP", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Conditional Use Permit") {
					logDebug("Removing 'PL-CUPADD' fee");
					removeFee("PL-CUPADD", feePeriod);
					logDebug("Adding 'PL-CUP' fee");
					updateFee("PL-CUP", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Design Review Agreement - Major") {
					logDebug("Removing 'PL-DRAMAJADD' fee");
					removeFee("PL-DRAMAJADD", feePeriod);
					logDebug("Adding 'PL-DRAMAJ' fee");
					updateFee("PL-DRAMAJ", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Design Review Agreement - Minor") {
					logDebug("Removing 'PL-DRAMNRADD' fee");
					removeFee("PL-DRAMNRADD", feePeriod);
					logDebug("Adding 'PL-DRAMNR' fee");
					updateFee("PL-DRAMNR", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Minor Use Permit Type A") {
					logDebug("Removing 'PL-MUPAADD' fee");
					removeFee("PL-MUPAADD", feePeriod);
					logDebug("Adding 'PL-MUPA' fee");
					updateFee("PL-MUPA", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Minor Use Permit Type B") {
					logDebug("Removing 'PL-MUPBADD' fee");
					removeFee("PL-MUPBADD", feePeriod);
					logDebug("Adding 'PL-MUPB' fee");
					updateFee("PL-MUPB", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Subdivision Tentative Map") {
					logDebug("Removing 'PL-SUBMAJADD' fee");
					removeFee("PL-SUBMAJADD", feePeriod);
					logDebug("Adding 'PL-SUBMAJ' fee");
					updateFee("PL-SUBMAJ", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Variance - Other") {
					logDebug("Removing 'PL-VARADD' fee");
					removeFee("PL-VARADD", feePeriod);
					logDebug("Adding 'PL-VAR' fee");
					updateFee("PL-VAR", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}

				if (varEntitlement == "Variance - Setback") {
					logDebug("Removing 'PL-VARADD' fee");
					removeFee("PL-VARADD", feePeriod);
					logDebug("Adding 'PL-VAR' fee");
					updateFee("PL-VAR", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
				}
			}

		}
	}
	//Adding logic to keep the highest fire fee and remove others
	if (addFireFees) {
		logDebug("Checking fire fees for the highest amount ...");
		keepHighestFeeRemoveOthers(capId, "FIRE PLANNER FEES");
	}
	
	

	logDebug("Adding TECH-Fee...");
	if (matches(appTypeArray[1], "Administrative", "Internal County Project", "MBLA", "Pre Development", "Project", "Ministerial")) {
		addFee("TECH-FEE", "ADMIN", "FINAL", 1, "N");
	}
}//end of non-public user check
//#endregion FEE CALCULATIONS


//#region =================================================
//        INTERNAL FUNCTIONS FOR THIS SCRIPT ----
//#region =================================================


//Added geoMessage and copyGeoToASI functions to INCLUDES CUSTOM functions
//Added getFeeScheduleItems function to INCLUDES CUSTOM functions
//added keepHighestFeeRemoveOthers function to INCLUDES CUSTOM functions



//#endregion INTERNAL FUNCTIONS FOR THIS SCRIPT




/* Abe 01/01/2027 >> Commented out for Fee Study */
/*
var slFlags = "";
var slFlagCodes = new Array();
var slFeeSched = "SP_PLACER_VINEYARDS";
var slFeeList = "";
var slFeeArray = new Array();
var feeName = "";
var thisQty = 1;
var thisScope = getAppSpecific("Scope of Work");
var thisADU = "";
var addFee = true;
var slLookupTable = "sdl:Land Use Codes";
if (AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"] != null) {
	slFlags = AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"];

	slFlagCodes = slFlags.split(";");
	// MARIPOSA SEWER REIMBURSEMENT FLAG; PVLDRAAC	
	for (thisFlag in slFlagCodes) {
		luCode = slFlagCodes[thisFlag];
		newCode = luCode.trim();
		logDebug("This flag is " + newCode);
		if (newCode == "MARIPOSA SEWER REIMBURSEMENT FLAG") {
			logDebug("Trying to add condition");
			addStdCondition("Env. Engineering - Notification", "Reimbursement Agreements for Sewer");
		}
	}
}

//IT Request # 2057- ECS Notifications for PLN
var emailTemp = "";
var emailParams = aa.util.newHashtable();
addParameter(emailParams, "$$altID$$", capIDString);
addParameter(emailParams, "$$fileDate$$", fileDate);
addParameter(emailParams, "$$capName$$", capName);
logDebug(emailParams);
if (appTypeArray[1] == "Pre-Application" && !publicUser) {
	if (AInfo["Predevelopment Meeting"] == "Yes") {
		emailTemp = "ECS_NOTICE_PREDEV_MEETING_PREAPP";
		sendResult = sendNotification("", "", "", emailTemp, emailParams, null);
		logDebug(sendResult);
		assignCap('ECS_TECH');
	}
	if (AInfo["Is this a Major Project"] == "Yes" && AInfo["Predevelopment Meeting"] == "No" && AInfo["Extension of Time"] == "No") {
		emailTemp = "ECS_NOTICE_MAJOR_PROJECT_PREAPP";
		sendNotification("", "", "", emailTemp, emailParams, null);
		assignCap('ECS_TECH');
	}
	aa.sendMail("noreply@placer.ca.gov", "eaftahi@placer.ca.gov", "", "PLN PREAPP ASA- IT REQ #2057", debug);
}
//End of IT Request # 2057

//IT Request # 3857- Project Office evaluation for PREAPPS & non-publicUsers only
if (!publicUser && appTypeArray[1] == "Pre-Application") {
	(AInfo['ParcelAttribute.BLDRESPONSE'] == "Tahoe") ? editAppSpecific("Project Office", "Tahoe") : editAppSpecific("Project Office", "Auburn");
}
//End of IT Request # 3857 
*/


