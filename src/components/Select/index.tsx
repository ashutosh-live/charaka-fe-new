import React from "react";
import _ from "lodash";

type Props = {
    selected: string;
    options: object[];
    className: string;
    onChange: () => void;
}

const Select = (props :Props) => {

    const { className, options, onChange, selected } = props;
    return(
        <>
            <select className={className} onChange={onChange} defaultValue={selected}>
            {options && _.map(options, ({label, value}, key) =>
                <option value={value} key={key}>{label}</option>)}
            </select>
        </>
    );
}

export default Select;
