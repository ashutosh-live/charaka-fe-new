import React from "react";
import _ from "lodash";

type OptionType = {
    label: string;
    value: string | number;
} 

type Props = {
    name: string;
    selected: string | string[];
    options: OptionType[];
    className: string;
    multiple?: boolean;
    required?: boolean;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const Select = (props :Props) => {

    const { className, options, onChange, selected, name, multiple, required } = props;
    return(
        <>
            <select className={className} onChange={onChange} required={required} defaultValue={selected} name={name} multiple={multiple}>
            {options && _.map(options, ({label, value}, key) =>
                <option value={value} key={key}>{label}</option>)}
            </select>
        </>
    );
}

export default Select;
