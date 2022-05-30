import * as Images from '../../assets/images';
type Props = {
    submit: () => void;
    close: () => void;
}

const DeleteProduct = (props: Props) => {
    const { close, submit } = props;

    return (
        <>
            <div className="alertIcon mt-3">
                <img src={Images.AlertSvg}/>
            </div>
            <p className="centerTxt">
                Your previously added ingredients data will be lost if you continue
            </p>
            <div className="d-flex flex-wrap justify-content-center mt-4 mb-3">
                <button type="button" className="btn btn-outline" onClick={() => close()}>Cancel</button>
                <button type="button" className="btn btn-primary ms-2" onClick={() => submit()}>Continue</button>
            </div>
        </>
    )
}

export default DeleteProduct;