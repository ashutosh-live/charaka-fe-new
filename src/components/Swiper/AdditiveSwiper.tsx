import Swiper, { SwiperSlide } from "./Swiper";
import { AdditiveInterface } from "../../slices";
import * as Images from '../../assets/images';
import { AdditiveImage } from "../../helper";
import React from "react";

interface Props {
    additives: AdditiveInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

export const AdditiveSwiper = (props: Props) => {
    const { additives, onDelete, showDelete } = props;
    return (
        <Swiper>
            {additives && additives.map((additive: AdditiveInterface, index: number) => {
                return (
                    <SwiperSlide key={index}>
                        <div className="slider-inner-product slider-inner full-width pointer-events-none">
                            <AdditiveImage src={Images.DefaultAdditive}/>
                            <div className={`overlay-text`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(additive.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>}
                                <p>{(additive.name).toLowerCase()}</p>
                                <span>{additive.foodCategory?.name}</span>
                            </div>
                        </div>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
