/**
 * @description Specifically designed for fee study (Building module). Adds fees to the record based on the provided fee code, period, quantity, and auto-invoice flag.
 * @author Abe Aftahi
 * @param {String} varfeeStr: The fee code to be added to the record 
 * @param {String} varFeePeriod: the period for the fee
 * @param {Number} varFeeQty: the quantity of the fee
 * @param {String} varAutoInvoice: flag indicating whether to auto-invoice fees ("Y" or "N")
 * @returns {String} addedFees: A string indicating which fees were added or if no fees were added
 */
function addFees2Record4Building(varFeeStr, varFeePeriod, varFeeQty, varAutoInvoice) {
	var varFeeArr = new Array();
	var varFee = "";
	var varFeeSchedule = "";
	var addedFees = "";

	if (!isEmpty(varFeeStr))
		varFeeArr = varFeeStr.split(",");
	logDebug("Adding following fees: " + varFeeArr);

	for (thisFee in varFeeArr) {
		varFee = "";
		if (varFeeArr[thisFee] != null)
			varFee = varFeeArr[thisFee];
		//SPECIFIC PLAN FEES
		if (varFee.substring(0, 3) == "SP|") {
			landUse = varFee.substring(3);
			logDebug("Processing Specific Plan fee: " + landUse);
			if (AInfo["ParcelAttribute.SPECIAL_LAND_FEES_FLAGS"] != null) {
				addedFees += addSpFeesTPS(landUse) + ",";
			}
		}
		else {
			varFeeSchedule = getFeeCodeScheduleBuilding(varFee);
			if (varFeeSchedule == null) { logDebug("Fee schedule not found for fee: " + varFee); return addedFees; }
			if (varFeeSchedule == "FIRE_PLANNER_FEES") {
				//FIRE_PLANNER_FEES
				if (AInfo["ParcelAttribute.FIREFEE"] == "Placer County Fire Protection District") {
					if (varFee == "FIRE-MITCM") {
						updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
						addedFees += varFee + ",";
					}
					if (varFee == "9053") {
						updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
						addedFees += varFee + ",";
					}
					if (varFee == "FIRE-MITRE") {
						updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
						addedFees += varFee + ",";
					}

				}
				if (AInfo["ParcelAttribute.FIRE_7A"] == "Defensible Space Inspection Required (Section 7A)") {
					if (varFee == "9007") {
						updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
						addedFees += varFee + ",";
					}
				}
			}//End of "FIRE_PLANNER_FEES"

			if (varFeeSchedule == "BLD_IMPACT_FEES") {
				//BLD_IMPACT_FEES
				if (AInfo["ParcelAttribute.CEMETARY"] == "Placer County Cemetery District") {
					if (varFee.substring(3) == "074")
						updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
					addedFees += varFee + ",";
				}
			}
			if (varFeeSchedule == "AFFORDABLE HOUSING") {
				if (AInfo["ParcelAttribute.SPECIFIC PLAN"] == "Morgan Knolls" && varFee == "TF-HSG MK") {
					updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
					addedFees += varFee + ",";
				}
				if (AInfo["ParcelAttribute.SPECIFIC PLAN"] == "Bickford Ranch" && varFee == "TF-HSG BKF") {
					updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
					addedFees += varFee + ",";
				}
				if (AInfo["ParcelAttribute.SPECIFIC PLAN"] == "artis Valley West Parcel SP" && varFee == "TF-HSG MVW") {
					updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
					addedFees += varFee + ",";
				}
			}

			if (matches(varFeeSchedule, "BLD_IMPROVEMENT", "BLD_MEP", "BLD_MISC", "ADMIN")) {
				updateFee(varFee, varFeeSchedule, varFeePeriod, varFeeQty, varAutoInvoice);
				addedFees += varFee + ",";

			}
		}//end of else
	}//end of for-loop
	return addedFees;
}