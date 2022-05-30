import {TagInput} from "../../helper";
import React, {useState} from "react";
import * as Images from "../../assets/images";

type Props = {
    submit: (tags: string[]) => void;
    existingTags?: string[] | null;
    close: () => void;
}

const AddIngredients = (props: Props) => {
    const { submit, existingTags } = props;

    const [tags, setTags] = useState<string[]>([])

    const changeEvent = (tags: string[]) =>{
        setTags(tags);
    }

    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src={Images.PlusCircleSvg} className="me-3 "/> Add Ingredients
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">Ingredient Name</label>
                    <div className="form-group Tag">
                        <TagInput onChange={changeEvent}
                            tags={[]}
                            existingTags={existingTags} />
                    </div>
                </div>
            </form>

            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button type="button" className="btn btn-primary ms-2" onClick={()=> submit(tags)}>Submit</button>
            </div>

        </>
    )
}

export default AddIngredients;