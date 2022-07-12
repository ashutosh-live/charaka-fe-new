import React, {useCallback, useState} from "react";
import ReactSelect from "react-select";
import CreatableSelect from "react-select/creatable";

type OptionType = {
    label: string;
    value: string | number;
}

export interface ReactSelectInterface {
    target: { name: string | null; value: number | string | null };
}

type Props = {
    name: string;
    value: string | undefined | number;
    options: OptionType[];
    className: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    onChange: (event: any) => void;
}

const Select = (props: Props) => {
    const { options, value, name, onChange, ...otherProps} = props;

    const onChangeFunction = (event: any) =>{
        let { value } = event;
        onChange({target: {name: name, value: value ?? ""}});
    }

    let selected = null;
    if(options){
        options && options.map((pair)=>{
            if(pair.value === value){
                selected = pair;
            }
        })
    }

    return (
        <>
            <ReactSelect {...otherProps}
                         isMulti={false}
                         name={name}
                         options={options}
                         value={selected}
                         onChange={onChangeFunction}/>
        </>
    );
}

export interface ReactMultiSelectInterface {
    target: {
        name: string | null;
        value: string[];
    }
}

type MultiSelectProps = {
    name: string;
    selected: string[];
    options: string[];
    placeholder?: string;
    className?: string;
    required?: boolean;
    disabled?: boolean;
    onChange: (event: ReactMultiSelectInterface) => void;
}

type MultiSelectTagProps = {
    name: string;
    value: string[];
    options: string[];
    placeholder?: string;
    className?: string;
    required?: boolean;
    disabled?: boolean;
    onChange: (event: ReactMultiSelectInterface) => void;
}

export const MultipleSelect = (props: MultiSelectProps) => {
    const { options, name, selected, onChange, ...otherProps } = props;

    const onChangeFunction = (event: any) =>{
        let value = (event && event.map((option)=> option.value)) ?? [];
        onChange({target: {name: name, value: value}});
    }

    return (
        <>
            <ReactSelect {...otherProps}
                         isMulti={true}
                         value={selected && selected.map(option=> ({label: option, value: option}))}
                         options={options && options.map(option=> ({label: option, value: option}))}
                         onChange={onChangeFunction}/>
        </>
    );
}

export const MultipleSelectTag = (props: MultiSelectTagProps) => {
    const { options, name, value, onChange, ...otherProps } = props;

    const onChangeFunction = (event: any) =>{
        let value = (event && event.map((option)=> option.value)) ?? [];
        onChange({target: {name: name, value: value}});
    }

    const [ showOptions, setShowOptions ] = useState<boolean>(false);
    const handleInputChange = useCallback((typedOption) => {
        if (typedOption.length > 0 ) {
            setShowOptions(true);
        } else {
            setShowOptions(false);
        }
    }, []);

    return (
        <>
            <CreatableSelect {...otherProps}
                             isMulti={true}
                             onInputChange={handleInputChange}
                             value={value && value.map(option=> ({label: option, value: option}))}
                             options={showOptions ? (options && options.map(option=> ({label: option, value: option}))) : []}
                             onChange={onChangeFunction}/>
        </>
    );
}

export default Select;
