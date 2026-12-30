import React from 'react';
import logoImage from '../../assests/logo.webp';

export default function BrandLogo({ iconOnly = false }) {
  return <div className={`brand-lockup${iconOnly ? ' brand-icon-only' : ''}`}>
    <img className="brand-logo-image" src={logoImage} alt="ManageFlow Project Management System"/>
  </div>;
}
