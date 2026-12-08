/**
 * @description works like lookup() but in reverse (looks up by description instead of value)
 * @author Abe Aftahi
 * @param {String} stdChoice Name
 * @param {String} valueDesc standard choice value description to look up
 * @returns {String} the standard choice value corresponding to the description, or undefined if not found
 */
function lookup_Reverse(stdChoice, valueDesc) {
	var strControl;
	var bizDomScriptResult = aa.bizDomain.getBizDomainByDescription("PLACERCO", stdChoice, valueDesc);

	if (bizDomScriptResult.getSuccess()) {
		var bizDomScriptObj = bizDomScriptResult.getOutput();
		strControl = "" + bizDomScriptObj.getBizdomainValue(); // had to do this or it bombs.  who knows why?
		logDebug("lookup(" + stdChoice + " with descriptionValue: " + valueDesc + ") = " + strControl);
	}
	else {
		logDebug("lookup(" + stdChoice + " with " + valueDesc + ") does not exist");
	}
	return strControl;
}