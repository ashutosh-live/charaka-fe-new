import ConfirmationBox from './ConfirmationBox';
import ShareProduct from './ShareProduct';
import DeleteProduct from './DeleteProduct';
import AddIngredients from './AddIngredients';
import EditIngredient from './EditIngredient';
import ImageCropper from './ImageCropper';
import ChatPopUp from './ChatPopUp';
import AddReplacementGroup from './AddReplacementGroup';
import AddProductFormulation from './AddProductFormulation';
import AddFeedbackModel from './AddFeedbackModel';
import AddTicketModel from './AddTicketModel'
import ViewSupportModel from './ViewSupportModel'

export const ADD_INGREDIENTS = {
  component: AddIngredients,
  title: 'Add Ingredients',
  className: 'max500',
};

export const IDENTIFY_INGREDIENTS = {
  component: AddIngredients,
  title: 'Identify Ingredients',
  className: 'max500',
};

export const EDIT_INGREDIENT = {
  component: EditIngredient,
  className: 'max500',
};

export const CONFIRMATION_BOX = {
  component: ConfirmationBox,
  title: 'Confirmation Alert',
  className: 'max500',
};

export const SHARE_PRODUCT = {
  component: ShareProduct,
  className: 'max500',
};

export const DELETE_PRODUCT = {
  component: DeleteProduct,
  className: 'max380',
};

export const CROP_IMAGE = {
  title: 'Crop Image',
  component: ImageCropper,
  className: 'max720',
};
export const CHAT_POP_UP = {
  title: 'Chat',
  component: ChatPopUp,
  className: 'chatBlock-container',
};
export const ADD_REPLACEMENT_GROUP = {
  title: 'Add Replacement Group',
  component: AddReplacementGroup,
  className: 'addReplacementGroup-container',
};
export const EDIT_REPLACEMENT_GROUP = {
  title: 'Edit Replacement Group',
  component: AddReplacementGroup,
  className: 'addReplacementGroup-container',
};

export const ADD_PRODUCT_FORMULATION = {
  title: 'Add Product Formulation',
  component: AddProductFormulation,
  className: 'addReplacementGroup-container',
};
export const EDIT_PRODUCT_FORMULATION = {
  title: 'Edit Product Formulation',
  component: AddProductFormulation,
  className: 'addReplacementGroup-container',
};

export const ADD_FEEDBACK = {
  component: AddFeedbackModel,
  title: 'Add Feedback',
  className: 'max500',
};

export const ADD_TICKET = {
  component: AddTicketModel,
  title: 'Add Ticket',
  className: 'max500',
};

export const VIEW_SUPPORT_MODEL = {
  component: ViewSupportModel,
  title: 'View Ticket',
  className: 'max500',
};