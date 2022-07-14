import React, {useEffect, useRef, useState} from 'react';
import '../assets/css/tag-input.css';
import { validateEmail } from '../utils';
import { MessageAlertDiv } from "./Common";
import {Tooltip} from "@mui/material";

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
    lastValue: string;
    errorMessage: string;
}

export const EmailTagInput = (props: Props) => {
    const { tags, onChange, existingEmails, onFocusEvent, disabled, loggedInUserEmail } = props;
    const [{ tagData, value, errorMessage, lastValue }, setState] = useState<TagDataState>({ tagData: tags, lastValue: "", value: "", errorMessage: "" });
    const [editorIndex, toggleEditor] = useState<number | null>(null);
    const [tagValue, setTagValue] = useState<string>("");

    const removeTagData = (indexToRemove: number) => {
        const tagsData = [...tagData.filter((_, index) => index !== indexToRemove)];
        onChangeData(tagsData);
    };

    useEffect(() => {
        inputRef?.current?.blur();
    },[editorIndex]);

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
                    setState(prevProps => ({ ...prevProps, value: "",lastValue: "" }));
                }
            } else {
                setState(prevProps => ({ ...prevProps, errorMessage: "email.invalid" }));
            }
        } else if (existingEmails?.includes(NewValueToLowerCase)) {
            setState(prevProps => ({ ...prevProps, errorMessage: "email.exist.previousList" }));
        } else if (onBlur) {
            setState(prevProps => ({ ...prevProps, value: "", lastValue: "", errorMessage: "email.exist.autoRemove" }));
            setTimeout(() => {
                setState(prevProps => ({ ...prevProps, errorMessage: prevProps.errorMessage === "email.exist.autoRemove" ? "" : prevProps.errorMessage }));
            }, 4000)
        } else {
            setState(prevProps => ({ ...prevProps, errorMessage: "email.alreadyExist" }));
        }
    };

    const onChangeData = (tags: string[]) => {
        setState(prevProps => ({ ...prevProps, tagData: tags }));
        toggleEditor(null);
        setTagValue("");
        onChange(tags);
    }

    const onChangeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { target: {value: inputValue}, nativeEvent: { data: key } } = event;
        let value = inputValue.split(",").join("");
        setState(prevState => ({ ...prevState, errorMessage: "", lastValue: prevState.value, value: value }));
        if(!(value && key)){
            return event;
        }
        if(value && value.length > 0 && key && key.length > 0 && key === "," || key[key.length - 1] === ","){
            addTagData(false);
        }
        return event;
    }

    const onBlurEvent = () => {
        addTagData(true);
    }

    const onKeyUpEvent = (event: React.KeyboardEvent<HTMLInputElement>) => {
        const { key } = event;
        event.preventDefault();
        if (key === 'Enter') {
            addTagData(false);
        } else if(key === 'Backspace' && lastValue.split(",").join("") === ""  && value.split(",").join("") === ""){
            if(tagData.length > 0){
                removeTagData(tagData.length - 1);
            }
        } else if(value.split(",").join("") === ""){
            setState(prevProps => ({...prevProps, errorMessage: "", lastValue: ""}));
        }
    }

    const onButtonClick = () => {
        if (disabled) return;
        // @ts-ignore
        if(editorIndex === null){
            inputRef?.current?.focus();
        }
    };


    const onTagKeyUpEvent = (event: React.KeyboardEvent<HTMLInputElement>) =>{
        const { key } = event;
        event.preventDefault();
        if(key === 'Enter'){
            updateTagData(false);
        }
    }

    const updateTagData = (onBlur?: boolean) => {
        const newValue = tagValue.split(",").join("").trim();
        const NewValueToLowerCase = newValue.toLowerCase();
        const lowerCaseTags = tagData.map((tags)=> tags.toLowerCase()).filter((tag,index)=> index !== editorIndex);
        if (newValue === '') {
            return null;
        }
        if ((lowerCaseTags.indexOf(NewValueToLowerCase) < 0) && !existingEmails?.includes(NewValueToLowerCase)) {
            if (validateEmail(newValue)) {
                if (NewValueToLowerCase === loggedInUserEmail?.toLowerCase()) {
                    setState(prevProps => ({ ...prevProps, errorMessage: "emailTag.selfEmail" }));
                } else {
                    const beforeTags = tagData.filter((tag,index)=> index < editorIndex);
                    const afterTags = tagData.filter((tag,index)=> index > editorIndex);
                    const tagsData = [...beforeTags, newValue,...afterTags];
                    onChangeData(tagsData);
                    setState(prevProps => ({ ...prevProps, value: "",lastValue: "" }));
                }
            } else {
                setState(prevProps => ({ ...prevProps, errorMessage: "email.invalid" }));
            }
        } else if (existingEmails?.includes(NewValueToLowerCase)) {
            setState(prevProps => ({ ...prevProps, errorMessage: "email.exist.previousList" }));
        } else if (onBlur) {
            setState(prevProps => ({ ...prevProps, value: "", lastValue: "", errorMessage: "email.exist.autoRemove" }));
            setTimeout(() => {
                setState(prevProps => ({ ...prevProps, errorMessage: prevProps.errorMessage === "email.exist.autoRemove" ? "" : prevProps.errorMessage }));
            }, 4000)
        } else {
            setState(prevProps => ({ ...prevProps, errorMessage: "email.alreadyExist" }));
        }
    };

    const onTagChangeEvent = (event: React.ChangeEvent<HTMLInputElement>) =>{
        const { target: {value: inputValue}, nativeEvent: { data: key } } = event;
        let value = inputValue.split(",").join("");
        setTagValue(value);
        setState(prevProps => ({...prevProps, errorMessage: ""}));
        if(!(value && key)){
            return event;
        }
        if (value && value.length > 0 && key && key.length > 0 && key === "," || key[key.length - 1] === ",") {
            updateTagData(false);
        }
    }

    const onTagBlurEvent = () =>{
        updateTagData(true);
    }

    const OpenEditorIndex = async (index: number, value: string) =>{
        toggleEditor(index);
        setTagValue(value);
    }

    return (
        <>
            <div className="tag-input" onClick={onButtonClick}>
                {tagData.map((tag, index) => (
                    index === editorIndex ?
                        <input type="text"
                               value={tagValue}
                               key={index + 1200}
                               onFocus={() => {
                                   if (onFocusEvent) onFocusEvent();
                               }}
                               onBlur={onTagBlurEvent}
                               disabled={disabled}
                               onChange={onTagChangeEvent}
                               onKeyUp={onTagKeyUpEvent}/>
                        :
                        <span key={index}
                              className={`tag label label-info ${disabled ? 'disabled' : ''} ${index === editorIndex + 1 ? "me-3" : ""}`}>
                                        {
                                            (editorIndex) ?
                                                <span className="cursor-pointer" key={`${1}--${index}`}>
                                                    {tag}
                                                </span>
                                                :
                                                <Tooltip title={`Edit ${name}`}>
                                                    <span className="cursor-pointer"
                                                          key={`${2}--${index}`}
                                                          onClick={() => OpenEditorIndex(index, tag)}>
                                                        {tag}
                                                    </span>
                                                </Tooltip>

                                        }
                            {
                                !(disabled || editorIndex) &&
                                <span data-role="remove" onClick={() => removeTagData(index)} key={`${3}--${index}`}/>
                            }
                                    </span>
                ))}
                {
                    !editorIndex &&
                    <input type="email"
                           style={tagData.length > 0 ? {} : {minWidth: "100%"}}
                           value={value}
                           ref={inputRef}
                           onFocus={() => {
                               if (onFocusEvent) onFocusEvent();
                           }}
                           onBlur={onBlurEvent}
                           disabled={disabled}
                           onChange={onChangeEvent}
                           onKeyUp={onKeyUpEvent}/>
                }
            </div>
            <input type="text" value={tags} readOnly={true} style={{ display: 'none' }} disabled={disabled} />
            <MessageAlertDiv message={errorMessage} type={'error'} className="par-p0"/>
            <MessageAlertDiv message={"emailTags.splitInfo"} type={'success'}  className="par-p0"/>
        </>
    );
}