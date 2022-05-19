import React from "react";

type CustomProps = {
    label: string;
    errorMessage: string;
    className: string
}

export const InputWithLabel = (props: CustomProps) =>{
    const { errorMessage, className, label, ...otherProps} = props;
    return(
        <>
            <label className="form-label" htmlFor="form2Example1">
                {label}
            </label>
            <input className={`${className ?? ""} ${errorMessage ? "error" : ""}`} {...otherProps}/>
            {errorMessage && <p className="mt-1 ms-1 text-danger">{errorMessage}</p>}
        </>
    )
}