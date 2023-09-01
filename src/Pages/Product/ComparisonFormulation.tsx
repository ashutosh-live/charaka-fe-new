import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData, Loader } from '../../helper';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { Link } from 'react-router-dom';
import React, { useEffect, useState, useRef } from 'react';

import { Button, Tooltip } from '@mui/material';
import Select, { MultipleSelect, ProductReactMultiSelectInterface, ReactMultiSelectInterface } from '../Select';



export const ComparisonFormulation = () => {
  const dispatch = useAppDispatch();


  return (
    <>
        <div className="main-section">
            <div className="container-fluid">
            <div className="inner-section comparision-sec">
                    
                <h2 className="mt-0">Product Formulations</h2>
                <div className="">
                                    <div className="row">
                                        <div className="col-sm-12">
                                            <div className="accordion" id="accordionExample">

                                                <AccordionItem title={"IC Trail 34"}
                                                            hide={false}
                                                            defaultOpen={true}
                                                            id={"accordion-item-1"}
                                                            child_attributes={["Functional Information", "Physico Chemical and Mechanical Properties", "Organoleptic/Sensory Properties", "Nutrional Information Properties"]}
                                                            />

                                            </div>
                                        </div>

                                    </div>
                </div>
    
            </div>
            </div>
        </div>
    </>
  );
};


interface AccordionItemPropsInterface {
  setFunctionComponent: Function;
  title: string;
  child_attributes: string[];
  active_function: string;
  id: string;
  hide?: boolean;
  defaultOpen?: boolean;
}

const AccordionItem = (props: AccordionItemPropsInterface) => {
  const { hide, setFunctionComponent, title, child_attributes, active_function, id, defaultOpen } = props;
  if (hide) return null;
  return (
      <div className="accordion-item">
          <h2 className="accordion-header" id="headingOne">
              <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${id}`}
                      aria-expanded="true"
                      aria-controls={id}>
                  {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
              </button>
          </h2>
          <div id={id} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
               aria-labelledby="headingOne" data-bs-parent="#accordionExample">
              <div className="accordion-body">
                  <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Ingredients</th>
                                <th>Percentage</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Sorbitol</td>
                                <td>46</td>
                            </tr>
                            <tr>
                                <td>Caster Sugar</td>
                                <td>37.9</td>
                            </tr>
                            <tr>
                                <td>Pea Protein Powder</td>
                                <td>68.7</td>
                            </tr>
                        </tbody>
                    </table>
                  </div>
              </div>
          </div>
      </div>
  )
}











