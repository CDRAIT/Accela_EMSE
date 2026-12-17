/**
 * @description Specifically designed for fee study (Building module). Determines the ASI-T name & SDL name based and ASI-T row description on fee code prefix.
 * @author Abe Aftahi
 * @param {String} vFeeCode fee code to get evaluated against the standard choices
 * @returns {Object} an object containing ASI table name and SDL name corresponding to the fee code, and the description of asi-t row
 */
//function getSdlAndAsitNameByFeeCode_Building(vFeeCode) {
function getFeeCodeInfo4Building(vFeeCode) {
	var bizDomainArr = null;
	var stringToFind = vFeeCode.trim();
	var valueDescString = "";
	var feeFound = false;
	var stdChoiceName = "";
	var asitName = "";
	var rowDesc = "";

	//* Standard Choice Names Array */
	var stdChoiceNameArr = new Array("SDL: BLD ACCESSORY STRUCTURES",
		"SDL: BLD COMMERCIAL ADDITIONS - ALTERATIONS",
		"SDL: BLD COMMERCIAL NEW CONSTRUCTION",
		"SDL: BLD ELECTRICAL",
		"SDL: BLD MECHANICAL",
		"SDL: BLD MISC - OTHER",
		"SDL: BLD PLUMBING",
		"SDL: BLD RESIDENTIAL ADDITIONS - ALTERATIONS",
		"SDL: BLD RESIDENTIAL NEW CONSTRUCTION"
	);

	/* ASI-T Table Names 
		ACCESSORY STRUCTURES
		COMMERCIAL ADDS/ALTS
		COMMERCIAL NEW CONST
		ELECTRICAL
		MECHANICAL
		MISC - OTHER
		PLUMBING
		RESIDENTIAL ADDS/ALTS
		RESIDENTIAL NEW CONST
	*/
	var asitHMap = aa.util.newHashMap();

	asitHMap.put("SDL: BLD ACCESSORY STRUCTURES", "ACCESSORYSTRUCTURES");
	asitHMap.put("SDL: BLD COMMERCIAL ADDITIONS - ALTERATIONS", "COMMERCIAL ADDS/ALTS");
	asitHMap.put("SDL: BLD COMMERCIAL NEW CONSTRUCTION", "COMMERCIAL NEW CONST");
	asitHMap.put("SDL: BLD ELECTRICAL", "ELECTRICAL");
	asitHMap.put("SDL: BLD MECHANICAL", "MECHANICAL");
	asitHMap.put("SDL: BLD MISC - OTHER", "MISC - OTHER");
	asitHMap.put("SDL: BLD PLUMBING", "PLUMBING");
	asitHMap.put("SDL: BLD RESIDENTIAL ADDITIONS - ALTERATIONS", "RESIDENTIAL ADDS/ALTS");
	asitHMap.put("SDL: BLD RESIDENTIAL NEW CONSTRUCTION", "RESIDENTIAL NEW CONST");

	for (var i = 0; i < stdChoiceNameArr.length; i++) {
		bizDomainResult = aa.bizDomain.getBizDomain(stdChoiceNameArr[i]);
		//exploreObject(bizDomainResult);

		if (bizDomainResult.getSuccess()) {
			bizDomainArr = bizDomainResult.getOutput();
		} else {
			logDebug("Failed to get stdChoice for: " + stdChoiceNameArr[i]);
			continue; // skip to the next iteration of the outer loop if biz domain retrieval fails
		}
		for (var j = 0; j < bizDomainArr.size(); j++) {
			valueDescString = bizDomainArr.get(j).getDescription();
			if (valueDescString.indexOf(stringToFind) !== -1) {
				stdChoiceName = bizDomainArr.get(j).getBizdomain(); //stdName
				rowDesc = bizDomainArr.get(j).getBizdomainValue(); //desc

				var vStr = asitHMap.get(bizDomainArr.get(j).getBizdomain()) + "";
				//asitName = vStr.replace(/[^a-zA-Z]/g, '');
				asitName = vStr;
				feeFound = true;
				break; // exit the inner loop once the fee is found
			}
		}
		if (feeFound) {
			break; // exit the outer loop once the fee is found
		}
		//logDebug("valueDescString is: " + valueDescString);		



	}
	return ({ "stdChoiceName": stdChoiceName, "rowDesc": rowDesc, "asitName": asitName });

}