const errors = {
    'email.required': 'Email is required.',
    'email.invalid': 'Email is invalid.',
    'password.required': 'Password is required.',
    'currentPassword.required': 'Current Password is required.',
    'newPassword.required': 'New Password is required.',
    'newPassword.not_same': 'Current And New Password Should Not Be Same.',
    'newPassword.validation_failed': 'New Password must be at least 6 characters in length, one lowercase/uppercase letter, one digit and a special character(@$.!%*#?&).',
    'confirmPassword.required': 'Confirm Password is required.',
    'confirmPassword.not_matched': 'Confirm Password do not match.',
    'otp.required': 'OTP is required.',
    'firstName.required': 'First name is required.',
    'lastName.required': 'Last name is required.',
    'address.validationError': "Address length should be more than 5 character and less than 220 character",
    'phone.required': "Phone number is required.",
    'phone.validationError': "Phone number should be numeric and length should be 5 to 12 digit.",
    'otp.expired': 'Otp has been expired.',
    'product.created': 'Product created successfully.',
    'product.updated': 'Product data updated successfully.',
    'product.deleted': 'Product deleted successfully.',
    'productName.required': 'Product name is required.',
    'productCategory.required': 'Product Category is required.',
    'productDescription.required': 'Product Description is required.',
    'imageFiles.required': 'Images are required.',
    'ingredient.required': 'Ingredient is required.',
    'ingredient.deleted': 'Ingredient deleted successfully.',
    'ingredient.updated': 'Ingredient updated successfully.',
    'ingredient.listed': 'Ingredients display successfully.',
    'ingredient.added': 'Ingredients added successfully.',
    'ingredient.alreadyIncluded': "Ingredient already exist in list.",
    'manualIngredient.required': 'Manual Ingredient is required.',
    'manualIngredientTags.required': 'Manual ingredient tag is required.',
    'manualIngredientTags.same': 'Please update ingredient tag.',
    'imageUpload.limit10': 'You cannot upload more than 10 images',
    'imageUpload.exceedSizeLimit': 'Image exceed size limit',
    'imageUpload.exceedSizeLimit20mb': 'Image exceed size limit of 20MB',
    'uploadFile.limit.files10.size20mb': 'Up to 10 files are allowed to be uploaded with a maximum size of 20 MB per file',
    'tags.splitInfo': `You can create tags by pressing ' , ' or 'ENTER' key`,
    'tag.required': `Tags are required`,
    'tag.alreadyExist': `Tag already Exist`,
    'tag.exist.autoRemove': `Tag removed because it is already exist`,
    'tag.exist.previousList': `Tag already added in previous list`,
    'emailTag.selfEmail': `You cannot share product with yourself`,
    'change.uploadImage': `Please update Image.`,
};

export const convertError = (value: string) => {
    if (errors.hasOwnProperty(value)) {
        // tslint:disable-next-line:no-any
        return (errors as any)[value];
    }
    return value;
};