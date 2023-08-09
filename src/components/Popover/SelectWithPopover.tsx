import React, { useState,useEffect, useRef } from 'react';
import Popover from './Popover';

interface Option {
    label: string;
    value: string | number;
}

interface SelectWithPopoverProps {
    name?: string;
    value: string | undefined | number | null;
    options: Option[];
    className: string;
    placeholder?: string;
    activeIndexValue?: number;
    required?: boolean;
    disabled?: boolean;
    onChange: (event: any) => void;
    onFocus?: (event: any) => void;
    onBlur?: (event: any) => void;
}

const SelectWithPopover: React.FC<SelectWithPopoverProps> = ({ options, value, name, activeIndexValue, onChange, placeholder, ...otherProps }) => {
  const [activeIndex, setActiveIndex] = useState<number | null|undefined>(null);
  const selectRef = useRef<HTMLDivElement>(null);
  const togglePopover = () => {
    setActiveIndex(activeIndex === activeIndexValue ? null : activeIndexValue);
  };

  const handleOptionSelect = (option: Option, index: number) => {
    onChange({ target: { name: name, value: option.value ?? '' } });
    setActiveIndex(null);
  };

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setActiveIndex(null);
      }
    };

    document.addEventListener('click', handleDocumentClick);

    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, []);
  
  let selected : Option | null = null;
  if (options) {
    options &&
      options.map((pair) => {
        if (pair.value === value) {
          selected = pair;
        }
      });
  }
  
  return (
    <div className={otherProps.className}>
    <div className="select" ref={selectRef} onClick={togglePopover}>
      {selected ? selected?.label : placeholder}
      <svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" className="css-tj5bde-Svg"><path d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"></path></svg>
    </div>
    {activeIndex === activeIndexValue && selectRef.current && (
      <Popover isOpen={true} targetRef={selectRef}>
        <ul className="options">
          {options.map((option, index) => (
            <li className={`${option.value === selected?.value ? 'li-active' : ''}`} key={option.value} onClick={() => handleOptionSelect(option, index)}>
              {option.label}
            </li>
          ))}
        </ul>
      </Popover>
    )}
  </div>
  );
};

export default SelectWithPopover;
