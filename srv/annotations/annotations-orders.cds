using {plantControlUserSrv as projectionAnnotations} from '../indusmetal.plantcontrolusers';


annotate projectionAnnotations.Orders with {
    ManufacturingOrder     @title: 'Manufacturing Order';
    ManufacturingOrderType @title: 'Order Type';
    Material               @title: 'Material';
    TotalQuantity          @title: 'Total Quantity';
    CustomerName           @title: 'Customer'
}

annotate projectionAnnotations.Orders with @(

    UI.HeaderInfo: {
        $Type         : 'UI.HeaderInfoType',
        TypeName      : 'Order',
        TypeNamePlural: 'Manufacturing Orders'
    },
//Esta anotacion crea las columnas que se muestran en la tabla.
    UI.LineItem  : [
        {
            $Type: 'UI.DataField',
            Value: ManufacturingOrder,
            //Los elementos marcados con esta anotacion se ajustan en pantallas pequenas.
            ![@UI.Importance] : #High,
            
        },
        {
            $Type: 'UI.DataField',
            Value: ManufacturingOrderType
        },
        {

            $Type: 'UI.DataField',
            Value: CustomerName,
          
        },
        {
            $Type: 'UI.DataField',
            Value: Material,
            ![@UI.Importance] :#High
        },
        {
            $Type: 'UI.DataField',
            Value: TotalQuantity
        }

    ]
    
)

