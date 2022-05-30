import React from "react";
import _ from "lodash";

type OptionType = {
    label: string;
    value: string | number;
} 

type Props = {
    name: string;
    selected: string | string[] | undefined | number;
    options: OptionType[];
    className: string;
    multiple?: boolean;
    required?: boolean;
    disabled?: boolean;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const Select = (props :Props) => {
    const {  options, selected, ...otherProps } = props;
    return(
        <>
            <select value={selected} {...otherProps}>
            {options && _.map(options, ({label, value}, key) =>
                <option value={value} key={key} >{label}</option>)}
            </select>
        </>
    );
}

export default Select;
