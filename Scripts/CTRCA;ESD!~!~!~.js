/*=============================================================================================
| Program : CTRCA:ESD/~/~/~
|
| Event   : ConvertToRealCapAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all ESD records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn   01/11/2022 created production version 
| Update  : EAFTAHI 08/31/2023 create staff notification for online Submission (GP and others)
|         : TDunn   04/16/2026 removed Improvement Plan from addition of Tech fee
|         : TDunn   05/19/2026 added Improvement Plan Type as part of exclution rule Imp Plan records
|         : Abe     10/22/2026 Synced script to PROD (Copied from PROD)   
|         : Abe     10/22/2026 Created sendSubmittalNotification2Staff_ESD() to carry submittal notification logic
|         : Abe     10/22/2026 Added IT Req# 3932 : Fee study - ESD
|         : Abe     10/23/2026 Converted CTRCA:ESD/~/~/~ stdChoice - Notification to Applicant
|         : Abe     11/20/2026 added FEE STUDY updates and sent to NP1 and database(EMSE TOOL)
|         : Abe     01/01/2027 synced branch to NP1-Fee Study and uploaded to Accela
|
/=============================================================================================*/

//#region =================================================
//        FEE CALCULATIONS ----
//#region =================================================

var varAutoInvoiceFees = "N"
if (publicUser) {
    if (matches(appTypeArray[1], "Grading Permit")) {
        
        //ACA default is Standard and accordingly EGP fee added - They will modify on AA if needed
        editAppSpecific("GP Type","Standard");
        logDebug("Adding Grading specific fees ...");
		addFee("EGP", "ESD", "FINAL", 1, varAutoInvoiceFees);
               
        logDebug("Adding PL-EXV fee ...");
        addFee("PL-EXV", "PLN", "FINAL", 1, varAutoInvoiceFees);
    }

    if (matches(appTypeArray[1], "Record of Survey")) {
        logDebug("Adding EROS fee ...");
        addFee("EROS", "ESD", "FINAL", 1, varAutoInvoiceFees);
    }

    
    //ESD TECH-FEE Exemptions, as of 11/20/2026: ESECURITY, EWINTERIZ
    logDebug("Adding TECH-FEE ...");
    if (matches(appTypeArray[1], "Grading Permit", "Record of Survey")) {
        updateFee("TECH-FEE", "ADMIN", "FINAL", 1, varAutoInvoiceFees);
    }
}  
//#endregion FEE CALCULATIONS
    


//#region =================================================
//        NOTIFICATIONS ----
//#region =================================================
if (publicUser) {
    /**
     * 
     * Abe 10/22/2026: Separated Notification Codes
     *               : Notification to Staff (GP & ROS only)
     * Abe 10/23/2026: Added a function for sending Notification to Applicant - Converted from CTRCA:ESD stdChoice
     * 
     */
    sendSubmittalNotification2StaffAndApplicant_ESD();
}
//#endregion NOTIFICATIONS

//Testing purpose
aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", "CTRCA;ESD!NA NONPROD", debug);


//#region =================================================
//        LOCAL FUNCTIONS USED HERE ONLY ----
//#region =================================================

function sendSubmittalNotification2StaffAndApplicant_ESD() {
    var notificationTemplate = "STAFF_NEW_ONLINE_PERMIT_SUBMITTED_ESD";
    var emailTemplate = "NEW_ONLINE_PERMIT_SUBMITTED_ESD";

    //send Notification to Applicant for all types
    createNotificationTPS2(emailTemplate,
						"Y",
						"Applicant",
						"N",
						null,
						"N",
						"N",
						"N",
						"Y",
						"N",
						"N",
						"");

    var emailParams = aa.util.newHashtable();

    // "$$altID$$", "$$capName$$", "$$recordTypeAlias$$", "$$capStatus$$", "$$fileDate$$", "$$balanceDue$$", "$$workDesc$$
    getRecordParams4Notification(emailParams);
    //"$$addressLine$$", "$$parcelNumber$$", "$$ownerFullName$$" ,"$$ownerPhone$$" 
    getAPOParams4Notification(emailParams);

    //Notification vars
    var emailSendFrom = defaultFrom;
    var toEmailStaff = "";
    var emailStaffCC = "";
    var sendEmail = false;
    var reportFile = null;
    var projectOffice = getAppSpecific("Project Office");

    if (appTypeArray[1] == "Grading Permit") {
        if (projectOffice == "Auburn") {
            toEmailStaff = "jpeacock@placer.ca.gov";
            emailStaffCC = "mwilson@placer.ca.gov";
        }
        else {
            toEmailStaff = "eng_surv@placer.ca.gov";
            emailStaffCC = "EStanifo@placer.ca.gov; FStamm@placer.ca.gov; mgrammenos@placer.ca.gov";
        }
        sendEmail = true;
    }

    if (appTypeArray[1] == "Record of Survey") {
        toEmailStaff = "eng_surv@placer.ca.gov";
        emailStaffCC = "wday@placer.ca.gov; cgutierrez@placer.ca.gov";
        sendEmail = true;
    }
    if (sendEmail)
        var sendResults = sendNotification(emailSendFrom, toEmailStaff, emailStaffCC, notificationTemplate, emailParams, reportFile);

    logDebug("Sending Notification Results: " + sendResults, "INFO");
}
//#endregion LOCAL FUNCTIONS



/* Abe 01/01/2027 >> Commented following and synced to NP1 Fee Study */
/*
logDebug("Running CTRCA:ESD");

var varAutoInvoiceFees = "N"

var notificationTemplate = "STAFF_NEW_ONLINE_PERMIT_SUBMITTED_ESD";
params = aa.util.newHashtable();

// "$$altID$$", "$$capName$$", "$$recordTypeAlias$$", "$$capStatus$$", "$$fileDate$$", "$$balanceDue$$", "$$workDesc$$
getRecordParams4Notification(params);

//add APO (Complaint Location) to the Params - "$$addressLine$$", "$$parcelNumber$$", "$$ownerFullName$$" ,"$$ownerPhone$$" 
getAPOParams4Notification(params);

var emailSendFrom = "";
var toEmailStaff = "";
var emailStaffCC = "";
var sendEmail = false;
var report = null;

if (publicUser) {
    if (matches(appTypeArray[1], "Grading Permit")) {
        addFee("DPEXEMPVER", "ESD", "FINAL", 1, "N");
        addFee("DPGP", "ESD", "FINAL", 1, "N");

        // GP online applications notification
        if (matches(getAppSpecific("Project Office"), "Auburn")) {
            toEmailStaff = "jpeacock@placer.ca.gov";
            emailStaffCC = "mwilson@placer.ca.gov";
            sendEmail = true;
        }else {
            toEmailStaff = "eng_surv@placer.ca.gov";
            emailStaffCC = "EStanifo@placer.ca.gov; FStamm@placer.ca.gov; mgrammenos@placer.ca.gov";
            sendEmail = true;
        }
    }

    if (matches(appTypeArray[1], "Record of Survey")) {
        addFee("DPROS", "ESD", "FINAL", 1, "N");

        // ROS online applications notification
        toEmailStaff = "eng_surv@placer.ca.gov";
        emailStaffCC = "wday@placer.ca.gov; cgutierrez@placer.ca.gov";
        sendEmail = true;
    }

    // Adding new TECH fee
    if (matches(appTypeArray[1], "Final Subdivision", "Grading Permit", "Improvement Plan Revision", "Parcel Map", "Record of Survey")) {
        updateFee("TECH", "ACCOUNTING", "FINAL", 1, varAutoInvoiceFees);
    }
    
    if(sendEmail){
        sendNotification(emailSendFrom, toEmailStaff, emailStaffCC, notificationTemplate, params, report);
    }
	if(appTypeArray[1] == "Improvement Plan" && matches(AInfo["Improvement Plan Type"],"Utility","BFAT")){
		updateFee("TECH","ACCOUNTING","FINAL",1,varAutoInvoiceFees);
	}
    //aa.sendMail("noreply@placer.ca.gov", "eaftahi@placer.ca.gov", "", "PLACERCO CTRCA", debug);
} */