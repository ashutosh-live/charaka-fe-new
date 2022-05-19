import { ProductCategoryInterface } from "../slices";

export function GetCateoryName(categoryId: number, productCategories: ProductCategoryInterface[]){
    let name = "";
    for(let i = 0; i< productCategories.length; i++){
        if(productCategories[i].id === categoryId){
            name = productCategories[i].name;
            break;
        }
    }
    return name;
}