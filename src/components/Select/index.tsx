import React, {useState} from "react";
import _ from "lodash";
import ReactSelect from "@mui/material/Select";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";

type OptionType = {
    label: string;
    value: string | number;
}

type Props = {
    name: string;
    value: string | undefined | number;
    options: OptionType[];
    className: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    onChange: (e: any) => void;
}

const Select = (props: Props) => {
    const {options, value, placeholder, ...otherProps} = props;
    return (
        <>
            <ReactSelect variant="standard"
                         displayEmpty
                         defaultValue={placeholder}
                         value={value}
                         onAbort={()=> console.log("abort", value)}
                         onClose={()=> console.log("close", value)}
                         onBlur={()=> console.log("blur", value)}
                         disableUnderline={true}
                         MenuProps={{PaperProps: {style: {maxHeight: 48 * 4.5 + 8, width: 250}}}}
                         {...otherProps}>
                {
                    (value === "") ?
                        <MenuItem value={value} key={"key"}>{placeholder}</MenuItem>
                        :
                        null
                }
                {options && _.map(options, ({label, value}, key) =>
                    <MenuItem value={value} key={key}>{label}</MenuItem>)}
            </ReactSelect>
        </>
    );
}

type MultiSelectProps = {
    name: string;
    selected: string[];
    options: string[];
    placeholder?: string;
    className: string;
    required?: boolean;
    disabled?: boolean;
    onChange: (e: any) => void;
}


export const MultipleSelect = (props: MultiSelectProps) => {
    const {options, selected, placeholder, ...otherProps} = props;

    const [focused, setValue] = useState<boolean>(true)

    return (
        <>
            <ReactSelect multiple
                         variant="standard"
                         disableUnderline={true}
                         displayEmpty={focused}
                         value={selected}
                         onOpen={()=> setValue(false)}
                         onClose={()=> setValue(true)}
                         // input={<input placeholder={placeholder}/>}
                         renderValue={(selected) => (
                             <div>
                                 {
                                     selected.length > 0  ?
                                     _.map(selected, (option) => <Chip key={option} label={option}/>)
                                     :
                                     placeholder
                                 }
                             </div>
                         )}
                         MenuProps={{PaperProps: {style: {maxHeight: 48 * 4.5 + 8, width: 250}}}}
                         {...otherProps}>
                {options && _.map(options, (option: any, key: number) =>
                    <MenuItem value={option} key={key}>{option}</MenuItem>)}
            </ReactSelect>
        </>
    );
}

export default Select;
