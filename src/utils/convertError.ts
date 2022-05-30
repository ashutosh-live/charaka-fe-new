const errors = {
    'email.required': 'Email is required.',
    'email.invalid': 'Email is invalid.',
    'password.required': 'Password is required.',
    'newPassword.required': 'New Password is required.',
    'newPassword.validation_failed': 'New Password must be at least 6 characters in length, one lowercase/uppercase letter, one digit and a special character(@$.!%*#?&).',
    'confirmPassword.required': 'Confirm Password is required.',
    'confirmPassword.not_matched': 'Confirm Password do not match.',
    'otp.required': 'OTP is required.',
    'otp.expired': 'Otp has been expired.',
    'product.deleted': 'Product deleted successfully.',
    'productName.required': 'Product name is required.',
    'productCategory.required': 'Product Category is required.',
    'productDescription.required': 'Product Description is required.',
    'imageFiles.required': 'Images are required.',
    'ingredient.deleted': 'Ingredient deleted successfully.'
};

export const convertError = (value: string) => {
    if (errors.hasOwnProperty(value)) {
        // tslint:disable-next-line:no-any
        return (errors as any)[value];
    }
    return value;
};