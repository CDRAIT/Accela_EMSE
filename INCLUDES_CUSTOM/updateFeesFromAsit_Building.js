/**
 * 
 * @description Updates Records' fees from ASI-T (Only ASIUA on Building Module)
 * @returns {void} Updates the fees based on the ASI-T table for the building module     
 * @author Abe Aftahi
 * 
 */
function updateFeesFromAsit_Building() {
	var varLookupTable = "";
	var feeString = "";
	var feeQty = 0;
	var feeNotes = "";
	var feeSchedule = "";
	var feeArray = null;
	logDebug("");
	logDebug("updating ASI-T fees ...");
	if (typeof (ACCESSORYSTRUCTURES) == "object" && ACCESSORYSTRUCTURES.length > 0) {
		varLookupTable = "SDL: BLD ACCESSORY STRUCTURES";
		for (var rowIndex in ACCESSORYSTRUCTURES) {
			logDebug("");
			feeString = lookup(varLookupTable, ACCESSORYSTRUCTURES[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = ACCESSORYSTRUCTURES[rowIndex]["Qty"] * 1;
			feeNotes = ACCESSORYSTRUCTURES[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug("Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					//fcode, fsched, fperiod, fqty, finvoice, pDuplicate, pFeeSeq
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}

	}
	if (typeof (RESIDENTIALADDSALTS) == "object" && RESIDENTIALADDSALTS.length > 0) {
		varLookupTable = "SDL: BLD RESIDENTIAL ADDITIONS - ALTERATIONS";
		for (var rowIndex in RESIDENTIALADDSALTS) {
			logDebug("");
			feeString = lookup(varLookupTable, RESIDENTIALADDSALTS[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = RESIDENTIALADDSALTS[rowIndex]["Qty"] * 1;
			feeNotes = RESIDENTIALADDSALTS[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug("Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					//fcode, fsched, fperiod, fqty, finvoice, pDuplicate, pFeeSeq
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (RESIDENTIALNEWCONST) == "object" && RESIDENTIALNEWCONST.length > 0) {
		varLookupTable = "SDL: BLD RESIDENTIAL NEW CONSTRUCTION";
		for (var rowIndex in RESIDENTIALNEWCONST) {
			logDebug("");
			feeString = lookup(varLookupTable, RESIDENTIALNEWCONST[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = RESIDENTIALNEWCONST[rowIndex]["Qty"] * 1;
			feeNotes = RESIDENTIALNEWCONST[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug("Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (ELECTRICAL) == "object" && ELECTRICAL.length > 0) {

		varLookupTable = "SDL: BLD ELECTRICAL";
		for (var rowIndex in ELECTRICAL) {
			logDebug("");
			feeString = lookup(varLookupTable, ELECTRICAL[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = ELECTRICAL[rowIndex]["Qty"] * 1;
			feeNotes = ELECTRICAL[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug("Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (MECHANICAL) == "object" && MECHANICAL.length > 0) {

		varLookupTable = "SDL: BLD MECHANICAL";
		for (var rowIndex in MECHANICAL) {
			logDebug("");
			feeString = lookup(varLookupTable, MECHANICAL[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = MECHANICAL[rowIndex]["Qty"] * 1;
			feeNotes = MECHANICAL[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug("Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (PLUMBING) == "object" && PLUMBING.length > 0) {

		varLookupTable = "SDL: BLD PLUMBING";
		for (var rowIndex in PLUMBING) {
			logDebug("");
			feeString = lookup(varLookupTable, PLUMBING[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = PLUMBING[rowIndex]["Qty"] * 1;
			feeNotes = PLUMBING[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug("Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (COMMERCIALADDSALTS) == "object" && COMMERCIALADDSALTS.length > 0) {

		varLookupTable = "SDL: BLD COMMERCIAL ADDITIONS - ALTERATIONS";
		for (var rowIndex in COMMERCIALADDSALTS) {
			logDebug("");
			feeString = lookup(varLookupTable, COMMERCIALADDSALTS[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = COMMERCIALADDSALTS[rowIndex]["Qty"] * 1;
			feeNotes = COMMERCIALADDSALTS[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug(" Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (COMMERCIALNEWCONST) == "object" && COMMERCIALNEWCONST.length > 0) {

		varLookupTable = "SDL: BLD COMMERCIAL NEW CONSTRUCTION";
		for (var rowIndex in COMMERCIALNEWCONST) {
			logDebug("");
			feeString = lookup(varLookupTable, COMMERCIALNEWCONST[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = COMMERCIALNEWCONST[rowIndex]["Qty"] * 1;
			feeNotes = COMMERCIALNEWCONST[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug(" Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
	if (typeof (MISCOTHER) == "object" && MISCOTHER.length > 0) {

		varLookupTable = "SDL: BLD MISC - OTHER";
		for (var rowIndex in MISCOTHER) {
			logDebug("");
			feeString = lookup(varLookupTable, MISCOTHER[rowIndex]["Work Performed/Occupancy Group"]);
			feeQty = MISCOTHER[rowIndex]["Qty"] * 1;
			feeNotes = MISCOTHER[rowIndex]["Notes"];
			feeArray = feeString.split(",");
			for (var i in feeArray) {
				feeSchedule = getFeeCodeScheduleBuilding(feeArray[i], null);
				if (feeSchedule) {
					logDebug(" Adding Fee: " + feeArray[i] + ", Quantity: " + feeQty + ", Notes: " + feeNotes + ", Schedule: " + feeSchedule);
					updateFee(feeArray[i], feeSchedule, "FINAL", feeQty, "N");
				}
			}
		}
	}
}