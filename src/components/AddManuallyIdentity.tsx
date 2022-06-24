
const AddManuallyIdentity = () => {
    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-5 flex-wrap heading">
                            <h2>
                                <a href="#">
                                    <img src="/images/Chevron_LEft.svg" className="me-3" alt=""/>
                                </a> Upload Label
                            </h2>
                        </div>


                        <div className="row">
                            <div className="col-sm-3 productImg">
                                <div className="upImg">
                                    <img src="/images/pexels-photo-3002099 1.jpg" alt=""/>
                                </div>
                            </div>
                            <div className="col-sm-9 productDetail">
                                <h4>Product Name</h4>
                                <p>Ice Cream</p>
                                <span>Dessert</span>
                                <div className="productBtnOuter">
                                    <a href="#" className="productBtn">
                                        Edit Product
                                        <img src="/images/edit.svg" alt=""/>
                                    </a>
                                    <a href="#" className="productBtn">Delete Product <img src="/images/dlt.svg" alt=""/></a>
                                    <a href="#" className="productBtn">Share Product <img src="/images/share.svg"
                                                                                          alt=""/></a>
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-sm-7 uiTabs">
                                <div className="tabsInner">
                                    <div className="mb-3 d-flex align-items-baseline">
                                        <img src="/images/info-icon.svg" className="me-2"/>
                                        Please use any of the below method to start finding replacements
                                    </div>
                                    <ul className="nav nav-tabs" id="myTab" role="tablist">
                                        <li className="nav-item" role="presentation">
                                            <button className="nav-link" id="home-tab" data-bs-toggle="tab"
                                                    data-bs-target="#home" type="button" role="tab"
                                                    aria-controls="home" aria-selected="true">
                                                <div className="img-section">
                                                    <img className="darkImg" src="/images/uploadlabelgreen.svg" alt=""/>
                                                    <img className="lightImg" src="/images/uploadlabellight.svg" alt=""/>
                                                </div>
                                                <span><img src="/images/download-black.svg" alt=""/> Upload Label</span>
                                            </button>
                                        </li>
                                        <li className="nav-item" role="presentation">
                                            <button className="nav-link" id="profile-tab" data-bs-toggle="tab"
                                                    data-bs-target="#profile" type="button" role="tab"
                                                    aria-controls="profile" aria-selected="false">
                                                <div className="img-section">
                                                    <img className="darkImg" src="/images/scan.svg" alt=""/>
                                                    <img className="lightImg" src="/images/scan-light.svg" alt=""/>
                                                </div>
                                                <span><img src="/images/scan-black.svg" alt=""/> Scan Label</span>
                                            </button>
                                        </li>
                                        <li className="nav-item" role="presentation">
                                            <button className="nav-link" id="messages-tab" data-bs-toggle="tab"
                                                    data-bs-target="#messages" type="button" role="tab"
                                                    aria-controls="messages" aria-selected="false">
                                                <div className="img-section">
                                                    <img className="darkImg" src="/images/manual.svg" alt=""/>
                                                    <img className="lightImg" src="/images/manual-light.svg" alt=""/>
                                                </div>
                                                <span><img src="/images/plus.svg" alt=""/> Add Manual</span>
                                            </button>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div className="col-sm-5 TabsContent">
                                <div className="tab-content">
                                    <div className="tab-pane active" id="home1" role="tabpanel"
                                         aria-labelledby="home-tab">
                                        <div className="SeePreview">
                                            <img src="/images/thumnail.svg" alt=""/>
                                            <span>
					Add products <br/>
					to see preview
					</span>
                                        </div>
                                    </div>
                                    <div className="tab-pane" id="home" role="tabpanel" aria-labelledby="home-tab">
                                        <label>Label Preview</label>
                                        <div className="labelPreview">
                                            <img src="/images/image 5.jpg"/>
                                        </div>
                                        <div
                                            className="d-flex justify-content-center   flex-wrap align-items-center mt-5 labelBTn">
                                            <button className="btn-outline">Upload Again</button>
                                            <button className="btn-primary">Identify Additives</button>
                                        </div>
                                    </div>
                                    <div className="tab-pane" id="profile" role="tabpanel"
                                         aria-labelledby="profile-tab">
                                        <label>Label Preview</label>
                                        <div className="labelPreview">
                                            <img src="/images/image 8.jpg"/>
                                        </div>
                                        <div
                                            className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                            <button className="btn-primary">
                                                <img className="me-2" src="/images/camera.svg" alt=""/> Scan photo
                                            </button>
                                        </div>
                                    </div>
                                    <div className="tab-pane" id="messages" role="tabpanel"
                                         aria-labelledby="messages-tab">
                                        <label>Ingredients Preview</label>

                                        <div className="form-group Tag">
                                            <input type="text"
                                                   value="COCOA (PROCESSED WITH ALKALI), ALMONDS, COCOA POWDER, SUNFLOWER LECITHIN, GUAR GUM, VANILLA EXTRACT"
                                                   onChange={()=>{}}
                                                   data-role="tagsinput" className="form-control"/>
                                        </div>

                                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                            <button className="btn-primary">Submit</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div className="additivesList">
                            <h4>Additives List</h4>

                            <div className="addTables">
                                <div className="table-responsive">
                                    <table className="table table-striped">
                                        <thead>
                                        <tr>
                                            <th scope="col">
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={() => {}}
                                                           id="flexCheckChecked"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked">
                                                        Additives
                                                    </label>
                                                </div>
                                            </th>
                                            <th scope="col">E-Number</th>
                                            <th scope="col">Functionality</th>
                                            <th scope="col" className="text-end">
                                                <a href="#" className="addADDItive">
                                                    <img className="me-2" src="/images/plus-green.svg" alt=""/> Add
                                                    Additives
                                                </a>
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody>

                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked0"/>
                                                    <label className="form-check-label "
                                                           htmlFor="flexCheckChecked0">
                                                        ALMOND MILK (WATER ALMONDS)
                                                    </label>
                                                </div>
                                            </td>
                                            <td>E501</td>
                                            <td>Lorem ipsum dolor sit amet.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>


                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked1"/>
                                                    <label className="form-check-label  orange"
                                                           htmlFor="flexCheckChecked1">
                                                        LIQUID SUGAR (SUGAR, WATER)
                                                    </label>
                                                    <i className="ms-2 fa-solid fa-circle-info"/>
                                                </div>
                                            </td>
                                            <td>Allergen</td>
                                            <td>Ut enim ad minim veniam, quis nostrud exercitation.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked2"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked2">
                                                        COCONUT OIL
                                                    </label>
                                                </div>
                                            </td>
                                            <td>Allergen</td>
                                            <td>Excepteur sint occaecat cupidatat non proident.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>


                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked4"/>
                                                    <label className="form-check-label red"
                                                           htmlFor="flexCheckChecked4">
                                                        ALMOND MILK (WATER ALMONDS)
                                                    </label>
                                                    <i className="ms-2 fa-solid fa-circle-info"/>
                                                </div>
                                            </td>
                                            <td>E501</td>
                                            <td>Lorem ipsum dolor sit amet.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>


                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked5"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked5">
                                                        LIQUID SUGAR (SUGAR, WATER)
                                                    </label>
                                                </div>
                                            </td>
                                            <td>Allergen</td>
                                            <td>Ut enim ad minim veniam, quis nostrud exercitation.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked6"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked6">
                                                        COCONUT OIL
                                                    </label>
                                                </div>
                                            </td>
                                            <td>Allergen</td>
                                            <td>Excepteur sint occaecat cupidatat non proident.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>


                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked7"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked7">
                                                        ALMOND MILK (WATER ALMONDS)
                                                    </label>
                                                </div>
                                            </td>
                                            <td>E501</td>
                                            <td>Lorem ipsum dolor sit amet.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>


                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked8"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked8">
                                                        LIQUID SUGAR (SUGAR, WATER)
                                                    </label>
                                                </div>
                                            </td>
                                            <td>Allergen</td>
                                            <td>Ut enim ad minim veniam, quis nostrud exercitation.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#"><img src="/images/edit.svg" alt=""/></a>
                                                <a className="tableBtn" href="#"><img src="/images/dlt.svg" alt=""/></a>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td>
                                                <div className="form-check">
                                                    <input className="form-check-input"
                                                           type="checkbox"
                                                           onChange={()=> {}}
                                                           id="flexCheckChecked9"/>
                                                    <label className="form-check-label"
                                                           htmlFor="flexCheckChecked9">
                                                        COCONUT OIL
                                                    </label>
                                                </div>
                                            </td>
                                            <td>Allergen</td>
                                            <td>Excepteur sint occaecat cupidatat non proident.</td>
                                            <td className="text-end">
                                                <a className="tableBtn" href="#">
                                                    <img src="/images/edit.svg" alt=""/>
                                                </a>
                                                <a className="tableBtn" href="#">
                                                    <img src="/images/dlt.svg" alt=""/>
                                                </a>
                                            </td>
                                        </tr>

                                        </tbody>
                                    </table>
                                </div>
                            </div>


                            <h4 className="mt-4">Selected Replacements</h4>

                            <div className="addTables">
                                <ul className="tableUl">
                                    <li><a href="#" className="active">Analysis</a></li>
                                    <li><a href="#">Lab Work</a></li>
                                    <li><a href="#">Sustainability</a></li>
                                    <li><a href="#">ML / Discovery</a></li>
                                    <li><a href="#">Ancestral Wisdom</a></li>
                                    <li><a href="#">Formulation / Ratios</a></li>
                                </ul>
                                <div className="table-responsive">
                                    <table className="table withoutStrips">
                                        <thead>
                                        <tr>
                                            <th scope="col">
                                                Plant name
                                            </th>
                                            <th scope="col">Food Category</th>
                                            <th scope="col">Functionalities</th>
                                            <th scope="col"/>
                                        </tr>
                                        </thead>
                                        <tbody>

                                        <tr>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="avatarImg">
                                                        <img src="/images/banana 2.png"/>
                                                    </div>
                                                    <span>Banana</span>
                                                </div>
                                            </td>
                                            <td>Sweetener, Flavouring</td>
                                            <td>Texturizer, Emulsifier, Anticaking agent, Bulking agent</td>
                                            <td className="text-end">
                                                <div className="dropdown whDropdown text-end ms-auto">
                                                    <a href="#"
                                                       className="d-block link-dark text-decoration-none dropdown-toggle "
                                                       id="dropdownUser1" data-bs-toggle="dropdown"
                                                       aria-expanded="false">
                                                        <img src="/images/ellipse.svg"/>
                                                    </a>
                                                    <ul className="dropdown-menu text-small"
                                                        aria-labelledby="dropdownUser1">
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-solid fa-circle-plus"/> Add Logs
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-solid fa-eye"/> View Replacement
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-regular fa-trash-can"/> Remove
                                                                Replacement
                                                            </a>
                                                        </li>
                                                    </ul>
                                                </div>

                                            </td>
                                        </tr>


                                        <tr>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="avatarImg">
                                                        <img src="/images/banana 2.png"/>
                                                    </div>
                                                    <span>Banana</span>
                                                </div>
                                            </td>
                                            <td>Sweetener, Flavouring</td>
                                            <td>Texturizer, Emulsifier, Anticaking agent, Bulking agent</td>
                                            <td className="text-end">

                                                <div className="dropdown whDropdown text-end ms-auto">
                                                    <a href="#"
                                                       className="d-block link-dark text-decoration-none dropdown-toggle "
                                                       id="dropdownUser1" data-bs-toggle="dropdown"
                                                       aria-expanded="false">
                                                        <img src="/images/ellipse.svg"/>
                                                    </a>
                                                    <ul className="dropdown-menu text-small"
                                                        aria-labelledby="dropdownUser1">
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-solid fa-circle-plus"/> Add Logs
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-solid fa-eye"/> View Replacement
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-regular fa-trash-can"/> Remove
                                                                Replacement
                                                            </a>
                                                        </li>
                                                    </ul>
                                                </div>

                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="avatarImg">
                                                        <img src="/images/banana 2.png"/>
                                                    </div>
                                                    <span>Banana</span>
                                                </div>
                                            </td>
                                            <td>Sweetener, Flavouring</td>
                                            <td>Texturizer, Emulsifier, Anticaking agent, Bulking agent</td>
                                            <td className="text-end">

                                                <div className="dropdown whDropdown text-end ms-auto">
                                                    <a href="#"
                                                       className="d-block link-dark text-decoration-none dropdown-toggle "
                                                       id="dropdownUser1" data-bs-toggle="dropdown"
                                                       aria-expanded="false">
                                                        <img src="/images/ellipse.svg"/>
                                                    </a>
                                                    <ul className="dropdown-menu text-small"
                                                        aria-labelledby="dropdownUser1">
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-solid fa-circle-plus"/> Add Logs
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-solid fa-eye"/> View Replacement
                                                            </a>
                                                        </li>
                                                        <li>
                                                            <a className="dropdown-item" href="#">
                                                                <i className="fa-regular fa-trash-can"/> Remove
                                                                Replacement
                                                            </a>
                                                        </li>
                                                    </ul>
                                                </div>

                                            </td>
                                        </tr>

                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <div className="d-flex mt-4 d-flex justify-content-end align-items-center flex-wrap">
                            <button className="btn-primary ms-3">Search Plant Replacement</button>
                        </div>

                    </div>
                </div>
            </section>
        </>
    )
}

export default AddManuallyIdentity;
