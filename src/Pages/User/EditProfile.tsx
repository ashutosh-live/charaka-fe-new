import React, {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAppDispatch, useAppSelector} from '../../hooks';
import {LoaderButtonIcon, MessageAlertDiv, S3UserImage} from "../../helper";
import * as Images from '../../assets/images';
import {pushAlertMessage, updateDetail} from "../../slices";

interface EditProfileStateInterface {
    firstName: string;
    firstNameError: string;
    lastName: string;
    lastNameError: string;
    email: string;
    phoneNumber: string;
    address: string;
    imageChanged: boolean;
    loading: boolean;
    avatar: null | File | string;
    recordChange: boolean;
}

export const EditProfile = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const user = useAppSelector((state) => state.auth.userDetails);

    const [state, setState] = useState<EditProfileStateInterface>({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        address: user.address,
        phone: user.phone,
        avatar: user.avatar,
        firstNameError: "",
        lastNameError: "",
        loading: false,
        imageChanged: false,
        recordChange: false
    })

    const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = event.target;
        if (files && files[0]) {
            let fixSizeExceeded = files[0].size > 20 * 1024000;
            if (fixSizeExceeded) {
                dispatch(pushAlertMessage({message: "imageUpload.exceedSizeLimit20mb", type: "error"}));
                return;
            }
            setState(prevState => ({...prevState, avatar: files[0], imageChanged: true}));
        }
        event.target.files = null;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value, recordChange: true}))
    }

    const checkValidation = (e: React.FocusEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        if (value.length === 0) {
            setState(prevState => ({...prevState, [`${name}Error`]: `${name}.required`}));
        }
    }

    const resetErrorMessage = (e: React.FocusEvent<HTMLInputElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}Error`]: ""}))
    }

    const validate = () => {
        let error = false;
        let {firstName, lastName} = state;

        if (firstName.length === 0) {
            setState(prevState => ({...prevState, [`${firstName}Error`]: `${firstName}.invalid`}))
            error = true;
        }
        if (lastName.length === 0) {
            setState(prevState => ({...prevState, [`${lastName}Error`]: `${lastName}.invalid`}))
            error = true;
        }
        return !error;
    }

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        const {recordChange, imageChanged} = state;
        if (recordChange || imageChanged) {
            if (validate()) {
                let params = new FormData();
                const {firstName, lastName, address, phone, imageChanged, avatar} = state;
                if (imageChanged) {
                    params.append('avatar', avatar)
                }
                params.append('firstName', firstName.trim());
                params.append('lastName', lastName.trim());
                params.append('phone', phone.trim());
                params.append('address', address.trim());
                await setState(prevState => ({...prevState, loading: true}));
                await dispatch(updateDetail(params, () => {
                    navigate(`/`);
                }))
                await setState(prevState => ({...prevState, loading: false}));
            }
        } else {
            navigate(`/`);
        }
    }

    return (
        <>
            <section className="main-section profilePage">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-4 flex-wrap heading">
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
                                       accept={"image/*"}
                                       onChange={uploadImage}
                                       id="formFile"/>
                                <label className="uploadBtn" htmlFor="formFile">Upload Product Photo
                                    <img src={Images.UploadLightSvg}/>
                                </label>
                            </div>

                            <div className="col-sm-9 form-section-outer">
                                <form className="row">
                                    <div className="col-sm-6">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                First Name
                                            </label>
                                            <input type="text"
                                                   className={`form-control ${state.firstNameError ? "error" : ""}`}
                                                   name="firstName"
                                                   placeholder="Enter First Name"
                                                   value={state.firstName}
                                                   onFocus={resetErrorMessage}
                                                   onBlur={checkValidation}
                                                   onChange={handleChange}
                                                   disabled={state.loading}/>
                                            <MessageAlertDiv message={state.firstNameError} type={"error"}/>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                Last Name
                                            </label>
                                            <input type="text"
                                                   className={`form-control ${state.lastNameError ? "error" : ""}`}
                                                   name="lastName"
                                                   placeholder="Enter Last Name"
                                                   value={state.lastName}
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
                                                Email address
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
                                            <input type="text"
                                                   className={`form-control`}
                                                   name="phone"
                                                   placeholder="Enter Phone Number"
                                                   value={state.phone}
                                                   onChange={handleChange}
                                                   disabled={state.loading}/>
                                        </div>
                                    </div>
                                    <div className="col-sm-12">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label">
                                                Address
                                            </label>
                                            <input type="text"
                                                   name="address"
                                                   className={`form-control`}
                                                   placeholder="Enter  Address"
                                                   value={state.address}
                                                   onChange={handleChange}
                                                   disabled={state.loading}/>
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

