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
|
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
		var varEntitlement = tableRowArr["Entitlement"];
		varShortNotes += varEntitlement + "; ";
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
var feeSchedule = "P_PLN"; //REVIEW: After determining the appropriate fee schedule
var feeQty = 1; // Default fee quantity
var feePeriod = "FINAL";
var varAutoInvoiceFees = "N";

var addFireFees = false;
var varFireDistrict = "";

//Load parcel attribute when ASA trigerred by WTUA
logDebug("Loading  FIRE DISTRICT Parcel Attribute...");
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
				}
				if (addFireFees && thisFee.substring(0, 2) == "90") {
					//updateFee(fcode, fsched, fperiod, fqty, finvoice, pDuplicate, pFeeSeq)
					updateFee(thisFee, "FIRE PLANNER FEES", feePeriod, feeQty, varAutoInvoiceFees);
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
	logDebug("Checking Fire Fees ...");
	keepHighestFeeRemoveOthers(capId, "FIRE PLANNER FEES");
	
	

	logDebug("Adding TECH-Fee...");
	if (matches(appTypeArray[1], "Administrative", "Internal County Project", "MBLA", "Pre Development", "Project", "Ministerial")) {
		addFee("TECH-FEE", "ACCOUNTING", "FINAL", 1, "N");
	}
}//end of non-public user check
//#endregion FEE CALCULATIONS


//#region =================================================
//        INTERNAL FUNCTIONS FOR THIS SCRIPT ----
//#region =================================================

//FIXME:Move to INCLUDES_CUSTOM

function geoMessage()
{
	// Converted from branch("ES_GEO_MESSAGE")
	varCount= 0;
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

function copyGeoToASI()
{
	// Converted from branch("ES_COPY_GEO_TO_ASI")
	if (AInfo['ParcelAttribute.FLOODPLAIN'] != null) 
	{
		editAppSpecific("100 Year Flood Plain",AInfo['ParcelAttribute.FLOODPLAIN']);
	} else {
		editAppSpecific("100 Year Flood Plain","No");
	}

	if (AInfo['ParcelAttribute.OVERFLIGHT'] != null) 
	{
		editAppSpecific("Airport Overflight Zone District",AInfo['ParcelAttribute.OVERFLIGHT']);
	} else {
		editAppSpecific("Airport Overflight Zone District","No");
	}

	if (AInfo['ParcelAttribute.TRPA'] != null) {
		editAppSpecific("TRPA",AInfo['ParcelAttribute.TRPA']);
		} else {
		editAppSpecific("TRPA","No");
		}

	if (AInfo['ParcelAttribute.TAHOEBEACHES'] != null) {
		editAppSpecific("Tahoe Beach Property",AInfo['ParcelAttribute.TAHOEBEACHES']);
		} else {
		editAppSpecific("Tahoe Beach Property","No");
		}

	if (AInfo['ParcelAttribute.JURISDICTION'] != null) {
		editAppSpecific("City Jurisdiction",AInfo['ParcelAttribute.JURISDICTION']);
		} else {
		editAppSpecific("City Jurisdiction","NA");
		}

	if (AInfo['ParcelAttribute.BLUEOAKS'] != null) {
		editAppSpecific("Blue Oaks Ranch Consv Easement",AInfo['ParcelAttribute.BLUEOAKS']);
		} else {
		editAppSpecific("Blue Oaks Ranch Consv Easement","No");
		}

	if (AInfo['ParcelAttribute.CLCA'] != null) {
		editAppSpecific("Williamson Act",AInfo['ParcelAttribute.CLCA']);
		} else {
		editAppSpecific("Williamson Act","No");
		}

	if (AInfo['ParcelAttribute.FIRE'] != null) {
		editAppSpecific("Fire District",AInfo['ParcelAttribute.FIRE']);
		} else {
		editAppSpecific("Fire District","NA");
		}

	if (AInfo['ParcelAttribute.PAHA'] != null) {
		editAppSpecific("Potential Avalanche Hazard Area",AInfo['ParcelAttribute.PAHA']);
		} else {
		editAppSpecific("Potential Avalanche Hazard Area","No");
		}

	if (AInfo['ParcelAttribute.CEMETARY'] != null) {
		editAppSpecific("Cemetery District",AInfo['ParcelAttribute.CEMETARY']);
		} else {
		editAppSpecific("Cemetery District","NA");
		}

	if (AInfo['ParcelAttribute.ZONING'] != null) {
		editAppSpecific("Zoning",AInfo['ParcelAttribute.ZONING']);
		} else {
		editAppSpecific("Zoning","NA");
		}

	if (AInfo['ParcelAttribute.SCHOOL'] != null) {
		editAppSpecific("Elementary School District",AInfo['ParcelAttribute.SCHOOL']);
		} else {
		editAppSpecific("Elementary School District","NA");
	}
}

function getFeeScheduleItems(scheduleName) {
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
function keepHighestFeeRemoveOthers(capId,feeSchedule) {

    
    var scheduleFeesArr = getFeeScheduleItems(feeSchedule);

    var feeResult = aa.fee.getFeeItems(capId, null, "NEW");
	if (feeResult.getSuccess()) {
		var feeObjArr = feeResult.getOutput();
	} else {
		logDebug("**ERROR: getting fee items: " + feeResult.getErrorMessage());		
	}


    var matched = [];
    for (var index in feeObjArr) {
        if (exists(feeObjArr[index].getFeeCod(),scheduleFeesArr)) {
            matched.push(feeObjArr[index]);
        }
    }

    matched.sort(function (a, b) {
        return a.getFee() - b.getFee();
    });

    //highest fee amount is the last element in the sorted array, so we remove all except the last one
	logDebug("Removing all Fire Fees but the highest fee for schedule: " + feeSchedule);
    for (var i = 0; i < matched.length - 1; i++) {
        removeFee(matched[i].getFeeCod(), "FINAL");
    }
}

//#endregion INTERNAL FUNCTIONS FOR THIS SCRIPT