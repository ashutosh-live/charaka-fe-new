import * as Images from '../../assets/images';

type Props = {
  close: () => void;
  submit: () => void;
  title: string;
  confirmationText: string;
};

const ConfirmationBox = (props: Props) => {
  const { confirmationText, close, submit } = props;
  return (
    <>
      <div className="alertIcon mt-3">
        <img src={Images.AlertSvg} alt="" />
      </div>
      <p className="centerTxt">{confirmationText}</p>
      <div className="d-flex flex-wrap justify-content-center mt-4 mb-3">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => close()}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary ms-2"
          onClick={() => submit()}
        >
          Continue
        </button>
      </div>
    </>
  );
};

export default ConfirmationBox;
