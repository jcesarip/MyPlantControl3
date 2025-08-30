sap.ui.define(
    [
      "sap/ui/core/mvc/Controller",
      "sap/ui/core/UIComponent",
      "sap/ui/model/Filter",
      "sap/ui/model/FilterOperator",
      "sap/ui/model/odata/v4/ODataModel",
      "sap/ui/model/FilterType",
      "sap/m/MessageBox"
  
    ],
    function (Controller, UIComponent, Filter, FilterOperator
    ) {
      "use strict";
  
      return Controller.extend("production.controller.WorkStations", {
        onInit: function () {
  
          let oModel = this.getOwnerComponent().getModel("mDataOrders");
          this.getView().setModel(oModel);
  
          const oRouter = UIComponent.getRouterFor(this);
          oRouter.getRoute("RouteWorkStations").attachPatternMatched(this._onRouteMatched, this);
  
        },
        _onRouteMatched: function (oEvent) {
          let sEmployeeID = oEvent.getParameter("arguments").employeeID;
          let oView = this.getView();
  
          oView.bindElement({
            path: `/Employees('${sEmployeeID}')`,
            model: "mDataOrders",
            parameters: {
              expand: "workerCenter/to_center"
            },
            events: {
              dataRequested: function () {
                oView.setBusy(true);
              },
              dataReceived: function (oEvent) {
                oView.setBusy(false);
             
                if (oEvent.getParameter("error")) {
                  MessageBox.error("Error retrieving employee data. Please try again later.");
                }
              }
            }
          });
        },
        onFilterCenters: function (oEvent) {
          const aFilter = [];
          let sQuery = oEvent.getParameter("query");
  
          if(sQuery){
            aFilter.push(new Filter("WorkCenterTypeCode", FilterOperator.Contains, sQuery));
  
          }
          let oList = this.byId("idWorkCentersTable");
          let oBinding = oList.getBinding("items");
          oBinding.filter(aFilter);
        },
  
        onPressWorkCenterListItem: function (oEvent) {
          let oSelectedItem = oEvent.getSource();
          let oContext = oSelectedItem.getBindingContext("mDataOrders");
          let sWorkCenterID = oContext.getProperty("to_center/WorkCenterID");
          
          let oView = this.getView();
          let sEmployeeID = oView.getBindingContext("mDataOrders").getProperty("employeeID")
  
          let oRouter = UIComponent.getRouterFor(this);
          oRouter.navTo("RouteProductionOrders", {
            workCenterID: sWorkCenterID,
            employeeID : sEmployeeID,
          })
        },
      });
    }
  );
  