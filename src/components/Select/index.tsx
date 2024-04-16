import React, { useCallback, useState } from 'react';
import ReactSelect from 'react-select';
import CreatableSelect from 'react-select/creatable';

type OptionType = {
  label: string;
  value: string | number;
};

export interface ReactSelectInterface {
  target: { name: any; value: number | string | null };
}

type Props = {
  name: string;
  value: string | undefined | number |null;
  options: OptionType[];
  className: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  onChange: (event: any) => void;
  onFocus?: (event: any) => void;
  onBlur?: (event: any) => void;
  menuPosition?:boolean
};

const Select = (props: Props & { selectedIndex?: number }) => {
  const { options, value, name, disabled, onChange, menuPosition,selectedIndex, ...otherProps } = props;

  const onChangeFunction = (selectedOption: any) => {
    onChange({
      target: {
        name: name,
        value: selectedOption ? selectedOption.value : '', // Adjust based on your data structure
      },
      selectedIndex: selectedIndex,
    });
  };

  let selected = null;
  if (options) {
    options.forEach((pair) => {
      if (pair.value === value) {
        selected = pair;
      }
    });
  }

  return (
    <>
      <ReactSelect
        {...otherProps}
        isMulti={false}
        name={name}
        options={options}
        value={selected}
        onChange={onChangeFunction}
        isDisabled={disabled}
        menuPosition ={menuPosition ? 'fixed':undefined}
      />
    </>
  );
};

export interface ReactMultiSelectInterface {
  target: {
    name: string | null;
    value: string[];
  };
}
export interface ProductReactMultiSelectInterface {
  target: {
    name: number | null;
    value: number;
  };
}

type MultiSelectProps = {
  name: string;
  selected: any[];
  options: any[];
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  isClearable?:boolean;
  classManage?:boolean;
  onChange: (event: ReactMultiSelectInterface) => void;
  customClass?:string
};

type MultiSelectTagProps = {
  name: string;
  value: string[];
  options: string[];
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  classManage?:boolean;
  onChange: (event: ReactMultiSelectInterface) => void;
};

export const MultipleSelect = (props: MultiSelectProps) => {
  const { options, name, selected,isClearable,classManage, customClass, onChange, ...otherProps } = props;
  const onChangeFunction = (event: any) => {
    let value = (event && event.map((option) => option.label ? {...option}: option.value)) ?? [];
    onChange({ target: { name: name, value: value } });
  };


  return (
    <>
      <ReactSelect
  
        {...otherProps}
        // className={`${!isClearable ? 'multi-select-tag addproduct': 'multi-select-tag'}`}
        className={` multi-select-tag ${!isClearable && isClearable !== undefined ? ' addproduct': classManage ?'wkSelect':''} ${customClass ? customClass :''}`}
        isMulti={true}
      value={
          selected &&
          selected.map((option) => ({ label: option?.label ? option?.label : option, value: option?.value ? option?.value : option, ...(option?.id ? {id: option?.id}: null) }))
        }
        options={
          options && options.map((option) => ({ label: option?.label ? option?.label : option, value: option?.value ? option?.value : option, ...(option?.id ? {id: option?.id}: null) }))
        }
        isClearable={false}
        onChange={onChangeFunction}
      />
    </>
  );
};

export const MultipleSelectTag = (props: MultiSelectTagProps) => {
  const { options, name, value, onChange, className, ...otherProps } = props;

  const onChangeFunction = (event: any) => {
    let value = (event && event.map((option) => option.value)) ?? [];
    onChange({ target: { name: name, value: value } });
  };

  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const handleInputChange = useCallback((typedOption) => {
    if (typedOption.length > 0) {
      setSearchKeyword(typedOption);
    } else {
      setSearchKeyword('');
    }
  }, []);

  return (
    <>
      <CreatableSelect
        {...otherProps}
        className={`${className ?? ''} ${
          searchKeyword.length > 0 ? '' : 'hide-options'
        }`}
        isMulti={true}
        onInputChange={handleInputChange}
        value={
          value && value.map((option) => ({ label: option, value: option }))
        }
        options={GetSortedValue(options, searchKeyword)}
        onChange={onChangeFunction}
      />
    </>
  );
};

function GetSortedValue(options: any, keyword: string): any[] {
  if (keyword && keyword.length > 0 && options) {
    let keywordLength = keyword.length;
    let searched: any[] = [],
      notSearched: any[] = [];
    try {
      options = options.slice().sort((a, b) => a.length - b.length);
    } catch (e) {}
    options.map((option) => {
      if (
        option.slice(0, keywordLength).toLowerCase() === keyword.toLowerCase()
      ) {
        searched.push({ label: option, value: option });
      } else {
        notSearched.push({ label: option, value: option });
      }
    });

    return [...searched, ...notSearched];
  }
  return [];
}

export default Select;
