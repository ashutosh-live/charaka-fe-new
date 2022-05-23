import { useLocation, Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks';
import { AUTH_STATUS, logout } from '../slices/auth';
import Footer from "./Footer";
import Copyright from './Copyright';
import Helmet from 'react-helmet';
import React from "react";
import LeafImage from '../images/leaf.png';
import Logo from '../images/white-logo.svg';
import ShapesImage from '../images/shapes.png';

export const BaseLayout = () => {
    const authStatus = useAppSelector((state) => state.auth.status);
    const location = useLocation();

    if (authStatus === AUTH_STATUS.SUCCESS) {
        // Redirect them to the /login page, but save the current location they were
        // trying to go to when they were redirected. This allows us to send them
        // along to that page after they login, which is a nicer user experience
        // than dropping them off on the home page.
        return <Navigate to="/" state={{from: location}} replace/>;
    }

    return (
        <>
            <section className="login-page min-vh-100 position-relative">
                <div className="overlay-section d-flex w-100 position-absolute top-0 end-0 start-0 bottom-0 flex-wrap">
                    <div className="d-flex w-100 shapes--top">
                        <div className="shape1"/>
                        <div className="shape2"/>
                        <div className="shape3"/>
                    </div>
                    <div className="d-flex  w-100 shapes--bottom">
                        <div className="shape4">
                            <img src={LeafImage} alt={""} />
                        </div>
                        <div className="shape5 ">
                            <img src={ShapesImage} alt={""} />
                        </div>
                    </div>
                </div>
                <div className="login-page-inner  min-vh-100 d-flex align-items-center ">
                    <div className="container">
                        <div className="row">
                            <div className="col-md-6">
                                <Link to={'/login'} className="logo-white">
                                    <img src={Logo} alt="logo" />
                                </Link>
                                <h1>The <span>Live Green Co</span> is a foodtech company, with the vision of
                                    accelerating the world's transition to healthy and sustainable food using
                                    proprietary technology.</h1>
                            </div>
                            <div className="col-md-6">
                                <Outlet/>
                            </div>
                        </div>
                    </div>
                </div>
                <Footer/>
            </section>
        </>
    )

}


export const PrivateLayout = () => {
    const authStatus = useAppSelector((state) => state.auth.status);
    const user = useAppSelector((state) => state.auth.userDetails);
    const location = useLocation();
    const dispatch = useAppDispatch();

    if (authStatus === AUTH_STATUS.FAILED) {
        // Redirect them to the /login page, but save the current location they were
        // trying to go to when they were redirected. This allows us to send them
        // along to that page after they login, which is a nicer user experience
        // than dropping them off on the home page.
        return <Navigate to="/login" state={{from: location}} replace/>;
    }

    const logoutUser = (event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
        event.preventDefault();
        dispatch(logout());
    }

    let userFullName = "";
    if(user){
        userFullName = `${user.firstName.toString()} ${user.lastName.toString()}`;
    }

    return (
        <>
            <header className="header--charaka bg-white">
                <nav className="navbar navbar-expand-lg navbar-light p-0">
                    <div className="container-fluid">
                        <Link to={'/'}
                              className="d-flex align-items-center mb-lg-0 me-5 text-dark text-decoration-none col-auto">
                            <img src="images/logo.svg" alt="logo"/>
                        </Link>
                        <button className="navbar-toggler" type="button" data-bs-toggle="collapse"
                                data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent"
                                aria-expanded="false" aria-label="Toggle navigation">
                            <span className="navbar-toggler-icon"/>
                        </button>
                        <div className="header-nav">
                            <div className="collapse navbar-collapse" id="navbarSupportedContent">
                                <ul className="navbar-nav me-auto mb-lg-0">
                                    <li className="nav-item">
                                        <Link className="nav-link active" to={'/AddProduct'}>Add Product</Link>
                                    </li>
                                    <li className="nav-item">
                                        <Link className="nav-link" to={'/product'}>My Products</Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div className="d-flex">
                            <div className="dropdown text-end ms-auto">
                                <Link className="d-block link-dark text-decoration-none dropdown-toggle"
                                      data-bs-toggle="dropdown"
                                      aria-expanded="false"
                                      to={'#'}>
                                    <img src="https://github.com/mdo.png" alt="mdo" width="32" height="32"
                                         className="rounded-circle me-2"/> {userFullName}
                                </Link>
                                <ul className="dropdown-menu text-small dropdown-menu-end" aria-labelledby="dropdownUser1">
                                    <li><Link className="dropdown-item" to={'/'}>Change Password</Link></li>
                                    <li><Link className="dropdown-item" to={'/login'} onClick={logoutUser}>Logout</Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </nav>
            </header>

            <Outlet/>

            <Helmet>
                <script src="https://code.jquery.com/jquery-2.2.0.min.js" type="text/javascript"/>
                <script src={"/js/popper.min.js"} type="text/javascript"/>
                <script src={"/js/bootstrap.min.js"} type="text/javascript"/>
            </Helmet>
            <footer>
                <div className="container-fluid">
                    <div className="row">
                        <Copyright/>
                        <div className="col-sm-6 text-end">
                            <a href="#">Terms & Conditions</a> | <a href="#">Privacy Policy</a>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    )
};
