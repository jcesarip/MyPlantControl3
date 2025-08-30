using {indusmetal.ns.plantControl as extendPlantControl} from '../db/indusmetal.plantcontrol';
using {plantControlUserSrv as extendOrdersSrv} from './indusmetal.plantcontrolusers';


extend extendPlantControl.Employees with {
    workerCenter : Association to many Centers_Orders
                       on workerCenter.to_employee = $self;
}

extend extendPlantControl.WorkCenters with {
    centerAssigments : Association to many Centers_Orders
                           on centerAssigments.to_center = $self;
}

extend extendPlantControl.Printers with {
    to_WcAssigments : Association to many Centers_Orders
                          on to_WcAssigments.to_printer = $self;
}


extend projection extendOrdersSrv.Orders with {
    workcenters : Association to many Centers_Orders
                      on workcenters.to_order = $self,

    }

extend projection extendOrdersSrv.Operations with {
    workcenters : Association to many Centers_Orders
                      on workcenters.to_operation = $self,

    }

// @cds.persistence.skip
@cds.redirection.target: true
entity Centers_Orders @cds.autoexpose {
    key ID           : UUID not null;
        to_center    : Association to extendPlantControl.WorkCenters;
        to_employee  : Association to extendPlantControl.Employees;
        to_printer   : Association to extendPlantControl.Printers;
        to_order     : Association to extendOrdersSrv.Orders;
        to_operation : Association to extendOrdersSrv.Operations;
       
}

@cds.persistence.skip
@cds.redirection.target: true
extend service plantControlUserSrv with {
    entity WorkCenters_ProductionOrdersView as
    select from Centers_Orders 
}
