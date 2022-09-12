import React, {useState, useEffect, useRef} from "react";
import { useLocation, Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { AUTH_STATUS, logout } from '../../slices';
import { Copyright, Footer } from '.';
import * as Images from '../../assets/images';
import {Base64Image, S3UserImage} from "../../helper";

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
                            <img src={Images.LeafPng} alt={""} />
                        </div>
                        <div className="shape5 ">
                            <img src={Images.ShapesSvg} alt={""} />
                        </div>
                    </div>
                </div>
                <div className="login-page-inner  min-vh-100 d-flex align-items-center ">
                    <div className="container">
                        <div className="row">
                            <div className="col-md-6">
                                <Link to={'/login'} className={`logo-white ${location.pathname === '/login' ? 'disabled' : ''}`}>
                                    <img src={Images.CharakaWhiteLogo} alt="logo" className="charaka-logo" />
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
    const [buttonClick, toggleButton] = useState<boolean>(false);
    const [userFullName, setUserFullName] = useState<string>("");
    let buttonRef = useRef<HTMLButtonElement>();
    const authStatus = useAppSelector((state) => state.auth.status);
    const user = useAppSelector((state) => state.auth.userDetails);
    const location = useLocation();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    useEffect(()=>{
        if(user){
            setUserFullName(`${user.firstName ?? ""} ${user.lastName ?? ""}`);
        } else {
            setUserFullName(``);
        }
    },[user])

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

    const handleButtonEvent = () =>{
        toggleButton(!buttonClick);
    }

    const handleButtonEventData = () =>{
        if(buttonClick && buttonRef){
            try {
                buttonRef.current && buttonRef.current.click();
                toggleButton(!buttonClick);
            } catch (e) {

            }
        }
    }

    return (
        <>
            <header className="header--charaka bg-white">
                <nav className="navbar navbar-expand-lg navbar-light p-0">
                    <div className="container-fluid">
                        <Link to={'/'} className="navbar-brand p-0">
                            <img src={Images.CharakaGreenLogo} alt="logo" className="charaka-logo" />
                        </Link>
                        <button className="navbar-toggler" type="button" data-bs-toggle="collapse"
                                data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent"
                                aria-expanded="false" aria-label="Toggle navigation"
                                ref={buttonRef}
                                onClick={handleButtonEvent}>
                            <span className="navbar-toggler-icon" />
                        </button>
                        <div className="header-nav">
                            <div className="collapse navbar-collapse" id="navbarSupportedContent">
                                <ul className="navbar-nav me-auto mb-lg-0">
                                    <li className="nav-item">
                                        <Link to={"/addProduct"}
                                              onClick={handleButtonEventData}
                                              className={`nav-link ${location.pathname === '/addProduct' ? 'active' : ''}`}>
                                            Add Product
                                        </Link>
                                    </li>
                                    <li className="nav-item">
                                        <Link to={"/products"}
                                              onClick={handleButtonEventData}
                                              className={`nav-link ${location.pathname === '/products' ? 'active' : ''}`}>
                                            My Products
                                        </Link>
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
                                    {
                                        (user && user.profileImage) ?
                                            <S3UserImage user={user} alt="" width="32" height="32"
                                                         className="rounded-circle me-2 avatar-logo"/>
                                            :
                                            <img src={Images.DefaultAvatar} alt="" width="32" height="32"
                                                 className="rounded-circle me-2 avatar-logo"/>
                                    } <span className="user-fullname">{userFullName}</span>
                                </Link>
                                <ul className="dropdown-menu text-small dropdown-menu-end"
                                    aria-labelledby="dropdownUser1">
                                    <li><Link className="dropdown-item" to={'/editProfile'}>My Profile</Link></li>
                                    <li><Link className="dropdown-item" to={'/changePassword'}>Change Password</Link></li>
                                    <li><Link className="dropdown-item" to={'/login'} onClick={logoutUser}>Logout</Link></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </nav>
            </header>

            <div className="main-layout-section">
                <Outlet />
            </div>

            <footer>
                <div className="container-fluid">
                    <div className="row">
                        <Copyright/>
                        <div className="col-sm-6 text-end">
                            <a href="#">Terms & Conditions</a> | <a href="#">Privacy Policy</a>
                        </div>
                        <div className="chat-icon" data-bs-toggle="modal" data-bs-target="#exampleModal">                                   
                          <img src={Images.ChatIcon} alt="" className="" />
                        </div>
                    </div>
                </div>                
                <div className="modal fade chatBlock-container" id="exampleModal" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
                    <div className="modal-dialog ">
                        <div className="modal-content">
                            <div className="modal-body">
                                <div className="chat-Listing-block">                            
                                    <div className="modal-header">      
                                        <div className="chat-header">
                                            <h3>WEHELP</h3>
                                            <ul className="chatRight">          
                                                <li>
                                                    <Link to="javascript:void(0);">
                                                        <img src={Images.AddIcon} alt="" className="" />
                                                    </Link>
                                                </li>
                                                <li>
                                                    <Link to="javascript:void(0);">
                                                        <img src={Images.DotIcon} alt="" className="" />
                                                    </Link>
                                                </li>
                                            </ul>        
                                        </div>
                                    </div>
                                    <div className="modal-body">      
                                        <div className="chat-search">
                                            <button>
                                                <img src={Images.SearchIcon} alt="" className="" />
                                            </button>
                                            <input type="text" placeholder="Search" />                                    
                                        </div>
                                        <ul className="nav nav-tabs" id="myTab" role="tablist">
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#home" type="button" role="tab" aria-controls="home" aria-selected="true">
                                                  <img src={Images.ClockIcon} alt="" className="" />
                                                </button>          
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profile" type="button" role="tab" aria-controls="profile" aria-selected="false">
                                                  <img src={Images.ClockIcon} alt="" className="" />
                                                </button>                      
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link" id="contact-tab" data-bs-toggle="tab" data-bs-target="#contact" type="button" role="tab" aria-controls="contact" aria-selected="false">
                                                   <img src={Images.ClockIcon} alt="" className="" />
                                                </button>                      
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button className="nav-link" id="spilt-tab" data-bs-toggle="tab" data-bs-target="#spilt-tab" type="button" role="tab" aria-controls="spilt-tab" aria-selected="false">
                                                   <img src={Images.ClockIcon} alt="" className="" />
                                                </button>                      
                                            </li>
                                        </ul>      
                                        <div className="tab-content" id="myTabContent">              
                                            <div className="tab-pane fade show active" id="home" role="tabpanel" aria-labelledby="home-tab">        
                                                <ul className="chat-listing-section">
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Michael Harris</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>           
                                                        </div>                              
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />                
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Steve Jobas</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>           
                                                        </div>                              
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />                
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Margaret</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>           
                                                        </div>                              
                                                    </li>
                                                    <li className="active">
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />               
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Williams</span>
                                                                <div className="animate-user-message text-truncate mb-0">
                                                                    typing
                                                                    <strong className="animate-typing">
                                                                    <strong className="dot ms-1"></strong>
                                                                    <strong className="dot ms-1"></strong>
                                                                    <strong className="dot ms-1"></strong>
                                                                    </strong>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />                
                                                            </div>
                                                            <div className="status-content">
                                                                <span>O'Connor</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                               <img src={Images.UserImage} alt="" className="" />                
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Tremblay</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                               <img src={Images.UserImage} alt="" className="" />                 
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Anderson</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />                
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Roy</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>
                                                        </div>
                                                    </li>
                                                    <li>
                                                        <div className="chatUser-info">
                                                            <div className="status-badge active">
                                                                <img src={Images.UserImage} alt="" className="" />               
                                                            </div>
                                                            <div className="status-content">
                                                                <span>Smith</span>
                                                                <p>how are you</p>
                                                                <i>7/4/22 1:35 PM</i>                  
                                                            </div>
                                                            <div className="notification-count">7</div>
                                                        </div>
                                                    </li>            
                                                </ul>
                                            </div>  
                                            <div className="tab-pane fade" id="profile" role="tabpanel" aria-labelledby="profile-tab">...</div>
                                            <div className="tab-pane fade" id="contact" role="tabpanel" aria-labelledby="contact-tab">...</div>
                                            <div className="tab-pane fade" id="contact" role="tabpanel" aria-labelledby="spilt-tab">...</div>
                                        </div>
                                    </div>                        
                                </div>  
                                <div className="chat-detail-container">
                                    <Link to="#" className="closeChat" data-bs-dismiss="modal" aria-label="Close">
                                        <img src={Images.CloseChat} alt="" className="" /> 
                                    </Link>      
                                    <div className="chating-header">
                                        <h3>Williams</h3>
                                        <ul className="chatRight">
                                            <li>
                                                <Link to="javascript:void(0);">
                                                <span>
                                                    <img src={Images.CallIcon} alt="" className="imgFirst" /> 
                                                    <img src={Images.CallIconHover} alt="" className="imgHover" /> 
                                                </span>
                                                </Link>
                                            </li>
                                            <li>
                                                <Link to="javascript:void(0);">
                                                <span>
                                                    <img src={Images.VideoIcon} alt="" className="imgFirst" /> 
                                                    <img src={Images.VideoIconHover} alt="" className="imgHover" /> 
                                                </span>
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="converstion-container">
                                        <ul className="converstion-listing">
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" /> 
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="rightMeassage">
                                                <div className="status-badge rightSet">
                                                    <img src={Images.UserImage} alt="" className="" /> 
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>print, and publishing industries for previewing layouts and visual mockups.</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>Ut enim ad minim veniam</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="rightMeassage">
                                                <div className="status-badge rightSet">
                                                    <img src={Images.UserImage} alt="" className="" />	
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>origins, as well as a random</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>Giving information on its origins, as well as a random</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="rightMeassage">
                                                <div className="status-badge rightSet">
                                                    <img src={Images.UserImage} alt="" className="" />	
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>You signed out of your account It's a good idea to close all browser windows.</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="chat-day-title"><span className="title">Today</span></div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>Reference site about Lorem Ipsum, giving information on its origins, as well as a random</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="rightMeassage">
                                                <div className="status-badge rightSet">
                                                    <img src={Images.UserImage} alt="" className="" />	
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>print, and publishing industries for previewing layouts and visual mockups.</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>Ut enim ad minim veniam</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li className="rightMeassage">
                                                <div className="status-badge rightSet">
                                                    <img src={Images.UserImage} alt="" className="" />	
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>print, and publishing industries for previewing layouts and visual mockups.</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="status-badge">
                                                    <img src={Images.UserImage} alt="" className="" />
                                                </div>
                                                <div className="status-content">
                                                    <div className="received_withd_msg">
                                                        <p>Ut enim ad minim veniam</p>
                                                        <span className="time_date"> 4:16 PM | August 10</span>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="type_msg">
                                        <textarea type="text" className="write_msg" placeholder="Type a message"></textarea>
                                        <div className="input_msg_write">
                                            <ul className="action-Icon">
                                                <li>
                                                    <img src={Images.SmileIcon} alt="" className="" />
                                                </li>
                                                <li>
                                                    <img src={Images.AttachIcon} alt="" className="" />
                                                </li>
                                                <li>
                                                    <img src={Images.SendIcon} alt="" className="" />
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>     
                        </div>
                    </div>
                </div>
            </footer>
        </>
    )
};