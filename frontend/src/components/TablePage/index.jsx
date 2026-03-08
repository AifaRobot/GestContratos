import Loader from "../Loader";
import { Pagination, Table } from "../TableComponents";

const TablePage = ({ title, isLoading, currentPage, totalPages, setCurrentPage, headerAction, children }) => {
  if (isLoading) return <Loader />;

  return (
    <div className="mt-[100px] p-4">
      <div className="flex justify-between align-center items-center mb-4">
        <h2 className="text-2xl font-semibold">{title}</h2>
        {headerAction}
      </div>
      <Table>
        {children}
      </Table>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default TablePage;
