// console.log("Se ejecuta el Handler...")

const cds = require("@sap/cds");


module.exports = (async function () {
   //const {WorkCenters} = this.entities;
   const apiOrder = await cds.connect.to('ProductionOrderVersion2');
   const apiConfirmation = await cds.connect.to('ProductionOrderConfirmation');
/* 
   this.on('READ', 'WorkCenters', req => {
      console.log('Leyendo ruta api Orders')
      return WorkCenters.run(req.query)
   }) */
   this.on('READ', 'Orders', async req => {
      console.log('Leyendo ruta api Orders')
      return apiOrder.run(req.query)
   })

   this.on('READ', 'Operations', async req => {
      console.log('Leyendo ruta api Orders')
      return apiOrder.run(req.query)
   })

   this.on('READ', 'OrderConfirmation', async req => {
      console.log('Leyendo ruta api OrderConfirmation')
      return apiConfirmation.run(req.query)
   })

})



// class Main extends cds.ApplicationService {
//     async init() {
//         const { Employees } = this.entities('indusmetal.ns.plantControl')

//         this.on('createEmployee', async, req => {
//             const { employeeID, firstName, lastName } = req.data

//             const newEmployee = await UPSERT.into(Employees).entries({
//                 employeeID,
//                 firstName,
//                 lastName
//             })
//             return `El empleado ${newEmployee} ha sido creado`;
//         })
//         return super.init();
//     }
// }

// module.exports = Main;
/* 
module.exports = (async function () {

   const apiOrders = await cds.connect.to('ProductionOrderVersion2');
   const apiConfirmation = await cds.connect.to('ProductionOrderConfirmation')
   const { Centers_OrdersView } = this.entities('plantControlUserSrv')

 this.on('READ', 'Centers_Orders', (req) => {
      console.log('Passing to request a local Entity')
      return Centers_OrdersView.run(req.query)
   }); 

   this.on('READ', 'Orders', (req) => {
      console.log('Passing to request a local Entity')
      return Centers_OrdersView.run(req.query)
   })
   this.on('READ', 'Operations', (req) => {
      console.log('Passing to request a local Entity')
      return Centers_OrdersView.run(req.query)
   })

   this.on('READ', 'Orders', (req) => {
      console.log('Passing to request a remote service')
      return apiOrders.run(req.query)
   })
   this.on('READ', 'Operations', (req) => {
      console.log('Passing to request a remote service')
      return apiOrders.run(req.query)
   })
   this.on('READ', 'OrderConfirmation', (req) => {
      console.log('Passing to request a remote service')
      return apiConfirmation.run(req.query)
   })
   this.on("ActionConfirmOrder", async (req) => {
      const { OrderID, OrderPlannedTotalQty } = req.data;

      // Usa UPSERT para crear o actualizar
      await UPSERT.into(OrderConfirmation).entries({
         OrderID,
         OrderPlannedTotalQty,
      });

      return `Confirmación registrada para la orden ${OrderID}`;
   });
   this.on("ActionSincTables", async (req) => {
      const { mode } = req.data;

      console.log("Ejecutando Sincronizacion");
      return await apiConfirmation.tx(req).send({
         query: req.query,
      })
   });
})
 */