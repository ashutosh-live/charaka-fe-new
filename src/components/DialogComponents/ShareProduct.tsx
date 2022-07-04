import React, { useEffect, useState } from "react";
import * as Images from "../../assets/images";
import { LoaderButtonIcon, MessageAlertDiv, EmailTagInput } from "../../helper";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {getEmailsListProductAlreadyShared, ProductAlreadySharedWithEmails, UserDetailsInterface} from "../../slices";
import AlreadySharedProductList from "../Product/AlreadySharedProductList";

type Props = {
    submit: (tags: string[], callback: (response: any) => void) => void;
    close: () => void;
    title: string;
    confirmationText: string;
    productId: string | number;
    handleRevokeCancel: () => void;
}

const ShareProduct = (props: Props) => {
    const dispatch = useAppDispatch();
    const { submit, close, productId, handleRevokeCancel } = props;
    const [ existingEmails, setExistingEmails ] = useState<string[]>([]);
    const [ sharedUserData, setSharedUserData] = useState<UserDetailsInterface[]>([]);
    const [tags, setTags] = useState<string[]>([]);
    const [notExistedEmails, setNotExisted] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    const { userDetails } = useAppSelector((state) => state.auth);
    const { emailsProductAlreadySharedWith } = useAppSelector((state) => state.product);

    const changeEvent = (tags: string[]) => {
        setTags(tags);
    }
    const submitEvent = async () => {
        setLoading(true);
        await submit(tags, (response: any) => {
            if (response.data.EmailNotExisted.length > 0 || response.data.EmailAlreadySharedWith.length > 0) {
                dispatch(getEmailsListProductAlreadyShared(productId));
                setNotExisted(response.data.EmailNotExisted);
                setTags(response.data.EmailNotExisted);
            } else {
                close();
            }
        });
        setLoading(false);
    }

    useEffect(() => {
        dispatch(getEmailsListProductAlreadyShared(productId));
    }, [])


    useEffect(() => {
        let existingEmails: string[] = [], sharedUserData: any[] = [];
        if(emailsProductAlreadySharedWith && emailsProductAlreadySharedWith.length){
            emailsProductAlreadySharedWith.map((data: ProductAlreadySharedWithEmails, index: number) => {
                const { user } = data;
                if(user && user.email){
                    existingEmails.push(user.email);
                    sharedUserData.push(user);
                }
            })
        }
        setExistingEmails(existingEmails);
        setSharedUserData(sharedUserData)
    }, [emailsProductAlreadySharedWith])

    const notExistedCount = notExistedEmails.length;

    return (
        <div>
            <h4 className="d-flex align-items-center">
                <img src={Images.UsersSvg} className="me-2 "/> Share with People
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">
                        You can add multiple email addresses to share your product.
                    </label>
                    <div className="form-group Tag">
                        <EmailTagInput onChange={changeEvent}
                                       tags={tags}
                                       existingEmails={existingEmails}
                                       loggedInUserEmail={userDetails ? userDetails.email : ""}/>
                        <MessageAlertDiv message={notExistedCount > 0 ? `Following email${notExistedCount > 1 ? "s" : ""} does not exist: ${notExistedEmails.join(', ')}.` : ""}
                                         type="error" className={"p-0"}/>
                    </div>
                </div>
            </form>


            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button type="button" className="btn btn-outline" data-bs-dismiss="modal" disabled={loading} onClick={() => close()}>
                    Cancel
                </button>
                <button type="button" className="btn btn-primary ms-2" disabled={loading} onClick={submitEvent}>Share <LoaderButtonIcon loading={loading} /></button>
            </div>
            <AlreadySharedProductList productId={productId}
                                      disabled={loading}
                                      sharedUserData={sharedUserData}
                                      handleRevokeCancel={handleRevokeCancel} />
        </div>
    )
}

export default ShareProduct;