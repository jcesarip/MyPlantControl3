sap.ui.define([
    "sap/ui/core/UIComponent",
    "production/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("production.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();

            let oViewModel = new sap.ui.model.json.JSONModel({
                loggedInEmployeeID: "",
                loggedInEmployeeFullName: "",
                loggedInEmployeeArea: ""
            });
            this.setModel(oViewModel, "viewModel");
        }
    });
});