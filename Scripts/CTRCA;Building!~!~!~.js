/*======================================================================================================
| Program : CTRCA:Building/~/~/~
|
| Event   : ConvertToRealCapAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all Building/ records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : MHelvick 05/09/2024 created 3.0 version
|         : TDunn 07/10/2024 added createCapComment to preserve original workdesc
|         : TDunn 09/19/2024 added update to appName to append '(TRPA)' for parcels in TRPA jurisdiction
|         : TDunn 11/14/2024 added auto assignment for Submittal Review
|         : TDunn 11/15/2024 added setting due date for Submittal Review
|         : TDunn 01/30/2025 added try/catch clause for parcel related rules
|         : Abe   02/05/2025 IT Request# 1911 - EV Charging Station
|         : TDunn 03/06/2025 converted and disabled remaining EMSE 2.0 CTRCA:Building/*** script.
|         : TDunn 03/17/2025 updated new online submittal notification
|         : TDunn 03/19/2025 added try/catch clause to instantiate wfProcess code to control notification.
|         : TDunn 08/29/2025 copied from onsite dev/test
|         : TDunn 08/29/2025 deployed to Github repository
|         : TDunn 11/17/2025 fixed issue with email parameters
|         : TDunn 07/07/2026 added tracking in possession dates
|         : Abe   12/07/2026 updated Limited WorkDesc regarding Asi fields changes (Fee Study)
|         : Abe   12/07/2026 added $5M valuation condition/flag
|         : Abe   12/07/2026 added 0901 & 0902 fee updates for Full Review or Master records
|         : Abe   12/16/2026 Removed adding 0901 & 0902 fees
|         : Abe   01/01/2027 Synced branch to NP1 Fee Study and uploaded to Accela
|
/======================================================================================================*/

showDebug = 1
logDebug("Running CTRCA:Building ...");

//For 'Revision' or 'Deferred' Type records, if the altId is changing at submittal, then the CTRCA DigEplan code needs to be in CTRCA for the specific record type.
//See CTRCA:BUILDING/RESIDENTIAL/REVISION/NA for example
if (doDigEplan && !appMatch("Building/*/*/SolarApp Revision") && !appMatch("Building/Residential/Master/Revision") && !appMatch("Building/Revision/*/*") && !appMatch("Building/Deferred Submittal/*/*")) loadCustomScript("CTRCA:DIGEPLAN");
email("mckenzie@truepointsolutions.com", "noreplyTEST@placer.ca.gov", "PLACERCO TEST CTRCA " + capIDString, debug);

// Copy original description field into record comment when app is submitted by customer for data integrity
var appWorkDesc = workDescGet(capId);
logDebug("Original work description: " + appWorkDesc);
appWorkDesc = "Work Description at Original submittal on " + dateAdd(null, 0) + " : " + appWorkDesc;
createCapComment(appWorkDesc, capId);

try {
	// update capName if TRPA area parcel.
	var trpaFlag = "NA";
	if (!matches(AInfo["ParcelAttribute.TRPA"], null, undefined, false)) { trpaFlag = AInfo["ParcelAttribute.TRPA"]; }
	logDebug("TRPA attribute = " + trpaFlag);

	if (trpaFlag.indexOf("Tahoe Regional") > -1) {
		editAppSpecific("TRPA Permit", "Y");
		if (capName.indexOf("(TRPA)") < 0) {
			var newName = capName + " (TRPA)";
			editAppName(newName, capId);
		}
	} else {
		editAppSpecific("TRPA Permit", "N");
	}
} catch (e) {
	aa.sendMail("noreply@placer.ca.gov", "eaftahi@placer.ca.gov", "", "PROD: CTRCA:Building Try-Catch error ", e.message);
}

// Auto assign and set due date for Submittal Review
assignTask("Submittal Review", "PERMIT CENTER_UNASSIGNED");
editTaskDueDate("Submittal Review", dateAdd(null, 2, "Y"));
editTaskSpecific("Submittal Review", "Possession Start Date", dateAdd(null, 0, "Y"));
updateTask("Submittal Review", "Received", "Possession Start Date logged by system", "", wfProcess);


//IT Request# 1911 - EV Charging Station
//when publicUser fileDate doesnt represent the actual submission date, then deadlines are incorrect. so used current sysDate string
if (publicUser)
	if (matches(appTypeArray[1], "Residential", "Commercial") && appTypeArray[2] == "Limited")
		if (getAppSpecific("Type of Work") == "MEP" && getAppSpecific("Scope of Work") == "Electric Vehicle Charging Station (EVCS)")
			if ((getAppSpecific("EVCS Units Qty") * 1) <= 25)
				editAppSpecific("EVCS Processing Deadline", dateAdd(sysDateMMDDYYYY, 5, " "));
			else if ((getAppSpecific("EVCS Units Qty") * 1) > 25)
				editAppSpecific("EVCS Processing Deadline", dateAdd(sysDateMMDDYYYY, 10, " "));
			else
				logDebug('***Error***: "EVCS Units Qty" is undefined!');
//End of IT Request# 1911 - EV Charging Station  

// Begin converted EMSE 2.0 CTRCA:Building/*** TDunn 3/6/2025
var varUpdateWorkDesc = false;

if (publicUser) {
	if (AInfo['Scope of Work'] == "Solar Roof Mount") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "INSTALL LOCATION: " + AInfo['SOLAR - Install Location'] + "\n\n" +
			"CURRENT MAIN AMPERAGE: " + AInfo['SOLAR - Current Panel Amperage'] + "\n\n" + "PANEL CHANGEOUT: " + AInfo['SOLAR - Panel Changeout'] + "\n\n"
			+ "PROPOSED AMPERAGE: " + AInfo['SOLAR - Proposed Panel Amperage'] + "\n\n" + "INVERTER TYPE/SIZE: " + AInfo['SOLAR - Inverter Type Size'] + "\n\n"
			+ "# OF PANELS/TYPE: " + AInfo['SOLAR - Panel Number and Type'] + "\n\n" + "MOUNTING SYSTEM: " + AInfo['SOLAR - Mounting System'] + "\n\n"
			+ "SYSTEM OUTPUT (kW DC): " + AInfo['SOLAR - System Output'] + "\n\n" + "TRENCHING / GRADING: " + AInfo['SOLAR - Trenching or Grading'] + " "
			+ AInfo['SOLAR - Trenching or Grading Desc'] + "\n\n" + "ESS BEING INSTALLED: " + AInfo['SOLAR - Include ESS'] + "\n\n" 
			+ "# OF ESS BEING INSTALLED: " + AInfo['SOLAR - Number ESS'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Electrical Service") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "PANEL AMPERAGE: " + AInfo['ELECTRICAL- Panel Amperage'] + "\n\n"
			+ "SERVICE LOCATION CHANGE: " + AInfo['ELECTRICAL- Service Location Change'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "HVAC") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "# OF SYSTEMS: " + AInfo['MECHANICAL - Number of Systems'] + "\n\n"
		+ "SYSTEM CAPACITY (BTU): " + AInfo['MECHANICAL - System Capacity'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Gas Meter Change Out") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "SERVICE LOCATION CHANGE: " + AInfo['PLUMBING - Work Location'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Water Heater") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "HEAT SOURCE: " + AInfo['WATERHEATER - Heat Source'] + "\n\n"
			+ "REPLACEMENT / ADDITIONAL: " + AInfo['WATERHEATER - Replacement or Additional'] + "\n\n" + "TYPE: " + AInfo['WATERHEATER - Type'] + "\n\n"
			+ "SIZE (gallons): " + AInfo['WATERHEATER - Size'] + "\n\n" + "UNIT LOCATION: " + AInfo['WATERHEATER - Unit Location'] + "\n\n"
			+ "# OF SYSTEMS: " + AInfo['WATERHEATER - Number of Systems'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Reroof") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "STRUCTURE: " + AInfo['REROOF - Structure Being Reroofed'] + "\n\n"
			+ "MATERIAL / ASSEMBLY: " + AInfo['REROOF - Material or Assembly'] + "\n\n" + "CURRENT ROOF: " + AInfo['REROOF - Current Roof Covering'] + "\n\n"
			+ "OVERLAYING EXISTING: " + AInfo['REROOF - Overlay Existing Roof'] + "\n\n" + "# OF EXISTING LAYERS: " + AInfo['REROOF - Number of Existing Layers'] + "\n\n"
			+ "# OF SQUARES: " + AInfo['REROOF - Number of Squares'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Window/Door Change Out") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "# OF WINDOWS/DOORS REPLACED: " + AInfo['WINDOWCHANGE - Windows Being Replaced'] + "\n\n"
			+ "CHANGES IN WINDOW/DOOR HEADER SIZE: " + AInfo['WINDOWCHANGE - Size Changes'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Electric Vehicle Charging Station (EVCS)") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "# OF EVCS UNITS: " + AInfo['EVCS Units Qty'] + "\n\n"
			+ "SUBPANEL BEING INSTALLED? " + AInfo['EVCS Subpanel Being Installed'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Siding") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "SIDING SQUARE FEET: " + AInfo['SIDING - Square Feet'] + "\n\n";

	}

	if (AInfo['Scope of Work'] == "Generator") {
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "# OF GENERATORS BEING INSTALLED: " + AInfo['GENERATOR - Number of Generators'] + "\n\n";
	}

	if (AInfo['Scope of Work'] == "Solar Ground Mount") { 
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "INSTALL LOCATION: " + AInfo['SOLAR GROUND - Install Location'] + "\n\n" +
			"CURRENT MAIN AMPERAGE: " + AInfo['SOLAR GROUND - Current Panel Amperage'] + "\n\n" + "PANEL CHANGEOUT: " + AInfo['SOLAR GROUND - Panel Changeout'] + "\n\n"
			+ "PROPOSED AMPERAGE: " + AInfo['SOLAR Ground - Proposed Panel Amperage'] + "\n\n" + "INVERTER TYPE/SIZE: " + AInfo['SOLAR GROUND - Inverter Type Size'] + "\n\n"
			+ "# OF PANELS/TYPE: " + AInfo['SOLAR GROUND - Panel Number and Type'] + "\n\n" + "MOUNTING SYSTEM: " + AInfo['SOLAR GROUND - Mounting System'] + "\n\n"
			+ "SYSTEM OUTPUT (kW DC): " + AInfo['SOLAR GROUND - System Output'] + "\n\n" + "TRENCHING / GRADING: " + AInfo['SOLAR GROUND - Trenching or Grading'] + "\n\n"
			+ "TRENCHING / GRADING DESC: " + AInfo['SOLAR GROUND - Trenching or Grading Desc'] + "\n\n" + "ESS BEING INSTALLED: " + AInfo['SOLAR GROUND - Include ESS'] + "\n\n"
			+ "# OF ESS BEING INSTALLED: " + AInfo['SOLAR GROUND - Number ESS'] + "\n\n";
	}


	if (varUpdateWorkDesc) {
		updateWorkDesc(varNewWorkDesc);
	}

	editAppSpecific("Application Received", "Online");
	editAppSpecific("Primary Plan Check Contact", "Agent");
	editAppSpecific("Plan Check Expiration", dateAdd(null, 182));

	if (AInfo['ParcelAttribute.COUNTYPROP'] == "COUNTYPROP" || AInfo['ParcelAttribute.COUNTYPROP'] == "County Property") {
		emailParameters = aa.util.newHashtable();
		getRecordParams4Notification(emailParameters);
		sendNotification("noreply@placer.ca.gov", "", null, "REAL_ESTATE_SVCS_NOTIFICATION", emailParameters, null);
	}

	var wfProcess = "";
	try {
		var isWfProcess = getAppProcessCode(capId);
		logDebug("process code is " + isWfProcess);
		if (isWfProcess) {
			wfProcess = isWfProcess;
			logDebug("wfProcess = " + wfProcess);
		}
	}
	catch (err) {
		logDebug("A JavaScript Error occured: " + err.message + " at line " + err.lineNumber + " stack: " + err.stack);
		aa.sendMail("noreply@placer.ca.gov", "tdunn@truepointsolutions.com", "", "Testing CTRCA:Building try error ", err.message);
	}
	if (wfProcess == "BLD_20230501_MAIN") {
		if (matches(AInfo["Project Office"], "", null, undefined)) {
			var projectOffice = getAppSpecific("Project Office");
		} else {
			var projectOffice = AInfo["Project Office"];
		}
		var notificationTemplate = "NEW_ONLINE_PERMIT_SUBMITTED";
		var cdrEmail = "OnlineBLDPermits@placer.ca.gov";
		var contactTypes = new Array("Applicant", "Owner");
		iCon = null;
		var contactArray = new Array();
		contactArray = getContactArray();
		for (iCon in contactArray) {
			if (exists(contactArray[iCon]["contactType"], contactTypes)) {
				// converted from branch("ES_EMAIL_NEW_ONLINE_PERMIT")
				params = aa.util.newHashtable();
				tContact = contactArray[iCon];
				getRecordParams4NotificationJM(params);
				getContactParams4Notification(params, tContact);
				aa.print("ContactName: " + tContact["firstName"] + " " + tContact["lastName"]);
				getPrimaryAddressLineParam4Notification(params);
				if (projectOffice = "Tahoe") cdrEmail = "TahoeCounter@placer.ca.gov";
				addParameter(params, "$$cdrEmail$$", cdrEmail);
				emailSendFrom = null;
				emailTo = null;
				emailCC = null;
				report = null;
				emailSendFrom = "";
				emailTo = tContact["email"];
				emailCC = "";
				if (!matches(tContact["email"], null, "", undefined) && !appMatch("Building/Residential/PV Solar/*")) {
					sendNotification(emailSendFrom, emailTo, emailCC, notificationTemplate, params, report);
				}
			}
		}
	}
}

if (publicUser && calcValue >= 5000000) {
	logDebug("Adding Standard Condition: Project valuation exceeds $5M ...");
	addStdCondition("Building - Notification", "Project Valuation Exceeds $5M", "", "");
} 

aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", " DEBUG: CTRCA;Building!~!~!~ (PROD): Post Fee Study", debug);




/**************************** Abe 01/01/2027 >> Commented Pre Fee Study scripts ****************************/
/* 
//For 'Revision' or 'Deferred' Type records, if the altId is changing at submittal, then the CTRCA DigEplan code needs to be in CTRCA for the specific record type.
//See CTRCA:BUILDING/RESIDENTIAL/REVISION/NA for example
if(doDigEplan && !appMatch("Building/NA/NA/SolarApp Revision") && !appMatch("Building/Residential/Master/Revision") && !appMatch("Building/Revision/NA/NA") && !appMatch("Building/Deferred Submittal/NA/NA")) loadCustomScript("CTRCA:DIGEPLAN");
//email("mckenzie@truepointsolutions.com","noreply@placer.ca.gov","PLACERCO PROD CTRCA " + capIDString,debug);

// Copy original description field into record comment when app is submitted by customer for data integrity
var appWorkDesc = workDescGet(capId);
logDebug("Original work description: " + appWorkDesc);
appWorkDesc = "Work Description at Original submittal on " + dateAdd(null,0) + " : " + appWorkDesc;
createCapComment(appWorkDesc,capId);

try
{
	// update capName if TRPA area parcel.
	var trpaFlag = "NA";
	if(!matches(AInfo["ParcelAttribute.TRPA"],null,undefined,false)) { trpaFlag = AInfo["ParcelAttribute.TRPA"];}
	logDebug("TRPA attribute = " + trpaFlag);

	if(trpaFlag.indexOf("Tahoe Regional") > -1)
	{
		editAppSpecific("TRPA Permit","Y");
		if(capName.indexOf("(TRPA)") < 0)
		{
			var newName = capName + " (TRPA)";
			editAppName(newName,capId);
		}
	}else{
		editAppSpecific("TRPA Permit","N");
	}
} catch(e)
{
	aa.sendMail("noreply@placer.ca.gov","tdunn@truepointsolutions.com", "", "Test: CTRCA:Building try error ", e.message);	
}

// Auto assign and set due date for Submittal Review
assignTask("Submittal Review","PERMIT CENTER_UNASSIGNED");
editTaskDueDate("Submittal Review",dateAdd(null,2,"Y"));
editTaskSpecific("Submittal Review","Possession Start Date",dateAdd(null,0,"Y"));
updateTask("Submittal Review","Received","Possession Start Date logged by system","",wfProcess);
//IT Request# 1911 - EV Charging Station
//when publicUser fileDate doesnt represent the actual submission date, then deadlines are incorrect. so used current sysDate string
if(publicUser)
	if (matches(appTypeArray[1], "Residential", "Commercial") && appTypeArray[2] == "Limited")
		if (getAppSpecific("Type of Work") == "Alteration" && getAppSpecific("Scope of Work") == "Electric Vehicle Charging Station (EVCS)")        
				if (getAppSpecific("EVCS Units Qty") == "1-25 units")
					editAppSpecific("EVCS Processing Deadline", dateAdd(sysDateMMDDYYYY, 5, " "));
				else if (getAppSpecific("EVCS Units Qty") == "26+ units")
					editAppSpecific("EVCS Processing Deadline", dateAdd(sysDateMMDDYYYY, 10, " "));
				else
					logDebug('***Error***: "EVCS Units Qty" is undefined!');
//End of IT Request# 1911 - EV Charging Station  

// Begin converted EMSE 2.0 CTRCA:Building TDunn 3/6/2025
var varUpdateWorkDesc = false;

if(publicUser)
{
	if (AInfo['Scope of Work ACA'] == "Solar Roof Mount") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "INSTALL LOCATION: " + AInfo['SOLAR - Install Location'] + "\n\n" + 
		"CURRENT MAIN AMPERAGE: " + AInfo['SOLAR - Current Panel Amperage'] + "\n\n" + "PANEL CHANGEOUT: " + AInfo['SOLAR - Panel Changeout'] + "\n\n" 
		+ "PROPOSED AMPERAGE: " + AInfo['SOLAR - Proposed Panel Amperage'] + "\n\n" + "INVERTER TYPE/SIZE: "  + AInfo['SOLAR - Inverter Type Size'] + "\n\n" 
		+ "NUMBER OF PANELS/TYPE: "  + AInfo['SOLAR - Panel Number and Type'] + "\n\n" + "MOUNTING SYSTEM: "  + AInfo['SOLAR - Mounting System'] + "\n\n" 
		+ "SYSTEM OUTPUT (kW): "  + AInfo['SOLAR - System Output']  + "\n\n" + "TRENCHING / GRADING: "  + AInfo['SOLAR - Trenching or Grading'] + " " 
		+ AInfo['SOLAR - Trenching or Grading Desc'];
	}

	if (AInfo['Scope of Work ACA'] == "Electrical") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "CURRENT PANEL AMPERAGE: " + AInfo['ELECTRICAL- Current Panel Amperage'] + "\n\n" 
		+ "PROPOSED PANEL AMPERAGE: " + AInfo['ELECTRICAL - Proposed Panel Amperage'] + "\n\n" + "CHANGE OUT / NEW: " 
		+ AInfo['ELECTRICAL - Change Out or New'] + " - " + AInfo['ELECTRICAL - Work Being Performed'] + "\n\n" + "ELECTRIC UTILITY COMPANY: " + AInfo['ParcelAttribute.ELECTRIC UTILITY'];
	}

	if (AInfo['Scope of Work ACA'] == "Mechanical") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "NEW / REPLACEMENT: " + AInfo['MECHANICAL - New or Replacement'] + "\n\n" 
		+ "# OF SYSTEMS: " + AInfo['MECHANICAL - Number of Systems'] + "\n\n" + "DUCT AFFECTED: " + AInfo['MECHANICAL - Duct Affected'] + "\n\n" 
		+ "SYSTEM TYPE: " + AInfo['MECHANICAL - System Type'];
	}

	if (AInfo['Scope of Work ACA'] == "Plumbing") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "GAS TYPE: " + AInfo['PLUMBING - Gas Type'] + "\n\n" 
		+ "WORK LOCATION: " + AInfo['PLUMBING - Work Location'] + "\n\n" + "TYPE / FEET / SIZE OF PIPE: " + AInfo['PLUMBING - Pipe Type Feet Size'] + "\n\n" 
		+ "EQUIPMENT SERVICED: " + AInfo['PLUMBING - Equipment Serviced'] + "\n\n" + "EQUIPMENT DEMAND: " + AInfo['PLUMBING - Equipment Demand'];
	}

	if (AInfo['Scope of Work ACA'] == "Water Heater") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "HEAT SOURCE: " + AInfo['WATERHEATER - Heat Source'] + "\n\n" 
		+ "REPLACEMENT / ADDITIONAL: " + AInfo['WATERHEATER - Replacement or Additional'] + "\n\n" + "TYPE: " + AInfo['WATERHEATER - Type'] + "\n\n" 
		+ "SIZE (gallons): " + AInfo['WATERHEATER - Size'] + "\n\n" + "UNIT LOCATION: " + AInfo['WATERHEATER - Unit Location'];
	}

	if (AInfo['Scope of Work ACA'] == "Reroof") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "STRUCTURE: " + AInfo['REROOF - Structure Being Reroofed'] + "\n\n" 
		+ "MATERIAL / ASSEMBLY: " + AInfo['REROOF - Material or Assembly'] + "\n\n" + "CURRENT ROOF: " + AInfo['REROOF - Current Roof Covering'] + "\n\n" 
		+ "OVERLAYING EXISTING: " + AInfo['REROOF - Overlay Existing Roof'] + "\n\n" + "# OF EXISTING LAYERS: " + AInfo['REROOF - Number of Existing Layers'];
	}

	if (AInfo['Scope of Work ACA'] == "Window Change Out") 
	{
		varUpdateWorkDesc = true;
		varNewWorkDesc = workDescGet(capId) + "\n\n" + "# WINDOWS BEING REPLACED: " + AInfo['WINDOWCHANGE - Windows Being Replaced'] + "\n\n" 
		+ "FRAME TYPE: " + AInfo['WINDOWCHANGE - Window Frame'] + "\n\n" + "RETROFIT WINDOWS: " + AInfo['WINDOWCHANGE - Retrofit'] + "\n\n" 
		+ "SIZE CHANGES: " + AInfo['WINDOWCHANGE - Size Changes'];
	}

	if (varUpdateWorkDesc) 
	{
		updateWorkDesc(varNewWorkDesc);
	}
	
	editAppSpecific("Application Received","Online");
	editAppSpecific("Primary Plan Check Contact", "Agent");
	editAppSpecific("Plan Check Expiration",dateAdd(null,365));
	
	if (AInfo['ParcelAttribute.COUNTYPROP'] == "COUNTYPROP" || AInfo['ParcelAttribute.COUNTYPROP'] == "County Property") 
	{
		emailParameters = aa.util.newHashtable();
		getRecordParams4Notification(emailParameters);
		sendNotification(defaultFrom,"",null, "REAL_ESTATE_SVCS_NOTIFICATION", emailParameters, null);
	}
	
	var wfProcess = "";
	try
	{
		var isWfProcess = getAppProcessCode(capId);
		logDebug("process code is " + isWfProcess);
		if(isWfProcess) 
		{ 
			wfProcess = isWfProcess;
			logDebug("wfProcess = " + wfProcess);
		}
	}
	catch (err) {
		logDebug("A JavaScript Error occured: " + err.message + " at line " + err.lineNumber + " stack: " + err.stack);
		aa.sendMail("noreply@placer.ca.gov","tdunn@truepointsolutions.com", "", "Testing CTRCA:Building try error ", err.message);
	}		
	if(wfProcess == "BLD_20230501_MAIN")
	{
		if(matches(AInfo["Project Office"],"",null,undefined))
		{
			var projectOffice = getAppSpecific("Project Office");
		} else{
			var projectOffice = AInfo["Project Office"];
		}		
		var notificationTemplate = "NEW_ONLINE_PERMIT_SUBMITTED";
		var cdrEmail = "OnlineBLDPermits@placer.ca.gov";
		var contactTypes = new Array("Applicant","Owner");
		iCon = null;
		var contactArray = new Array();
		contactArray = getContactArray();
		for (iCon in contactArray) 
		{
			if (exists(contactArray[iCon]["contactType"],contactTypes))
			{			
				// converted from branch("ES_EMAIL_NEW_ONLINE_PERMIT")
				params = aa.util.newHashtable();
				tContact =contactArray[iCon];
				getRecordParams4NotificationJM(params);
				getContactParams4Notification(params,tContact);
				aa.print("ContactName: " + tContact["firstName"] + " " + tContact["lastName"]);
				getPrimaryAddressLineParam4Notification(params);
				if(projectOffice = "Tahoe") cdrEmail = "TahoeCounter@placer.ca.gov";
				addParameter(params,"$$cdrEmail$$",cdrEmail);			
				emailSendFrom = null;
				emailTo = null;
				emailCC = null;
				report = null;
				emailSendFrom = "";
				emailTo = tContact["email"];
				emailCC = "";
				if (!matches(tContact["email"],null,"",undefined) && !appMatch("Building/Residential/PV Solar/*")) 
				{
					sendNotification(emailSendFrom,emailTo,emailCC,notificationTemplate,params,report);
				}
			}
		}
	}
}
// sendResult = aa.sendMail("noreply@placer.ca.gov","tdunn@truepointsolutions.com","","Test: PLACERCO CTRCA Builing for wf process is" + wfProcess, debug);
 */
