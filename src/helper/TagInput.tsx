import React, { useEffect, useRef, useState } from 'react';
import '../assets/css/tag-input.css';
import { MessageAlertDiv } from "./Common";
import _ from "lodash";
import {Tooltip} from "@mui/material";

interface Props {
    defaultTags: string[];
    name: string;
    className?: string;
    disabled?: boolean;
    onChange: (tags: string[])=> void;
    onFocusEvent?: ()=> void;
    existingTags?: string[] | null;
    error?: string;
    maxLength?: number;
    isScrollable?: boolean;
}

interface TagDataState {
    tagData: string[];
    value: string;
    lastValue: string;
    errorMessage: string;
}

export const TagInput = (props: Props) => {
    const { maxLength, defaultTags, onChange, existingTags, onFocusEvent, disabled, error, name, isScrollable } = props;
    const [editorIndex, toggleEditor] = useState<number | null>(null);
    const [tagValue, setTagValue] = useState<string>("");
    const [{tagData, value, lastValue,errorMessage }, setState] = useState<TagDataState>({tagData: defaultTags ?? [], value: "", lastValue: "", errorMessage: ""});
    const removeTagData = (indexToRemove: number) => {
        const tagsData = [...tagData.filter((tag, index) => index !== indexToRemove)];
        onChangeData(tagsData);
    };

    useEffect(() => {
        setDefaultTag();
    },[defaultTags]);

    useEffect(() => {
        inputRef?.current?.blur();
    },[editorIndex]);

    useEffect(() => {
        if(error){
            setErrorMessage(error);
        }
    },[error]);

    const setDefaultTag = () =>{
        setState(prevState=>({...prevState, tagData: defaultTags}));
    }

    const inputRef = useRef(null);

    const addTagData = (onBlur?: boolean) => {
        const newValue = value.split(",").join("").trim();
        const NewValueToLowerCase = newValue.toLowerCase();
        const lowerCaseTags = tagData.map((tags)=> tags.toLowerCase());
        if(newValue === ''){
            return null;
        }
        if ((lowerCaseTags.indexOf(NewValueToLowerCase) < 0) && !existingTags?.includes(NewValueToLowerCase)) {
            const tagsData = [...tagData, newValue];
            onChangeData(tagsData);
            setState(prevProps => ({...prevProps, value: "", lastValue: ""}));
        } else if(existingTags?.includes(NewValueToLowerCase)){
            setErrorMessage(`${name}.exist.previousList`);
        } else if(onBlur){
            setState(prevProps => ({...prevProps, value: "", lastValue: "", errorMessage: `${name}.exist.autoRemove`}));
            setTimeout(()=>{
                setState(prevProps => ({...prevProps, errorMessage: prevProps.errorMessage === `${name}.exist.autoRemove` ? "" : prevProps.errorMessage}));
            }, 4000)
        } else {
            setErrorMessage(`${name}.alreadyExist`);
        }
    };

    const setErrorMessage = (errorMessage: string) =>{
        setState(prevProps => ({...prevProps, errorMessage: errorMessage}));
    }

    const onChangeData = (tags: string[]) =>{
        setState(prevProps => ({...prevProps, tagData: tags}));
        toggleEditor(null);
        setTagValue("");
        onChange(tags);
    }

    const onChangeEvent = (event: React.ChangeEvent<HTMLInputElement>) =>{
        const { target: {value: inputValue}, nativeEvent: { data: key } } = event;
        let value = inputValue.split(",").join("");
        setState(prevProps => ({...prevProps, errorMessage: "", lastValue: prevProps.value, value: value}));
        if(!(value && key)){
            return event;
        }
        if(value && value.length > 0 && key && key.length > 0 && key === "," || key[key.length - 1] === ","){
            addTagData(false);
        }
        return event;
    }

    const onBlurEvent = () =>{
        addTagData(true);
    }

    const onKeyUpEvent = (event: React.KeyboardEvent<HTMLInputElement>) =>{
        const { key } = event;
        event.preventDefault();
        if(key === 'Enter'){
            addTagData(false);
        } else if(key === 'Backspace' && lastValue.split(",").join("") === ""  && value.split(",").join("") === ""){
            if(tagData.length > 0){
                removeTagData(tagData.length - 1);
            }
        } else if(value.split(",").join("") === ""){
            setState(prevProps => ({...prevProps, errorMessage: "", lastValue: ""}));
        }
    }

    const onButtonClick =  async () => {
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
        if(newValue === ''){
            return null;
        }
        if ((lowerCaseTags.indexOf(NewValueToLowerCase) < 0) && !existingTags?.includes(NewValueToLowerCase)) {
            const beforeTags = tagData.filter((tag,index)=> index < editorIndex);
            const afterTags = tagData.filter((tag,index)=> index > editorIndex);
            const tagsData = [...beforeTags, newValue,...afterTags];
            onChangeData(tagsData);
            setState(prevProps => ({...prevProps, value: "", lastValue: ""}));
        } else if(existingTags?.includes(NewValueToLowerCase)){
            setErrorMessage(`${name}.exist.previousList`);
        } else if(onBlur){
            setState(prevProps => ({...prevProps, value: "", lastValue: "", errorMessage: `${name}.exist.autoRemove`}));
            setTimeout(()=>{
                setState(prevProps => ({...prevProps, errorMessage: prevProps.errorMessage === `${name}.exist.autoRemove` ? "" : prevProps.errorMessage}));
            }, 4000)
        } else {
            setErrorMessage(`${name}.alreadyExist`);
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
        if(value && value.length > 0 && key && key.length > 0 && key === "," || key[key.length - 1] === ","){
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
            <div className="tag-input" onClick={onButtonClick} key={"id-1"}>
                <div className={isScrollable ? "tag-input-handle-overflow" : ""} key={"id-2"}>
                    {tagData.map((tag, index) => (
                                index === editorIndex ?
                                    <input type="text"
                                           value={tagValue}
                                           key={index+1200}
                                           onFocus={()=> {
                                               if(onFocusEvent) onFocusEvent();
                                           } }
                                           maxLength={maxLength}
                                           onBlur={onTagBlurEvent}
                                           disabled={disabled}
                                           onChange={onTagChangeEvent}
                                           onKeyUp={onTagKeyUpEvent} />
                                    :
                                    <span key={index}
                                          className={`tag label label-info ${disabled ? 'disabled' : ''}`}>
                                        {
                                            (editorIndex) ?
                                                <span className="cursor-pointer" key={`${1}--${index}`}>
                                                    {tag}
                                                </span>
                                                :
                                                <Tooltip title={`Edit ${name}`}>
                                                    <span className="cursor-pointer"
                                                          key={`${2}--${index}`}
                                                          onClick={()=> OpenEditorIndex(index,tag)}>
                                                        {tag}
                                                    </span>
                                                </Tooltip>

                                        }
                                        {
                                            !(disabled || editorIndex) && <span data-role="remove" onClick={() => removeTagData(index)} key={`${3}--${index}`}/>
                                        }
                                    </span>
                    ))}
                    {
                        !editorIndex &&
                        <input type="text"
                               value={value}
                               ref={inputRef}
                               onFocus={()=> {
                                   if(onFocusEvent) onFocusEvent();
                               } }
                               maxLength={maxLength}
                               onBlur={onBlurEvent}
                               disabled={disabled}
                               onChange={onChangeEvent}
                               onKeyUp={onKeyUpEvent} />
                    }
                </div>
            </div>
            <input type="text" value={defaultTags} readOnly={true}
                   maxLength={maxLength} style={{display: 'none'}} disabled={disabled || editorIndex}/>
            <MessageAlertDiv message={errorMessage} type={'error'} key={"12"}/>
            <MessageAlertDiv message={`${name}.splitInfo`} type={'success'} key={"32"} />
        </>
    );
}