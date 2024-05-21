import ConfirmationBox from './ConfirmationBox';
import ShareProduct from './ShareProduct';
import DeleteProduct from './DeleteProduct';
import AddIngredients from './AddIngredients';
import EditIngredient from './EditIngredient';
import ImageCropper from './ImageCropper';
import ChatPopUp from './ChatPopUp';
import AddReplacementGroup from './AddReplacementGroup';
import EditProductFormulation from './EditProductFormulation';
import AddFeedbackModel from './AddFeedbackModel';
import AddFormulationStatus from './AddFormulationStatus'
import { SensoryForm } from '../Product/SensoryForm';
import AddBaseProductFormulation from './AddBaseProductFormulation';
import IngredientsConfirmation from './IngrediantsConfirmation';
import AddDualTriangleTrialFormulationLogModel from './AddDualTriangleTrialFormulationLogModel';
import { EditFormulationEditorModal } from '../../Pages/Product/bulkUpdateFormulations';
import AddProductFormulation from './AddProductFormulation';
import AddImages from './AddImages';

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
export const ADD_BASE_PRODUCT_FORMULATION = {
  title: 'Add Base Product Formulation',
  component: AddBaseProductFormulation,
  className: 'addReplacementGroup-container',
};
export const EDIT_PRODUCT_FORMULATION = {
  title: 'Edit Product Formulation',
  component: EditProductFormulation,
  className: 'addReplacementGroup-container',
};
export const EDIT_FORMULATION_DETAILS = {
  title: 'Edit Formualtion',
  component: EditFormulationEditorModal,
  className: 'addReplacementGroup-container'
}

export const ADD_PRODUCT_SENSORY_TRIAL = {
  title: 'Add product sensory trial',
  component: SensoryForm,
  className: '',
};

export const ADD_FEEDBACK = {
  component: AddFeedbackModel,
  title: 'Add Feedback',
  className: 'max500',
};
export const Formulation_Status = {
  component: AddFormulationStatus,
  title: 'Formulation Status',
  className: 'max500',
};

export const LINK_INGREDIENT = {
  component: IngredientsConfirmation,
  title: 'Confirmation Alert',
  className: 'max500',
};

export const ADD_DUAL_TRIANGLE_TRIAL_FORMULATION = {
  component: AddDualTriangleTrialFormulationLogModel,
  className: 'max720',
};

export const ADD_IMAGES_MODAL = {
  component: AddImages,
  title: 'Add Images',
  className: 'max720',
};