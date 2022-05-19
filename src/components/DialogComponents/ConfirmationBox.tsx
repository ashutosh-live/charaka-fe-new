import React from "react";

type Props = {
    submit: ()=> void;
    close: ()=> void;
    title: string;
    confirmationText: string;
}

const ConfirmationBox = (props: Props) =>{
    const { confirmationText, close, submit, title } =  props;
    return(
        <div>
            <div className="modal-header">
                <h5 className="modal-title">{title}</h5>
                <button type="button" onClick={() => close()} className="btn-close" aria-label="Close"/>
            </div>
            <div className="modal-body">
                <p>
                    {confirmationText}
                </p>
            </div>
            <div className="modal-footer">
                <button type="button" onClick={()=> close()} className="btn btn-secondary">
                    Close
                </button>
                <button type="button" onClick={()=> submit()} className="btn btn-primary">
                    Submit
                </button>
            </div>
        </div>
    )
}

export default ConfirmationBox;