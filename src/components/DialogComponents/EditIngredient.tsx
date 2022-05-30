import React, { useState } from "react";
import * as Images from "../../assets/images";

type Props = {
    ingredientName: string;
    submit: (name: string) => void;
    close: () => void;
}

const EditIngredient = (props: Props) => {
    const { submit, ingredientName, close } = props;

    const [name, setName] = useState<string>(ingredientName)

    const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) =>{
        const {target: { value }} = event;
        setName(value);
    }

    const validateAndSubmit = () =>{
        if(ingredientName.trim() !== name.trim()){
            submit(name)
        } else {
           close();
        }
    }

    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src={Images.EditIconSvg} className="me-3 "/> Add Ingredients
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">Ingredient Name</label>
                    <input type="text"
                        name="name"
                           value={name}
                           onChange={changeEvent}
                           placeholder="Ingredient"
                           className="form-control"/>
                </div>
            </form>

            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button type="button" className="btn btn-primary ms-2" onClick={()=> validateAndSubmit()}>Update</button>
            </div>

        </>
    )
}

export default EditIngredient;