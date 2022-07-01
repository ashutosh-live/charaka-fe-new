import React, {useEffect, useRef, useState} from 'react';
import '../assets/css/tag-input.css';
import { validateEmail } from '../utils';
import { MessageAlertDiv } from "./Common";

interface Props {
    tags: string[];
    className?: string;
    disabled?: boolean;
    onChange: (tags: string[]) => void;
    onFocusEvent?: () => void;
    existingEmails?: string[] | null;
    loggedInUserEmail?: string;
}

interface TagDataState {
    tagData: string[];
    value: string;
    errorMessage: string;
}

export const EmailTagInput = (props: Props) => {
    const { tags, onChange, existingEmails, onFocusEvent, disabled, loggedInUserEmail } = props;
    const [{ tagData, value, errorMessage }, setState] = useState<TagDataState>({ tagData: tags, value: "", errorMessage: "" });

    const removeTagData = (indexToRemove: number) => {
        const tagsData = [...tagData.filter((_, index) => index !== indexToRemove)];
        onChangeData(tagsData);
    };

    useEffect(()=>{
        setState(prevProps => ({ ...prevProps, tagData: tags }));
    },[tags])

    const inputRef = useRef(null);

    const addTagData = (onBlur?: boolean) => {
        const newValue = value.split(",").join("").trim();
        const NewValueToLowerCase = newValue.toLowerCase();
        const lowerCaseTags = tagData.map((tags) => tags.toLowerCase());
        if (newValue === '') {
            return null;
        }
        if ((lowerCaseTags.indexOf(NewValueToLowerCase) < 0) && !existingEmails?.includes(NewValueToLowerCase)) {
            if (validateEmail(newValue)) {
                if (NewValueToLowerCase === loggedInUserEmail?.toLowerCase()) {
                    setState(prevProps => ({ ...prevProps, errorMessage: "emailTag.selfEmail" }));
                } else {
                    const tagsData = [...tagData, newValue];
                    onChangeData(tagsData);
                    setState(prevProps => ({ ...prevProps, value: "" }));
                }
            } else {
                setState(prevProps => ({ ...prevProps, errorMessage: "email.invalid" }));
            }
        } else if (existingEmails?.includes(NewValueToLowerCase)) {
            setState(prevProps => ({ ...prevProps, errorMessage: "email.exist.previousList" }));
        } else if (onBlur) {
            setState(prevProps => ({ ...prevProps, value: "", errorMessage: "email.exist.autoRemove" }));
            setTimeout(() => {
                setState(prevProps => ({ ...prevProps, errorMessage: prevProps.errorMessage === "email.exist.autoRemove" ? "" : prevProps.errorMessage }));
            }, 4000)
        } else {
            setState(prevProps => ({ ...prevProps, errorMessage: "email.alreadyExist" }));
        }
    };

    const onChangeData = (tags: string[]) => {
        setState(prevProps => ({ ...prevProps, tagData: tags }));
        onChange(tags);
    }

    const onChangeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { target: { value: inputValue } } = event;
        setState(prevProps => ({ ...prevProps, errorMessage: "", value: inputValue.split(",").join("") }));
    }

    const onBlurEvent = () => {
        addTagData(true);
    }

    const onKeyUpEvent = (event: React.KeyboardEvent<HTMLInputElement>) => {
        const { key } = event;
        event.preventDefault();
        if (key === 'Enter' || key === ',') {
            addTagData(false);
        } else if (key === 'Backspace' && value.split(",").join("") === "") {
            if (tagData.length) {
                removeTagData(tagData.length - 1);
            }
        }
    }

    const onButtonClick = () => {
        if (disabled) return;
        // @ts-ignore
        inputRef.current.focus();
    };


    return (
        <>
            <div className="tag-input" onClick={onButtonClick}>
                {tagData.map((tag, index) => (
                    <span key={index} className="tag label label-info">
                        {tag}
                        <span data-role="remove" onClick={() => !disabled && removeTagData(index)} />
                    </span>
                ))}
                <input type="email"
                    style={tagData.length > 0 ? {} : { minWidth: "100%" }}
                    value={value}
                    ref={inputRef}
                    onFocus={() => {
                        if (onFocusEvent) onFocusEvent();
                    }}
                    onBlur={onBlurEvent}
                    disabled={disabled}
                    onChange={onChangeEvent}
                    onKeyUp={onKeyUpEvent} />
            </div>
            <input type="text" value={tags} readOnly={true} style={{ display: 'none' }} disabled={disabled} />
            <MessageAlertDiv message={errorMessage} type={'error'} />
            <MessageAlertDiv message={"emailTags.splitInfo"} type={'success'} />
        </>
    );
}