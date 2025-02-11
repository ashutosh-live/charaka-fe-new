import { ProductCategoryInterface, ProductInterface } from '../slices';
import _ from 'lodash';
import { Camelize } from './Common';
import { FoodCategoryInterface,FormListInterface } from '../slices/foodCategory';
import {ProductSensoryKpiLisitng} from '../slices/productKpis'
import { PLANT_FORM_EXCLUDE_IDS } from './Constants';

export function GetCategoryName(
  categoryId: number,
  productCategories: ProductCategoryInterface[]
) {
  let name = '';
  for (let i = 0; i < productCategories.length; i++) {
    if (productCategories[i].id === categoryId) {
      name = productCategories[i].name;
      break;
    }
  }
  return Camelize(name);
}

export const GetCategoryOption = (
  productCategories: ProductCategoryInterface[]
) => {
  if (productCategories) {
    return _.map(productCategories, (category) => ({
      label: Camelize(category.name),
      value: category.id,
    }));
  }
  return [];
};
export const GetFoodCategoryOption = (
  foodCategories: FoodCategoryInterface[]
) => {
  if (foodCategories) {
    return _.map(foodCategories, (category) => ({
      label: Camelize(category.name),
      value: category.id,
    }));
  }
  return [];
};

export const GetFormListOption = (
  formList: FormListInterface[]
) => {
  if (formList) {
    const filterdData = formList.filter( (Obj) => !PLANT_FORM_EXCLUDE_IDS.includes(Obj.value));
    
    return filterdData;
  }
  return [];
};
export const GetKpiListing = (
  sensoryKpiLists:ProductSensoryKpiLisitng[]
) => {
  if (sensoryKpiLists) {
    return _.map(sensoryKpiLists, (category) => ({
      label: Camelize(category.sensory_evaluation_kpi),
      value: category.id,
    }));
  }
  return [];
};

export const GetProductsOption = (
  products: ProductInterface[]
) => {
  if (products) {
    return _.map(products, (product) => ({
      label: Camelize(product.product_name),
      value: product.id,
    }));
  }
  return [];
};

interface FormulationOption {
  label: string;
  value: string;
  productId: string;
}

export const GetProductFormulationsOption = (
  productFormulations: any[]
): FormulationOption[] => {
  if (productFormulations) {
    return _.flatMap(productFormulations, ({ productId, formulations }) =>
      _.map(formulations, ({ formulationName, formulationId }) => ({
        label: Camelize(formulationName),
        value: formulationId,
        productId: productId,
      }))
    );
  }
  return [];
};