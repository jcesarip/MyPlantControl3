sap.ui.define(
    [
      "sap/ui/core/mvc/Controller",
      "sap/ui/core/UIComponent",
      "sap/ui/core/Fragment",
      "sap/ui/model/Filter",
      "sap/ui/model/FilterOperator",
      "sap/m/MessageToast",
      "production/model/Formatter",
      "sap/m/MessageBox",
      "sap/ui/model/odata/type/String",
      "sap/m/ObjectNumber",
      "sap/m/Text",
  
    ],
    function (
      Controller,
      UIComponent,
      Fragment,
      Filter,
      FilterOperator,
      MessageToast,
      Formatter,
      MessageBox,
      String,
      ObjectNumber,
      Text
    ) {
      "use strict";
  
      return Controller.extend("production.controller.ProductionOrders", {
        formatter: Formatter,
        onInit: function () {
          let oModel = this.getOwnerComponent().getModel("mDataOrders");
  
          const oRouter = UIComponent.getRouterFor(this);
          oRouter.getRoute("RouteProductionOrders")
            .attachMatched(this._onRouteMatched, this);
  
          oModel.setSizeLimit(80);
  
          this._selectedManufacturingOrder = null;
          this._selectedManufacturingOrderOperation = null;
          this._selectedWorkCenterID = null;
  
          //Cronometro por orden  
          this._mTimers = {};
          //Bloque de Maquinas.
          this._lockedMachines = {};
          //Conteo de Maquinas por Operario
          this._mOperatorMachines = {};
          //Conteo de Maquinas por Operario
          this._mOperatorOrders = {};
  
        },
        _onRouteMatched: function (oEvent) {
          let sWorkCenterID = oEvent.getParameter("arguments").workCenterID;
          let sEmployeeID = oEvent.getParameter("arguments").employeeID;
          let oView = this.getView();
  
          this._selectedWorkCenterID = sWorkCenterID;
          this._employeeID = sEmployeeID;
  
          let oWorkCenterVBox = this.byId("idWorkCenterVBox");
          oWorkCenterVBox.bindElement({
            path: `/WorkCenters('${sWorkCenterID}')`,
            model: "mDataOrders"
          });
          let oEmployeeVBox = this.byId("idEmployeeVBox");
          oEmployeeVBox.bindElement({
            path: `/Employees(employeeID='${sEmployeeID}')`,
            model: "mDataOrders",
  
          });
          this._applyFiltersToProductionOrders();
  
  
        },
        _applyFiltersToProductionOrders: function () {
          const oTable = this.byId("idOperationsOrdersTable");
          const oBinding = oTable.getBinding("items");
  
          if (!oBinding) {
            oTable.attachEventOnce("updateFinished", this._applyFiltersToProductionOrders.bind(this));
            return;
          }
  
          if (this._selectedWorkCenterID) {
            const aFilters = [
              new sap.ui.model.Filter("WorkCenterID", sap.ui.model.FilterOperator.EQ, this._selectedWorkCenterID),
              new sap.ui.model.Filter("employeeID", sap.ui.model.FilterOperator.EQ, this._employeeID)
            ];
            oBinding.filter(aFilters);
          }
        },
  
        _getEmployeeID: function () {
          let oContext = this.getView().getBindingContext("mDataOrders");
          return oContext ? oContext.getProperty("employeeID") : "";
        },
        onSelectOrderOperation: function (oEvent) {
          let oSelectedItem = oEvent.getParameter("listItem");
          let oContext = oSelectedItem.getBindingContext("mDataOrders");
  
          if (oContext) {
            this._selectedManufacturingOrder = oContext.getProperty("ManufacturingOrder");
            this._selecetedManufacturingOrderType = oContext.getProperty("ManufacturingOrderType");
            this._selectedMaterialCode = oContext.getProperty("Material");
            this._selecetedOrderLongText = oContext.getProperty("OrderLongText");
            this._selectedStorageLocattion = oContext.getProperty("StorageLocation")
            this._selectedPlant = oContext.getProperty("Plant");
            this._selectedMRPArea = oContext.getProperty("MRPArea");
            this._selectedMRPController = oContext.getProperty("MRPController");
            this._selectedProfitCenter = oContext.getProperty("ProfitCenter");
            this._selectedMfgOrderPlannedScrapQty = oContext.getProperty("MfgOrderPlannedScrapQty");
            this._selectedTotalQuantity = oContext.getProperty("TotalQuantity");
  
            this._selectedOrderInternalBillOfOperations = oContext.getProperty("OrderInternalBillOfOperations");
            this._selectedOrderIntBillOfOperationsItem = oContext.getProperty("OrderIntBillOfOperationsItem");
            this._selectedManufacturingOrderOperation = oContext.getProperty("ManufacturingOrderOperation");
  
            this._selectedOpPlannedTotalQuantity = oContext.getProperty("OpPlannedTotalQuantity");
            this._selectedMfgOrderOperationText = oContext.getProperty("MfgOrderOperationText");
            this._selectedProductionPlant = oContext.getProperty("ProductionPlant");
  
            this._selectedOperationControlProfile = oContext.getProperty("OperationControlProfile");
            this._selectedWorkCenterID;
  
  
            console.log(oContext.getObject());
            MessageToast.show(
              `Orden: ${this._selectedManufacturingOrder}, Operación: ${this._selectedManufacturingOrderOperation}`
            );
          }
        },
        onFilterOrders: function (oEvent) {
          const aFilter = [];
          const sQuery = oEvent.getParameter("query");
  
          if (sQuery) {
            aFilter.push(new Filter("ManufacturingOrder", FilterOperator.Contains, sQuery))
          }
          const oList = this.byId("idOperationsOrdersTable");
          const oBinding = oList.getBinding("items");
          oBinding.filter(aFilter);
        },
  
        onPressStartTime: function () {
          if (!this._selectedManufacturingOrder || !this._selectedManufacturingOrderOperation) {
            MessageBox.alert(
              "Seleccione una orden de producción antes de continuar."
            );
            return;
          }
          if (!this._selectedWorkCenterID) {
            MessageBox.alert("No se encontró un WorkCenter válido para esta operación.");
            return;
          }
  
          let oView = this.getView();
  
          if (!this._oDialog) {
            Fragment.load({
              id: oView.getId(),
              name: "production.view.fragments.StartTimeMachines",
              controller: this,
            })
              .then(
                function (oDialog) {
                  oView.addDependent(oDialog);
                  this._oDialog = oDialog;
  
                  let oList = oView.byId("idStartTimeList");
  
                  if (oList) {
                    oList.bindItems({
                      path: "mDataOrders>/MachinesActivities",
                      template: new sap.m.StandardListItem({
                        title: "{mDataOrders>machineID}",
                        description: "{mDataOrders>machineDescription}",
                        type: "Active"
                      }),
                      filters: [
                        new sap.ui.model.Filter("to_workCenter/WorkCenterID", sap.ui.model.FilterOperator.EQ, this._selectedWorkCenterID)
                      ]
                    });
                  } else {
                    console.error("No se encontró el control 'idStartTimeList' en el fragmento");
                  }
  
                  this._oDialog.open();
                  oView.setBusy(false);
                }.bind(this))
              .catch(function () {
                oView.setBusy(false);
              });
          } else {
            this._oDialog.open();
            oView.setBusy(false);
          }
        },
  
        onPressSelectMachinesActivities: function (oEvent) {
          let oSelectedItem = oEvent.getParameter("listItem");
          let oContext = oSelectedItem.getBindingContext("mDataOrders");
          this._selectedMachineID = oContext.getProperty("machineID");
  
          if (this._lockedMachines[this._selectedMachineID]) {
            MessageToast.show("Esta máquina ya está en uso. Debe pausarla antes de seleccionarla nuevamente.");
            return;
          }
  
          this._openProcessOptions();
        },
  
        _openProcessOptions: function () {
          let oView = this.getView();
  
          if (!this._oProcessDialog) {
            Fragment.load({
              id: oView.getId(),
              name: "production.view.fragments.ProcessOptions",
              controller: this,
            })
              .then(
                function (oDialog) {
                  oView.addDependent(oDialog);
                  this._oProcessDialog = oDialog;
                  this._oProcessDialog.open();
                }.bind(this)
              )
              .catch(function (oError) {
                console.error("Error loading ProcessOptions fragment:", oError);
              });
          } else {
            this._oProcessDialog.open();
          }
        },
  
        onPressStartResumeProcess: function () {
          let sOrder = this._selectedManufacturingOrder;
          let sMaterialCode = this._selectedMaterialCode;
          let sOrderLongText = this._selecetedOrderLongText;
          let sStrogaLocation = this._selectedStorageLocattion;
          let sTotalQuantity = this._selectedTotalQuantity;
          let OrderInternalBillOfOperations = this._selectedOrderInternalBillOfOperations;
          let sOperation = this._selectedManufacturingOrderOperation;
          let sMatetrialOperDescprit = this._selectedMfgOrderOperationText;
          let sMatDescript = this._selectedMfgOrderOperationText;
          let sWorkCenterID = this._selectedWorkCenterID;
          let sOperTotalQuant = this._selectedOpPlannedTotalQuantity;
          let sPlant = this._selectedPlant;
          let sMachine = this._selectedMachineID;
          let sEmployeeID = this._employeeID;
          let sOrderMachineKey = `${sOrder}_${sMachine}`;
  
          if (!sOrder || !sMachine) {
            MessageToast.show(
              "Seleccione una orden de producción y una actividad de máquina antes de iniciar el proceso."
            );
            return;
          }
  
  
          if (this._lockedMachines[sOrderMachineKey]) {
            MessageToast.show("No puede iniciar esta orden en esta máquina porque ya está en uso. Debe pausarla primero.");
            return;
          }
  
          if (!this._mTimers[sOrderMachineKey]) {
            let currentTime = new Date();
            this._mTimers[sOrderMachineKey] = {
              startTime: currentTime,
              running: true,
              machineTime: 0,
              employeeTime: 0,
              employeeTimeStart: currentTime
            };
  
            if (!this._mOperatorMachines[sEmployeeID]) {
              this._mOperatorMachines[sEmployeeID] = 0;
            }
            if (!this._mOperatorOrders[sEmployeeID]) {
              this._mOperatorOrders[sEmployeeID] = 0;
            }
  
            this._mOperatorMachines[sEmployeeID]++;
            this._mOperatorOrders[sEmployeeID]++;
  
            let oModel = this.getView().getModel("mDataOrders");
            let oNewLog = {
              machineID: { machineID: sMachine },
              orderOperation: sOperation,
              WorkCenterID: sWorkCenterID,
              manufacturingOrder: sOrder,
              totalQuantity: sTotalQuantity,
              matOperDescription: sMatetrialOperDescprit,
              ProductionPlant: sPlant,
              orderInternalId: OrderInternalBillOfOperations,
              operTotalQuant: sOperTotalQuant,
              Material: sOrderLongText,
              Plant: sPlant,
              employeeID: { employeeID: sEmployeeID },
              startTime: this._mTimers[sOrderMachineKey].startTime.toISOString(),
              endTime: null,
              employeeTime: 0,
              status: "Running"
            };
  
            let oListBinding = this.getView()
              .byId("idMachineActivitiesLogTable")
              .getBinding("items");
  
            oListBinding
              .create(oNewLog, false)
              .created()
              .then(() => {
                MessageToast.show(`Proceso iniciado para Orden: ${sOrder} en Máquina: ${sMachine}`);
                this._lockMachine(sOrderMachineKey);
              })
              .catch((oError) => {
                console.error(oError);
              });
          }
  
          this._oProcessDialog.close();
          this._oDialog.close();
        },
        //Bloque de Maquinas / Actividades
        _lockMachine: function (sOrderMachineKey) {
          this._lockedMachines[sOrderMachineKey] = true;
          MessageToast.show(`Máquina ${sOrderMachineKey} bloqueada.`)
        },
        //Desbloqueo de Maquinas / Actividades
        _unlockMachine: function (sOrderMachineKey) {
          delete this._lockedMachines[sOrderMachineKey];
  
        },
        onSelectMachineActivityLog: function (oEvent) {
          let oSelectedItem = oEvent.getParameter("listItem");
          let oContext = oSelectedItem.getBindingContext("mDataOrders");
          let sStatus = oContext.getProperty("status");
          this._selectedManufacturingOrder = oContext.getProperty("manufacturingOrder");
          this._selectedManufacturingOrderOperation = oContext.getProperty("orderOperation");
          this._selectedMachineID = oContext.getProperty("machineID/machineID");
  
          console.log(oContext.getObject());
  
  
          MessageToast.show(
            `Orden: ${this._selectedManufacturingOrder} Operación:${this._selectedManufacturingOrderOperation}`
          );
  
          if (sStatus === "Paused") {
            this._loadPausedTimeData(oContext);
          }
        },
        _loadPausedTimeData: function (oContext) {
          let sOrder = oContext.getProperty("manufacturingOrder");
  
          if (!this._mTimers[sOrder]) {
            this._mTimers[sOrder] = {
              startTime: new Date(oContext.getProperty("startTime")),
              running: false,
              machineTime: oContext.getProperty("machineTime") || 0,
              employeeAcc: oContext.getProperty("employeeTime") || 0,
              employeeTimeStart: null
            };
            MessageToast.show(`Tiempo temporal cargado para la Orden: ${sOrder}`);
          }
        },
        onPressStopResume: function () {
          let sOrder = this._selectedManufacturingOrder;
          let sOperation = this._selectedManufacturingOrderOperation;
          let sMachine = this._selectedMachineID;
          let sEmployeeID = this._getEmployeeID();
          let sOrderMachineKey = `${sOrder}_${sMachine}`;
  
          if (!sOrder) {
            MessageBox.alert("Seleccione un registro en la tabla de actividades para continuar.");
            return;
          }
  
          let oModel = this.getView().getModel("mDataOrders");
          let oListBinding = this.getView().byId("idMachineActivitiesLogTable").getBinding("items");
          let aItems = oListBinding.getCurrentContexts();
  
          for (let oContext of aItems) {
            let oData = oContext.getObject();
            if (oData.manufacturingOrder === sOrder && oData.machineID.machineID === sMachine) {
              if (oData.status === "Success") {
                MessageToast.show("Esta orden ya fue finalizada. No se puede reanudar.");
                return;
              }
            }
          }
  
          if (this._mTimers[sOrderMachineKey] && this._mTimers[sOrderMachineKey].running) {
  
            let now = new Date();
            let elapsed = now - this._mTimers[sOrderMachineKey].employeeTimeStart;
            let elapsedMinutes = Math.round(elapsed / (1000 * 60));
  
            let runningMachines = Object.entries(this._mTimers)
              .filter(([_, timer]) => timer.running)
              .map(([sOrderMachineKey, _]) => sOrderMachineKey);
  
            let activeMachines = runningMachines.length || 1;
            runningMachines.forEach(sOrderMachineKey => {
              let timer = this._mTimers[sOrderMachineKey];
              let distributedTime = elapsedMinutes / activeMachines;
              timer.employeeTime += parseFloat(distributedTime.toFixed(2));
              timer.machineTime += parseFloat(elapsedMinutes.toFixed(2));
  
              if (timer.isChangeMeasureActive) {
                timer.changeFit += parseFloat(distributedTime.toFixed(2));
              }
  
              timer.employeeTimeStart = now;
            });
  
  
            let pausedTimer = this._mTimers[sOrderMachineKey];
            pausedTimer.running = false;
  
            let oModel = this.getView().getModel("mDataOrders");
            let oListBinding = this.getView().byId("idMachineActivitiesLogTable").getBinding("items");
  
            let aItems = oListBinding.getCurrentContexts();
            aItems.forEach(oContext => {
              let oData = oContext.getObject();
              if (oData.manufacturingOrder === sOrder && oData.machineID.machineID === sMachine) {
                oContext.setProperty("endTime", now.toISOString());
                oContext.setProperty("status", "Paused");
                oContext.setProperty("employeeTime", pausedTimer.employeeTime);
                oContext.setProperty("machineTime", pausedTimer.machineTime);
                oContext.setProperty("changeFit", pausedTimer.changeFit);
              }
            });
  
            oModel.submitBatch("MachinesActivityLogsBatchGroup")
              .then(() => {
                MessageToast.show(`Proceso pausado para la Orden: ${sOrder} en Máquina: ${sMachine}`);
                this._unlockMachine(sMachine);
              })
              .catch((oError) => {
                console.error(oError);
              });
          } else if (this._mTimers[sOrderMachineKey] && !this._mTimers[sOrderMachineKey].running) {
  
            this._mTimers[sOrderMachineKey].running = true;
            this._mTimers[sOrderMachineKey].employeeTimeStart = new Date();
  
            let runningMachines = Object.entries(this._mTimers)
              .filter(([_, timer]) => timer.running)
              .map(([sOrderMachineKey, _]) => sOrderMachineKey);
  
            let oModel = this.getView().getModel("mDataOrders");
            let oListBinding = this.getView().byId("idMachineActivitiesLogTable").getBinding("items");
  
            let aItems = oListBinding.getCurrentContexts();
            aItems.forEach(oContext => {
              let oData = oContext.getObject();
              if (oData.manufacturingOrder === sOrder && oData.machineID.machineID === sMachine) {
                oContext.setProperty("status", "Running");
              }
            });
  
            oModel.submitBatch("MachinesActivityLogsBatchGroup")
              .then(() => {
                MessageToast.show(`Proceso reanudado para la Orden: ${sOrder} en Máquina: ${sMachine}`);
                this._lockMachine(sOrderMachineKey);
              })
              .catch((oError) => {
                console.error(oError);
              });
          }
        },
        onPressChangeMeasure: function () {
          let sOrder = this._selectedManufacturingOrder;
          let sOperation = this._selectedManufacturingOrderOperation;
          let sorderInternalId = this._selectedOrderInternalBillOfOperations;
          let sOrderLongText = this._selecetedOrderLongText;
          let sStrogaLocation = this._selectedStorageLocattion;
          let sTotalQuantity = this._selectedTotalQuantity;
          let sWorkCenterID = this._selectedWorkCenterID;
          let sProductionPlant = this._selectedProductionPlant;
          let sMaterial = this._selectedMaterialCode;
          let sMatOperDescription = this._selectedMfgOrderOperationText;
          let sPlant = this._selectedPlant;
          let sMachine = this._selectedMachineID;
          let sEmployeeID = this._employeeID;
  
          let sOrderMachineKey = `${sOrder}_${sMachine}`;
          if (!this._selectedManufacturingOrder || !this._selectedMachineID) {
            MessageToast.show("Seleccione una orden de producción y una actividad de máquina antes de iniciar el cambio de medida.");
            return;
          }
          if (this._lockedMachines[sMachine] && !this._mTimers[sOrderMachineKey]) {
            MessageToast.show("No puede iniciar esta máquina porque ya está en uso. Debe pausarla primero.");
            return;
          }
  
          if (!this._mTimers[sOrderMachineKey]) {
            let currentTime = new Date();
            this._mTimers[sOrderMachineKey] = {
              startTime: currentTime,
              running: true,
              //machineTime: 0,
              employeeTime: 0,
              changeFit: 0,
              employeeTimeStart: currentTime,
              isChangeMeasureActive: true
            };
  
            if (!this._mOperatorMachines[sEmployeeID]) {
              this._mOperatorMachines[sEmployeeID] = 0;
            }
            if (!this._mOperatorOrders[sEmployeeID]) {
              this._mOperatorOrders[sEmployeeID] = 0;
            }
            this._mOperatorMachines[sEmployeeID]++;
            this._mOperatorOrders[sEmployeeID]++;
  
            let oModel = this.getView().getModel("mDataOrders");
            let oNewLog = {
              machineID: { machineID: sMachine },
              employeeID: { employeeID: sEmployeeID },
              manufacturingOrder: sOrder,
              orderOperation: sOperation,
              orderInternalId: sorderInternalId,
              WorkCenterID: sWorkCenterID,
              ProductionPlant: sProductionPlant,
              Material: sMaterial,
              matOperDescription: sMatOperDescription,
              Plant: sPlant,
              startTime: this._mTimers[sOrderMachineKey].startTime.toISOString(),
              endTime: null,
              changeFit: 0,
              status: "Running"
            };
  
            let oListBinding = this.getView().byId("idMachineActivitiesLogTable").getBinding("items");
  
            oListBinding.create(oNewLog, false).created()
              .then(() => {
                MessageToast.show(`Cambio de medida iniciado para Orden: ${sOrder} en Máquina: ${sMachine}`);
                this._lockMachine(sMachine);
              })
              .catch((oError) => {
                console.error(oError);
              });
          }
          this._oProcessDialog.close();
          this._oDialog.close();
        },
        onPressAltaProduccion: function () {
          let sOrder = this._selectedManufacturingOrder;
          let oModel = this.getView().getModel("mDataOrders");
          if (!sOrder) {
            MessageBox.warning("Seleccione un registro en la tabla de actividades para finalizar.");
            return;
          }
  
          let oListBinding = this.getView().byId("idMachineActivitiesLogTable").getBinding("items");
          let isPaused = false;
          let oSelectedContext = null;
  
          let aItems = oListBinding.getCurrentContexts();
          aItems.forEach(oContext => {
            let oData = oContext.getObject();
            if (oData.manufacturingOrder === sOrder && oData.status === "Paused") {
              isPaused = true;
              oSelectedContext = oContext;
            }
          });
  
          if (!isPaused) {
            MessageBox.alert("Debe pausar la operación antes de finalizar.");
            return;
          }
  
          let oLogData = oSelectedContext.getObject();
          this._showAltaProduccionFragment(oLogData);
        },
        _showAltaProduccionFragment: function (oLogData) {
          let oView = this.getView();
  
          if (!this._oAltaProduccionDialog) {
            Fragment.load({
              id: oView.getId(),
              name: "production.view.fragments.AltaProduccion",
              controller: this,
            })
              .then(oDialog => {
                oView.addDependent(oDialog);
                this._oAltaProduccionDialog = oDialog;
                this._setAltaProduccionValues(oLogData);
                this._oAltaProduccionDialog.open();
              })
              .catch(oError => {
                console.error("Error cargando el fragmento AltaProduccion:", oError);
              });
          } else {
            this._setAltaProduccionValues(oLogData);
            this._oAltaProduccionDialog.open();
          }
        },
        _setAltaProduccionValues: function (oLogData) {
          let sViewId = this.getView().getId();
          let oCantidadNotificarInput = sap.ui.getCore().byId(sViewId + "--idCantidadNotificarInput");
          let oCantidadRechazoInput = sap.ui.getCore().byId(sViewId + "--idRechazoInput");
          let oHorasExtraCheckBox = sap.ui.getCore().byId(sViewId + "--idHorasExtraCheckBox");
          let oCambiarConsumosCheckBox = sap.ui.getCore().byId(sViewId + "--idCheckboxCambiarConsumos");
          let oCantidadMaterialInput = sap.ui.getCore().byId(sViewId + "--idInputCantidadMaterial");
          let oDescripcionMaterialInput = sap.ui.getCore().byId(sViewId + "--idInputDescripcionMaterial");
  
          if (oCantidadNotificarInput) {
            oCantidadNotificarInput.setValue(oLogData.cantidadNotificar || 0);
          }
          if (oCantidadRechazoInput) {
            oCantidadRechazoInput.setValue(oLogData.cantidadRechazos || 0);
          }
          if (oHorasExtraCheckBox) {
            oHorasExtraCheckBox.setSelected(false);
          }
          if (oCambiarConsumosCheckBox) {
            oCambiarConsumosCheckBox.setSelected(false);
          }
          if (oCantidadMaterialInput) {
            oCantidadMaterialInput.setValue(oLogData.nuevoConsumoMaterial || "");
          }
          if (oDescripcionMaterialInput) {
            oDescripcionMaterialInput.setValue(oLogData.materialDescription || "");
          }
  
          if (oLogData.totalQuantity !== undefined && oLogData.totalQuantity !== null) {
            this._selectedTotalQuantity = oLogData.totalQuantity;
          }
          this._oLogData = oLogData;
        },
  
        onCambiarConsumosCheckBox: function (oEvent) {
          let bSelected = oEvent.getParameter("selected");
          let sViewId = this.getView().getId();
          let oContainer = sap.ui.getCore().byId(sViewId + "--idCambiarConsumosOrden");
  
          if (oContainer) {
            oContainer.setVisible(bSelected);
          }
          if (bSelected) {
            let oCantidadInput = sap.ui.getCore().byId(sViewId + "--idInputCantidadMaterial");
            let oDescripcionInput = sap.ui.getCore().byId(sViewId + "--idInputDescripcionMaterial");
  
            if (oCantidadInput) {
              oCantidadInput.setValue(this._oLogData.nuevoConsumoMaterial || this._selectedTotalQuantity || "");
            }
            if (oDescripcionInput) {
              oDescripcionInput.setValue(this._oLogData.materialDescription || this._selecetedOrderLongText || "");
            }
          }
        },
  
        onPressConfirmAltaProduccion: function () {
          let oModel = this.getView().getModel("mDataOrders");
          let sViewId = this.getView().getId();
          const oInputCantidad = sap.ui.getCore().byId(sViewId + "--idCantidadNotificarInput");
          const oInputRechazos = sap.ui.getCore().byId(sViewId + "--idRechazoInput");
          const oHorasExtraCheckBox = sap.ui.getCore().byId(sViewId + "--idHorasExtraCheckBox");
          const oCambiarConsumosCheckBox = sap.ui.getCore().byId(sViewId + "--idCheckboxCambiarConsumos");
          const oCantidadMaterialInput = sap.ui.getCore().byId(sViewId + "--idInputCantidadMaterial");
          const oDescripcionMaterialInput = sap.ui.getCore().byId(sViewId + "--idInputDescripcionMaterial");
  
          if (!oInputCantidad || !oInputRechazos) {
            MessageToast.show("Error al leer los campos del fragmento.");
            return;
          }
  
          let cantidadNotificar = parseInt(oInputCantidad.getValue(), 10) || 0;
          let cantidadRechazos = parseInt(oInputRechazos.getValue(), 10) || 0;
          let totalIngresado = cantidadNotificar + cantidadRechazos;
  
          const cantidadPlanificada = this._selectedTotalQuantity;
          if (cantidadNotificar < 0 || cantidadRechazos < 0) {
            MessageBox.warning("Las cantidades no pueden ser negativas.");
            return;
          }
  
          if (totalIngresado > cantidadPlanificada) {
            MessageBox.warning("La cantidad indicada es superior a la planificada (" + cantidadPlanificada + ").");
            return;
          }
  
          let bHorasExtras = oHorasExtraCheckBox && oHorasExtraCheckBox.getSelected();
          let sOrder = this._selectedManufacturingOrder;
          let sMaterialCode = this._selectedMaterialCode;
          let sOrderLongText = this._selecetedOrderLongText;
          let sStrogaLocation = this._selectedStorageLocattion;
          let sOperationOrder = this._selectedManufacturingOrderOperation;
          let sOrderOperationID = this._selectedManufacturingOrderOperation;
          let sProductionPlant = this._selectedProductionPlant;
          let sMachine = this._selectedMachineID;
  
          let bCambiarConsumo = oCambiarConsumosCheckBox && oCambiarConsumosCheckBox.getSelected();
          let sNuevoConsumoMaterial = oCantidadMaterialInput ? oCantidadMaterialInput.getValue() : "";
          let sMaterialDescripcion = oDescripcionMaterialInput ? oDescripcionMaterialInput.getValue() : "";
  
          let oListBinding = this.getView().byId("idMachineActivitiesLogTable").getBinding("items");
          let aItems = oListBinding.getCurrentContexts();
  
          aItems.forEach(oContext => {
            let oLog = oContext.getObject();
            if (oLog.manufacturingOrder === sOrder && oLog.status === "Paused") {
              oContext.setProperty("status", "Success");
              oContext.setProperty("cantidadNotificar", cantidadNotificar);
              oContext.setProperty("cantidadRechazos", cantidadRechazos);
              oContext.setProperty("employeeID_employeeID", this._employeeID);
              oContext.setProperty("horasExtras", bHorasExtras);
              oContext.setProperty("cambioConsumoMat", bCambiarConsumo);
              oContext.setProperty("nuevoConsumoMaterial", bCambiarConsumo ? sNuevoConsumoMaterial : null);
              oContext.setProperty("materialDescription", bCambiarConsumo ? sMaterialDescripcion : null);
              oContext.setProperty("orderOperationID", sOrderOperationID);
              oContext.setProperty("orderOperation", sOperationOrder);
              oContext.setProperty("ProductionPlant", sProductionPlant);
  
            }
          });
  
          oModel.submitBatch("MachinesActivityLogsBatchGroup")
            .then(() => {
              MessageToast.show(`Producción finalizada para la Orden: ${sOrder}`);
              this._unlockMachine(sMachine);
            })
            .catch((oError) => {
              console.error("Error al guardar la producción:", oError);
            });
  
          if (this._oAltaProduccionDialog) {
            this._oAltaProduccionDialog.close();
          }
        },
  
        onPressNotiFinal: async function () {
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
        onPressCancelAltaProduccion: function () {
          if (this._oAltaProduccionDialog) {
            this._oAltaProduccionDialog.close();
          }
        },
  
        onDialogClose: function () {
          this._oDialog.close();
          this._oProcessDialog.close();
        },
  
        onDialogClose: function () {
          if (this._oProcessDialog) this._oProcessDialog.close();
          if (this._oDialog) this._oDialog.close();
  
        },
  
        onPressRefreshOrders: function () {
          this.getView().getModel("mDataOrders").refresh();
          MessageToast.show("Production Orders refreshed.");
        },
        resetCamposAvisoMantenimiento: function () {
          Fragment.byId("idFragmentAvisoMantenimiento", "idInputEquipoDetenido")?.setValue("");
          Fragment.byId("idFragmentAvisoMantenimiento", "idInputEquipoDetenido")?.setTooltip("");
          Fragment.byId("idFragmentAvisoMantenimiento", "idInputDescripcionFailureShortText")?.setValue("");
          Fragment.byId("idFragmentAvisoMantenimiento", "idFailureDescriptionLongText")?.setValue("");
          Fragment.byId("idFragmentAvisoMantenimiento", "idCheckboxMachineDown")?.setSelected(false);
        },
  
        onPressAvisoMantenimiento: function () {
          if (!this._oMaintenanceDialog) {
            Fragment.load({
              id: "idFragmentAvisoMantenimiento",
              name: "production.view.fragments.AvisoMantenimiento",
              controller: this
            }).then(function (oDialog) {
              this._oMaintenanceDialog = oDialog;
              this.getView().addDependent(oDialog);
              this.resetCamposAvisoMantenimiento();
              oDialog.open();
            }.bind(this));
          } else {
            this.resetCamposAvisoMantenimiento();
            this._oMaintenanceDialog.open();
          }
  
        },
  
        onValueHelpRequest: function (oEvent) {
          var sInputValue = oEvent.getSource().getValue(),
            oView = this.getView();
  
          if (!this._pValueHelpDialog) {
            this._pValueHelpDialog = Fragment.load({
              id: oView.getId(),
              name: "production.view.fragments.EquiposValueHelp",
              controller: this
            }).then(function (oDialog) {
              oView.addDependent(oDialog);
              return oDialog;
            });
          }
          this._pValueHelpDialog.then(function (oDialog) {
  
            oDialog.getBinding("items").filter([new Filter("machineDescription", FilterOperator.Contains, sInputValue)]);
  
            oDialog.open(sInputValue);
          });
        },
  
        onValueHelpSearch: function (oEvent) {
          var sValue = oEvent.getParameter("value");
          var oFilter = new Filter("machineDescription", FilterOperator.Contains, sValue);
  
          oEvent.getSource().getBinding("items").filter([oFilter]);
        },
  
        onSelectedMachineFailure: function (oEvent) {
          let oSelectedItem = oEvent.getParameter("selectedItem");
          if (!oSelectedItem) {
            return;
          }
  
          let machineDesc = oSelectedItem.getTitle();
          let machineID = oSelectedItem.getDescription();
  
          Fragment.byId("idFragmentAvisoMantenimiento", "idInputEquipoDetenido")
            .setValue(machineDesc);
          Fragment.byId("idFragmentAvisoMantenimiento", "idInputEquipoDetenido")
            .setTooltip(machineID);
  
          oEvent.getSource().getBinding("items").filter([]);
          this._pValueHelpDialog.then(function (oDialog) {
  
          });
        },
  
        onPressConfirmAviso: async function () {
          const machineID = Fragment.byId("idFragmentAvisoMantenimiento", "idInputEquipoDetenido")?.getTooltip();
          const ShortTextFailure = Fragment.byId("idFragmentAvisoMantenimiento", "idInputDescripcionFailureShortText")?.getValue();
          const longTextFailure = Fragment.byId("idFragmentAvisoMantenimiento", "idFailureDescriptionLongText")?.getValue();
          const shutDownMachine = Fragment.byId("idFragmentAvisoMantenimiento", "idCheckboxMachineDown")?.getSelected();
  
          if (!machineID || !longTextFailure) {
            MessageBox.warning("Por favor, complete los campos obligatorios.");
            return;
          }
  
          const oModel = this.getView().getModel("mDataOrders");
          const oBinding = oModel.bindList("/MaintenanceNotices", undefined, [], [], {
            $$groupId: "createGroup"
          });
  
          try {
            const oContext = await oBinding.create({
              machineID: { machineID: machineID },
              machineName: machineID,
              ShortTextFailure: ShortTextFailure,
              longTextFailure: longTextFailure,
              shutDownMachine: shutDownMachine
  
            });
  
            let avisoID = null;
            let retries = 0;
            do {
              const avisoObj = await oContext.requestObject();
              avisoID = avisoObj?.logMaintenanceID;
              if (!avisoID) {
                await new Promise((resolve) => setTimeout(resolve, 300));
                retries++;
              }
            } while (!avisoID && retries < 5);
  
            if (!avisoID) {
              throw new Error("No se pudo obtener el ID del aviso de mantenimiento.");
            }
            try {
              const oContextBinding = oModel.bindContext("/sendMaintenanceMail(...)", undefined, {
                parameters: {
                  avisoID: avisoID,
                  machineName: machineID,
                  ShortTextFailure: ShortTextFailure,
                  longTextFailure: longTextFailure
                }
              });
  
              MessageBox.success(`Aviso de mantenimiento registrado con ID: ${avisoID} en Máquina: ${machineID}`);
              this._oMaintenanceDialog.close();
              await oContextBinding.execute();
  
              const result = await oContextBinding.getBoundContext().requestObject();
  
              console.log("Resultado del envío de correo:", result);
              MessageToast.show("Correo enviado. Ver consola para la vista previa.");
  
            } catch (mailError) {
              console.error("Error enviando el correo:", mailError);
              MessageBox.error("Error al enviar el correo.");
            }
  
          } catch (oError) {
            console.error(oError);
            MessageBox.error("Error al crear el aviso o enviar el correo.");
          }
        },
        onPressCancelAviso: function () {
          if (this._oMaintenanceDialog) {
            this._oMaintenanceDialog.close();
          }
        },
        onPressPrint: function () {
          const oTable = this.byId("idMachineActivitiesLogTable");
          const oSelectedItem = oTable.getSelectedItem();
          const oInput = this.byId("idInputLabelNumber");
          const oInputPalet = this.byId("idInputPaletNumber");
          const sInputValue = oInput.getValue();
          const iCopies = parseInt(sInputValue, 10) > 0 ? parseInt(sInputValue, 10) : 1;
  
          if (!oSelectedItem) {
            sap.m.MessageBox.warning("Por favor, selecciona el item a Imprimir");
            return;
          }
  
          const oContext = oSelectedItem.getBindingContext("mDataOrders");
          const oData = oContext.getObject();
  
          // if (oData.status !== "Paused" && oData.status !== "Success") {
          //   sap.m.MessageBox.warning("Solo se puede imprimir un registro en estado 'Paused' o 'Success'.");
          //   return;
          // }
  
          const loadScript = (sSrc) => {
            return new Promise((resolve, reject) => {
              const script = document.createElement("script");
              script.src = sap.ui.require.toUrl(sSrc);
              script.onload = resolve;
              script.onerror = reject;
              document.head.appendChild(script);
            });
          };
  
          const generateBarcodeBase64 = (text) => {
            return new Promise((resolve, reject) => {
              try {
                const canvas = document.createElement('canvas');
  
                window.bwipjs.toCanvas(canvas, {
                  bcid: 'code128',
                  text: text,
                  scale: 3,
                  height: 10,
                  includetext: true,
                  textxalign: 'center'
                });
  
                resolve(canvas.toDataURL());
              } catch (err) {
                reject(err);
              }
            });
          };
  
          Promise.all([
            loadScript("production/utilities/pdfmake/pdfmake.min.js"),
            loadScript("production/utilities/pdfmake/vfs_fonts.js"),
            loadScript("production/utilities/bwip-js-min.js")
          ])
            .then(() => {
              const sBarcodeID = `ID-${Date.now()}`;
              const sBarcodeText = [
                sBarcodeID,
  
              ].join(" | ");
  
              return generateBarcodeBase64(sBarcodeText).then((barcodeBase64) => ({
                barcodeBase64,
                barcodeID: sBarcodeID
              }));
            })
            .then(({ barcodeBase64, barcodeID }) => {
              const aPages = [];
              const sLogoUrl = "data:image/jpeg;base64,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";
  
              for (let i = 0; i < iCopies; i++) {
                const aPageContent = [
                  {
                    columns: [
                      {
                        image: sLogoUrl,
                        width: 80,
                        alignment: 'left',
                        margin: [0, 0, 0, 10]
                      },
                      {
                        stack: [
                          { text: `Código de Barras ID: ${barcodeID}`, alignment: 'right', margin: [0, 0, 0, 5] },
                          {
                            image: barcodeBase64,
                            width: 250,
                            alignment: 'right',
                            margin: [0, 0, 0, 10]
                          }
                        ]
                      }
                    ],
                    columnGap: 20,
                    margin: [0, 0, 0, 10]
                  },
                  { text: 'Etiqueta de Producción', style: 'header', alignment: 'center', margin: [0, 0, 0, 10] },
                  {
                    table: {
                      widths: ['*', '*', '*', '*'],
                      body: [
                        ['Orden', 'Material', 'Descripción Operación', 'Máquina'],
                        [
                          oData.manufacturingOrder || 'N/A',
                          oData.Material || 'N/A',
                          oData.matOperDescription || 'N/A',
                          oData.machineID_machineID || 'N/A'
                        ]
                      ]
                    },
                    layout: 'lightHorizontalLines',
                    margin: [0, 0, 0, 20]
                  }
                ];
  
                if (i < iCopies - 1) {
                  aPageContent.push({ text: '', pageBreak: 'after' });
                }
  
                aPages.push(...aPageContent);
              }
  
              const oDocDefinition = {
                content: aPages,
                styles: {
                  header: { fontSize: 16, bold: true },
                  subheader: { fontSize: 12, color: 'gray' }
                }
              };
  
              window.pdfMake.createPdf(oDocDefinition).open();
            })
            .catch((err) => {
              console.error("Error al generar PDF o código de barras:", err);
              sap.m.MessageBox.error("Ocurrió un error al generar el PDF con el código de barras.");
            });
        },
  
        onPressWmStorage: function () {
          const oTable = this.byId("idMachineActivitiesLogTable");
          const oSelectedItem = oTable.getSelectedItem();
          const oInputPalet = this.byId("idInputPaletNumber");
          const sInputValue = oInputPalet.getValue();
          const iCopies = parseInt(sInputValue, 10) > 0 ? parseInt(sInputValue, 10) : 1;
  
          if (!oSelectedItem) {
            sap.m.MessageBox.warning("Por favor, selecciona el item para generar el Palet");
            return;
          }
  
          const oContext = oSelectedItem.getBindingContext("mDataOrders");
          const oData = oContext.getObject();
  
          if (oData.status !== "Paused" && oData.status !== "Success") {
            sap.m.MessageBox.warning("Solo se puede imprimir un registro en estado 'Paused' o 'Success'.");
            return;
          }
  
          const loadScript = (sSrc) => {
            return new Promise((resolve, reject) => {
              const script = document.createElement("script");
              script.src = sap.ui.require.toUrl(sSrc);
              script.onload = resolve;
              script.onerror = reject;
              document.head.appendChild(script);
            });
          };
  
          const generateBarcodeBase64 = (text) => {
            return new Promise((resolve, reject) => {
              try {
                const canvas = document.createElement('canvas');
  
                window.bwipjs.toCanvas(canvas, {
                  bcid: 'code128',
                  text: text,
                  scale: 3,
                  height: 10,
                  includetext: true,
                  textxalign: 'center'
                });
  
                resolve(canvas.toDataURL());
              } catch (err) {
                reject(err);
              }
            });
          };
  
          Promise.all([
            loadScript("production/utilities/pdfmake/pdfmake.min.js"),
            loadScript("production/utilities/pdfmake/vfs_fonts.js"),
            loadScript("production/utilities/bwip-js-min.js")
          ])
            .then(() => {
              const sBarcodeID = `PALET-${Date.now()}`;
              return generateBarcodeBase64(sBarcodeID).then((barcodeBase64) => ({
                barcodeBase64,
                barcodeID: sBarcodeID
              }));
            })
            .then(({ barcodeBase64, barcodeID }) => {
              const aPages = [];
              const sLogoUrl = "data:image/jpeg;base64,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";
  
  
              for (let i = 0; i < iCopies; i++) {
                const aPageContent = [
                  {
                    columns: [
                      {
                        image: sLogoUrl,
                        width: 80,
                        alignment: 'left',
                        margin: [0, 0, 0, 10]
                      },
                      {
                        stack: [
                          { text: `Código de Palet: ${barcodeID}`, alignment: 'right', margin: [0, 0, 0, 5] },
                          {
                            image: barcodeBase64,
                            width: 250,
                            alignment: 'right',
                            margin: [0, 0, 0, 10]
                          }
                        ]
                      }
                    ],
                    columnGap: 20,
                    margin: [0, 0, 0, 10]
                  },
                  { text: 'Etiqueta de Palet', style: 'header', alignment: 'center', margin: [0, 0, 0, 10] },
                  {
                    table: {
                      widths: ['*', '*', '*', '*'],
                      body: [
                        ['Orden', 'Material', 'Descripción Operación', 'Máquina'],
                        [
                          oData.manufacturingOrder || 'N/A',
                          oData.Material || 'N/A',
                          oData.matOperDescription || 'N/A',
                          oData.machineID_machineID || 'N/A'
                        ]
                      ]
                    },
                    layout: 'lightHorizontalLines',
                    margin: [0, 0, 0, 20]
                  }
                ];
  
                if (i < iCopies - 1) {
                  aPageContent.push({ text: '', pageBreak: 'after' });
                }
  
                aPages.push(...aPageContent);
              }
  
              const oDocDefinition = {
                content: aPages,
                styles: {
                  header: { fontSize: 16, bold: true },
                  subheader: { fontSize: 12, color: 'gray' }
                }
              };
  
              window.pdfMake.createPdf(oDocDefinition).open();
            })
            .catch((err) => {
              console.error("Error al generar PDF del Palet:", err);
              sap.m.MessageBox.error("Ocurrió un error al generar el PDF del Palet.");
            });
        },
        onPresshandleMessagePopover: function () {
          MessageToast.show("Mensajes de Ayuda");
        },
      });
    }
  );
  