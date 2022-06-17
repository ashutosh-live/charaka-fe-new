import SwiperCore, { Navigation, Pagination } from "swiper";
import { Swiper as SwiperView, SwiperSlide } from "swiper/react";
import * as Images from '../../assets/images';
import React from "react";
import {Link} from "react-router-dom";

SwiperCore.use([Navigation, Pagination]);

interface Props {
    children: any;
}

const Swiper = (props: Props) => {
    const { children } = props;
    return (
        <>
            <SwiperView
                slidesPerView={2}
                slidesPerGroup={1}
                centeredSlides={true}
                loop={false}
                autoHeight={true}
                navigation={{
                    nextEl: '.swiper-button-next',
                    prevEl: '.swiper-button-prev',
                }}
                className="swiper-container"
                breakpoints={{
                    300: {
                        slidesPerView: 1,
                        slidesPerGroup: 1,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    340: {
                        slidesPerView: 2.2,
                        slidesPerGroup: 2,
                        spaceBetween: 15,
                        centeredSlides: false
                    },

                    // when window width is >= 600px
                    600: {
                        slidesPerView: 2,
                        slidesPerGroup: 2,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 900px
                    900: {
                        slidesPerView: 3,
                        slidesPerGroup: 3,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 1200px
                    1200: {
                        slidesPerView: 4,
                        slidesPerGroup: 4,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 1500px
                    1500: {
                        slidesPerView: 5,
                        slidesPerGroup: 5,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 1800px
                    1800: {
                        slidesPerView: 5,
                        slidesPerGroup: 5,
                        spaceBetween: 15,
                        centeredSlides: false
                    }
                }}>
                <>
                    {children}
                </>
                <div className="swiper-button-next">
                    <img src={Images.ChevronRightSvg} alt=""/>
                </div>
                <div className="swiper-button-prev">
                    <img src={Images.ChevronRightSvg} alt=""/>
                </div>
            </SwiperView>
        </>
    );
};

export { SwiperSlide };

interface SwiperViewProps {
    url: string;
    title: string;
    children: any;
    show: boolean;
}

export const SwiperContainer = (props: SwiperViewProps) =>{
    const {title, url, children, show} = props;
    if(!show) return(<></>);
    return(
        <section className="slider-section">
            <div className="container-fluid">
                <h2 className="mb-3 d-flex align-items-center">
                    {title}
                    {
                        (url && url != "#") &&
                        (
                            <Link to={url} className="view-all">
                                <span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg}/>
                            </Link>
                        )
                    }
                </h2>
                {children}
            </div>
        </section>
    )
}

export default Swiper;