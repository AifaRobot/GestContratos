import React from "react";
import { SlArrowLeft, SlArrowRight } from "react-icons/sl";
import PrimaryButton from "../PrimaryButton";

export const Table = ({ children, className, ...props }) => (
  <table className={`bg-secondary-color text-primary-color table-auto w-full border-collapse border border-gray-200 rounded-lg ${className || ""}`} {...props}>
    {children}
  </table>
);

export const Thead = ({ children, className, ...props }) => (
  <thead className={`${className || ""}`} {...props}>
    {children}
  </thead>
);

export const Tbody = ({ children, className, ...props }) => (
  <tbody className={className || ""} {...props}>
    {children}
  </tbody>
);

export const Tr = ({ children, className, ...props }) => (
  <tr className={`border-t border-b border-gray-300 ${className || ""}`} {...props}>
    {children}
  </tr>
);

export const Th = ({ children, className, ...props }) => (
  <th className={`text-sm font-medium p-3 border-t border-b border-gray-300 ${className || ""}`} {...props}>
    {children}
  </th>
);

export const Td = ({ children, className, ...props }) => (
  <td className={`text-sm p-3  ${className || ""}`} {...props}>
    {children}
  </td>
);

export const Pagination = ({ currentPage, totalPages, setCurrentPage}) => (
  <div className="pagination flex justify-end p-1 border border-gray-300 border-t-0 bg-secondary-color">
    <PrimaryButton
      className="m-1"
      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
      disabled={currentPage === 1}
    >
      <SlArrowLeft />
    </PrimaryButton>
    <PrimaryButton
      className="m-1"
      onClick={() => setCurrentPage((prev) => prev + 1)}
      disabled={currentPage === totalPages}
    >
      <SlArrowRight />
    </PrimaryButton>
  </div>
);
