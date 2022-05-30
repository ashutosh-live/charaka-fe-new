import {TagInput} from "../../helper";
import {useState} from "react";

type Props = {
    submit: (tags: string[]) => void;
    existingsTags?: string[] | null; 
    close: () => void;
}

const AddIngredients = (props: Props) => {
    const { submit, existingsTags } = props;

    const [tags, setTags] = useState<string[]>([])

    const changeEvent = (tags: string[]) =>{
        setTags(tags);
    }

    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src="images/plusCircle.svg" className="me-3 "/> Add Ingredients
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">Ingredient Name</label>
                    <div className="form-group Tag">
                        <TagInput onChange={changeEvent}
                            tags={[]}
                            existingsTags={existingsTags} />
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