import React, { useEffect, useState } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useAppDispatch, useAppSelector } from "../../hooks";
import { Loader, S3PlantImage } from "../../helper";
import * as Images from "../../assets/images";
import { getPlants, PlantImageInterface, PlantInterface } from "../../slices";

export const Plants = () => {
    const dispatch = useAppDispatch();
    const [search, setSearch] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        async function getData(){
            await setLoading(true);
            await dispatch(getPlants({ page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);
        }
        if (!search) {
            getData();
        }
    }, [search])

    const { rows: plants, count: totalPlants, currentPage } = useAppSelector((state) => state.plants.data);

    const loadNextData = () => {
        let keyword = search ? search : undefined;
        setTimeout(() => {
            dispatch(getPlants({ keyword, page: currentPage + 1, limit: 10, hasSearched: false }));
        }, 500);
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setSearch(value);
    }

    const handleSearch = async (event: React.FormEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (search) {
            await setLoading(true);
            await dispatch(getPlants({ keyword: search, page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);

        }
    }

    return(
        <>
            <section className="main-section">
                <div className="container-fluid">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>
                                Plants ({totalPlants})
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                <input type="text"
                                       placeholder="Search an  plant"
                                       name="search"
                                       disabled={!(totalPlants > 0 || search)}
                                       onChange={handleChange} />
                                <button className="background-transparent" onClick={handleSearch}>
                                    <img src={Images.SearchSvg} alt=""/>
                                </button>
                            </form>
                        </div>

                        <InfiniteScroll className="row"
                                        dataLength={plants.length || 0}
                                        next={loadNextData}
                                        hasMore={plants.length !== totalPlants}
                                        loader={<Loader loading={!loading} />}>
                            <PlantItems plants={plants}
                                        loading={loading}/>
                        </InfiniteScroll>

                    </div>
                </div>
            </section>
        </>
    )
}


interface PlantItemsProps {
    plants: any;
    loading: boolean;
}

const PlantItems = ({ plants, loading }: PlantItemsProps) =>{

    if(loading){
        return(<Loader loading={loading}/>)
    }
    return(
        <>
            {
                plants.length > 0 ? plants.map((plant: PlantInterface, index: number) => {
                        let plantsImages = plant.plantsImages;
                        let image = plantsImages && (plantsImages.find((image: PlantImageInterface) => image.default) ?? plantsImages[0]);
                        return(
                            <div className="col-sm-6 col-md-3 products pointer-events-none" key={index}>
                                <div className="slider-inner-product slider-inner my-product-screen plant-image pointer-events-none">
                                    <S3PlantImage image={image} src={Images.DefaultPlant}
                                                  className="product-image" alt=""/>
                                    <div className={`overlay-text`}>
                                        <p>{plant.name.toLowerCase()}</p>
                                    </div>
                                </div>
                            </div>
                        )
                    }) :
                    (<div className="col-12 text-center">
                        <h3>No Data Found</h3>
                    </div>)
            }
        </>
    )
}