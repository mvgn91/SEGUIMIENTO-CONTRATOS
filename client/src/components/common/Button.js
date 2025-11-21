import React from 'react';

const Button = ({
  type = 'button',
  onClick,
  disabled,
  children,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const baseClasses = 'w-full flex justify-center items-center btn py-2.5 px-4 text-base font-medium';
  
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
