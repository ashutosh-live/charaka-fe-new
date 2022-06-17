import React, { useEffect, useState } from "react";
import * as Images from "../../assets/images";
import { LoaderButtonIcon, MessageAlertDiv, EmailTagInput } from "../../helper";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { getEmailsListProductAlreadyShared } from "../../slices";
import AlreadySharedProductList from "../Product/AlreadySharedProductList";

type Props = {
    submit: (tags: string[], callback: (response: any) => void) => void;
    close: () => void;
    existingTags?: string[] | null;
    title: string;
    confirmationText: string;
    productId: string | number;
    handleRevokeCancel: () => void;
}

const ShareProduct = (props: Props) => {
    const dispatch = useAppDispatch();
    const { submit, close, existingTags, productId, handleRevokeCancel } = props;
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
                setNotExisted(response.data.EmailNotExisted);
            } else {
                close();
            }
        });
        setLoading(false);
    }
    useEffect(() => {
        dispatch(getEmailsListProductAlreadyShared(productId));
    }, [])

    const notExistedCount = notExistedEmails.length;
    return (
        <div>
            <h4 className="d-flex align-items-center">
                <img src={Images.UsersSvg} className="me-2 "/> Share with People
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">
                        You can add multiple email address to share your product
                    </label>
                    <div className="form-group Tag">
                        <EmailTagInput
                            onChange={changeEvent}
                            tags={tags}
                            existingTags={existingTags}
                            loggedInUserEmail={userDetails ? userDetails.email : ""}
                        />
                        <MessageAlertDiv message={notExistedCount > 0 ? `Following email${notExistedCount > 1 ? "'s" : ""} does not exist : ${notExistedEmails.join(',')}.` : ""} type="error" />
                    </div>
                </div>
            </form>


            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button type="button" className="btn btn-outline" data-bs-dismiss="modal" disabled={loading} onClick={() => close()}>
                    Cancel
                </button>
                <button type="button" className="btn btn-primary ms-2" disabled={loading} onClick={submitEvent}>Share <LoaderButtonIcon loading={loading} /></button>
            </div>
            {emailsProductAlreadySharedWith.length > 0 && <AlreadySharedProductList productId={productId} emailsProductAlreadySharedWithData={emailsProductAlreadySharedWith} handleRevokeCancel={handleRevokeCancel} />}
        </div>
    )
}

export default ShareProduct;