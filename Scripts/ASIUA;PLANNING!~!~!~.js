/*===========================================================================================/
| Program : ASIUA;Planning!~!~!~
|
| Event   : ApplicationSpecificInfoUpdateAfter 
|
| Client  : Placer County, CA
| Usage   : ASIUA script for all Planning records
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : Abe 09/26/2024   Created  
|         : Abe 09/26/2024   Converted stdChoice branch to EMSE 3.0
|         : Abe 09/26/2024   added IT Request #2057 - ECS Notification on PLNs (item# 3)
|         : Abe 11/29/2026   Synced to PROD
|                            Added Fee Study logic 
|                            Disabled  stdChoice ASIUA:Planning/Project/~/~ and added here
|         : Abe 12/09/2026   Changed the shortNotes to Primary Entitlement only
|         : Abe 01/01/2027   Synced branch to NP1-Fee Study and uploaded to Accela
/=============================================================================================*/
showDebug = false; showMessage = false;
if (matches(currentUserID, "EAFTAHI")) {
    showDebug = 1;
}

//#region =================================================
//        ASI MODIFICATIONS, VARIABLES & INITIALIZATION ----
//#region =================================================

//conversion from stdChoice ASIUA:PLN
var vShortNotes = "";

//converted from stdChoice ASIUA:PLN!Project!~!~
if (typeof (PROJECT) == "object" && appTypeArray[1] == "Project") {
    editAppSpecific("Major or Minor Project", "Minor");
}

if (typeof (PROJECT) == "object") {
    for (thisRow in PROJECT) {
        var vEntitlement = null;
        var tableRow = PROJECT[thisRow];
        if (tableRow["Primary"] == "CHECKED")
            vEntitlement = tableRow["Entitlement"];
        vShortNotes += vEntitlement + ";";
    }
}
if (vShortNotes != null && vShortNotes != "") {
    updateShortNotes(vShortNotes);
}
//End of conversion
//#endregion VARIABLES & INITIALIZATION

//#region =================================================
//        NOTIFICATIONS ----
//#region =================================================

//Start of IT Request# 2057 - ECS Notification on PLNs
var assignedToFullName = null;
var assignedTo = getAssignedToStaff();
if (assignedTo != null) {
    assignedToFullName = aa.person.getUser(assignedTo).getOutput().getFullName();
}

var emailParameters = aa.util.newHashtable();
addParameter(emailParameters, "$$altID$$", capIDString);
addParameter(emailParameters, "$$fileDate$$", fileDate);
addParameter(emailParameters, "$$capName$$", capName);
addParameter(emailParameters, "$$assigneeName$$", assignedToFullName);

if (appTypeArray[1] != "Pre-Application" && matches(AInfo["ECSNotificationSent"], 'No', '', 'Undefined') && AInfo["Major or Minor Project"] == "Major") {
    sendNotification(defaultFrom, "", "", "ECS_NOTICE_UPDATE_TO_MAJOR_PROJECT", emailParameters, null);
    editAppSpecific("ECSNotificationSent", "Yes");
    aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", "DEBUG: " + "ASIUA:PLANNING/*/*/*)", debug);
}
//End of IT Request # 2057
//#endregion NOTIFICATIONS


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
                } else if (addFireFees) {
                    fireFeeSchedule = getFeeCodeScheduleBuilding(thisFee, null);  //NOTE: used this function to get the FIRE PLANNER FEES schedule when applicable
                    updateFee(thisFee, fireFeeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
                }
            }
            logDebug("Updating Primary Entitlement Fees Regaring Primary Entitlement Selection...");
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

}//end of non-public user check


//#endregion FEE CALCULATIONS


//#region =================================================
//        INTERNAL FUNCTIONS FOR THIS SCRIPT ----
//#region =================================================

    //Moved keepHighestFeeRemoveOthers to INCLUDES_CUSTOM/keepHighestFeeRemoveOthers.js

//#endregion INTERNAL FUNCTIONS FOR THIS SCRIPT




/* Abe 01/01/2027 >> Commented the pre fee study codes*/
/*
//conversion from stdChoice ASIUA:PLN
var vShortNotes = "";
var assignedToFullName = null;

if (typeof (PROJECT) == "object")
    for (thisRow in PROJECT) {
        var vEntitlement = null;
        var tableRow = PROJECT[thisRow];
        vEntitlement = tableRow["Entitlement"];
        vShortNotes += vEntitlement + ";";
    }
if (vShortNotes != null)
    updateShortNotes(vShortNotes);
//End of conversion

//Start of IT Request# 2057 - ECS Notification on PLNs
var assignedTo = getAssignedToStaff(); 
if(assignedTo != null) 
    assignedToFullName = aa.person.getUser(assignedTo).getOutput().getFullName();

var emailParameters = aa.util.newHashtable();
addParameter(emailParameters, "$$altID$$", capIDString);
addParameter(emailParameters, "$$fileDate$$", fileDate);
addParameter(emailParameters, "$$capName$$", capName);
addParameter(emailParameters, "$$assigneeName$$", assignedToFullName); 

if(appTypeArray[1] != "Pre-Application" && matches(AInfo["ECSNotificationSent"], 'No', '', 'Undefined') && AInfo["Major or Minor Project"]== "Major"){
    sendNotification(defaultFrom, "","", "ECS_NOTICE_UPDATE_TO_MAJOR_PROJECT", emailParameters, null);
    editAppSpecific("ECSNotificationSent", "Yes"); 
    aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", "DEBUG: "+ "ASIUA:PLANNING/~/~/~)", debug);
} 
//End of IT Request # 2057 
*/