import React from "react";
import _ from "lodash";

type OptionType = {
    label: string;
    value: string | number;
} 

type Props = {
    name: string;
    selected: string;
    options: OptionType[];
    className: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const Select = (props :Props) => {

    const { className, options, onChange, selected, name } = props;
    return(
        <>
            <select className={className} onChange={onChange} defaultValue={selected} name={name}>
            {options && _.map(options, ({label, value}, key) =>
                <option value={value} key={key}>{label}</option>)}
            </select>
        </>
    );
}

export default Select;
