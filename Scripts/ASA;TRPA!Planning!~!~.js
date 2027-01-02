/*=============================================================================================
| Program : ASA:TRPA/Planning/~/~
|
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all TRPA Planning records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : Abe 01/01/2027 Created production version
|         :                Converted from stdChoice 
|         : Abe   01/01/2027 Updated TECH-FEE - fee Study
|
/=============================================================================================*/

if (matches(currentUserID, "MHELVICK", "JMCKENZI", "EAFTAHI")) { showDebug = 1; }

logDebug("Running ASA:TRPA/Planning ...");

if(AInfo["Permit Type"] != null) {
    updateShortNotes(AInfo["Permit Type"]);
}

createRefContactsFromCapContactsAndLink(capId,null,null,false,true,comparePeopleGeneric); //branch("ES_CONTACTUPDATEAFTER");

if(appMatch("TRPA/Planning/Non-Residential/NA") && matches(AInfo["Permit Type"],"Signs")) { addTask("TRPA Planning Review", "Planning Review", "P");}

//#region =================================================
//        FEE CALCULATIONS ----
//#region =================================================
if (getAppSpecific("Permit Type") == "Signs") { addFee("PTSASIGN", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (getAppSpecific("Permit Type") == "Land Coverage Verification") { addFee("PTSAGCOV", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (getAppSpecific("Permit Type") == "Use Verification") { addFee("PTSAUSE", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (getAppSpecific("Permit Type") == "Complete Site Assessment") { addFee("PTSACSA", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (getAppSpecific("Permit Type") == "Partial Site Assessment") { addFee("PTSAPSA", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (getAppSpecific("Permit Type") == "Land Capability Verification") { addFee("PTSALCV", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (matches(appTypeArray[2], "Residential", "Non-Residential")) { addFee("PTSATRPFEE", "TRPA-PLANNING", "FINAL", 1, "N"); }
if (matches(appTypeArray[2], "Residential", "Non-Residential")) { updateFee("TECH-FEE", "ADMIN", "FINAL", 1, "N"); }
//#endregion Fee Calculations

aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", " DEBUG: ASA;TRPA!Planning!~!~ (PROD): Post Fee Study", debug);
    