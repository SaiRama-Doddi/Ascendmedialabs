import React from 'react';
import { Link, LinkProps } from 'react-router-dom';
import { IS_EDUTECH_HOST, MAIN_URL } from '../constants';

/**
 * Router link that behaves correctly on the edutech.* subdomain:
 * the subdomain only owns the Edutech pages, so every other internal path
 * (Home, Services, Contact...) points to the main site instead of staying on the subdomain.
 */
export const SmartLink = ({ to, children, ...rest }: LinkProps) => {
  const path = typeof to === 'string' ? to : '';
  const isEdutechPath = path.startsWith('/edutech');
  if (IS_EDUTECH_HOST && path.startsWith('/') && !isEdutechPath) {
    const { className, style, onClick, ['aria-label']: ariaLabel } = rest as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a href={`${MAIN_URL}${path}`} className={className} style={style} onClick={onClick} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return <Link to={to} {...rest}>{children}</Link>;
};

export default SmartLink;
