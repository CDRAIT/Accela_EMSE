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

    //highest amount is the last, so removing all except last one
	logDebug("Removing all Fees, except the highest, for schedule: " + feeSchedule);
    for (var i = 0; i < matched.length - 1; i++) {
        removeFee(matched[i].getFeeCod(), "FINAL");
    }
}