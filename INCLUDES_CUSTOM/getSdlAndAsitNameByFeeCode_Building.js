/**
 * @description Specifically designed for fee study (Building module). Determines the ASI-T & SDL name based on fee code prefix.
 * @author Abe Aftahi
 * @param {String} vFeeCode 
 * @returns {Object} an object containing ASI table name and SDL name corresponding to the fee code
 */
function getSdlAndAsitNameByFeeCode_Building(vFeeCode) {
	var feeFlag = vFeeCode.substring(0, 2);
	var asiTableName = "";
	var stdChoiceName = "";
	if (feeFlag === "E-") {
		asiTableName = "ELECTRICAL"; // replace with actual ASI table name
		stdChoiceName = "SDL: BLD ELECTRICAL"; // replace with actual SDL name
	}
	if (feeFlag === "M-") {
		asiTableName = "MECHANICAL"; // replace with actual ASI table name
		stdChoiceName = "SDL: BLD MECHANICAL"; // replace with actual SDL name
	}
	if (feeFlag === "P-") {
		asiTableName = "PLUMBING"; // replace with actual ASI table name
		stdChoiceName = "SDL: BLD PLUMBING"; // replace with actual SDL name
	}
	return { asiTableName: asiTableName, stdChoiceName: stdChoiceName };
}