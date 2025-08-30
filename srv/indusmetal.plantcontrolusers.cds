using {indusmetal.ns.plantControl as myPlantCtrlUserSrv} from '../db/indusmetal.plantcontrol.cds';
using {ProductionOrderVersion2 as externalSrv} from './external/ProductionOrderVersion2';
using {ProductionOrderConfirmation as externalOrderConfirmation} from './external/ProductionOrderConfirmation';

@cds.query.limit.default: 20
@cds.query.limit.max    : 100
service plantControlUserSrv {

  entity Employees            as projection on myPlantCtrlUserSrv.Employees;
  entity WorkCenters          as projection on myPlantCtrlUserSrv.WorkCenters;
  entity MachinesActivities   as projection on myPlantCtrlUserSrv.MachinesActivities;
  entity Printers             as projection on myPlantCtrlUserSrv.Printers;
  entity MachinesActivityLogs as projection on myPlantCtrlUserSrv.MachinesActivityLogs;
  entity MaintenanceNotices   as projection on myPlantCtrlUserSrv.MaintenanceNotices;

  action sendMaintenanceMail(avisoID: UUID,
                             machineName: String(30),
                             ShortTextFailure: String(30),
                             longTextFailure: String(80)) returns String;


  entity Attachments          as projection on myPlantCtrlUserSrv.Attachments;
}

extend projection plantControlUserSrv.Employees with {
  firstName || ' ' || lastName as fullname : String(40)
}

extend service plantControlUserSrv with {
  entity Orders            as
    projection on externalSrv.A_ProductionOrder_2 {
      key ManufacturingOrder            as ManufacturingOrder,
          ManufacturingOrderType        as ManufacturingOrderType,
          Material                      as Material,
          OrderIsReleased               as OrderIsReleased,
          OrderIsScheduled              as OrderIsScheduled,
          OrderLongText                 as OrderLongText,
          StorageLocation               as StorageLocation,
          Plant                         as Plant,
          TotalQuantity                 as TotalQuantity,
          OrderInternalBillOfOperations as OrderInternalBillOfOperations,
          ProductionPlant               as ProductionPlant,
          CustomerName                  as CustomerName,
    }
    order by
      ManufacturingOrder asc;


  entity Operations        as
    projection on externalSrv.A_ProductionOrderOperation_2 {
      key OrderInternalBillOfOperations as OrderInternalBillOfOperations,
          ProductionPlant               as ProductionPlant,
          ManufacturingOrderOperation   as ManufacturingOrderOperation,
          ManufacturingOrderSequence    as ManufacturingOrderSequence,
          MfgOrderSequenceText          as MfgOrderSequenceText,
          OpPlannedTotalQuantity        as OpPlannedTotalQuantity,
          MfgOrderOperationText         as MfgOrderOperationText,
          OpErlstSchedldExecStrtDte     as OpErlstSchedldExecStrtDte,
          OpErlstSchedldExecStrtTme     as OpErlstSchedldExecStrtTme,
          OperationIsReleased           as OperationIsReleased,
    };


  entity Components2       as projection on externalSrv.A_ProductionOrderComponent_2;
  entity OrderConfirmation as projection on externalOrderConfirmation.ProdnOrdConf2;

  action confirmProduction(OrderID: String(12),
                           OrderItem: String(4),
                           Material: String(40),
                           Plant: String(4))              returns String;


}
