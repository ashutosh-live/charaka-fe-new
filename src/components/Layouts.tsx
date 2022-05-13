import { useLocation, Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks';
import { AUTH_STATUS, logout } from '../slices/auth';
import Footer from "./Footer";
import Copyright from './Copyright';
import Helmet from 'react-helmet';
import React from "react";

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
                            <img src="images/leaf.png" alt={""}/>
                        </div>
                        <div className="shape5 ">
                            <img src="images/shapes.png" alt={""}/>
                        </div>
                    </div>
                </div>
                <div className="login-page-inner  min-vh-100 d-flex align-items-center ">
                    <div className="container">
                        <div className="row">
                            <div className="col-md-6">
                                <Link to={'/login'} className="logo-white">
                                    <img src="images/white-logo.svg" alt="logo"/>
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
    const location = useLocation();
    const dispatch = useAppDispatch();

    if (authStatus === AUTH_STATUS.FAILED) {
        // Redirect them to the /login page, but save the current location they were
        // trying to go to when they were redirected. This allows us to send them
        // along to that page after they login, which is a nicer user experience
        // than dropping them off on the home page.
        return <Navigate to="/login" state={{from: location}} replace/>;
    }

    const logoutUser = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        dispatch(logout());
    }

    return (
        <>
            <header className="p-3">
                <div className="container">
                    <div className="d-flex header-inner align-items-center  justify-content-lg-start">
                        <Link to={'/'}
                              className="d-flex align-items-center mb-lg-0 me-5 text-dark text-decoration-none col-auto">
                            <img src="images/logo.svg" alt="logo"/>
                        </Link>
                        <ul className="nav col-lg-auto me-lg-auto mb-2 ms-5 justify-content-center mb-md-0">
                            <li><Link className="nav-link" to={'/findReplacement'}>Find Replacements</Link></li>
                            <li><Link className="nav-link" to={'/product'}>My Products</Link></li>
                        </ul>

                        <div className="dropdown text-end ms-auto">
                            <a href="#" className="d-block link-dark text-decoration-none dropdown-toggle "
                               id="dropdownUser1" data-bs-toggle="dropdown" aria-expanded="false">
                                <img src="https://github.com/mdo.png" alt="mdo" width="32" height="32"
                                     className="rounded-circle me-2"/> Jane Goodall
                            </a>
                            <ul className="dropdown-menu text-small" aria-labelledby="dropdownUser1">
                                <li><Link className="dropdown-item" to={'/'}>Change Password</Link></li>
                                <li><Link className="dropdown-item" to={'/login'} onClick={logoutUser}>Logout</Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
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
