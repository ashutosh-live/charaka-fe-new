import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { LoaderButtonIcon, MessageAlertDiv, S3UserImage } from "../../helper";
import * as Images from '../../assets/images';
import { openDialog, pushAlertMessage, updateDetail } from "../../slices";
import { validatePhone } from "../../utils";
import { CROP_IMAGE } from "../../components/DialogComponents";
import _ from 'lodash';
import PhoneInput,{parsePhoneNumber,isValidPhoneNumber} from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import {E164Number} from 'libphonenumber-js/core';

interface EditProfileStateInterface {
    firstName: string;
    firstNameError: string;
    lastName: string;
    lastNameError: string;
    email: string;
    phone: string;
    phoneError: string;
    address: string;
    addressError: string;
    imageChanged: boolean;
    loading: boolean;
    avatar: null | File | string;
}

export const EditProfile = () => {
    const dispatch = useAppDispatch();

    const user = useAppSelector((state) => state.auth.userDetails);

    const [state, setState] = useState<EditProfileStateInterface>({
        firstName: (user?.firstName ?? ""),
        lastName: (user?.lastName ?? ""),
        email: (user?.email ?? ""),
        address: (user?.address ?? ""),
        phone: ((user?.country_code ? `+${user.country_code}` : "" ) + user?.phone ?? ""),
        avatar: user?.avatar ?? null,
        firstNameError: "",
        lastNameError: "",
        addressError: "",
        phoneError: "",
        loading: false,
        imageChanged: false,
    })

    console.log(user?.phone ?? "", "phone")

    const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = event.target;
        if (files && files[0]) {
            let fixSizeExceeded = files[0].size > 20 * 1024000;
            if (fixSizeExceeded) {
                dispatch(pushAlertMessage({message: "imageUpload.exceedSizeLimit20mb", type: "error"}));
                return;
            }
            openCropper(files[0]);
        }
        event.target.files = null;
    }

    const openCropper = (file: File) => {
        dispatch(openDialog({
            config: CROP_IMAGE,
            options: {
                image: file,
                aspectRatio: 1,
                enableZoom: true,
                submit: setAvatarImage,
            }
        }));
    }

    const setAvatarImage = (file: File) =>{
        setState(prevState => ({...prevState, avatar: file, imageChanged: true}));
    }


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, pattern } = e.target;
        if(!pattern || new RegExp(pattern).test(value)){
            setState(prevState => ({...prevState, [name]: value}))
        }
    }
    const handlePhoneChange = (phone: E164Number)=>{ 
        if(phone){
            setState(prevState => ({...prevState, phone: phone}))
            }
        else{
            setState(prevState => ({...prevState, phone: ""}))
        }
    }
    const validatePhoneNumber = ()=>{
        if(state.phone.length>0){
            if(isValidPhoneNumber(state.phone)){
                setState(prevState => ({...prevState, phoneError: ""}));
                return true
            }else{
                setState(prevState => ({...prevState, phoneError: "phone.validationError"}));
                return false
            }
        }else{
            setState(prevState => ({...prevState, phoneError: ""}));
            return true
        }
    }

    const checkValidation = (e: React.FocusEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        if (value.length === 0) {
            setState(prevState => ({...prevState, [`${name}Error`]: `${name}.required`}));
        }
        if(name === "address" && !(value.length >= 5 && value.length < 220) ){
            setState(prevState => ({...prevState, [`${name}Error`]: `${name}.validationError`}));
        }
        if(name === "phone" && (!validatePhone(value) || !(value.length > 5 && value.length < 12))){
            setState(prevState => ({...prevState, [`${name}Error`]: `${name}.validationError`}));
        }
    }

    const resetErrorMessage = (e: React.FocusEvent<HTMLInputElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}Error`]: ""}))
    }

    const validate = () => {
        let error = false;
        let { firstName, lastName, address, phone} = state;

        if (firstName.length === 0) {
            setState(prevState => ({...prevState, firstNameError: `firstName.invalid`}))
            error = true;
        }
        if (lastName.length === 0) {
            setState(prevState => ({...prevState, lastNameError: `lastName.invalid`}))
            error = true;
        }
        if(!(address.length >= 5 && address.length <= 250)){
            setState(prevState => ({...prevState, addressError: `address.validationError`}));
            error = true;
        }

        if(phone.length < 0 && (!validatePhoneNumber())){
            setState(prevState => ({...prevState, phoneError: `phone.validationError`}));
            error = true;
        }

        return !error;
    }

    const checkRecordChange = () =>{
        if(state.firstName != (user?.firstName ?? "")){
            return true;
        }
        if(state.lastName != (user?.lastName ?? "")){
            return true;
        }
        if(state.address != (user?.address ?? "")){
            return true;
        }
        if(state.phone != (user?.phone ?? "")){
            return true;
        }
        return false;
    }

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        const { imageChanged } = state;
        if (validate()) {
            if (checkRecordChange() || imageChanged) {
                let params = new FormData();
                const {firstName, lastName, address, phone, imageChanged, avatar} = state;
                if (imageChanged && avatar != null) {
                    params.append('avatar', avatar)
                }
                params.append('firstName', firstName.trim());
                params.append('lastName', lastName.trim());

                if(phone && phone.length > 0){
                    const phoneNumber = parsePhoneNumber(phone)
                    params.append('country_code', (phoneNumber && phoneNumber.countryCallingCode) ?? "");
                    params.append('phone', (phoneNumber && phoneNumber.nationalNumber) ?? "");
                } else {
                    params.append('phone', "");
                    params.append('country_code', "");
                }

                params.append('address', address.trim());
                await setState(prevState => ({...prevState, loading: true}));
                await dispatch(updateDetail(params, (status, response) => {
                    if(!status){
                        response.errors && _.map(response.errors, (error)=>{
                            setState(prevState=> ({...prevState, [`${error.param}Error`]: error.msg}));
                        });
                    } else {
                        setState(prevState => ({...prevState, imageChanged: false}));
                    }
                }))
                await setState(prevState => ({...prevState, loading: false}));
            }
        }
    }

    return (
        <>
            <section className="main-section profilePage">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>My Profile</h2>
                        </div>


                        <div className="row">
                            <div className="col-sm-3 uploadImage">
                                <div className="uploadImageInner">
                                    <img src={Images.UserAvatarSvg}/>
                                    {
                                        state.avatar ?
                                            <>
                                                {
                                                    (typeof (state.avatar) === "string") ?
                                                        <>
                                                            <S3UserImage user={user} className="img-fluid"/>
                                                        </>
                                                        :
                                                        <>
                                                            <img src={URL.createObjectURL(state.avatar)}
                                                                 className="img-fluid"/>
                                                        </>
                                                }
                                            </>
                                            :
                                            <>
                                            </>
                                    }
                                </div>

                                <input className="form-control"
                                       type="file"
                                       value=""
                                       accept={"image/png, image/jpg, image/jpeg, image/tif"}
                                       onChange={uploadImage}
                                       id="formFile"/>
                                <label className="uploadBtn uploadPhotoBtn" htmlFor="formFile">Upload Profile Photo
                                    <img src={Images.UploadLightSvg}/>
                                </label>
                            </div>

                            <div className="col-sm-9 form-section-outer">
                                <form className="row">
                                    <div className="col-sm-6">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                First Name
                                                <b className="text-danger m-lg-1">*</b>
                                            </label>
                                            <input type="text"
                                                   className={`form-control ${state.firstNameError ? "error" : ""}`}
                                                   name="firstName"
                                                   placeholder="Enter First Name"
                                                   pattern={'^[a-zA-Z ]{0,20}$'}
                                                   value={state.firstName}
                                                   onFocus={resetErrorMessage}
                                                   onBlur={checkValidation}
                                                   maxLength={20}
                                                   onChange={handleChange}
                                                   disabled={state.loading}/>
                                            <MessageAlertDiv message={state.firstNameError} type={"error"}/>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                Last Name
                                                <b className="text-danger m-lg-1">*</b>
                                            </label>
                                            <input type="text"
                                                   className={`form-control ${state.lastNameError ? "error" : ""}`}
                                                   name="lastName"
                                                   placeholder="Enter Last Name"
                                                   value={state.lastName}
                                                   maxLength={20}
                                                   pattern={'^[a-zA-Z ]{0,20}$'}
                                                   onFocus={resetErrorMessage}
                                                   onBlur={checkValidation}
                                                   onChange={handleChange}
                                                   disabled={state.loading}/>
                                            <MessageAlertDiv message={state.lastNameError} type={"error"}/>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                Email Address
                                            </label>
                                            <input type="email"
                                                   className={`form-control disabled`}
                                                   name="email"
                                                   placeholder="Enter Phone Number"
                                                   value={state.email}
                                                   disabled={true}/>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                Phone Number
                                            </label>
                                            {/* <input type="text"
                                                   className={`form-control ${state.phoneError ? "error" : ""}`}
                                                   name="phone"
                                                   placeholder="Enter Phone Number"
                                                   value={state.phone}
                                                   pattern={'^[0-9]{0,13}$'}
                                                   onChange={handleChange}
                                                   maxLength={13}
                                                   onFocus={resetErrorMessage}
                                                   disabled={state.loading}/> */}

                                             <PhoneInput
                                              international
                                              name="phone"
                                              className={`form-control ${state.phoneError ? "error" : ""}`}                                           
                                              placeholder="Enter Phone Number"
                                              value={state.phone}                                                                                   
                                              disabled={state.loading}
                                              defaultCountry="IN"
                                              onChange={handlePhoneChange}
                                              onBlur={validatePhoneNumber}  
                                              maxLength={18}                                         
                                              />

                                            <MessageAlertDiv message={state.phoneError} type={"error"}/>
                                        </div>
                                    </div>
                                    <div className="col-sm-12">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                Address
                                                <b className="text-danger m-lg-1">*</b>
                                            </label>
                                            <input type="text"
                                                   name="address"
                                                   className={`form-control ${state.addressError ? "error" : ""}`}
                                                   placeholder="Enter Address"
                                                   value={state.address}
                                                   onFocus={resetErrorMessage}
                                                   onBlur={checkValidation}
                                                   onChange={handleChange}
                                                   maxLength={250}
                                                   disabled={state.loading}/>
                                            <MessageAlertDiv message={state.addressError} type={"error"}/>
                                        </div>
                                    </div>


                                    <div
                                        className="col-sm-12 mt-5 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                        <button className="btn-primary "
                                                onClick={handleSubmit}
                                                disabled={state.loading}>
                                            Save
                                            <LoaderButtonIcon loading={state.loading}/>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};
