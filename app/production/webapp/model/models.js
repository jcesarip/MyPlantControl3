sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/ui/Device"
], 
function (JSONModel, Device) {
    "use strict";

    return {

        create: function() {
            return new ODataModel({
                serviceUrl:"/odata/v4/plant-control-srv/",
                synchronizationMode: "None",
                defaultBindingMode: "TwoWay",
                busy: false,
                order : 0
            })
        },
        /**
         * Provides runtime information for the device the UI5 app is running on as a JSONModel.
         * @returns {sap.ui.model.json.JSONModel} The device model.
         */
        createDeviceModel: function () {
            var oModel = new JSONModel(Device);
            oModel.setDefaultBindingMode("OneWay");
            return oModel;
        }
    };

});