import React, { useEffect, useState } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useAppDispatch, useAppSelector } from "../../hooks";
import { AdditiveImage, Loader } from "../../helper";
import * as Images from "../../assets/images";
import { AdditiveInterface, getAdditives } from "../../slices";

export const Additives = () => {
    const dispatch = useAppDispatch();
    const [search, setSearch] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        async function getData(){
            await setLoading(true);
            await dispatch(getAdditives({ page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);
        }
        if (!search) {
            getData();
        }
    }, [search])

    const { rows: additives, count: totalAdditives, currentPage } = useAppSelector((state) => state.additives.data);

    const loadNextData = () => {
        let keyword = search ? search : undefined;
        setTimeout(() => {
            dispatch(getAdditives({ keyword, page: currentPage + 1, limit: 10, hasSearched: false }));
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
            await dispatch(getAdditives({ keyword: search, page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);

        }
    }

    return(
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>
                                Additives ({totalAdditives})
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                <input type="text"
                                       placeholder="Search an  additive"
                                       name="search"
                                       disabled={!(totalAdditives > 0 || search)}
                                       onChange={handleChange} />
                                <button className="background-transparent" onClick={handleSearch}>
                                    <img src={Images.SearchSvg} alt=""/>
                                </button>
                            </form>
                        </div>

                        <InfiniteScroll className="row"
                                        dataLength={additives.length || 0}
                                        next={loadNextData}
                                        hasMore={additives.length !== totalAdditives}
                                        loader={<Loader loading={!loading} />}>
                            <AdditiveItems additives={additives}
                                           loading={loading}/>
                        </InfiniteScroll>

                    </div>
                </div>
            </section>
        </>
    )
}


interface AdditiveItemsProps {
    additives: any;
    loading: boolean;
}

const AdditiveItems = ({ additives, loading }: AdditiveItemsProps) =>{

    if(loading){
        return(<Loader loading={loading}/>)
    }
    return(
        <>
            {
                additives.length > 0 ? additives.map((additive: AdditiveInterface, index: number) => {
                        return(
                            <div className="col-sm-6 col-md-3 products pointer-events-none" key={index}>
                                <div className="slider-inner-product slider-inner my-product-screen pointer-events-none">
                                    <AdditiveImage src={Images.DefaultAdditive}
                                                  className="w-100 product-image" alt=""/>
                                    <div className={`overlay-text`}>
                                        <p>{additive.name.toLowerCase()}</p>
                                        <span>{additive.foodCategory?.name}</span>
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