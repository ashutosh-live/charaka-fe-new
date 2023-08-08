import React from 'react';
import { Popper } from 'react-popper';

interface PopoverProps {
  isOpen: boolean;
  targetRef: React.RefObject<HTMLDivElement>;
  children: React.ReactNode;
}

const Popover: React.FC<PopoverProps> = ({ isOpen, targetRef, children }) => {
  return (
    <Popper placement="bottom" referenceElement={targetRef.current} strategy="fixed">
      {({ ref, style, placement, arrowProps }) => (
        <div ref={ref} style={style} data-placement={placement} className={`popover ${isOpen ? 'open' : ''}`}>
          {children}
          <div ref={arrowProps.ref} style={arrowProps.style} className="popover-arrow" />
        </div>
      )}
    </Popper>
  );
};

export default Popover;
