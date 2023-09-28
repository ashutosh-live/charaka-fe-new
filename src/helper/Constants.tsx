export type TabMenuInterface = {
    ID: string;
    LABEL: string;
  }[];

  export const PRODUCT_TAB_MENU: TabMenuInterface = [
    {
      ID: 'product-ingredients',
      LABEL: 'Ingredients',
    },
    {
      ID: 'selected-replacements',
      LABEL: 'Selected Replacements',
    },
    {
      ID: 'replacement-groups',
      LABEL: 'Replacement Groups',
    },
    {
      ID: 'product-formulations',
      LABEL: 'All Formulations',
    },
    {
      ID: 'compared-formulations',
      LABEL: 'Compared Formulations',
    },
  ];

  export const PRODUCT_FORMULATION_TAB_MENU: TabMenuInterface = [
    {
      ID: 'formulation-ingredients',
      LABEL: 'Ingredients',
    },
    {
      ID: 'sensory-evaluations',
      LABEL: 'Sensory Evaluations',
    },
    {
      ID: 'update-formulation',
      LABEL: 'Update Formulation',
    },
    {
      ID: 'add-logs',
      LABEL: 'Add Logs',
    },
    {
      ID: 'activity-logs',
      LABEL: 'Activity Logs',
    },
  ];