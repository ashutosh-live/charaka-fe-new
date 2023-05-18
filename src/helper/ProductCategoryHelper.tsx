import { ProductCategoryInterface } from '../slices';
import _ from 'lodash';
import { Camelize } from './Common';
import { FoodCategoryInterface } from '../slices/foodCategory';
import {ProductSensoryKpiLisitng} from '../slices/productKpis'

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