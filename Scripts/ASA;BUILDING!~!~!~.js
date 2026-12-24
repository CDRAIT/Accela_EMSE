/*=============================================================================================
| Program : ASA:Building/~/~/~
|
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all Building records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 04/28/2020 created production version
|         : TDunn 03/28/2024 converted production EMSE 2.0 to EMSE 3.0
|         :                  added edit to TRPA Permit field to 'Y' for Tahoe parcel attribute
|         : TDunn 04/04/2024 added additional validation for updates to record info for TRPA projects
|         : TDunn 04/05/2024 removed 'attempt' to update additional TRPA related information other than 'TRPA Permit' field
|         : eaftahi 05/02/2024 fixed invalid variable from addFee to vAddFee
|         : TDunn 09/19/2024 added update to appName to append '(TRPA)' to TRPA jurisdiction permits
|         : TDunn 11/14/2024 added auto assignment for Submittal Review
|         : TDunn 11/15/2024 added setting due date for Submittal Review
|         : TDunn 01/19/2025 remarked out adding adhoc tasks
| 		  : Abe   02/05/2025 IT Request# 1911 - EV Charging Station
|         : TDunn 02/12/2025 added additional code from EMSE 2.0 ASA:Building and disabled EMSE 2.0 standard choice script
|         : TDunn 03/17/2025 added wfProcess call to test for BLD_20230501_MAIN 
|         : TDunn 03/17/2025 added new submittal notification for staff record creation
|         : TDunn 08/29/2025 added Abe IT request #1911
|         : TDunn 08/29/2025 deployed to non-prod1 via GitHub
|         : Abe   09/03/2025 IT Request #2059 - Auto Create SPMUD Flag
|         : TDunn 10/03/2025 removed wfprocess criteria for staff record creation notification
|         : TDunn 11/05/2025 added dynamic parameter for Project Office email address.
|         : TDunn 07/27/2026 added setting in possession date for back office creation
|		  : Abe   11/09/2026 added "Code Organizer", "Code TO DO" tags for more readability.  If you use VS Code, install 'Code Organizer' & 'Code TO DO' to see the regions and easily navigate through the script sections.
|         : Abe   11/09/2026 updated IT Request#2059, added isEmpty() utility function for checking parcel attributes and simplified condition checks
|		  : Abe   11/09/2026 added regions to the script for better organization and readability
|         : Abe   11/18/2026 added general building fees to Fee section
|         : Abe   12/07/2026 Added $5M valuation condition/flag
|         : Abe   12/07/2026 added 0901 & 0902 if Full Review or Master
|         : Abe   12/08/2026 Removed adding TECH-FEE from PV SOLAR applications
|         : Abe   12/16/2026 commented out adding 0901 & 0902 fees
/=============================================================================================*/
if (matches(currentUserID, "MHELVICK", "JMCKENZI", "EAFTAHI")) { showDebug = 1; }

logDebug("Running ASA:Building ...");


//#region =================================================
//        VARIABLE INITIALIZATIONS & ASI MODIFICATIONS ----
//#region =================================================
var projectOffice = null;
var slFlags = "";
var slFlagCodes = new Array();

updateRefParcelToCap();

if (AInfo['Scope of Work'] != null) { updateShortNotes(AInfo['Scope of Work']); }

//Update TRPA flag based on parcel attribute
var trpaFlag = "NA";
if (!matches(AInfo["ParcelAttribute.TRPA"], null, undefined, false, "")) {
	trpaFlag = AInfo["ParcelAttribute.TRPA"];
}
logDebug("TRPA attribute = " + trpaFlag);

/* Additional legacy code from EMSE 2.0 version */
deleteTask(capId, "TRPA Planning Review");
deleteTask(capId, "TRPA Planning Review"); //Repeated intentionally to delete BOTH instances of the task	
deleteTask(capId, "TRPA ESD Review");
deleteTask(capId, "TRPA ESD Review"); //Repeated intentionally to delete BOTH instances of the task


/* Determine project office based on parcel attribute BLDRESPONSE */
if (AInfo['ParcelAttribute.BLDRESPONSE'] == "Tahoe") {
	editAppSpecific("Project Office", "Tahoe");
	projectOffice = "Tahoe";
} else {
	editAppSpecific("Project Office", "Auburn");
	projectOffice = "Auburn";
}


/* Set TRPA flag based on TRPA attribute, update capName  */
logDebug("trpaFlag = " + trpaFlag);
if (trpaFlag.indexOf("Tahoe Regional") > -1) {
	editAppSpecific("TRPA Permit", "Y");
	var newName = capName + " (TRPA)";
	editAppName(newName, capId);
} else {
	editAppSpecific("TRPA Permit", "N");
}

/* Added setting in possession date for back office creation */
if (!publicUser) {
	//var wfProcess = getAppProcessCode(capId);
	assignTask("Submittal Review", "PERMIT CENTER_UNASSIGNED");
	editTaskDueDate("Submittal Review", dateAdd(null, 2, "Y"));
	editTaskSpecific("Submittal Review", "Possession Start Date", dateAdd(null, 0, "Y"));
	updateTask("Submittal Review", "Received", "Possession Start Date logged by system", "");
}

createRefContactsFromCapContactsAndLink(capId, null, null, false, true, comparePeopleGeneric);

//#endregion VARIABLES INITIALIZATION

//#region =================================================
//        ASI/ASI-T/TSI MODIFICATIONS ----
//#region =================================================

// Copy Geo to ASI, display Geo message and "CSLB_LP_IMPORT_SOAP" for non-public users
if (!publicUser) {

	loadCustomScript("CSLB_LP_IMPORT_SOAP");

	copyGeoToASI();
	geoMessage();

} 

//#endregion ASI/ASI-T/TSI MODIFICATIONS

//#region =================================================
//        CONDITIONS AND FLAGS ----
//#region =================================================

  if(!publicUser && calcValue >= 5000000) {
	logDebug("Adding Standard Condition: Project valuation exceeds $5M ...");
    addStdCondition("Building - Notification", "Project Valuation Exceeds $5M", "", "");
  }

/* Abe 11/09/2026 Removed extra codes from special Land Fees Flags */
logDebug("Adding StdCondition for Special Land Fees Flags: MARIPOSA SEWER REIMBURSEMENT FLAG ...");
if (!isEmpty(AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"])) {
	slFlags = AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"];
	slFlagCodes = slFlags.split(";");
	// MARIPOSA SEWER REIMBURSEMENT FLAG; PVLDRAAC	
	for (thisFlag in slFlagCodes) {
		luCode = slFlagCodes[thisFlag];
		newCode = luCode.trim();
		logDebug("This Special Land Fee flag is: " + newCode);
		if (newCode == "MARIPOSA SEWER REIMBURSEMENT FLAG") {
			logDebug("Trying to add 'Reimbursement Agreements for Sewer' condition");
			addStdCondition("Env. Engineering - Notification", "Reimbursement Agreements for Sewer");
		}
	}
}

logDebug("Adding general Std Conditions ...");
if (AInfo['ParcelAttribute.FIRE'] == "Sacramento Metropolitan Fire District") {
	addStdCondition("Fire - Prevent Issuance / Approval", "Review by Sac Metro Fire may be required");
}

/* IT Request#2059 - Auto Create SPMUD Flag */
if (appTypeArray[2] == "Full Review" && !isEmpty(AInfo["ParcelAttribute.UTILITY"]) && AInfo["ParcelAttribute.UTILITY"].startsWith("SOUTH PLACER MUD")) {
	addStdCondition('Env. Engineering - Prevent Issuance / Approval', 'Project in SPMUD Jurisdiction');
}

logDebug("Adding Parcel Conditions ...");
if (AInfo['Fee Deferral'] == "CHECKED" && matches(parcelConditionExists("Fee Deferral"), false, "False")) {
	addParcelCondition(null, "Other - Prevent Final / Completion", "Applied", "Fee Deferral", "Fee(s) deferred", "Notice");
}

if (AInfo['Deed Restricted Secondary Dwelling'] == "CHECKED" && matches(parcelConditionExists("Deed Restriction"), false, "False")) {
	addParcelCondition(null, "Planning - Notification", "Applied", "Deed Restricted Secondary Dwelling", "This parcel contains a Deed Restricted Secondary Dwelling", "Notice");
}


//#endregion CONDITIONS AND FLAGS

//#region =================================================
//        RECORDS NOTIFICATIONS ----
//#region =================================================

if (!publicUser) {
	logDebug("Sending notifications for new submittal for STAFF Record Creation...");

	emailSendFrom = null;
	emailTo = null;
	emailCC = null;
	report = null;

	var notificationTemplate = "";
	var emailParameters = aa.util.newHashtable();
	getRecordParams4NotificationJM(emailParameters);
	getPrimaryAddressLineParam4Notification(emailParameters);

	/* New Submittal Notification for STAFF Record Creation */
	var cdrEmail = "OnlineBLDPermits@placer.ca.gov";
	var contactTypes = new Array("Applicant", "Owner");
	var iCon = null;
	var contactArray = new Array();
	contactArray = getContactArray();
	for (iCon in contactArray) {
		if (exists(contactArray[iCon]["contactType"], contactTypes)) {
			// converted from branch("ES_EMAIL_NEW_ONLINE_PERMIT")				
			tContact = contactArray[iCon];

			getContactParams4Notification(emailParameters, tContact);
			logDebug("ContactName: " + tContact["firstName"] + " " + tContact["lastName"]);

			if (projectOffice == "Tahoe") cdrEmail = "TahoeCounter@placer.ca.gov";
			addParameter(emailParameters, "$$cdrEmail$$", cdrEmail);
			emailSendFrom = defaultFrom;
			emailTo = tContact["email"];
			emailCC = "";
			if (!matches(tContact["email"], null, "", undefined) && !appMatch("Building/Residential/PV Solar/*")) {
				notificationTemplate = "NEW_ONLINE_PERMIT_SUBMITTED";
				sendNotification(emailSendFrom, emailTo, emailCC, notificationTemplate, emailParameters, report);
			}
		}
	}


	/* Placer County Real Estate Email Notification */
	
	if (AInfo['ParcelAttribute.COUNTYPROP'] == "COUNTYPROP" || AInfo['ParcelAttribute.COUNTYPROP'] == "County Property") {
		logDebug("Sending Placer County Real Estate Email Notification...");
		sendNotification(defaultFrom, "", null, "REAL_ESTATE_SVCS_NOTIFICATION", emailParameters, null);
	}

} //End !publicUser

//#endregion NOTIFICATIONS

//#region =================================================
//        CAP ASSIGNMENTS & SHORT NOTES ----
//#region =================================================


//#endregion ASI FIELDS MODIFICATIONS

//#region =================================================
//        FEE CALCULATIONS ----
//#region =================================================

//fee related variables
var feeSchedule = "";  
var varAutoInvoiceFees = "N";
var feeQty = 1;
var feePeriod = "FINAL";

//FOR ALL BUILDING RECORDS
//IMPACT & SPECIFIC PLAN FEES
logDebug("Adding 'PINYON-AFF' fee ...");

if (AInfo['ParcelAttribute.SPECIFIC PLAN'] == "Pinyon Creek II") {
	addFee("PINYON-AFF", "BLD_IMPACT_FEES", feePeriod, feeQty, varAutoInvoiceFees);
	showMessage = true;
	logMessage("This project requires Affordable Housing Fee. Enter <b>Number of Units</b> on the <b>PINYON-AFF fee</b>.", "WARNING");
}

//DRYCREEK WATERSHED FEES
//NOTE: There might be some old SoW's that I couldn't map to the new ones
if (AInfo['ParcelAttribute.DC'] != null && matches(appTypeArray[2], "Full Review")) {
	logDebug("Adding DRYCREEK WATERSHED Fees ...");
	var varFeePrefix = "";
	if ((matches(appTypeArray[1], "Commercial") && AInfo['Scope of Work'] == "Multi-Family") || (matches(appTypeArray[1], "Residential") && AInfo['Scope of Work'] == "Duplex")) {
		varFeePrefix = "DDCH";
	}

	if (matches(appTypeArray[1], "Residential") && matches(AInfo['Scope of Work'], "Manufactured Home", "Single Family Dwelling - Custom", "Single Family Dwelling - Production", "Accessory Dwelling Unit", "Farm Worker Housing")) {
		varFeePrefix = "DDCR";
	}

	if (matches(appTypeArray[1], "Commercial") && matches(AInfo['Scope of Work'], "Commercial New Construction")) {
		varFeePrefix = "DDCC";
	}

	feeSchedule = "D_DRYCREEK";
	if (AInfo['ParcelAttribute.DC'] == "Antelope Creek Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " ANTLO", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}

	if (AInfo['ParcelAttribute.DC'] == "Linda Creek North Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " LINDN", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}

	if (AInfo['ParcelAttribute.DC'] == "Linda Creek South Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " LINDS", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}

	if (AInfo['ParcelAttribute.DC'] == "Main Stem Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " MAIN", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}

	if (AInfo['ParcelAttribute.DC'] == "Miners Ravine Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " MINER", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}

	if (AInfo['ParcelAttribute.DC'] == "Secret Ravine Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " SECRE", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}
	if (AInfo['ParcelAttribute.DC'] == "Strap Ravine Watershed" && varFeePrefix != "") {
		addFee(varFeePrefix + " STRAP", feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
	}
}

//IT Request# 1911 - EV Charging Station
if (!publicUser && appTypeArray[2] == "Limited") {
	if (getAppSpecific("Type of Work") == "MEP" && getAppSpecific("Scope of Work") == "Electric Vehicle Charging Station (EVCS)") {
		if ((getAppSpecific("EVCS Units Qty") * 1) <= 25) { editAppSpecific("EVCS Processing Deadline", dateAdd(fileDate, 5, " ")); }
		if ((getAppSpecific("EVCS Units Qty") * 1) > 25) { editAppSpecific("EVCS Processing Deadline", dateAdd(fileDate, 10, " ")); }	
	}
}

logDebug("Adding TECH-FEE to the record ...");
if (!matches(appTypeArray[1], "Deferred Submittal", "Inspection", "Revision") && appTypeArray[3].indexOf("Revision") == -1 && appTypeArray[2] != "PV Solar")  {
	updateFee("TECH-FEE", "ADMIN", "FINAL", 1, "N");
}

/* 0790 is the only fee
if (!publicUser) {
	if (matches(appTypeArray[2], "Full Review","Master") && appTypeArray[3] != "Revision") { 
		updateFee("0901", "ADMIN", "FINAL", 1, "N");
		updateFee("0902", "ADMIN", "FINAL", 1, "N");
	}
}
*/

//#endregion FEE CALCULATIONS

//#region =================================================
//        INTERNAL FUNCTIONS FOR THIS SCRIPT ----
//#region =================================================

//NOTE:GeoMessage() and CopyGeoToASI() functions were added to INCLUDES_CUSTOM to reuse

//#endregion INTERNAL FUNCTIONS FOR THIS SCRIPT

aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", "ASA;Building!~!~!~ - POST Fee-Study: DEBUG ", debug);
