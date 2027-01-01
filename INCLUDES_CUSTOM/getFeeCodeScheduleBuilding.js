/**
 * @description Specifically designed for fee study (Building module). Retrieves the fee schedule for a given fee code.
 * @author Abe Aftahi
 * @param{string} feeCode  The code of the fee to get the schedule for.
 * @param {string} feeVersion The version of the fee schedule to check. Optional null.
 * @return{string|null} The fee schedule name if found, otherwise null.
 */
function getFeeCodeScheduleBuilding(feeCode, feeVersion) {
	var feesArray = new Array();
	var feeSchdlArr = new Array("BLD_IMPROVEMENT", "BLD_MEP", "BLD_MISC", "BLD_IMPACT_FEES", "FIRE PLANNER FEES", "AFFORDABLE HOUSING", "ADMIN");
    if(vEventName == "ApplicationSpecificInfoUpdateAfter")
        feeSchdlArr = ["BLD_IMPROVEMENT", "BLD_MEP", "BLD_MISC"];
    logDebug("Checking fee Building schedules: " + feeSchdlArr);
	for (item in feeSchdlArr) {		
		if (feeVersion == null)
			feesArray = getFeeScheduleItems(feeSchdlArr[item]);
		if (feeVersion != null)
			feesArray = getFeeScheduleItems(feeSchdlArr[item], feeVersion);
		if (exists(feeCode, feesArray)) {
            logDebug("Fee code " + feeCode + " found in schedule " + feeSchdlArr[item]);
			return feeSchdlArr[item];
		}

	}
    logDebug("Fee code " + feeCode + " not found in any fee schedule.");
	return null;
}