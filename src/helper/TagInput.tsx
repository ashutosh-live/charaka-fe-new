import { usePreviousProps } from '@mui/utils';
import React, { useState } from 'react';
import '../assets/css/tag-input.css';

interface Props {
    tags: string[];
    className?: string;
    onChange: (tags: string[])=> void;
    existingsTags?: string[] | null;
}

interface TagDataState {
    tagData: string[];
    value: string;
}

export const TagInput = (props: Props) => {
    const { tags, onChange, existingsTags } = props;
    const [{tagData, value}, setState] = useState<TagDataState>({tagData: tags, value: ""});
    const removeTagData = (indexToRemove: number) => {
        const tagsData = [...tagData.filter((_, index) => index !== indexToRemove)];
        onChangeData(tagsData);
    };

    const addTagData = () => {
        const newValue = value.split(",").join("").trim();
        const NewValueToLowerCase = newValue.toLowerCase();
        if (newValue !== '' && tagData.indexOf(NewValueToLowerCase) < 0 && !existingsTags?.includes(NewValueToLowerCase)) {
            const tagsData = [...tagData, newValue];
            onChangeData(tagsData);
            setState(prevProps => ({...prevProps, value: ""}));
        }
    };

    const onChangeData = (tags: string[]) =>{
        setState(prevProps => ({...prevProps, tagData: tags}));
        onChange(tags);
    }

    const onChangeEvent = (event: React.ChangeEvent<HTMLInputElement>) =>{
        const {target: {value: inputValue} } = event;
        setState(prevProps => ({...prevProps, value: inputValue.split(",").join("")}));
    }

    const onKeyUpEvent = (event: React.KeyboardEvent<HTMLInputElement>) =>{
        const { key } = event;
        event.preventDefault();
        if(key === 'Enter' || key === ','){
            addTagData();
        } else if(key === 'Backspace' && value.split(",").join("") === ""){
            if(tagData.length){
                removeTagData(tagData.length - 1);
            }
        }
    }

    return (
        <>
            <div className="tag-input">
                {tagData.map((tag, index) => (
                    <span key={index} className="tag label label-info">
                        {tag}
                        <span data-role="remove" onClick={() => removeTagData(index)}/>
                    </span>
                ))}
                <input type="text"
                       width={"100%"}
                       value={value}
                       onChange={onChangeEvent}
                       onKeyUp={onKeyUpEvent} />
            </div>
            <input type="text" value={tags} readOnly={true} style={{display: 'none'}}/>
        </>
    );
};