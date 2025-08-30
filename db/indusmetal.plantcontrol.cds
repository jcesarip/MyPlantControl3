namespace indusmetal.ns.plantControl;

using {
    managed,
    sap.common.CodeList
} from '@sap/cds/common';

entity Employees : managed {
    key employeeID     : String(10) @mandatory;
        firstName      : String(20) @mandatory;
        lastName       : String(20) @mandatory;
        area           : String(10);
        employeePicUrl : LargeBinary @Core.MediaType: 'image/png';
        employeeStatus : Association to one EmployeesStatus;
      
}

entity MachinesActivities : managed {
    key machineID          : String(5) @mandatory
                                       @title: 'Machine ID';
        machineDescription : String(30)
                                       @title: 'Machine/Activity Name';
        to_workCenter      : Association to WorkCenters;
}

entity Printers : managed {
    key printerId       : String(4)  @mandatory;
        printerName     : String(20) @mandatory;
       
}

entity MachinesActivityLogs : managed, CodeList {
    key ID                   : UUID;
        status               : String(10);
        machineID            : Association to one MachinesActivities;
        employeeID           : Association to one Employees;
        WorkCenterID         : String(4);
        machineDescription   : String(30);
        manufacturingOrder   : String(12);
        totalQuantity        : Decimal(13, 3);
        orderInternalId      : String(10);
        orderOperation       : String(4);
        orderOperationID     : String(4);
        ProductionPlant      : String(4);
        operTotalQuant       : Decimal(13, 3);
        Material             : String(40);
        matOperDescription   : String(40);
        Plant                : String(4);
        startTime            : Timestamp;
        endTime              : Timestamp;
        changeFit            : Decimal(10, 2);
        employeeTime         : Decimal(10, 2);
        machineTime          : Decimal(10, 2);
        changeMeasureTime    : Decimal(10, 2);
        cantidadNotificar    : Integer default 0;
        cantidadRechazos     : Integer default 0;
        horasExtras          : Boolean default false;
        cambioConsumoMat     : Boolean default false;
        nuevoConsumoMaterial : Decimal(13, 3);
        materialDescription  : String(40);
}

entity MaintenanceNotices : managed {
    key logMaintenanceID : UUID;
        machineID        : Association to one MachinesActivities;
        machineName      : String(30);
        ShortTextFailure : String(30) @mandatory;
        longTextFailure  : String(80) @mandatory;
        shutDownMachine  : Boolean default false;
}

entity EmployeesStatus : CodeList {
    key code                    : String enum {
            Assigned = 'A';
            UnAssigned = 'U';
            Disabled = 'X';
        } default 'U';
        criticality             : Integer;
        fieldControl            : Integer
        @odata.type: 'Edm.Byte';
        createDeleteHiden       : Boolean;
        insertDeleteRestriction : Boolean;
}


entity WorkCenters : managed {
    key WorkCenterID       : String(4)  @mandatory
                                        @title: 'workcenterID';
        Location           : String(15);
        WorkCenterTypeCode : String(10) @mandatory
                                        @title: 'workCenterType';
        WorkCenter         : String(30)
                                        @title: 'workCenterName';
        machinesActivities : Association to many MachinesActivities
                                 on machinesActivities.to_workCenter = $self;
     
}

entity Attachments {
    key ID       : UUID;
        fileName : String;
        fileSize : String;
        imageUrl : String;
        mediaType : String;
        content  : LargeBinary;
}

