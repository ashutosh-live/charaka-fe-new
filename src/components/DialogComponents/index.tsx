import ConfirmationBox from "./ConfirmationBox";
import ShareProduct from "./ShareProduct";
import DeleteProduct from "./DeleteProduct";
import AddIngredients from "./AddIngredients";
import EditIngredient from "./EditIngredient";

export const ADD_INGREDIENTS = {
    component: AddIngredients,
    title: "Add Ingredients"
}

export const IDENTIFY_INGREDIENTS = {
    component: AddIngredients,
    title: "Identify Ingredients"
}

export const EDIT_INGREDIENT = {
    component: EditIngredient,
}

export const CONFIRMATION_BOX = {
    component: ConfirmationBox,
    title: "Confirmation Alert"
}

export const SHARE_PRODUCT = {
    component: ShareProduct,
}

export const DELETE_PRODUCT = {
    component: DeleteProduct,
    className: 'max380'
}



