import { TagInput } from "../../helper";
import { useState } from "react";
import * as Images from "../../assets/images";

type Props = {
    submit: (tags: string[]) => void;
    existingTags?: string[] | null;
    defaultTags: string[];
    close: () => void;
    title: string;
}

interface IngredientState {
    tags: string[];
    errorMessage: string;
}

const AddIngredients = (props: Props) => {
    const { submit, defaultTags, existingTags, title } = props;

    const [state, setState] = useState<IngredientState>({
        tags: defaultTags ?? [],
        errorMessage: ''
    })

    const changeEvent = (tags: string[]) =>{
        setState(prevProps => ({...prevProps, tags: tags}));
    }

    const handleSubmit = () =>{
        if(state.tags.length > 0){
            submit(state.tags);
        } else {
            setState(prevState => ({...prevState, errorMessage: 'ingredient.required'}));
        }
    }

    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src={Images.PlusCircleSvg} className="me-3 "/> {title}
            </h4>

            <form className="mt-4">
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">Ingredient Name</label>
                    <div className="form-group Tag">
                        <TagInput onChange={changeEvent}
                                  maxLength={50}
                                  isScrollable={true}
                                  name={'ingredient'}
                                  defaultTags={defaultTags}
                                  error={state.errorMessage}
                                  existingTags={existingTags} />
                    </div>
                </div>
            </form>

            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button type="button" className="btn btn-primary ms-2" onClick={handleSubmit}>
                    Submit
                </button>
            </div>

        </>
    )
}

export default AddIngredients;