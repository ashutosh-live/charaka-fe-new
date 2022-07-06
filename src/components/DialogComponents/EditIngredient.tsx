import React, { useState } from "react";
import * as Images from "../../assets/images";
import { MessageAlertDiv } from "../../helper";

type Props = {
    ingredientName: string;
    existingTags: string[];
    submit: (name: string) => void;
    close: () => void;
}

const EditIngredient = (props: Props) => {
    const { submit, ingredientName, close, existingTags } = props;

    const [name, setName] = useState<string>(ingredientName);
    const [errorMessage, setErrorMessage] = useState<string>("");


    
    const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) =>{
        const {target: { value }} = event;
        setName(value);
        setErrorMessage("");
    }

    const validateAndSubmit = (event: React.MouseEvent<HTMLButtonElement> | React.FormEvent<HTMLFormElement>) =>{
        event.preventDefault();
        const newValue = name.trim().toLowerCase();
        const lowerCaseTags = existingTags.map((tags)=> tags.toLowerCase());
        if(newValue === ''){
            setErrorMessage("ingredient.required")
        } else if(newValue === ingredientName.toLocaleLowerCase().trim()){
            close();
        } else if (lowerCaseTags.includes(newValue)) {
            setErrorMessage("ingredient.alreadyIncluded")
        } else {
            submit(name)
        }
    }

    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src={Images.EditIconSvg} className="me-3 "/> Edit Ingredients
            </h4>

            <form className="mt-4" onSubmit={validateAndSubmit}>
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">Ingredient Name</label>
                    <input type="text"
                           name="name"
                           className={errorMessage ? "form-control error" : "form-control"}
                           value={name}
                           maxLength={50}
                           onChange={changeEvent}
                           placeholder="Ingredient"/>
                    <MessageAlertDiv message={errorMessage} type="error"/>
                </div>
            </form>
            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                  <button type="button" className="btn btn-primary ms-2" onClick={validateAndSubmit}>Update</button>
            </div>

        </>
    )
}

export default EditIngredient;