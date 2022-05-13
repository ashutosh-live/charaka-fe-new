import {ProductInterface, products} from "./Dashboard";
import React from "react";

const Products = () => {
    return(
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-2 flex-wrap heading">
                            <h2><a href="#">
                                <img src="images/Chevron_LEft.svg" className="me-3" alt=""/>
                            </a> My Products (16)
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                <input type="text" placeholder="Search a Product"/>
                                    <img src="images/search.svg" alt=""/>
                            </form>
                        </div>

                        <div className="row">
                            {products && products.map((product :ProductInterface, index :number)=>{
                                return(
                                    <div className="col-sm-6 col-md-3 mb-4 products" key={index}>
                                        <div className="slider-inner">
                                            <img src={product.url} className="w-100" alt=""/>
                                            <div className="overlay-text">
                                                <button className="delete-icon">
                                                    <img src="images/delete.svg" alt=""/>
                                                </button>
                                                <p>{product.name}</p>
                                                <span>{product.type}</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default Products;
