import _ from 'lodash';
import * as Images from '../../../assets/images';
import React, { useEffect, useState } from 'react';
import { IngredientInterface } from '../../../slices';
import { Camelize } from '../../../helper';
import { Tooltip } from '@mui/material';

interface IObjectKeys {
  [key: string]: any;
}

interface CheckBoxDataProps {
  ingredients: IngredientInterface[];
  selected: number[];
  submit: (tags: number[]) => void;
}

interface CheckBoxDataState extends IObjectKeys {
  showMore: boolean;
  selectedMore: boolean;
  selectedIds: number[];
  defaultSelectedIds: number[];
}

export const CheckBoxData = (props: CheckBoxDataProps) => {
  const { ingredients, selected, submit } = props;
  const [state, setState] = useState<CheckBoxDataState>({
    selectedIds: selected,
    defaultSelectedIds: selected,
    showMore: false,
    selectedMore: false,
  });

  useEffect(() => {
    setDefaultSelected();
  }, [selected || ingredients]);

  const setDefaultSelected = () => {
    let showMore = true,
      selectedMore = false;
    let { defaultSelectedIds } = state;
    if (ingredients && ingredients.length) {
      let ids = ingredients.map((ingredient) => ingredient.id);
      const selectedIds = selected.filter((id) => ids.includes(id));
      let filterUnSelectedIds = selectedIds.filter(
        (id) => !defaultSelectedIds.includes(id)
      );
      defaultSelectedIds = [...defaultSelectedIds, ...filterUnSelectedIds];
      showMore = selectedIds.length !== ids.length;
    }
    setState((prevState) => ({
      ...prevState,
      selectedIds: selected,
      showMore,
      selectedMore,
      defaultSelectedIds,
    }));
  };

  const toggleValue = (name: any) => {
    setState({ ...state, [name]: !state[name] });
  };

  const onSubmit = async () => {
    setState((prevState) => ({
      ...prevState,
      defaultSelectedIds: state.selectedIds,
      selectedMore: false,
    }));
    submit(state.selectedIds);
  };

  const onCancel = async () => {
    setState((prevState) => ({
      ...prevState,
      selectedIds: selected,
      selectedMore: false,
    }));
  };

  const toggleCheckBox = async (id: number) => {
    let { defaultSelectedIds, selectedIds, selectedMore } = state;
    if (state.selectedIds.includes(id)) {
      selectedIds = state.selectedIds.filter((obj) => obj != id);
      setState((prevState) => ({ ...prevState, selectedIds: selectedIds }));
    } else {
      selectedIds = [...state.selectedIds, id];
      setState((prevState) => ({ ...prevState, selectedIds: selectedIds }));
    }
    if (defaultSelectedIds.includes(id) && !selectedMore) {
      submit(selectedIds);
    }
  };

  const { defaultSelectedIds } = state;
  let IngredientData =
    ingredients &&
    _.filter(ingredients, (ingredient) =>
      defaultSelectedIds.includes(ingredient.id)
    );
  if (state.showMore && state.selectedMore) {
    IngredientData = _.uniq([
      ...IngredientData,
      ..._.filter(
        ingredients,
        (ingredient) => !defaultSelectedIds.includes(ingredient.id)
      ),
    ]);
  }

  return (
    <>
      <div className="searchTags">
        {IngredientData &&
          _.map(
            IngredientData,
            (ingredient: IngredientInterface, index: number) => {
              return (
                <SearchReplacementCheckBox
                  ingredient={ingredient}
                  key={index}
                  toggleCheckBox={toggleCheckBox}
                  checked={state.selectedIds.includes(ingredient.id)}
                />
              );
            }
          )}
        {state.showMore &&
          !state.selectedMore &&
          IngredientData &&
          ingredients &&
          IngredientData.length != ingredients.filter(i => i.isExistInDB).length && (
            <button
              className="btn-primary searchBtn searchBtn1 padd50"
              onClick={() => toggleValue('selectedMore')}
            >
              Show More
            </button>
          )}
      </div>
      {state.showMore && state.selectedMore && (
        <div className="row">
          <div className="col-sm-6"></div>
          <div className="col-sm-6">
            <div className="d-flex mt-0 d-flex justify-content-end align-items-center flex-wrap">
              <button
                className="btn-outline ms-3 btn-small"
                onClick={() => onCancel()}
              >
                Cancel
              </button>
              <button
                className="btn-primary ms-3 btn-small"
                onClick={() => onSubmit()}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const SearchReplacementCheckBox = (props: any) => {
  const { ingredient, toggleCheckBox, checked } = props;
  if(ingredient && ingredient.isExistInDB){
  return (
    <div className="searchTagBtn" key={ingredient.id}>
      <Tooltip title={`${Camelize(ingredient.additive_name ?? '')}
          ${ingredient.functionalities.length > 0 && _.map(ingredient.functionalities, (val, index) => index === ingredient.functionalities.length - 1 ? `(${val.name})` : `(${val.name},)` )}`}>
        <span className= {`
            ${ingredient.isExistInDB ? 
            ((ingredient?.additive?.is_animal_based && ingredient?.additive?.is_ultraprocessed) || (ingredient?.additive?.is_animal_based && !ingredient?.additive?.is_ultraprocessed)) ? 
            "ingredient-list-pink":
            (!ingredient?.additive?.is_animal_based && ingredient?.additive?.is_ultraprocessed) ? 
            "ingredient-list-blue" :
            "ingredient-list-black" : 
            !(ingredient?.additive?.is_animal_based && ingredient?.additive?.is_ultraprocessed) ? 
            "ingredient-list-green": "ingredient-list-green"}
            cursor-pointer text-capitalize mx-200Ellipsis`}>
          {' '}
          {Camelize(ingredient.additive_name ?? '')}
          {ingredient.functionalities.length > 0 && _.map(ingredient.functionalities, (val, index) => index === ingredient.functionalities.length - 1 ? `(${val.name})` : `(${val.name},)` )}
          {/*<img src={Images.ShareIconSvg} className={"p-sm-1"}/>*/}
        </span>
      </Tooltip>
      <input
        type="checkbox"
        className="btn-check"
        onChange={() => toggleCheckBox(ingredient.id)}
        checked={checked}
      />
      <label
        className="btn btn-outline-secondary checkIcon"
        htmlFor="search1"
        onClick={() => toggleCheckBox(ingredient.id)}
      >
        <img src={Images.GreenCheckSvg} />
      </label>
    </div>
  );
  }else{
    return null;
  }
};
