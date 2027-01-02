/*=============================================================================================
| Program : CTRCA:Building/Commercial/~/~
|
| Event   : ConvertToRealCapAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all Building/Commercial records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 01/11/2022 created 3.0 version
|         : TDunn 07/18/2024 remarked out section that calls addSPFees to eliminate error.
|         : Abe   02/27/2026 Added IT Request# 2698
|         : Abe   03/18/2026 Removed the IT Req 2698 - Fees handled with StdChoice 
|         : Abe   12/03/2026 Added Fee Study changes  
|         : Abe   01/01/2027 Synced branch to NP1 Fee Study and uploaded to Accela
|
/=============================================================================================*/
if(currentUserID == "EAFTAHI") {
	showDebug = 1;
}
logDebug("Running CTRCA:Building!Commercial!~!~!~ ...");


//#region =================================================
//        FEE CALCULATION ----
//#region =================================================

/* 
 * SDL's to handle the fees based on Scope of Work (SoW)
 * SDL: BLD COMM FULL REVIEW SoW
 * SDL: BLD COMM LMTD SoW
*/


var varAutoInvoiceFees = "N";
var feeQty = 1;
var feePeriod = "FINAL";
var	varLookupTable = "SDL: BLD COMM FULL REVIEW SoW";

if(appTypeArray[2] == "Limited") {
	varLookupTable = "SDL: BLD COMM LMTD SoW"; 
}


if (publicUser) {
	logDebug("Adding Commercial fees for Public users ...");

	if (appTypeArray[2] == "Full Review") {
		if (matches(getAppSpecific("Scope of Work"), "Accessory Structure")) {
			if (getAppSpecific("Type of Work") == "New") {
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0113", "BLD_MISC", "FINAL", 1, "N");
			}
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration")) {
				updateFee("B-0118", "BLD_MISC", "FINAL", 1, "N");
			}
		}
		if (matches(getAppSpecific("Scope of Work"), "Multi-Family")) {
			if (getAppSpecific("Type of Work") == "New") {
				updateFee("B-0112", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0113", "BLD_MISC", "FINAL", 1, "N");
				updateFee("0130", "BLD_IMPACT_FEES", "FINAL", 1, "N");
				updateFee("0756", "BLD_IMPACT_FEES", "FINAL", 1, "N");
			}
			if (matches(getAppSpecific("Type of Work"), "Addition", "Alteration")) {
				updateFee("B-0117", "BLD_MISC", "FINAL", 1, "N");
				updateFee("B-0118", "BLD_MISC", "FINAL", 1, "N");
			}
		}
	}

	var feeStr = lookup(varLookupTable, AInfo["Scope of Work"]);
	if (!isEmpty(feeStr)) {
		addedFees = addFees2Record4Building(feeStr, feePeriod, feeQty, varAutoInvoiceFees);
		logDebug("Added fees: " + addedFees);
	}

}
//#endregion FEE CALCULATION


aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", " DEBUG: CTRCA;Building!Commercial!~!~ (PROD): Post Fee Study", debug);


/**************************** Abe 01/01/2027 >> Commented Pre Fee Study scripts ****************************/
/* 
var varAutoInvoiceFees = "N"
var	varLookupTable = "Commercial Scope of Work";

if(appTypeArray[2] == "Limited") {
	varLookupTable = "OTC Scope of Work Commercial"; 
}

// Add fees for v360 new record
if(publicUser) {
	var varSpecialFees = ""; 
	var varSpecialFees = lookup(varLookupTable,getAppSpecific("Scope of Work")); 
	var specFeeCodes = new Array();
	specFeeCodes = varSpecialFees.split(",");
	for(thisCode in specFeeCodes) {
		var addedSPFees = "";
		var fsFlag = "None";
		if(specFeeCodes[thisCode] != null) {
			varIsFeeSched = specFeeCodes[thisCode]; 
			fsFlag = varIsFeeSched.substring(0,3);
		}
		if(fsFlag == "FS|") {
			fSchedName = varIsFeeSched.substring(3); 
			logDebug("Sched Name = " + fSchedName); 
			addAllFees(fSchedName,"FINAL",1,"N");
		}
		var feeFlag = "None";
		if(specFeeCodes[thisCode] != null) {
			varIsFee = specFeeCodes[thisCode]; 
			feeFlag = varIsFee.substring(0,3);
		}
		if(feeFlag == "FF|") {
			feeName = varIsFee.substring(3); 
			updateFee(feeName,"B_COM","FINAL",1,"N");
		}

		// if(fsFlag == "SP|" && AInfo["Type of Work"] == "New") {
		// 	landUse = varIsFeeSched.substring(3); 
		// 	logDebug("Land Use code is " + landUse);
		// 	if(AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"] != null) {
		// 		addedSPFees = addSpFeesTPS(landUse); 
		// 		logDebug("SP fees applied = " + addedSPFees);
		// 	}
		// }
 
		if(AInfo["ParcelAttribute.CEMETARY"] == "Placer County Cemetery District" && specFeeCodes[thisCode] == "C0747") {updateFee("0747","B_RES","FINAL",1,"N");}
		if(AInfo["ParcelAttribute.CEMETARY"] == "Placer County Cemetery District" && specFeeCodes[thisCode] == "C0748") {updateFee("0748","B_RES","FINAL",1,"N");}
		if(AInfo["ParcelAttribute.CEMETARY"] == "Placer County Cemetery District" && specFeeCodes[thisCode] == "C0749") {updateFee("0749","B_RES","FINAL",1,"N");}
		if(AInfo["ParcelAttribute.FIREFEE"] == "Placer County Fire Protection District" && specFeeCodes[thisCode] == "FF9053") {updateFee("9053","B_RES","FINAL",1,"N");}
		if(AInfo["ParcelAttribute.FIREFEE"] == "Placer County Fire Protection District" && specFeeCodes[thisCode] == "FMITCM") {
			addFee("FIRE-MITCM","B_COM","FINAL",1,"N");
		} else {
			updateFee("FIRE-MITCM","B_COM","FINAL",0,"N");
		}
	}

	// Removed; No active application as "Business License"

	// if(appTypeArray[2] != "Business License") {
	// 	editAppSpecific("Plan Check Expiration",dateAdd(null,365));
	// } 

	

	if(AInfo["Third Party Review"] == "Yes") {
		addFee("0113", "B_COM", "FINAL",1,"N"); removeFee("0102","FINAL");
	}
	// Adding new TECH fee
	if(matches(appTypeArray[2],"Full Review","Limited")){
		updateFee("TECH","ACCOUNTING","FINAL",1,varAutoInvoiceFees);
	}
}
	
 */