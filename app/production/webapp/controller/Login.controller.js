sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/model/odata/v4/ODataModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"

],
    function (Controller, UIComponent, MessageBox, MessageToast, ODataModel, Filter, FilterOperator) {
        "use strict";

        return Controller.extend("production.controller.Login", {
            onInit: function () {
                let oModel = this.getOwnerComponent().getModel("mDataOrders");
                this.getView().setModel(oModel);

            },

            onLoginPress: function () {

                const oRouter = UIComponent.getRouterFor(this);

                let sEmployeeID = this.byId("userIdInput").getValue().trim();

                if (!sEmployeeID) {
                    MessageBox.error("Please Enter an Employee ID");
                    return;
                }


                if (sEmployeeID.length < 8) {
                    MessageBox.error("Employee ID is too short.");
                    return;
                }

                let oModel = this.getView().getModel();
                let oContext = oModel.bindContext("/Employees('" + sEmployeeID + "')");

                oContext.requestObject().then(function (oEmployee) {
                    if (oEmployee) {
                        MessageToast.show("Employee verified, logging in...");
                        oRouter.navTo("RouteWorkStations", {
                            employeeID: sEmployeeID
                        });
                    } else {
                        MessageBox.error("Employee not found. Please check your ID.");
                    }
                }).catch(function (oError) {
                    MessageBox.error("Error validating Employee ID. Please try again later.");
                });
            },
            ZY_onLoginPress: async function () {
                const oView = this.getView();
                const oTable = oView.byId("idMachineActivitiesLogTable");
                const oSelectedItem = oTable.getSelectedItem();

                if (!oSelectedItem) {
                    MessageBox.warning("Debe seleccionar un registro de la tabla.");
                    return;
                }

                const oContext = oSelectedItem.getBindingContext("mDataOrders");
                const oLog = oContext.getObject();

                const oPayload = {
                    ID: oLog.ID,
                    manufacturingOrder: oLog.manufacturingOrder,
                    orderInternalId: oLog.orderInternalId,
                    orderOperation: oLog.orderOperation,
                    orderOperationID: oLog.orderOperationID,
                    ProductionPlant: oLog.ProductionPlant,
                    operTotalQuant: oLog.operTotalQuant,
                    Material: oLog.Material
                };

                try {
                    const response = await fetch("/plantControlSrv/confirmProduction", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(oPayload)
                    });

                    if (!response.ok) {
                        const error = await response.text();
                        throw new Error(error);
                    }

                    const result = await response.text(); // o .json() si devuelve JSON
                    MessageToast.show("Resultado: " + result);
                } catch (err) {
                    MessageBox.error("Error al enviar confirmación: " + err.message);
                }
            },

        });
    });