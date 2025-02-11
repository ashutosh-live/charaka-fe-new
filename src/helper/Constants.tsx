export type TabMenuInterface = {
    ID: string;
    LABEL: string;
  }[];

  export const PRODUCT_TAB_MENU: TabMenuInterface = [
    {
      ID: 'project-report',
      LABEL: 'Project Report',
    },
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

  export const sensoryKpiOptions = [
    { value: 1, label: 1 },
    { value: 2, label: 2},
    { value: 3, label: 3},
    { value: 4, label: 4 },
    { value: 5, label: 5 },
    { value: 6, label: 6 },
    { value: 7, label: 7 },
    { value: 8, label: 8 },
    { value: 9, label: 9},
  ];
  export const PLANT_FORM_EXCLUDE_IDS = [18]; //Generic Form