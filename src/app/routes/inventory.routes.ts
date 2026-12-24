import { Routes } from '@angular/router';
import { INVENTORY_LAYOUT_CONFIG } from '../shared/GlobalLayout/ConfigFiles/inventory-layout.config';
import { inventoryReportsRoutes } from './inventory-reports.routes';
import { authGuard, tenantRoleGuard } from '../auth/Guards/auth.guard';

export const inventoryRoutes: Routes = [
  {
    path: 'Inventory',
    canActivateChild: [authGuard, tenantRoleGuard],
    data: { layoutConfig: INVENTORY_LAYOUT_CONFIG },
    loadComponent: () =>
      import('../shared/GlobalLayout/Component/globallayout.component').then(
        (m) => m.GloballayoutComponent,
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../features/InventoryModule/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'productlist',
        loadComponent: () =>
          import('../features/InventoryModule/ProductTab/products/products.component').then(
            (m) => m.ProductsComponent,
          ),
      },
      {
        path: 'addproduct',
        loadComponent: () =>
          import('../features/InventoryModule/ProductTab/add-product/add-product.component').then(
            (m) => m.AddProductComponent,
          ),
      },
      {
        path: 'editproduct/:id',
        loadComponent: () =>
          import('../features/InventoryModule/ProductTab/add-product/add-product.component').then(
            (m) => m.AddProductComponent,
          ),
      },
      {
        path: 'supplierlist',
        loadComponent: () =>
          import('../features/InventoryModule/SupplierTab/suppliers/suppliers.component').then(
            (m) => m.SuppliersComponent,
          ),
      },
      {
        path: 'addsupplier',
        loadComponent: () =>
          import(
            '../features/InventoryModule/SupplierTab/add-supplier/add-supplier.component'
          ).then((m) => m.AddSupplierComponent),
      },
      {
        path: 'editsupplier/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/SupplierTab/add-supplier/add-supplier.component'
          ).then((m) => m.AddSupplierComponent),
      },
      {
        path: 'departmentslist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/Department/DepartmentList/department-list.component'
          ).then((m) => m.DepartmentListComponent),
      },
      {
        path: 'adddepartment',
        loadComponent: () =>
          import(
            '../features/InventoryModule/Department/AddUpdateDepartment/add-update-department.component'
          ).then((m) => m.AddUpdateDepartmentComponent),
      },
      {
        path: 'editdepartment/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/Department/AddUpdateDepartment/add-update-department.component'
          ).then((m) => m.AddUpdateDepartmentComponent),
      },
      {
        path: 'productcategorieslist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductCategories/ProductCategoriesList/product-categories-list.component'
          ).then((m) => m.ProductCategoriesListComponent),
      },
      {
        path: 'productcategoriestree',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductCategories/ProductCategoriesTree/product-categories-tree.component'
          ).then((m) => m.ProductCategoriesTreeComponent),
      },
      {
        path: 'addproductcategory',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductCategories/ProductCategories/product-categories.component'
          ).then((m) => m.ProductCategoriesComponent),
      },
      {
        path: 'editproductcategory/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductCategories/ProductCategories/product-categories.component'
          ).then((m) => m.ProductCategoriesComponent),
      },
      {
        path: 'warehouselist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/WareHouse/warehous-list/warehous-list.component'
          ).then((m) => m.WarehousListComponent),
      },
      {
        path: 'addwarehouse',
        loadComponent: () =>
          import(
            '../features/InventoryModule/WareHouse/WareHouseAddUpdate/warehouse.component'
          ).then((m) => m.WarehouseComponent),
      },
      {
        path: 'editwarehouse/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/WareHouse/WareHouseAddUpdate/warehouse.component'
          ).then((m) => m.WarehouseComponent),
      },
      {
        path: 'brandslist',
        loadComponent: () =>
          import('../features/InventoryModule/Brands/BrandsList/brands-list.component').then(
            (m) => m.BrandsListComponent,
          ),
      },
      {
        path: 'addbrand',
        loadComponent: () =>
          import(
            '../features/InventoryModule/Brands/BrandAddUpdate/brand-add-update.component'
          ).then((m) => m.BrandAddUpdateComponent),
      },
      {
        path: 'editbrand/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/Brands/BrandAddUpdate/brand-add-update.component'
          ).then((m) => m.BrandAddUpdateComponent),
      },
      {
        path: 'productattributelist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductAttributeValue/ProductAttributeValueList/product-attribute-value-list.component'
          ).then((m) => m.ProductAttributeValueListComponent),
      },
      {
        path: 'addproductattribute',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductAttributeValue/ProductAttributeValueAddUpdate/product-attribute-value.component'
          ).then((m) => m.ProductAttributeValueComponent),
      },
      {
        path: 'editproductattribute/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/ProductAttributeValue/ProductAttributeValueAddUpdate/product-attribute-value.component'
          ).then((m) => m.ProductAttributeValueComponent),
      },
      // Purchase Requisition Routes
      {
        path: 'purchaserequisitionlist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseRequisition/PurchaseRequisitionList/purchase-requisition-list.component'
          ).then((m) => m.PurchaseRequisitionListComponent),
      },
      {
        path: 'addpurchaserequisition',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseRequisition/PurchaseRequisitionAdd/purchase-requisition.component'
          ).then((m) => m.PurchaseRequisitionComponent),
      },
      {
        path: 'editpurchaserequisition/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseRequisition/PurchaseRequisitionAdd/purchase-requisition.component'
          ).then((m) => m.PurchaseRequisitionComponent),
      },
      // Purchase Order Routes
      {
        path: 'purchaseorderlist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseOrder/PurchaseOrderList/purchase-order-list.component'
          ).then((m) => m.PurchaseOrderListComponent),
      },
      {
        path: 'addpurchaseorder',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseOrder/PurchaseOrderAdd/purchase-order.component'
          ).then((m) => m.PurchaseOrderComponent),
      },
      {
        path: 'editpurchaseorder/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseOrder/PurchaseOrderAdd/purchase-order.component'
          ).then((m) => m.PurchaseOrderComponent),
      },
      // Gate Entry Routes
      {
        path: 'gateentrylist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/GateEntry/GateEntryList/gate-entry-list.component'
          ).then((m) => m.GateEntryListComponent),
      },
      {
        path: 'addgateentry',
        loadComponent: () =>
          import(
            '../features/InventoryModule/GateEntry/GateEntryAddUpdate/gate-entry-add-update.component'
          ).then((m) => m.GateEntryAddUpdateComponent),
      },
      {
        path: 'editgateentry/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/GateEntry/GateEntryAddUpdate/gate-entry-add-update.component'
          ).then((m) => m.GateEntryAddUpdateComponent),
      },
      // GRN Routes
      {
        path: 'grnlist',
        loadComponent: () =>
          import('../features/InventoryModule/GRN/GRNList/grn-list.component').then(
            (m) => m.GrnListComponent,
          ),
      },
      {
        path: 'addgrn',
        loadComponent: () =>
          import('../features/InventoryModule/GRN/GRNAddUpdate/grn-add-update.component').then(
            (m) => m.GrnAddUpdateComponent,
          ),
      },
      {
        path: 'editgrn/:id',
        loadComponent: () =>
          import('../features/InventoryModule/GRN/GRNAddUpdate/grn-add-update.component').then(
            (m) => m.GrnAddUpdateComponent,
          ),
      },
      // Purchase Invoice
      {
        path: 'purchaseinvoicelist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseInvoice/PurchaseInvoiceList/purchase-invoice-list.component'
          ).then((m) => m.PurchaseInvoiceListComponent),
      },
      {
        path: 'addpurchaseinvoice',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseInvoice/PurchaseInvoiceAddUpdate/purchase-invoice-add-updae.component'
          ).then((m) => m.PurchaseInvoiceAddUpdaeComponent),
      },
      {
        path: 'editpurchaseinvoice/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseInvoice/PurchaseInvoiceAddUpdate/purchase-invoice-add-updae.component'
          ).then((m) => m.PurchaseInvoiceAddUpdaeComponent),
      },
      // Purchase Return
      {
        path: 'purchasereturnlist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseRetrun/PurchaseRetrunList/purchase-return-list.component'
          ).then((m) => m.PurchaseReturnListComponent),
      },
      {
        path: 'addpurchasereturn',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseRetrun/PurchaseReturnAddUpdate/purchase-return-add-update.component'
          ).then((m) => m.PurchaseReturnAddUpdateComponent),
      },
      {
        path: 'editpurchasereturn/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/PurchaseRetrun/PurchaseReturnAddUpdate/purchase-return-add-update.component'
          ).then((m) => m.PurchaseReturnAddUpdateComponent),
      },
      // Outward Gate Pass
      {
        path: 'ogplist',
        loadComponent: () =>
          import('../features/InventoryModule/OutwardGatePass/OGPList/ogplist.component').then(
            (m) => m.OGPListComponent,
          ),
      },
      {
        path: 'addogp',
        loadComponent: () =>
          import(
            '../features/InventoryModule/OutwardGatePass/OGPAddUpdate/ogpadd-update.component'
          ).then((m) => m.OGPAddUpdateComponent),
      },
      {
        path: 'editogp/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/OutwardGatePass/OGPAddUpdate/ogpadd-update.component'
          ).then((m) => m.OGPAddUpdateComponent),
      },
      // Stock Transfer
      {
        path: 'stocktransferlist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockTransfer/StockTransferList/stockt-transfer-list.component'
          ).then((m) => m.StocktTransferListComponent),
      },
      {
        path: 'addstocktransfer',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockTransfer/StockTransferAddUpdate/stockt-transfer-add-update.component'
          ).then((m) => m.StocktTransferAddUpdateComponent),
      },
      {
        path: 'editstocktransfer/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockTransfer/StockTransferAddUpdate/stockt-transfer-add-update.component'
          ).then((m) => m.StocktTransferAddUpdateComponent),
      },
      {
        path: 'recievestocktransfer/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockTransfer/StockTransferAddUpdate/stockt-transfer-add-update.component'
          ).then((m) => m.StocktTransferAddUpdateComponent),
      },
      // Stock Adjustment
      {
        path: 'stockadjustmentlist',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockAdjustment/StockAdjustmentList/stock-adjustment-list.component'
          ).then((m) => m.StockAdjustmentListComponent),
      },
      {
        path: 'addstockadjustment',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockAdjustment/StockAdjustmentAddUpdate/stock-adjustment-add-update.component'
          ).then((m) => m.StockAdjustmentAddUpdateComponent),
      },
      {
        path: 'editstockadjustment/:id',
        loadComponent: () =>
          import(
            '../features/InventoryModule/StockAdjustment/StockAdjustmentAddUpdate/stock-adjustment-add-update.component'
          ).then((m) => m.StockAdjustmentAddUpdateComponent),
      },
      ...inventoryReportsRoutes,
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
];
