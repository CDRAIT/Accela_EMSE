/**
 * @description Specifically designed for fee study (Building module). Retrieves the fee schedule fee items for a given schedule name.
 * @author Abe Aftahi
 * @param {string} scheduleName The name of a fee schedule.
 * @param {string} schdVersion The version of the fee schedule.
 * @return {Array} An array of fee codes in the schedule.
 */

function getFeeScheduleItems(scheduleName) {//optional schdVersion	
	var schdVersion = null;
	if (arguments.length == 2)
		schdVersion = arguments[1];
	var format = aa.util.newQueryFormat();
	var feesArr = new Array();
	var fees = aa.finance.getFeeItemList(null, scheduleName, schdVersion, null, format);
	if (fees.getSuccess()) {
		var feesOutput = fees.getOutput();
		for (var f in feesOutput) {
			feesArr.push(feesOutput[f].getFeeCod());
		}
	}
	return feesArr;
}