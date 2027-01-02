import React, { useState } from 'react';
// import logo from '../../../public/tdn-logo.png';
import logo from '../../assets/tdng-logo.png';
import classes from './header.module.scss';
import OpenMenuBtn from '../menu/OpenMenuBtn';
import Menu from '../menu/Menu';
import NotificationBell from '../notifications/NotificationBell';
import AccountButton from '../account/AccountButton';

const Header = () => {
  const [openMenu,setOpenMenu ]= useState(false)
  return (
    <>
    <div className={classes.header}>
        <div className={classes.logo}>
          <img src={logo} alt="Logo" /> 
        </div>
        <NotificationBell />
        <AccountButton />
        {/* <OpenMenuBtn setOpenMenu={setOpenMenu} openMenu={openMenu}/> */}
    </div>
      {/* <Menu  setOpenMenu={setOpenMenu} openMenu={openMenu}/> */}
    </>
  );
};

export default Header;
