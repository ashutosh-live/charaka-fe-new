import React from "react";
import ReactSelect from "react-select";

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
        value: number[] | string[];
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

export default Select;
