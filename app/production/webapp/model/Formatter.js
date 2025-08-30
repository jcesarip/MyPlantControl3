sap.ui.define([], function () {
    "use strict";

    return {
        formatStatusIcon: function (sStatus) {
            switch (sStatus) {
                case "Running":
                    return "sap-icon://status-positive";
                case "Paused":
                    return "sap-icon://status-inactive";
                case "Stopped":
                    return "sap-icon://status-none";
                default:
                    return "sap-icon://status-completed";
            }
        },

        formatStatusState: function (sStatus) {
            switch (sStatus) {
                case "Running":
                    return "Information";
                case "Paused":
                    return "Warning"; 
                case "Stopped":
                    return "None"; 

                default:
                    return "Success"; 
            }
        },
         /**
         * Convierte milisegundos a minutos
         * @param {number} iMilliseconds - Tiempo en milisegundos
         * @returns {string} Tiempo en minutos con el sufijo 'min'
         */
         formatMillisecondsToMinutes: function (iMilliseconds) {
            if (!iMilliseconds || isNaN(iMilliseconds)) {
                return "0 min";
            }
            let iMinutes = Math.floor(iMilliseconds / 60000);
            return `${iMinutes} min`;
        }
    };
});