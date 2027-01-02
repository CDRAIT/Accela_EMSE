/*=============================================================================================
| Program : ASA:Building/Residential/PV Solar/SolarApp Revision
| Event   : ApplicationSubmitAfter
|
| Client  : Placer County, CA
| Usage   : Application Submit After for all PV Solar and PV Solar revisions
| 
|
| Requires: EMSE 3.0 and Standard Choice: "EMSE_EXECUTE_OPTIONS": "SCRIPT" to be Active.
|
| Notes   : TDunn 09/15/2023 created script
|         : TDunn 09/26/2024 added fee rules for PV Solar Revisions.
|         : TDunn 10/03/2024 updated script name to full for Revisions
|         : TDunn 11/06/2024 turned of fees for online submittal to allow testing other elements.
|         : TDunn 01/07/2024 enabled addition of fees and redeployed to production
|         : Abe   11/18/2025 added IT Request# 2504 
|         : Abe   12/08/2026 added fee study
|         : Abe   01/01/2027 Synced branch to NP1 Fee Study and uploaded to Accela
|
/=============================================================================================*/
if(currentUserID == "TDUNN") {
	showDebug = 1;
}
logDebug("Running ASA:Building Residential PV Solar");
var autoInvoiceFees = "Y";


if(publicUser)
{
	if (appTypeArray[3] == "SolarApp Revision") {

		if (AInfo["Adding an ESS with Revision"] == "No" && AInfo["Adding Main Panel Upgrade"] == "No") {
			updateFee("B-0034PC", "BLD_MISC", "FINAL", 1, autoInvoiceFees);
		}
		//Add 0515 when ESS is Yes
		if (AInfo["Adding an ESS with Revision"] == "Yes") {
			updateFee("E-0012PC", "BLD_MEP", "FINAL", 1, autoInvoiceFees);
			updateFee("E-0012IN", "BLD_MEP", "FINAL", 1, autoInvoiceFees);
		}
		//Add 0711 when MPU is Yes
		if (AInfo["Adding Main Panel Upgrade"] == "Yes") {
			//E-0001IN & E-0001PC 
			updateFee("E-0001IN", "BLD_MEP", "FINAL", 1, autoInvoiceFees);
			updateFee("E-0001PC", "BLD_MEP", "FINAL", 1, autoInvoiceFees);
		}
	}
}

aa.sendMail(defaultFrom, "eaftahi@placer.ca.gov", "", " DEBUG: ASA:Building/Residential/PV Solar/SolarApp Revision (PROD): Post Fee Study", debug);




/**************************** Abe 01/01/2027 >> Commented Pre Fee Study scripts ****************************/
/* 
var autoInvoiceFees = "Y";
if(publicUser)
{
	if(appTypeArray[3] == "SolarApp Revision")
	{
		//Assess fees
		updateFee("0913","B_RES","FINAL",1,autoInvoiceFees);
		if(AInfo["Adding an ESS with Revision"] == "Yes" || AInfo["Adding Main Panel Upgrade"] == "Yes")
		{
			updateFee("0711","B_RES","FINAL",1,autoInvoiceFees);
		}
		if(AInfo["Adding an ESS with Revision"] == "Yes" && AInfo["Adding Main Panel Upgrade"] == "Yes")
		{
			updateFee("0711","B_RES","FINAL",2,autoInvoiceFees);
		}
	}
} 
*/
//aa.sendMail(defaultFrom, "tdunn@truepointsolutions.com", "", "DEBUG: "+ "SolarApp Revision at ASA", debug);