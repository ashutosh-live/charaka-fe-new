import React, {useEffect} from "react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { closeDialog } from "../../slices/dialog";


const Dialog = (props: any) => {

    const dispatch = useAppDispatch();
    const dialog = useAppSelector((state) => state.dialog);

    const close = () => {
        dispatch(closeDialog());
    };

    const { className, component, ...otherProps } = props;

    useEffect(() => {
        document.activeElement.blur();
        document.body.style.overflowX = 'hidden';
        document.addEventListener('keyup', closeOnEscape);

        return () => {
            document.body.style.overflowX = 'scroll';
            document.removeEventListener('keyup', closeOnEscape);
        }
    });


    const closeOnEscape = (data: React.MouseEvent<Element, NativeMouseEvent> | React.KeyboardEvent<Element>) => {
        if (data?.keyCode === 27) {
            close();
        }
    }

    const DialogComponent = component;

    return(
        <React.Fragment>
            <div className="modal model-out delete-modal in" id="myModal" aria-hidden="false" style={{display: 'block'}}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content delete-text">
                        <DialogComponent close={close} {...otherProps} />
                    </div>
                </div>
            </div>
        </React.Fragment>
    )
}

export default Dialog;

