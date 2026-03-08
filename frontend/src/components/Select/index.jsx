import { default as ReactSelect } from "react-select";

function Select({ value, onChange, isDisabled, options, className, isMulti = false }) {
  return (
    <ReactSelect
      isMulti={isMulti}
      isDisabled={isDisabled}
      value={value}
      onChange={onChange}
      options={options}
      placeholder=""
      className={"react-select-container" + (className ? ` ${className}` : "")}
      classNamePrefix="react-select"
      styles={{
        control: (base, state) => ({
          ...base,
          backgroundColor: "var(--background-color)",
          borderColor: state.menuIsOpen ? "#646cff" : base.borderColor,
          boxShadow: state.menuIsOpen ? "0 0 0 1px #646cff" : base.boxShadow,
          "&:hover": {
            borderColor: state.menuIsOpen ? "#646cff" : base["&:hover"].borderColor,
          },
        }),
        menu: (base) => ({
          ...base,
          backgroundColor: "rgba(0, 0, 0, 0.6)", // Transparent with 50% opacity
        }),
        multiValue: (base) => ({
          ...base,
          backgroundColor: "#646cff",
          color: "white",
        }),
        multiValueLabel: (base) => ({
          ...base,
          color: "white",
        }),
        multiValueRemove: (base) => ({
          ...base,
          color: "white",
          ":hover": {
            backgroundColor: "#535bf2",
            cursor: "pointer",
            color: "white",
          },
        }),
        option: (base, state) => ({
          ...base,
          cursor: "pointer",
          backgroundColor: state.isSelected
            ? "purple"
            : state.isFocused
            ? "rgba(0, 0, 0, 0.8)"
            : base.backgroundColor,
          color: state.isSelected || state.isFocused ? "white" : base.color,
        }),
      }}
    />
  );
}

export default Select;
