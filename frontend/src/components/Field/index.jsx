import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import Select from "../Select";
import "./index.css";

export const INPUT_CLASS = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm";

export const Label = ({ children }) => (
  <label className="block text-sm font-medium">
    {children}
  </label>
);

export const Input = ({ value, disabled, name, onChange, ...props }) => (
  <input
    value={value}
    disabled={disabled}
    name={name}
    type="text"
    onChange={onChange}
    className={`${INPUT_CLASS}${disabled ? " bg-gray-500" : ""}`}
    {...props}
  />
);

export const TextField = ({
  label = "",
  value = "",
  disabled = false,
  name = "",
  onChange = null,
  className = ""
}) => {
  const { t } = useTranslation();

  return (
    <div className={className}>
      {label && (<Label>{t(label)}</Label>)}
      <Input
        value={value}
        disabled={disabled}
        name={name}
        type="text"
        onChange={onChange}
      />
    </div>
  );
};

export const TextareaField = ({
  label = "",
  value = "",
  disabled = false,
  name = "",
  onChange = null,
  className = "",
  rows = 4,
  alt = ""
}) => {
  const textareaRef = useRef(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  const handleInput = (e) => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
    if (onChange) onChange(e);
  };

  return (
    <div className={className}>
      {label && (<Label>{t(label)}</Label>)}
      <textarea
        ref={textareaRef}
        disabled={disabled}
        value={value}
        name={name}
        onChange={handleInput}
        className={INPUT_CLASS}
        rows={rows}
      />
      {alt && (<Alt>{alt}</Alt>)}
    </div>
  );
};

export const Alt = ({ children }) => {
  return (
    <p className="mt-2 text-[0.8rem] text-gray-500 text-left">
      {children}
    </p>
  )
};

export const SelectField = ({
  isMulti,
  isDisabled = false,
  value = [],
  onChange = null,
  options = [],
  label = "",
  className = "",
}) => {
  const { t } = useTranslation();

  return (
    <div className={className}>
      {label && (<Label>{t(label)}</Label>)}
      <div className="mt-1">
        <Select
          isMulti={isMulti}
          isDisabled={isDisabled}
          value={value}
          onChange={onChange}
          options={options}
        />
      </div>
    </div>
  );
};
