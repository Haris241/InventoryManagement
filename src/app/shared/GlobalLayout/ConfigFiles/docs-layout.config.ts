import { ModuleLayoutConfig } from './nav-config.model';

export const BLOGS_LAYOUT_CONFIG: ModuleLayoutConfig = {
    moduleLabel: 'BLOGS',

    menuGroups: [
        {
            key: 'gettingStarted',
            icon: 'rocket_launch',
            label: 'Getting Started',
            directRoute: '/Docs/gettingStarted'
        },

        {
            key: 'COA',
            icon: 'account_balance',
            label: 'Chart Of Account',
            children: [
                {
                    label: 'What is Chart of Account?',
                    route: '/Docs/coa'
                },
                {
                    label: 'How to Import COA?',
                    route: '/Docs/importCOA'
                }
            ]
        },
        {
            key: 'products',
            icon: 'category',
            label: 'Products',
            children: [
                {
                    label: 'Product Categories',
                    route: '/Docs/productcategoriesGuide'
                },
                {
                    label: 'Product Guide',
                    route: '/Docs/productGuide'
                }
            ]
        },

        {
            key: 'vouchersGuide',
            icon: 'receipt_long',
            label: 'Vouchers Guide',
            directRoute: '/Docs/vouchersGuide'
        },

        {
            key: 'fiscalyearGuide',
            icon: 'date_range',
            label: 'Fiscal Year Guide',
            directRoute: '/Docs/fiscalyearGuide'
        },
        {
            key: 'workflowGuides',
            icon: 'account_tree',
            label: 'Workflow Guides',
            children: [
                { label: 'Inventory Workflow', route: '/Docs/InventoryWorkFlowDocs' },
                { label: 'Sales Workflow', route: '/Docs/SalesWorkFlowDocs' }
            ]
        }
    ]
};
