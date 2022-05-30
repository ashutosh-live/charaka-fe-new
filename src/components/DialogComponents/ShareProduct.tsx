import React from "react";
import * as Images from "../../assets/images";

type Props = {
    submit: () => void;
    close: () => void;
    title: string;
    confirmationText: string;
}

const ShareProduct = (props: Props) => {
    const {submit, close} = props;
    return (
        <div>
            <h4 className="d-flex align-items-center">
                <img src={Images.UsersSvg} className="me-2 "/> Share with People
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">
                        You can add multiple email address to share you product
                    </label>
                    <input type="email"
                           placeholder="Add Email Address"
                           className="form-control"/>
                </div>
            </form>


            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button type="button" className="btn btn-outline" data-bs-dismiss="modal" onClick={() => close()}>
                    Cancel
                </button>
                <button type="button" className="btn btn-primary ms-2" onClick={() => submit()}>Share</button>
            </div>
        </div>
    )
}

export default ShareProduct;