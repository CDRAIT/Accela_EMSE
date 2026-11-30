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
| Notes   : Abe 09/26/2024 Created  
|         : Abe 09/26/2024 Converted stdChoice branch to EMSE 3.0
|         : Abe 09/26/2024 added IT Request #2057 - ECS Notification on PLNs (item# 3)
|         : Abe 11/29/2026 Synced to PROD
|                          Added Fee Study logic 
|                          Disabled  stdChoice ASIUA:Planning/Project/~/~ and added here
|
/=============================================================================================*/
showDebug = false; showMessage = false;
if (matches(currentUserID, "EAFTAHI")) { showDebug = 1; }

//#region =================================================
//        ASI MODIFICATIONS, VARIABLES & INITIALIZATION ----
//#region =================================================

//conversion from stdChoice ASIUA:PLN
var vShortNotes = "";

//converted from stdChoice ASIUA:PLN!Project!~!~
if (typeof (PROJECT) == "object" && appTypeArray[1] == "Project")
    editAppSpecific("Major or Minor Project", "Minor");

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
//#endregion VARIABLES & INITIALIZATION

//#region =================================================
//        NOTIFICATIONS ----
//#region =================================================

//Start of IT Request# 2057 - ECS Notification on PLNs
var assignedToFullName = null;
var assignedTo = getAssignedToStaff();
if (assignedTo != null)
    assignedToFullName = aa.person.getUser(assignedTo).getOutput().getFullName();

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
var feeSchedule = "PLN"; //REVIEW: After determining the appropriate fee schedule
var feeQty = 1; // Default fee quantity
var feePeriod = "FINAL";
var varAutoInvoiceFees = "N";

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
                if (thisFee.substring(0, 2) == "90" && addFireFees) {
                    updateFee(thisFee, "FIRE PLANNER FEES", feePeriod, feeQty, varAutoInvoiceFees);
                } else {
                    updateFee(thisFee, feeSchedule, feePeriod, feeQty, varAutoInvoiceFees);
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
    logDebug("Keeping highest Fire fee and removing others ...");
    keepHighestFeeRemoveOthers(capId, "FIRE PLANNER FEES");

}//end of non-public user check


//#endregion FEE CALCULATIONS


//#region =================================================
//        INTERNAL FUNCTIONS FOR THIS SCRIPT ----
//#region =================================================

//FIXME:Move to INCLUDES_CUSTOM

function geoMessage() {
    // Converted from branch("ES_GEO_MESSAGE")
    varCount = 0;
    mBody = "<font size = 3 color=ff000><b>This property is in: </b></font><br> ";
    if (AInfo['ParcelAttribute.FLOODPLAIN'] != null) {
        mBody = mBody + "the 100 Year Flood Plain<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.OVERFLIGHT'] != null) {
        mBody = mBody + "the Airport Overflight Zone District<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.TRPA'] != null) {
        mBody = mBody + "the Tahoe Regional Planning District<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.TAHOEBEACHES'] != null) {
        mBody = mBody + "a Tahoe Beach Property zone<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.JURISDICTION'] != null) {
        mBody = mBody + AInfo['ParcelAttribute.JURISDICTION'] + " Jurisdiction<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.BLUEOAKS'] != null) {
        mBody = mBody + "the Blue Oaks Ranch Conservancy Easement<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.CLCA'] != null) {
        mBody = mBody + "The Williamson Act<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.FIRE'] != null) {
        mBody = mBody + AInfo['ParcelAttribute.FIRE'] + " fire district<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.PAHA'] != null) {
        mBody = mBody + "a Potential Avalanche Hazard Area<br>";
        varCount = varCount + 1;
    }

    if (AInfo['ParcelAttribute.CEMETARY'] != null) {
        mBody = mBody + AInfo['ParcelAttribute.CEMETARY'] + " cemetery district<br>";
        varCount = varCount + 1;
    }

    if (varCount > 0) {
        mBody = mBody + "!";
        showMessage = true;
        comment(mBody);
    }
}

function copyGeoToASI() {
    // Converted from branch("ES_COPY_GEO_TO_ASI")
    if (AInfo['ParcelAttribute.FLOODPLAIN'] != null) {
        editAppSpecific("100 Year Flood Plain", AInfo['ParcelAttribute.FLOODPLAIN']);
    } else {
        editAppSpecific("100 Year Flood Plain", "No");
    }

    if (AInfo['ParcelAttribute.OVERFLIGHT'] != null) {
        editAppSpecific("Airport Overflight Zone District", AInfo['ParcelAttribute.OVERFLIGHT']);
    } else {
        editAppSpecific("Airport Overflight Zone District", "No");
    }

    if (AInfo['ParcelAttribute.TRPA'] != null) {
        editAppSpecific("TRPA", AInfo['ParcelAttribute.TRPA']);
    } else {
        editAppSpecific("TRPA", "No");
    }

    if (AInfo['ParcelAttribute.TAHOEBEACHES'] != null) {
        editAppSpecific("Tahoe Beach Property", AInfo['ParcelAttribute.TAHOEBEACHES']);
    } else {
        editAppSpecific("Tahoe Beach Property", "No");
    }

    if (AInfo['ParcelAttribute.JURISDICTION'] != null) {
        editAppSpecific("City Jurisdiction", AInfo['ParcelAttribute.JURISDICTION']);
    } else {
        editAppSpecific("City Jurisdiction", "NA");
    }

    if (AInfo['ParcelAttribute.BLUEOAKS'] != null) {
        editAppSpecific("Blue Oaks Ranch Consv Easement", AInfo['ParcelAttribute.BLUEOAKS']);
    } else {
        editAppSpecific("Blue Oaks Ranch Consv Easement", "No");
    }

    if (AInfo['ParcelAttribute.CLCA'] != null) {
        editAppSpecific("Williamson Act", AInfo['ParcelAttribute.CLCA']);
    } else {
        editAppSpecific("Williamson Act", "No");
    }

    if (AInfo['ParcelAttribute.FIRE'] != null) {
        editAppSpecific("Fire District", AInfo['ParcelAttribute.FIRE']);
    } else {
        editAppSpecific("Fire District", "NA");
    }

    if (AInfo['ParcelAttribute.PAHA'] != null) {
        editAppSpecific("Potential Avalanche Hazard Area", AInfo['ParcelAttribute.PAHA']);
    } else {
        editAppSpecific("Potential Avalanche Hazard Area", "No");
    }

    if (AInfo['ParcelAttribute.CEMETARY'] != null) {
        editAppSpecific("Cemetery District", AInfo['ParcelAttribute.CEMETARY']);
    } else {
        editAppSpecific("Cemetery District", "NA");
    }

    if (AInfo['ParcelAttribute.ZONING'] != null) {
        editAppSpecific("Zoning", AInfo['ParcelAttribute.ZONING']);
    } else {
        editAppSpecific("Zoning", "NA");
    }

    if (AInfo['ParcelAttribute.SCHOOL'] != null) {
        editAppSpecific("Elementary School District", AInfo['ParcelAttribute.SCHOOL']);
    } else {
        editAppSpecific("Elementary School District", "NA");
    }
}

function getScheduleFees(scheduleName) {
    var format = aa.util.newQueryFormat();
    var feesArr = new Array();
    var fees = aa.finance.getFeeItemList(null, scheduleName, format);
    if (fees.getSuccess()) {
        var feesOutput = fees.getOutput();
        for (var f in feesOutput) {
            feesArr.push(feesOutput[f].getFeeCod());
        }
    }
    return feesArr;
}

/**
 * Remove all existing fees from the specified fee schedule except the highest fee.
 *
 * @param {String} feeSchedule The fee schedule name to filter by
 * @param {object} capId The capId object for the record.
 * @return {void} Removes all but the highest fee item for the specified fee schedule.
 */
function keepHighestFeeRemoveOthers(capId, feeSchedule) {


    var scheduleFeesArr = getScheduleFees(feeSchedule);

    var feeResult = aa.fee.getFeeItems(capId, null, "NEW");
    if (feeResult.getSuccess()) {
        var feeObjArr = feeResult.getOutput();
    } else {
        logDebug("**ERROR: getting fee items: " + feeResult.getErrorMessage());
    }


    var matched = [];
    for (var index in feeObjArr) {
        if (exists(feeObjArr[index].getFeeCod(), scheduleFeesArr)) {
            matched.push(feeObjArr[index]);
        }
    }

    matched.sort(function (a, b) {
        return a.getFee() - b.getFee();
    });

    //highest fee amount is the last element in the sorted array, so we remove all except the last one
    for (var i = 0; i < matched.length - 1; i++) {
        removeFee(matched[i].getFeeCod(), "FINAL");
    }
}

//#endregion INTERNAL FUNCTIONS FOR THIS SCRIPT