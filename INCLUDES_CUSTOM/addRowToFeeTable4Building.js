/**     
 * 
 * @description Specifically designed for fee study (Building module). Creates associated ASI-T row in the specified table based on the provided description, quantity, and notes.
 * @author Abe Aftahi
 * @param {String} vTableName - corresponding ASI-T Name 
 * @param {String} vDesc  - "Work Performed/Occupancy Group" column in the ASI-T table
 * @param {String} vQty - "Qty" column in the ASI-T table
 * @param {String} vNotes - "Notes" column in the ASI-T table
 * @returns {void}  does not return any value, simply adds a new row to the specified ASI-T table - see addASITable function for details
 */
function addRowToFeeTable4Building(vTableName, vDesc, vQty, vNotes) {	     
	if(!vTableName || !vDesc || !vQty || !vNotes) {
		logDebug("Missing required parameters for addRowToFeeTable4Building()");
		return;
	}
	var tempTableRow = new Array();
	var newRow = {};
	newRow["Work Performed/Occupancy Group"] = vDesc;
	newRow["Qty"] = vQty.toString();
	newRow["Notes"] = vNotes;
	tempTableRow.push(newRow);
	addASITable(vTableName, tempTableRow);
}