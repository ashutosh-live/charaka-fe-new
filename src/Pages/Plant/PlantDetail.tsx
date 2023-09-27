import React from "react";
import {useAppDispatch} from "../../hooks";
import {useNavigate} from "react-router-dom";

export const PlantDetail = () =>{
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    return(
        <>
            <section className="search-banner single-page searchBg">
                <div className="container-fluid">
                    <div className="d-flex mb-2 mt-1">
                        <a href="#" className="backBtn">
                            <i className="fa-solid fa-angle-left me-2"/> Back
                        </a>
                    </div>
                    <div className="searchHeading d-flex flex-wrap mb-2">
                        <div className="searchText black"><strong>Plants Details:</strong> Banana</div>
                    </div>
                </div>

            </section>
        </>
    )
}