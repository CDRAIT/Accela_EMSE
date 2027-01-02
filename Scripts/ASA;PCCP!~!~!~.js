/*=============================================================================================
| Program : ASA:PCCP/~/~/~
|
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : Development script for all PCCP records.
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : Abe 01/01/2027 Created production version
|         :                Converted from stdChoice 
|         : Abe   01/01/2027 Updated TECH-FEE - fee Study
|
/=============================================================================================*/

if (matches(appTypeArray[1], "Entitlement Authorization", "Land Conversion Authorization", "Steam System Grading")) {
    updateFee("TECH-FEE", "ADMIN", "FINAL", 1, "N");
}

if(AInfo["Parcel Attribute.JURISDICTION"] != "") {
    editAppSpecific("City Jurisdiction", AInfo["Parcel Attribute.JURISDICTION"]);
}


aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", " DEBUG: ASA;PCCP!~!~!~ (PROD): Post Fee Study", debug);
