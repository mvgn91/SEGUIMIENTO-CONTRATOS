import React from 'react';
import { FiAlertCircle } from 'react-icons/fi';

const Input = ({
  id,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  label,
  error,
  icon: Icon,
  ...props
}) => {
  return (
    <div>
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="relative mt-1 rounded-md shadow-sm">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-gray-400" />
          </div>
        )}
        <input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`form-input ${error ? 'border-red-300' : 'border-gray-300'} ${Icon ? 'pl-10' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <div className="mt-1 flex items-center text-sm text-red-600">
          <FiAlertCircle className="h-4 w-4 mr-1" />
          {error}
        </div>
      )}
    </div>
  );
};

export default Input;
