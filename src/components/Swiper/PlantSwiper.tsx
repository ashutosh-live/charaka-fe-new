import Swiper, { SwiperSlide } from "./Swiper";
import {PlantInterface, UserProductPhotosInterface} from "../../slices";
import {PlantImage, S3PlantImage} from "../../helper";
import * as Images from '../../assets/images';
import React from "react";

interface Props {
    plants: PlantInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

export const PlantSwiper = (props: Props) => {
    const { plants, onDelete, showDelete } = props;
    return (
        <Swiper>
            {plants && plants.map((plant: PlantInterface, index: number) => {
                let plantsImages = plant.plantsImages;
                let image = plantsImages && (plantsImages.find((image: UserProductPhotosInterface) => image.default_image) ?? plantsImages[0]);
                return (
                    <SwiperSlide key={index}>
                        <div className="slider-inner-product slider-inner full-width pointer-events-none">
                            <S3PlantImage image={image} src={Images.DefaultPlant} alt=""/>
                            <div className={`overlay-text`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(plant.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>}
                                <p>{plant.name.toLowerCase()}</p>
                            </div>
                        </div>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
