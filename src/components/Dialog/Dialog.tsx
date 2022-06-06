import {useEffect} from "react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { closeDialog } from "../../slices/dialog";
import * as Images from '../../assets/images';

const Dialog = (props: any) => {

    const dispatch = useAppDispatch();
    const dialog = useAppSelector((state) => state.dialog);

    const close = () => {
        dispatch(closeDialog());
    };

    const {className, component, ...otherProps} = props;

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        document.addEventListener('keyup', closeOnEscape);
        return () => {
            document.body.style.overflow = 'scroll';
            document.removeEventListener('keyup', closeOnEscape);
        }
    }, []);


    const closeOnEscape = (event: any) => {
        if (event?.keyCode === 27) {
            close();
        }
    }

    const DialogComponent = component;
    return (
        <>
            <div className={`modal fade show wkModal ${className}`}
                 id="lostData" tabIndex={-1} aria-hidden="true" style={{display: 'block'}}>
                <div className="modal-dialog">
                    <div className="modal-content">
                        <button type="button"
                                className="btn-close"
                                onClick={() => close()}
                                aria-label="Close">
                            <img src={Images.CrossGraySvg}/>
                        </button>
                        <div className="modal-body">
                            <DialogComponent close={close} {...otherProps} />
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show"></div>
        </>
    )
}

export default Dialog;