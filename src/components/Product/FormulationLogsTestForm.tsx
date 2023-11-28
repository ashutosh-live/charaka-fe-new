import React, { useState } from 'react';
import * as Images from '../../assets/images';
import { MessageAlertDiv } from '../../helper';

type Props = {
  submit: (name: string) => void;
  type:string,
  close: () => void;
};

const FormulationLogsTestForm = (props: Props) => {
  const { submit,type, close } = props;

  const [name, setName] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { value },
    } = event;
    setName(value);
    setErrorMessage('');
  };

  const validateAndSubmit = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (name === '') {
      setErrorMessage('formulationLog.required');
    }else {
      submit(name);
    }
  };

  return (
    <>
      <h4 className="d-flex align-items-center">
      <img src={Images.PlusCircleSvg} className="me-3 " alt="" />Add {type==='duoTrio' ? 'Dual' :'Triangle'} Test
      </h4>

      <form className="mt-4" onSubmit={validateAndSubmit}>
        <div className="form-outline mb-4 formInput">
          <label className="form-label" htmlFor="form2Example1">
            Name
          </label>
          <input
            type="text"
            name="name"
            className={errorMessage ? 'form-control error' : 'form-control'}
            value={name}
            maxLength={50}
            onChange={changeEvent}
            placeholder="Test Name"
          />
          <MessageAlertDiv message={errorMessage} type="error" />
        </div>
      </form>
      <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
        <button
          type="button"
          className="btn btn-primary ms-2"
          onClick={validateAndSubmit}
        >
         Submit
        </button>
      </div>
    </>
  );
};

export default FormulationLogsTestForm;
